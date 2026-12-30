import { logCorrection } from "../lib/corrections";
import type { QueryResult, QueryResultRow } from "pg";
import { APPROVED_SCORE_REVIEWS, REJECTED_SCORE_REVIEWS } from "@/content/score-reviews";
import { APPROVED_FACT_REVIEWS, REJECTED_FACT_REVIEWS } from "@/content/fact-reviews";
import { draftGameScore, insertScoreSnapshot, type GameRow } from "./baseline";
import { slugify } from "./text";
import { cleanPersonName } from "../lib/studio-leaders";
import { eventTypeFor } from "./types";

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

/**
 * Deep research: the in-depth, cited case-file work the hand-built studios got (Rockstar, BioWare), done by Claude
 * with web search for studios that matter right now.
 *
 * 1. Gate. Every studio gets a research priority from what is happening around it. Crossing the bar queues it.
 * 2. Research. One queued studio per hour: history, eras, leadership and key events, each tied to a source URL
 *    the search actually returned (anything without one is dropped).
 * 3. Refresh. Researched studios are re-researched for what changed when news lands (a big event, a launch, a new
 *    game) or every 90 days while they have an active game.
 * 4. Score changes are held. After research, open games are re-scored as proposals; Aaron approves or rejects them
 *    through the pitch desk (content/score-reviews.ts). History applies right away; scores only move on his OK.
 */

export const GATE = {
  threshold: 40,
  refreshDays: 90,
  weights: { activeGame: 25, busy: 20, highImpact: 30, breakout: 40, legacy: 20, article: 20, emptyUpcoming: 45, noLeaders: 45 },
  /** A studio researched before that still has no founders or heads on file gets one more try after this many days. */
  noLeadersRetryDays: 30,
} as const;

export type PriorityFacts = {
  activeGame: boolean;
  events30: number;
  highImpact90: boolean;
  breakout: boolean;
  gameCount: number;
  foundedYear: number | null;
  inArticle: boolean;
  /** Page has no founding date and no events: the dossier didn't fill it, so the studio would never look "big". */
  thinPage?: boolean;
  /** Has an announced or in-development game that the site already predicts. */
  upcomingScored?: boolean;
  /** No founders, studio heads or anyone else on file for this studio: the page can't say who runs it. */
  noLeaders?: boolean;
};

export function researchPriority(facts: PriorityFacts): { score: number; reasons: string[] } {
  const w = GATE.weights;
  const reasons: string[] = [];
  let score = 0;
  const hit = (points: number, reason: string) => {
    score += points;
    reasons.push(reason);
  };
  if (facts.activeGame) hit(w.activeGame, "game launching or just out");
  if (facts.events30 >= 3) hit(w.busy, `${facts.events30} highlights in 30 days`);
  if (facts.highImpact90) hit(w.highImpact, "closure, acquisition, layoffs or cancellation");
  if (facts.breakout) hit(w.breakout, "breakout hit");
  if (facts.gameCount >= 5 || (facts.foundedYear !== null && facts.foundedYear < 2005)) hit(w.legacy, "long history");
  if (facts.inArticle) hit(w.article, "covered in an article");
  // Only the pair counts: an empty page next to a small catalog release isn't a reason, and an upcoming game on a
  // page that's already filled in is covered by the other rules.
  if (facts.thinPage && facts.upcomingScored) hit(w.emptyUpcoming, "empty page, upcoming game the site predicts");
  if (facts.noLeaders) hit(w.noLeaders, "no founders or studio heads on file");
  return { score, reasons };
}

function daysSince(stamp: string, today: string): number {
  return (Date.parse(`${today}T00:00:00Z`) - Date.parse(stamp)) / 86_400_000;
}

/** Is a researched studio due for a refresh? */
export function refreshDue(input: {
  lastResearched: string;
  today: string;
  activeGame: boolean;
  newsSince: number;
}): boolean {
  if (input.newsSince > 0) return true;
  const days = (Date.parse(`${input.today}T00:00:00Z`) - Date.parse(input.lastResearched)) / 86_400_000;
  return input.activeGame && days >= GATE.refreshDays;
}

export const ENSURE_RESEARCH = [
  // When an event was added (not when it happened). Existing rows stay NULL so the backfill doesn't look like news.
  `ALTER TABLE events ADD COLUMN IF NOT EXISTS created_at timestamptz`,
  `ALTER TABLE events ALTER COLUMN created_at SET DEFAULT now()`,
  `CREATE TABLE IF NOT EXISTS studio_research (
     studio_id uuid PRIMARY KEY REFERENCES studios (id),
     priority integer NOT NULL DEFAULT 0,
     reasons text[] NOT NULL DEFAULT '{}',
     status text NOT NULL DEFAULT 'idle',
     mode text,
     queued_at timestamptz,
     last_attempt_at timestamptz,
     last_researched_at timestamptz,
     research_count integer NOT NULL DEFAULT 0,
     last_summary text,
     last_error text
   )`,
  `CREATE TABLE IF NOT EXISTS score_reviews (
     id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
     game_id uuid NOT NULL REFERENCES games (id),
     studio_id uuid NOT NULL REFERENCES studios (id),
     created_at timestamptz NOT NULL DEFAULT now(),
     current_risk numeric,
     current_band text,
     proposed_risk numeric NOT NULL,
     proposed_band text NOT NULL,
     proposed_values jsonb NOT NULL,
     proposed_reasons jsonb NOT NULL,
     summary text,
     status text NOT NULL DEFAULT 'pending',
     decided_at timestamptz
   )`,
  `CREATE TABLE IF NOT EXISTS fact_reviews (
     id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
     studio_id uuid NOT NULL REFERENCES studios (id),
     created_at timestamptz NOT NULL DEFAULT now(),
     kind text NOT NULL,
     field text,
     current_value text,
     proposed_value text NOT NULL,
     effective_date date,
     url text NOT NULL,
     summary text,
     status text NOT NULL DEFAULT 'pending',
     decided_at timestamptz
   )`,
];

