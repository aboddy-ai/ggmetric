import type { QueryResult, QueryResultRow } from "pg";
import { highlightOutletAllowed } from "../lib/outlets";

/**
 * Editor agent, highlight sweep (runs with the hourly Steam job).
 *
 * 1. Duplicates: the same highlight filed twice (same game or studio, same type, within 3 days, same headline once
 *    the outlet credit is stripped) is merged into one. Sources, badges and article links move to the one kept.
 * 2. Headlines: news-pipeline headlines read "Outlet reports <their headline>." The editor rewrites them as a
 *    plain, neutral GGMetric headline in headline case. The outlet stays credited in the highlight's sources.
 *
 * Every change is logged in editor_edits with the text before it, so any edit can be undone. The editor never
 * changes a score, a type or a date, and never deletes a highlight that isn't a duplicate.
 */

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ) => Promise<QueryResult<T>>;
};

export const ENSURE_EDITOR = `CREATE TABLE IF NOT EXISTS editor_edits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid,
  action text NOT NULL CHECK (action IN ('headline', 'merge')),
  before text,
  after text,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
)`;

/** Headlines rewritten per hourly run (one Claude call). */
export const HEADLINES_PER_RUN = 20;

const REPORTED =
  /^(?:.+? published an official update\. )?(.+?) reports (.+?)\.?$/;

/** "IGN reports Exodus Demo Is Available Now." → { outlet: "IGN", claim: "Exodus Demo Is Available Now" }. */
export function splitReported(
  headline: string,
): { outlet: string; claim: string } | null {
  const match = headline.trim().match(REPORTED);
  if (!match) return null;
  const outlet = match[1].trim();
  // Outlet names are short; a long "subject" means "reports" was part of the story itself.
  if (outlet.split(/\s+/).length > 5) return null;
  return { outlet, claim: match[2].trim() };
}

/** Comparable form of a headline: outlet credit, trailer suffixes, punctuation and case removed. */
export function headlineKey(headline: string): string {
  const claim = splitReported(headline)?.claim ?? headline;
  return claim
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\|.*$/, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const SMALL = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "but",
  "by",
  "for",
  "if",
  "in",
  "nor",
  "of",
  "on",
  "or",
  "the",
  "to",
  "vs",
  "via",
  "with",
]);