async function ensure(db: Db) {
  for (const sql of ENSURE_RESEARCH) await db.query(sql);
}

const HIGH_IMPACT = ["shutdown", "acquisition", "layoffs", "cancellation", "breakout", "revival"];

/** Recompute every studio's priority and queue the ones that crossed the bar or are due a refresh. */
export async function scanResearchQueue(db: Db, today: string, articleStudios: string[]): Promise<{ queued: string[] }> {
  await ensure(db);
  const rows = (
    await db.query<{
      id: string;
      slug: string;
      founded: string | null;
      active: boolean;
      events30: number;
      high90: boolean;
      breakout: boolean;
      games: number;
      thin: boolean;
      upcoming: boolean;
      no_leaders: boolean;
      status: string | null;
      mode: string | null;
      last_researched_at: string | null;
      last_error: string | null;
      news_since: number;
    }>(
      `SELECT s.id, s.slug, s.founded::text, r.last_error,
         EXISTS (SELECT 1 FROM games g WHERE g.studio_id = s.id AND g.phase IN ('final_year','launch_window','post_launch')) AS active,
         (SELECT count(*)::int FROM events e WHERE e.studio_id = s.id AND e.date >= $1::date - 30 AND e.type <> 'baseline') AS events30,
         EXISTS (SELECT 1 FROM events e WHERE e.studio_id = s.id AND e.date >= $1::date - 90 AND e.type = ANY($2::text[])) AS high90,
         EXISTS (SELECT 1 FROM events e WHERE e.studio_id = s.id AND e.type = 'breakout') AS breakout,
         (SELECT count(*)::int FROM games g WHERE g.studio_id = s.id) AS games,
         (s.founded IS NULL AND NOT EXISTS (SELECT 1 FROM events e WHERE e.studio_id = s.id AND e.type <> 'baseline')) AS thin,
         EXISTS (SELECT 1 FROM games g WHERE g.studio_id = s.id AND g.phase IN ('announced','in_development')
                   AND EXISTS (SELECT 1 FROM score_snapshots snap WHERE snap.game_id = g.id)) AS upcoming,
         NOT EXISTS (SELECT 1 FROM roles ro WHERE ro.studio_id = s.id) AS no_leaders,
         r.status, r.mode, r.last_researched_at::text,
         -- News = an event ADDED since the last research (research's own inserts land before last_researched_at is
         -- stamped), and not a future-dated one like an announced launch date, which would re-queue forever.
         (SELECT count(*)::int FROM events e WHERE e.studio_id = s.id AND r.last_researched_at IS NOT NULL
            AND e.created_at > r.last_researched_at AND (e.date IS NULL OR e.date <= $1::date)
            AND (e.type = ANY($2::text[]) OR e.type IN ('launch','departure'))) AS news_since
       FROM studios s LEFT JOIN studio_research r ON r.studio_id = s.id
       WHERE s.closed IS NULL`,
      [today, HIGH_IMPACT],
    )
  ).rows;
  const queued: string[] = [];
  for (const row of rows) {
    const { score, reasons } = researchPriority({
      activeGame: row.active,
      events30: row.events30,
      highImpact90: row.high90,
      breakout: row.breakout,
      gameCount: row.games,
      foundedYear: row.founded ? Number(row.founded.slice(0, 4)) : null,
      inArticle: articleStudios.includes(row.slug),
      thinPage: row.thin,
      upcomingScored: row.upcoming,
      noLeaders: row.no_leaders,
    });
    let mode: "full" | "refresh" | null = null;
    const due = (r: typeof row) =>
      Boolean(r.last_researched_at) &&
      refreshDue({ lastResearched: r.last_researched_at!, today, activeGame: r.active, newsSince: r.news_since });
    // A refresh queued by the old future-date rule that isn't really due: take it back out of the queue.
    if (row.status === "queued" && row.mode === "refresh" && !due(row)) {
      await db.query("UPDATE studio_research SET status = 'done', priority = $2, reasons = $3 WHERE studio_id = $1", [row.id, score, reasons]);
      continue;
    }
    // Never researched and no longer over the bar (the rules changed): take it back out.
    // A failed first try stays queued: Arrowhead fell under the bar after a people_slug_key error and never retried.
    if (row.status === "queued" && row.mode === "full" && !row.last_researched_at && score < GATE.threshold && !row.last_error) {
      await db.query("UPDATE studio_research SET status = 'idle', mode = NULL, queued_at = NULL, priority = $2, reasons = $3 WHERE studio_id = $1", [row.id, score, reasons]);
      continue;
    }
    if (row.status !== "queued" && row.status !== "running") {
      if (!row.last_researched_at && (score >= GATE.threshold || row.last_error)) mode = "full";
      else if (row.last_researched_at && row.no_leaders && daysSince(row.last_researched_at, today) >= GATE.noLeadersRetryDays)
        mode = "full";
      else if (
        row.last_researched_at &&
        refreshDue({ lastResearched: row.last_researched_at, today, activeGame: row.active, newsSince: row.news_since })
      )
        mode = "refresh";
    }
    await db.query(
      `INSERT INTO studio_research (studio_id, priority, reasons, status, mode, queued_at)
       VALUES ($1, $2, $3, $4, $5, CASE WHEN $5::text IS NULL THEN NULL ELSE now() END)
       ON CONFLICT (studio_id) DO UPDATE SET priority = EXCLUDED.priority, reasons = EXCLUDED.reasons,
         status = CASE WHEN $5::text IS NULL THEN studio_research.status ELSE 'queued' END,
         mode = COALESCE($5::text, studio_research.mode),
         queued_at = CASE WHEN $5::text IS NULL THEN studio_research.queued_at ELSE now() END`,
      [row.id, score, reasons, mode ? "queued" : "idle", mode],
    );
    if (mode) queued.push(`${row.slug} (${mode}, ${score})`);
  }
  return { queued };
}

export type Found = {
  summary?: string;
  founded?: string | null;
  location?: string | null;
  eras?: { name: string; start?: string | null; end?: string | null }[];
  events?: {
    date?: string | null;
    precision?: "day" | "month" | "year";
    type?: string;
    headline?: string;
    summary?: string;
    game?: string | null;
    url?: string;
    outlet?: string;
  }[];
  people?: { name: string; title: string; start?: string | null; end?: string | null; url?: string }[];
  owner?: { name: string; since?: string | null; url?: string } | null;
  departures?: { name: string; title?: string; end?: string | null; url?: string }[];
  new_era?: { name: string; start?: string | null; url?: string } | null;
  closure?: { closed: boolean; date?: string | null; url?: string } | null;
  corrections?: { field: "founded" | "location"; correct: string; url?: string; why?: string }[];
};

const EVENT_TYPES = new Set([
  "founding", "acquisition", "departure", "layoffs", "rename", "restructure", "shutdown", "launch", "controversy",
  "cancellation", "delay", "reveal", "revival", "engine", "policy",
]);
/**
 * One spelling per page, so a cited link matches the search hit it came from: no scheme, www or mobile prefix,
 * fragment, tracking parameters or trailing slash; lowercase host.
 */
export function normUrl(raw: string): string {
  try {
    const url = new URL(raw.trim());
    const host = url.hostname.toLowerCase().replace(/^www\./, "").replace(/^m\./, "").replace(/\.m\.wikipedia\.org$/, ".wikipedia.org");
    for (const key of [...url.searchParams.keys()]) {
      if (/^(utm_|fbclid$|gclid$|ref$|ref_src$|mc_)/i.test(key)) url.searchParams.delete(key);
    }
    const query = url.searchParams.toString();
    let path = decodeURIComponent(url.pathname).replace(/\/+$/, "");
    if (host.endsWith("wikipedia.org")) path = path.replace(/ /g, "_");
    return `${host}${path}${query ? `?${query}` : ""}`;
  } catch {
    return raw.trim().replace(/\/+$/, "");
  }
}

const isDate = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

export async function askClaude<T = Found>(prompt: string, maxSearches: number): Promise<{ found: T; urls: Set<string> }> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("ANTHROPIC_API_KEY unset");
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    signal: AbortSignal.timeout(280_000),
    body: JSON.stringify({
      model: process.env.ANTHROPIC_RESEARCH_MODEL ?? "claude-sonnet-5-5",
      max_tokens: 8000,
      tools: [{ type: "web_search_20250305", name: "web_search", max_uses: maxSearches }],
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!response.ok) throw new Error(`Claude research ${response.status}: ${(await response.text()).slice(0, 160)}`);
  const body = (await response.json()) as {
    content?: { type: string; text?: string; content?: { type?: string; url?: string }[] }[];
  };
  // Only URLs the search actually returned can back a fact.
  const urls = new Set<string>();
  for (const part of body.content ?? []) {
    if (part.type === "web_search_tool_result" && Array.isArray(part.content)) {
      for (const hit of part.content) if (hit.url) urls.add(hit.url);
    }
  }
  const text = (body.content ?? [])
    .filter((part) => part.type === "text")
    .map((part) => part.text ?? "")
    .join("");
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("research returned no JSON");
  const raw = text.slice(start, end + 1);
  try {
    return { found: JSON.parse(raw) as T, urls };
  } catch {
    // A stray quote or comma in a long answer: have Claude return the same content as valid JSON (no new facts).
    return { found: (await repairJson(key, raw)) as unknown as T, urls };
  }
}

async function repairJson(key: string, raw: string): Promise<Found> {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    signal: AbortSignal.timeout(120_000),
    body: JSON.stringify({
      model: process.env.ANTHROPIC_EXTRACTION_MODEL ?? "claude-haiku-5-5",
      max_tokens: 8000,
      messages: [
        {
          role: "user",
          content:
            "This is meant to be JSON but has syntax errors (unescaped quotes, trailing commas). Return the same content " +
            "as valid JSON. Do not add, remove or change any facts, dates or URLs. Return only the JSON.\n\n" + raw,
        },
      ],
    }),
  });
  if (!response.ok) throw new Error(`Claude JSON repair ${response.status}`);
  const body = (await response.json()) as { content?: { type: string; text?: string }[] };
  const text = body.content?.find((part) => part.type === "text")?.text ?? "";
  return JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)) as Found;
}