/** Headline case: every word capitalized except small words (not first or last). Leaves ALL-CAPS and mixed-case words alone. */
export function headlineCase(text: string): string {
  const words = text.split(/(\s+)/);
  const real = words.filter((w) => w.trim()).length;
  let seen = 0;
  return words
    .map((word) => {
      if (!word.trim()) return word;
      seen += 1;
      const bare = word.toLowerCase().replace(/[^a-z]/g, "");
      if (
        seen > 1 &&
        seen < real &&
        SMALL.has(bare) &&
        word === word.toLowerCase()
      )
        return word;
      if (/[A-Z]/.test(word.slice(1)) || /\d/.test(word[0] ?? "")) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join("");
}

export type EditorSummary = {
  merged: string[];
  rewritten: number;
  error?: string;
};

async function mergeDuplicates(
  db: Db,
  summary: EditorSummary,
  protectedIds: Set<string>,
) {
  const rows = (
    await db.query<{
      id: string;
      type: string;
      game_id: string | null;
      studio_id: string | null;
      date: string | null;
      headline: string;
      created_at: string | null;
    }>(
      `SELECT id::text, type, game_id::text, studio_id::text, date::text, headline, created_at::text FROM events
       WHERE date IS NOT NULL AND date > CURRENT_DATE - 400`,
    )
  ).rows;
  const groups = new Map<string, typeof rows>();
  for (const row of rows) {
    const key = `${row.type}|${row.game_id ?? `s:${row.studio_id}`}|${headlineKey(row.headline)}`;
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    // Keep one an article or a pass already points at; otherwise the oldest.
    group.sort(
      (a, b) =>
        Number(protectedIds.has(b.id)) - Number(protectedIds.has(a.id)) ||
        (a.created_at ?? "").localeCompare(b.created_at ?? ""),
    );
    const keep = group[0];
    for (const dupe of group.slice(1)) {
      if (protectedIds.has(dupe.id)) continue;
      if (
        !keep.date ||
        !dupe.date ||
        Math.abs(Date.parse(keep.date) - Date.parse(dupe.date)) > 3 * 86_400_000
      )
        continue;
      await db.query(
        `INSERT INTO event_sources (event_id, source_id) SELECT $1, source_id FROM event_sources WHERE event_id = $2 ON CONFLICT DO NOTHING`,
        [keep.id, dupe.id],
      );
      await db.query("DELETE FROM event_sources WHERE event_id = $1", [
        dupe.id,
      ]);
      await db.query("UPDATE badges SET event_id = $1 WHERE event_id = $2", [
        keep.id,
        dupe.id,
      ]);
      await db
        .query(
          "UPDATE article_fact_events SET event_id = $1 WHERE event_id = $2",
          [keep.id, dupe.id],
        )
        .catch(() => undefined);
      await db.query("DELETE FROM events WHERE id = $1", [dupe.id]);
      await db.query(
        `INSERT INTO editor_edits (event_id, action, before, after, note) VALUES ($1, 'merge', $2, $3, $4)`,
        [
          keep.id,
          dupe.headline,
          keep.headline,
          `merged duplicate ${dupe.id} (${dupe.date}) into ${keep.id}`,
        ],
      );
      summary.merged.push(keep.headline.slice(0, 80));
    }
  }
}

async function rewriteHeadlines(db: Db, summary: EditorSummary) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return;
  const rows = (
    await db.query<{
      id: string;
      headline: string;
      type: string;
      game: string | null;
      studio: string | null;
    }>(
      `SELECT e.id::text, e.headline, e.type, g.title AS game, s.name AS studio
       FROM events e LEFT JOIN games g ON g.id = e.game_id LEFT JOIN studios s ON s.id = e.studio_id
       WHERE e.headline ~ ' reports '
         AND NOT EXISTS (SELECT 1 FROM editor_edits x WHERE x.event_id = e.id AND x.action = 'headline')
       ORDER BY e.date DESC NULLS LAST LIMIT $1`,
      [HEADLINES_PER_RUN * 2],
    )
  ).rows // Highlights from outlets we don't show are hidden by their "X reports" wording; leave those as they are.
    .filter(
      (row) =>
        splitReported(row.headline) && highlightOutletAllowed(row.headline),
    );
  rows.splice(HEADLINES_PER_RUN);
  if (!rows.length) return;
  const list = rows
    .map(
      (row, i) =>
        `${i}. [${row.type}${row.game ? `, game: ${row.game}` : ""}${row.studio ? `, studio: ${row.studio}` : ""}] ${splitReported(row.headline)!.claim}`,
    )
    .join("\n");
  const prompt =
    `You are the copy editor for GGMetric, a site that tracks video game studios. Rewrite each news headline below as a ` +
    `short, neutral, factual GGMetric headline (under 80 characters). Rules: say what happened, plainly; name the game ` +
    `or studio; no outlet names; no hype, slang or opinion ("goes so hard", "massive", "finally"); no clickbait; keep ` +
    `every fact (names, numbers, dates) exactly as given and add none; no trailing period; no quotes around it. ` +
    `If a headline is a video title (e.g. "X - Official Trailer | Event"), turn it into a sentence ("X Gets an Official Trailer at Event").\n\n` +
    `Return only a JSON array: [{"i": number, "headline": string}]. No other text.\n\n${list}`;
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    signal: AbortSignal.timeout(60_000),
    body: JSON.stringify({
      model: process.env.ANTHROPIC_EXTRACTION_MODEL ?? "claude-haiku-5-5",
      max_tokens: 3000,
      // Start the answer with "[" so it comes back as the JSON array and nothing else.
      messages: [
        { role: "user", content: prompt },
        { role: "assistant", content: "[" },
      ],
    }),
  });
  if (!response.ok) throw new Error(`Claude ${response.status}`);
  const body = (await response.json()) as {
    content?: { type: string; text?: string }[];
  };
  const text = `[${body.content?.find((part) => part.type === "text")?.text ?? ""}`;
  const json = text.slice(0, text.lastIndexOf("]") + 1);
  if (json.length < 2)
    throw new Error(`Claude returned no JSON array: ${text.slice(0, 120)}`);
  const out = JSON.parse(json) as { i: number; headline: string }[];
  for (const item of out) {
    const row = rows[item.i];
    const next =
      typeof item.headline === "string"
        ? headlineCase(item.headline.trim().replace(/[.]+$/, ""))
        : "";
    if (!row || next.length < 8 || next.length > 120 || / reports /i.test(next))
      continue;
    await db.query("UPDATE events SET headline = $2 WHERE id = $1", [
      row.id,
      next,
    ]);
    await db.query(
      `INSERT INTO editor_edits (event_id, action, before, after, note) VALUES ($1, 'headline', $2, $3, $4)`,
      [
        row.id,
        row.headline,
        next,
        `outlet credit kept in sources: ${splitReported(row.headline)!.outlet}`,
      ],
    );
    summary.rewritten += 1;
  }
}

/** One editor pass: merge duplicates, then rewrite a batch of outlet-credit headlines. */
export async function runEditorPass(
  db: Db,
  protectedIds: string[] = [],
): Promise<EditorSummary> {
  await db.query(ENSURE_EDITOR);
  const summary: EditorSummary = { merged: [], rewritten: 0 };
  const keep = new Set(protectedIds);
  for (const row of (
    await db
      .query<{ id: string }>(
        "SELECT event_id::text AS id FROM article_fact_events",
      )
      .catch(() => ({ rows: [] }))
  ).rows) {
    keep.add(row.id);
  }
  await mergeDuplicates(db, summary, keep);
  try {
    await rewriteHeadlines(db, summary);
  } catch (error) {
    summary.error =
      error instanceof Error ? error.message : "headline rewrite failed";
  }
  return summary;
}