export async function sourceId(db: Db, url: string, outlet: string, title: string): Promise<string> {
  const found = await db.query<{ id: string }>("SELECT id FROM sources WHERE url = $1 LIMIT 1", [url]);
  if (found.rows[0]) return found.rows[0].id;
  const made = await db.query<{ id: string }>(
    `INSERT INTO sources (url, outlet, title, published_at, fetched_at, kind) VALUES ($1, $2, $3, NULL, now(), 'news') RETURNING id`,
    [url, outlet || new URL(url).hostname.replace(/^www\./, ""), title],
  );
  return made.rows[0].id;
}

async function personId(db: Db, rawName: string): Promise<string> {
  // "Marcus Smith (creative director)" is Marcus Smith: a role in brackets made duplicate people (Dec 24, 2026).
  const name = cleanPersonName(rawName);
  const slug = slugify(name);
  const found = await db.query<{ id: string }>("SELECT id FROM people WHERE slug = $1", [slug]);
  if (found.rows[0]) return found.rows[0].id;
  // ON CONFLICT: two runs (or two names that slug the same) can race to add the same person.
  return (
    await db.query<{ id: string }>(
      "INSERT INTO people (slug, name) VALUES ($1, $2) ON CONFLICT (slug) DO UPDATE SET slug = EXCLUDED.slug RETURNING id",
      [slug, name],
    )
  ).rows[0].id;
}

export type ResearchSummary = { studio?: string; mode?: string; added?: string; reviews?: number; error?: string };

/** Research the top queued studio and file what it finds. One per call. */
export async function runDeepResearch(db: Db): Promise<ResearchSummary> {
  await ensure(db);
  const next = (
    await db.query<{
      id: string;
      slug: string;
      name: string;
      mode: string;
      last_researched_at: string | null;
      has_eras: boolean;
      founded: string | null;
      location: string | null;
      owner: string | null;
    }>(
      `SELECT s.id, s.slug, s.name, r.mode, r.last_researched_at::text, s.founded::text, s.location, p.name AS owner,
              EXISTS (SELECT 1 FROM eras e WHERE e.studio_id = s.id) AS has_eras
       FROM studio_research r JOIN studios s ON s.id = r.studio_id LEFT JOIN publishers p ON p.id = s.current_owner_id
       WHERE r.status = 'queued' AND (r.last_attempt_at IS NULL OR r.last_attempt_at < now() - interval '1 day')
       ORDER BY (r.mode = 'full') DESC, r.priority DESC, r.queued_at LIMIT 1`,
    )
  ).rows[0];
  if (!next) return {};
  await db.query("UPDATE studio_research SET status = 'running', last_attempt_at = now() WHERE studio_id = $1", [next.id]);
  try {
    const known = (
      await db.query<{ date: string | null; type: string; headline: string }>(
        `SELECT date::text, type, headline FROM events WHERE studio_id = $1 AND type <> 'baseline' ORDER BY date DESC NULLS LAST LIMIT 40`,
        [next.id],
      )
    ).rows;
    const games = (
      await db.query<{ slug: string; title: string; release_date: string | null }>(
        "SELECT slug, title, release_date::text FROM games WHERE studio_id = $1 ORDER BY release_date DESC NULLS FIRST LIMIT 30",
        [next.id],
      )
    ).rows;
    const refresh = next.mode === "refresh" && next.last_researched_at;
    const prompt =
      `You are researching the video game studio "${next.name}" for GGMetric, a site that tracks studio track records ` +
      `to predict whether games will flop. Use web search. ` +
      (refresh
        ? `This is a REFRESH: only find what is new or changed since ${next.last_researched_at!.slice(0, 10)} ` +
          `(leadership changes, layoffs, acquisitions, closures, launches, delays, cancellations, controversies). `
        : `Build its full history: founding, ownership changes, eras (distinct periods such as "Independent years", ` +
          `"Under EA", "Post-layoffs"), key leaders (founders, CEOs, studio heads, game directors) with dates, ` +
          `and the defining events: launches, acquisitions, layoffs, departures, controversies, closures. `) +
      `\n\nAlready on file (don't repeat these):\n${known.map((row) => `- ${row.date ?? "?"} ${row.type}: ${row.headline}`).join("\n") || "- nothing"}\n` +
      `Games on file: ${games.map((row) => `${row.title} [${row.slug}]`).join(", ") || "none"}\n\n` +
      `Rules: every event and person MUST have the URL of a page you found in search that states it. No URL, leave it out. ` +
      `Dates as YYYY-MM-DD (use the 1st for month or year precision and set precision). Event type is one of: ` +
      `${[...EVENT_TYPES].join(", ")}. If an event is about one of the games on file, put its slug in "game". ` +
      `Headlines are short and factual. Don't speculate. Use "shutdown" only if THIS studio itself closed; a sister studio, office or team closing is "restructure". Prefer official sites, major outlets and Wikipedia over fan wikis. The JSON must be valid: escape double quotes inside strings.\n\n` +
      `Return only JSON: {"summary": "two sentences on the studio's story so far", "founded": "YYYY-MM-DD or null", ` +
      `"location": "City, Country or null", ` +
      (refresh ? "" : `"eras": [{"name": "...", "start": "YYYY-MM-DD", "end": "YYYY-MM-DD or null"}], `) +
      `"events": [{"date": "...", "precision": "day|month|year", "type": "...", "headline": "...", "summary": "...", ` +
      `"game": "slug or null", "url": "...", "outlet": "..."}], ` +
      `"people": [{"name": "...", "title": "...", "start": "YYYY-MM-DD or null", "end": "YYYY-MM-DD or null", "url": "..."}], ` +
      `"owner": {"name": "the company that directly owns this studio now (immediate parent), or null if independent", "since": "YYYY-MM-DD or null", "url": "..."}, ` +
      `"departures": [{"name": "a leader who LEFT", "title": "...", "end": "YYYY-MM-DD", "url": "..."}], ` +
      (refresh ? `"new_era": {"name": "only if a major change started a new period (new owner, mass layoffs, new leadership)", "start": "YYYY-MM-DD", "url": "..."} or null, ` : "") +
      `"closure": {"closed": true only if THIS studio itself has shut down, "date": "YYYY-MM-DD", "url": "..."} or null, ` +
      `"corrections": [{"field": "founded" or "location", "correct": "...", "url": "...", "why": "..."}]}\n` +
      `On file now: founded ${next.founded ?? "unknown"}, location ${next.location ?? "unknown"}, owner ${next.owner ?? "independent/unknown"}. ` +
      `Only list a correction if a source clearly contradicts what's on file.`;
    const { found, urls } = await askClaude(prompt, refresh ? 4 : 8);
    const seen = new Set([...urls].map(normUrl));
    const backed = (url: unknown): url is string => typeof url === "string" && seen.has(normUrl(url));
    const { added, reviews } = await saveStudioFindings(db, next, found, backed, Boolean(refresh));
    return { studio: next.slug, mode: next.mode, added, reviews };
  } catch (error) {
    const message = error instanceof Error ? error.message : "research failed";
    await db.query("UPDATE studio_research SET status = 'queued', last_error = $2 WHERE studio_id = $1", [next.id, message]);
    return { studio: next.slug, mode: next.mode, error: message };
  }
}

export type StudioForResearch = {
  id: string;
  slug: string;
  name: string;
  has_eras: boolean;
  founded: string | null;
  location: string | null;
  owner: string | null;
};

/** The studio row research is filed against (same fields runDeepResearch claims from the queue). */
export async function studioForResearch(db: Db, slug: string): Promise<StudioForResearch | null> {
  await ensure(db);
  const rows = await db.query<StudioForResearch>(
    `SELECT s.id, s.slug, s.name, s.founded::text, s.location, p.name AS owner,
            EXISTS (SELECT 1 FROM eras e WHERE e.studio_id = s.id) AS has_eras
     FROM studios s LEFT JOIN publishers p ON p.id = s.current_owner_id WHERE s.slug = $1`,
    [slug],
  );
  return rows.rows[0] ?? null;
}

/**
 * File research findings for a studio. `backed` decides which source links count (search hits for the API path,
 * links that load for the Cursor research desk). Both paths use this, so they keep the same rules.
 */
export async function saveStudioFindings(
  db: Db,
  next: StudioForResearch,
  found: Found,
  backed: (url: unknown) => url is string,
  refresh: boolean,
): Promise<{ added: string; reviews: number }> {
  {
    await db.query(
      "UPDATE studios SET founded = COALESCE(founded, $2::date), location = COALESCE(location, $3) WHERE id = $1",
      [next.id, isDate(found.founded) ? found.founded : null, found.location || null],
    );
    let eras = 0;
    if (!refresh && !next.has_eras) {
      for (const era of (found.eras ?? []).slice(0, 8)) {
        if (!era.name || !isDate(era.start)) continue;
        await db.query("INSERT INTO eras (studio_id, name, start_date, end_date) VALUES ($1, $2, $3, $4)", [
          next.id,
          era.name.slice(0, 80),
          era.start,
          isDate(era.end) ? era.end : null,
        ]);
        eras += 1;
      }
    }
    const gameIds = new Map(
      (await db.query<{ slug: string; id: string }>("SELECT slug, id FROM games WHERE studio_id = $1", [next.id])).rows.map(
        (row) => [row.slug, row.id],
      ),
    );
    let events = 0;
    for (const event of (found.events ?? []).slice(0, 30)) {
      if (!event.headline || !isDate(event.date) || !EVENT_TYPES.has(event.type ?? "") || !backed(event.url)) continue;
      // We only research open studios, so a "shutdown" here is a sister studio or office closing: a restructure,
      // never this studio's own closure (which would mark it closed on the site).
      if (event.type === "shutdown") event.type = "restructure";
      const dupe = await db.query(
        `SELECT 1 FROM events WHERE studio_id = $1 AND type = $2 AND date BETWEEN $3::date - 20 AND $3::date + 20 LIMIT 1`,
        [next.id, event.type, event.date],
      );
      if (dupe.rows.length) continue;
      const made = await db.query<{ id: string }>(
        `INSERT INTO events (type, game_id, studio_id, date, date_precision, headline, summary, status, confidence)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'confirmed', 0.8) RETURNING id`,
        [
          eventTypeFor(event.type, event.headline),
          event.game ? (gameIds.get(event.game) ?? null) : null,
          next.id,
          event.date,
          event.precision ?? "day",
          event.headline.slice(0, 200),
          event.summary?.slice(0, 600) ?? null,
        ],
      );
      const src = await sourceId(db, event.url!, event.outlet ?? "", event.headline.slice(0, 200));
      await db.query("INSERT INTO event_sources (event_id, source_id) VALUES ($1, $2) ON CONFLICT DO NOTHING", [made.rows[0].id, src]);
      events += 1;
    }
    let people = 0;
    for (const person of (found.people ?? []).slice(0, 15)) {
      if (!person.name || !person.title || !backed(person.url)) continue;
      const pid = await personId(db, person.name);
      const exists = await db.query("SELECT 1 FROM roles WHERE person_id = $1 AND studio_id = $2 AND title = $3", [
        pid,
        next.id,
        person.title.slice(0, 80),
      ]);
      if (exists.rows.length) continue;
      const src = await sourceId(db, person.url!, "", `${person.name}, ${person.title}`);
      await db.query(
        "INSERT INTO roles (person_id, studio_id, title, start_date, end_date, source_id) VALUES ($1, $2, $3, $4, $5, $6)",
        [pid, next.id, person.title.slice(0, 80), isDate(person.start) ? person.start : null, isDate(person.end) ? person.end : null, src],
      );
      people += 1;
    }

    const updates = await applyUpdates(db, next, found, backed);
    const reviews = await proposeScores(db, next.id);
    const added = `${eras} eras, ${events} events, ${people} people${updates.length ? `; ${updates.join(", ")}` : ""}`;
    await db.query(
      `UPDATE studio_research SET status = 'done', last_researched_at = now(), research_count = research_count + 1,
         last_summary = $2, last_error = NULL WHERE studio_id = $1`,
      [next.id, `${found.summary ?? ""} (${added})`.slice(0, 1000)],
    );
    return { added, reviews };
  }
}

/** Re-score the studio's open, already-scored games as proposals for Aaron. Nothing moves until he approves. */
async function proposeScores(db: Db, studioId: string): Promise<number> {
  const games = (
    await db.query<GameRow & { last_id: string; last_scored: string; last_risk: string | null; last_band: string | null }>(
      `SELECT g.id, g.slug, g.title, g.release_date::text, g.release_window, g.platforms, g.genre,
              s.id AS studio_id, s.name AS studio_name, latest.id AS last_id, latest.created_at::text AS last_scored,
              latest.flop_risk::text AS last_risk, latest.band AS last_band
       FROM games g JOIN studios s ON s.id = g.studio_id
       JOIN LATERAL (
         SELECT snap.id, snap.created_at, snap.flop_risk, snap.band FROM score_snapshots snap
         WHERE snap.game_id = g.id AND EXISTS (SELECT 1 FROM signal_scores sig WHERE sig.snapshot_id = snap.id)
         ORDER BY snap.created_at DESC LIMIT 1
       ) latest ON true
       WHERE g.studio_id = $1 AND g.phase IN ('announced', 'in_development', 'final_year', 'launch_window')
         AND NOT EXISTS (SELECT 1 FROM score_reviews r WHERE r.game_id = g.id AND r.status = 'pending')
       LIMIT 3`,
      [studioId],
    )
  ).rows;
  let made = 0;
  for (const game of games) {
    const values = Object.fromEntries(
      (
        await db.query<{ signal: string; value: string }>("SELECT signal, value::text FROM signal_scores WHERE snapshot_id = $1", [
          game.last_id,
        ])
      ).rows.map((row) => [row.signal, Number(row.value)]),
    );
    const draft = await draftGameScore(db, game, { values, lastScored: game.last_scored });
    const current = game.last_risk === null ? null : Number(game.last_risk);
    // Only a real move is worth Aaron's time.
    if (current !== null && Math.abs(draft.risk - current) < 3 && draft.band === game.last_band) continue;
    await db.query(
      `INSERT INTO score_reviews (game_id, studio_id, current_risk, current_band, proposed_risk, proposed_band,
         proposed_values, proposed_reasons, summary)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [game.id, studioId, current, game.last_band, draft.risk, draft.band, JSON.stringify(draft.values), JSON.stringify(draft.reasons), draft.summary],
    );
    made += 1;
  }
  return made;
}

/** Apply or drop reviews Aaron decided in content/score-reviews.ts. */
export async function applyScoreDecisions(db: Db): Promise<{ applied: string[]; rejected: number }> {
  await ensure(db);
  const applied: string[] = [];
  if (REJECTED_SCORE_REVIEWS.length) {
    await db.query("UPDATE score_reviews SET status = 'rejected', decided_at = now() WHERE status = 'pending' AND id::text = ANY($1)", [
      REJECTED_SCORE_REVIEWS,
    ]);
  }
  if (!APPROVED_SCORE_REVIEWS.length) return { applied, rejected: REJECTED_SCORE_REVIEWS.length };
  const rows = (
    await db.query<{ id: string; game_id: string; slug: string; proposed_risk: string; proposed_band: string; proposed_values: Record<string, number>; proposed_reasons: Record<string, string>; summary: string | null }>(
      `SELECT r.id, r.game_id, g.slug, r.proposed_risk::text, r.proposed_band, r.proposed_values, r.proposed_reasons, r.summary
       FROM score_reviews r JOIN games g ON g.id = r.game_id
       WHERE r.status = 'pending' AND r.id::text = ANY($1)`,
      [APPROVED_SCORE_REVIEWS],
    )
  ).rows;
  for (const row of rows) {
    await insertScoreSnapshot(
      db,
      row.game_id,
      { values: row.proposed_values as never, reasons: row.proposed_reasons, risk: Number(row.proposed_risk), band: row.proposed_band },
      `Re-check after GGMetric's research on the studio, approved by the editor. The official prediction is unchanged. ${(row.summary ?? "").slice(0, 300)}`,
      false,
    );
    await db.query("UPDATE score_reviews SET status = 'approved', decided_at = now() WHERE id = $1", [row.id]);
    applied.push(`${row.slug}: ${row.proposed_risk} ${row.proposed_band}`);
  }
  return { applied, rejected: REJECTED_SCORE_REVIEWS.length };
}


async function pendingFact(
  db: Db,
  done: string[],
  studioId: string,
  kind: string,
  field: string | null,
  current: string | null,
  proposed: string,
  date: string | null,
  url: string,
  why: string,
): Promise<void> {
  const dupe = await db.query(
    "SELECT 1 FROM fact_reviews WHERE studio_id = $1 AND kind = $2 AND coalesce(field,'') = coalesce($3,'') AND proposed_value = $4 AND status IN ('pending','rejected')",
    [studioId, kind, field, proposed],
  );
  if (dupe.rows.length) return;
  await db.query(
    `INSERT INTO fact_reviews (studio_id, kind, field, current_value, proposed_value, effective_date, url, summary)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [studioId, kind, field, current, proposed, date, url, why.slice(0, 400)],
  );
  done.push(`${kind}${field ? ` (${field})` : ""} held for review`);
}

async function publisherId(db: Db, name: string): Promise<string> {
  const slug = slugify(name);
  const found = await db.query<{ id: string }>("SELECT id FROM publishers WHERE slug = $1 OR lower(name) = lower($2) LIMIT 1", [slug, name]);
  if (found.rows[0]) return found.rows[0].id;
  return (await db.query<{ id: string }>("INSERT INTO publishers (slug, name) VALUES ($1, $2) RETURNING id", [slug, name])).rows[0].id;
}

/**
 * Updates what's already on file. Applied on its own: a new owner, leaders who left, a new era. Held for Aaron:
 * a closure, or a correction to a fact already on file.
 */
async function applyUpdates(
  db: Db,
  studio: { id: string; founded: string | null; location: string | null; owner: string | null },
  found: Found,
  backed: (url: unknown) => url is string,
): Promise<string[]> {
  const done: string[] = [];

  // Owner: move ownership when a cited source names a different parent company.
  const owner = found.owner;
  // Applied on its own only when nothing is on file or the research cites the acquisition itself; any other
  // disagreement (parent vs. label, for example) goes to Aaron as a correction.
  const acquired = (found.events ?? []).some(
    (event) => event.type === "acquisition" && owner?.name && (event.headline ?? "").toLowerCase().includes(owner.name.toLowerCase().split(" ")[0]),
  );
  if (owner?.name && backed(owner.url) && studio.owner && slugify(owner.name) !== slugify(studio.owner) && !acquired) {
    await pendingFact(db, done, studio.id, "correction", "owner", studio.owner, owner.name, isDate(owner.since) ? owner.since : null, owner.url, "A source names a different owner than the one on file.");
  } else if (owner?.name && backed(owner.url) && (!studio.owner || slugify(owner.name) !== slugify(studio.owner))) {
    const pub = await publisherId(db, owner.name);
    const src = await sourceId(db, owner.url, "", `${owner.name} owns the studio`);
    const since = isDate(owner.since) ? owner.since : null;
    await db.query("UPDATE studio_ownership SET end_date = COALESCE(end_date, $2::date, CURRENT_DATE) WHERE studio_id = $1 AND end_date IS NULL AND publisher_id <> $3", [
      studio.id,
      since,
      pub,
    ]);
    const has = await db.query("SELECT 1 FROM studio_ownership WHERE studio_id = $1 AND publisher_id = $2 AND end_date IS NULL", [studio.id, pub]);
    if (!has.rows.length) {
      await db.query("INSERT INTO studio_ownership (studio_id, publisher_id, start_date, source_id) VALUES ($1, $2, $3, $4)", [studio.id, pub, since, src]);
    }
    await db.query("UPDATE studios SET current_owner_id = $2 WHERE id = $1", [studio.id, pub]);
    done.push(`owner now ${owner.name}`);
  }

  // Leaders who left: close their open role here.
  let closed = 0;
  for (const person of (found.departures ?? []).slice(0, 10)) {
    if (!person.name || !backed(person.url)) continue;
    const res = await db.query(
      `UPDATE roles r SET end_date = COALESCE($3::date, CURRENT_DATE)
       FROM people p WHERE p.id = r.person_id AND r.studio_id = $1 AND p.slug = $2 AND r.end_date IS NULL`,
      [studio.id, slugify(person.name), isDate(person.end) ? person.end : null],
    );
    closed += res.rowCount ?? 0;
  }
  if (closed) done.push(`${closed} departures closed out`);

  // New era: end the current one and open the next.
  const era = found.new_era;
  if (era?.name && isDate(era.start) && backed(era.url)) {
    const same = await db.query("SELECT 1 FROM eras WHERE studio_id = $1 AND (lower(name) = lower($2) OR start_date = $3)", [studio.id, era.name, era.start]);
    if (!same.rows.length) {
      await db.query("UPDATE eras SET end_date = $2 WHERE studio_id = $1 AND end_date IS NULL AND start_date < $2", [studio.id, era.start]);
      await db.query("INSERT INTO eras (studio_id, name, start_date) VALUES ($1, $2, $3)", [studio.id, era.name.slice(0, 80), era.start]);
      done.push(`new era "${era.name}"`);
    }
  }

  // Held for Aaron: closure and corrections.
  const pending = (kind: string, field: string | null, current: string | null, proposed: string, date: string | null, url: string, why: string) =>
    pendingFact(db, done, studio.id, kind, field, current, proposed, date, url, why);
  const closure = found.closure;
  if (closure?.closed && backed(closure.url)) {
    await pending("closure", null, "open", "closed", isDate(closure.date) ? closure.date : null, closure.url, "Research says the studio has shut down.");
  }
  for (const fix of (found.corrections ?? []).slice(0, 3)) {
    if (!fix.correct || !backed(fix.url) || !["founded", "location"].includes(fix.field)) continue;
    if (fix.field === "founded" && !isDate(fix.correct)) continue;
    const current = fix.field === "founded" ? studio.founded : studio.location;
    if (current && current.trim().toLowerCase() === fix.correct.trim().toLowerCase()) continue;
    await pending("correction", fix.field, current, fix.correct, null, fix.url, fix.why ?? "A source contradicts what's on file.");
  }
  return done;
}

/** Apply or drop fact reviews Aaron decided in content/fact-reviews.ts. */
export async function applyFactDecisions(db: Db): Promise<{ applied: string[] }> {
  await ensure(db);
  if (REJECTED_FACT_REVIEWS.length) {
    await db.query("UPDATE fact_reviews SET status = 'rejected', decided_at = now() WHERE status = 'pending' AND id::text = ANY($1)", [
      REJECTED_FACT_REVIEWS,
    ]);
  }
  const applied: string[] = [];
  if (!APPROVED_FACT_REVIEWS.length) return { applied };
  const rows = (
    await db.query<{ id: string; studio_id: string; slug: string; name: string; kind: string; field: string | null; current_value: string | null; proposed_value: string; effective_date: string | null; url: string; summary: string | null }>(
      `SELECT f.id, f.studio_id, s.slug, s.name, f.kind, f.field, f.current_value, f.proposed_value, f.effective_date::text, f.url, f.summary
       FROM fact_reviews f JOIN studios s ON s.id = f.studio_id WHERE f.status = 'pending' AND f.id::text = ANY($1)`,
      [APPROVED_FACT_REVIEWS],
    )
  ).rows;
  for (const row of rows) {
    if (row.kind === "closure") {
      const date = row.effective_date ?? new Date().toISOString().slice(0, 10);
      await db.query("UPDATE studios SET closed = $2 WHERE id = $1 AND closed IS NULL", [row.studio_id, date]);
      // Research files the studio's own closure as a "restructure" until this approval: promote that event (so the
      // game's grade sees a shutdown) instead of adding a second one.
      const promoted = await db.query<{ id: string }>(
        `UPDATE events SET type = 'shutdown', date = $2
         WHERE id = (SELECT id FROM events WHERE studio_id = $1 AND type IN ('restructure', 'shutdown')
                       AND date BETWEEN $2::date - 20 AND $2::date + 20 ORDER BY abs(date - $2::date) LIMIT 1)
         RETURNING id`,
        [row.studio_id, date],
      );
      const eventId =
        promoted.rows[0]?.id ??
        (
          await db.query<{ id: string }>(
            `INSERT INTO events (type, studio_id, date, date_precision, headline, status, confidence)
             VALUES ('shutdown', $1, $2, 'day', 'Studio closed', 'confirmed', 0.9) RETURNING id`,
            [row.studio_id, date],
          )
        ).rows[0].id;
      const src = await sourceId(db, row.url, "", "Studio closed");
      await db.query("INSERT INTO event_sources (event_id, source_id) VALUES ($1, $2) ON CONFLICT DO NOTHING", [eventId, src]);
    } else if (row.kind === "correction" && row.field === "founded") {
      await db.query("UPDATE studios SET founded = $2 WHERE id = $1", [row.studio_id, row.proposed_value]);
    } else if (row.kind === "correction" && row.field === "owner") {
      const pub = await publisherId(db, row.proposed_value);
      await db.query("UPDATE studio_ownership SET end_date = COALESCE(end_date, CURRENT_DATE) WHERE studio_id = $1 AND end_date IS NULL AND publisher_id <> $2", [row.studio_id, pub]);
      const has = await db.query("SELECT 1 FROM studio_ownership WHERE studio_id = $1 AND publisher_id = $2 AND end_date IS NULL", [row.studio_id, pub]);
      if (!has.rows.length) {
        await db.query("INSERT INTO studio_ownership (studio_id, publisher_id, start_date, source_id) VALUES ($1, $2, $3, $4)", [
          row.studio_id,
          pub,
          row.effective_date,
          await sourceId(db, row.url, "", `${row.proposed_value} owns the studio`),
        ]);
      }
      await db.query("UPDATE studios SET current_owner_id = $2 WHERE id = $1", [row.studio_id, pub]);
    } else if (row.kind === "correction" && row.field === "location") {
      await db.query("UPDATE studios SET location = $2 WHERE id = $1", [row.studio_id, row.proposed_value]);
    }
    await db.query("UPDATE fact_reviews SET status = 'approved', decided_at = now() WHERE id = $1", [row.id]);
    if (row.kind === "correction") {
      const label = row.field === "founded" ? "founding date" : row.field ?? "record";
      await logCorrection(db, {
        ref: `fact:${row.id}`,
        entity: row.name,
        what: `${row.name}'s ${label} was listed as ${row.current_value ?? "blank"}. It's now ${row.proposed_value}.`,
        reason: `${(row.summary ?? "A source contradicted what we had on file.").slice(0, 300)} Source: ${row.url}`,
        link: `/studios/${row.slug}`,
      });
    }
    applied.push(`${row.slug}: ${row.kind}${row.field ? ` ${row.field}` : ""} → ${row.proposed_value}`);
  }
  return { applied };
}
