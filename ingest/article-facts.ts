import type { QueryResult, QueryResultRow } from "pg";
import {
  HELD_FACT_TYPES,
  type Article,
  type ArticleFact,
} from "../lib/articles";
import { eventTypeFor } from "./types";

/**
 * Articles to data: every fact an article lists becomes a highlight (an event) on its game or studio, backed by the
 * article's own cited sources, or links to the highlight that's already there. The article then shows as the
 * highlight's "Read More". Shutdowns and cancellations wait for Aaron's OK (APPROVED_FACT_REVIEWS, key
 * article:<slug>:<fact id>) because they change what the site says the studio or game is.
 */

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ) => Promise<QueryResult<T>>;
};

export const ENSURE_ARTICLE_FACTS = `CREATE TABLE IF NOT EXISTS article_fact_events (
  article_slug text NOT NULL,
  fact_id text NOT NULL,
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  created boolean NOT NULL DEFAULT false,
  linked_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (article_slug, fact_id)
)`;

export const factKey = (slug: string, fact: ArticleFact) =>
  `article:${slug}:${fact.id}`;

/** Problems with an article's facts (unknown source, no target, bad date). Empty means it's usable. */
export function factProblems(article: Article): string[] {
  const urls = new Set(article.sources.map((s) => s.url));
  const ids = new Set<string>();
  const problems: string[] = [];
  for (const fact of article.facts ?? []) {
    const at = `${article.slug} fact "${fact.id}"`;
    if (ids.has(fact.id)) problems.push(`${at}: duplicate id`);
    ids.add(fact.id);
    if (!fact.game && !fact.studio)
      problems.push(`${at}: needs a game or studio`);
    if (fact.game && !article.gameSlugs.includes(fact.game))
      problems.push(`${at}: game ${fact.game} isn't in gameSlugs`);
    if (fact.studio && !article.studioSlugs.includes(fact.studio))
      problems.push(`${at}: studio ${fact.studio} isn't in studioSlugs`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fact.date))
      problems.push(`${at}: date must be YYYY-MM-DD`);
    if (!fact.sources.length) problems.push(`${at}: needs at least one source`);
    for (const url of fact.sources)
      if (!urls.has(url))
        problems.push(`${at}: source ${url} isn't in the article's sources`);
  }
  return problems;
}

export type ArticleFactSummary = {
  linked: string[];
  created: string[];
  held: string[];
  skipped: string[];
};

async function sourceFor(
  db: Db,
  url: string,
  title: string,
  published: string,
): Promise<string> {
  const found = await db.query<{ id: string }>(
    "SELECT id FROM sources WHERE url = $1 LIMIT 1",
    [url],
  );
  if (found.rows[0]) return found.rows[0].id;
  let outlet = "";
  try {
    outlet = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    outlet = "";
  }
  return (
    await db.query<{ id: string }>(
      `INSERT INTO sources (url, outlet, title, published_at, fetched_at, kind) VALUES ($1, $2, $3, $4::date, now(), 'news') RETURNING id`,
      [url, outlet, title.slice(0, 300), published],
    )
  ).rows[0].id;
}

/** Turns article facts into highlights. Safe to run every hour: facts already linked are skipped. */
export async function syncArticleFacts(
  db: Db,
  articles: Article[],
  approved: string[],
): Promise<ArticleFactSummary> {
  await db.query(ENSURE_ARTICLE_FACTS);
  const summary: ArticleFactSummary = {
    linked: [],
    created: [],
    held: [],
    skipped: [],
  };
  const done = new Set(
    (
      await db.query<{ k: string }>(
        "SELECT article_slug || ':' || fact_id AS k FROM article_fact_events",
      )
    ).rows.map((r) => r.k),
  );
  const ok = new Set(approved);
  for (const article of articles) {
    if (!article.facts?.length) continue;
    if (factProblems(article).length) {
      summary.skipped.push(article.slug);
      continue;
    }
    for (const fact of article.facts) {
      const label = `${article.slug}/${fact.id}`;
      if (done.has(`${article.slug}:${fact.id}`)) continue;
      const game = fact.game
        ? (
            await db.query<{ id: string; studio_id: string | null }>(
              "SELECT id, studio_id FROM games WHERE slug = $1",
              [fact.game],
            )
          ).rows[0]
        : undefined;
      const studioId = fact.studio
        ? ((
            await db.query<{ id: string }>(
              "SELECT id FROM studios WHERE slug = $1",
              [fact.studio],
            )
          ).rows[0]?.id ?? null)
        : (game?.studio_id ?? null);
      if ((fact.game && !game) || (fact.studio && !studioId)) {
        summary.skipped.push(`${label} (not in the database yet)`);
        continue;
      }
      // Same kind of highlight on the same game (or studio) within a week: that's this fact, so link it.
      const existing = (
        await db.query<{ id: string }>(
          `SELECT id FROM events
           WHERE type = $1 AND date BETWEEN $2::date - 7 AND $2::date + 7
             AND (($3::uuid IS NOT NULL AND game_id = $3::uuid) OR ($3::uuid IS NULL AND game_id IS NULL AND studio_id = $4::uuid))
           ORDER BY abs(date - $2::date) LIMIT 1`,
          [fact.type, fact.date, game?.id ?? null, studioId],
        )
      ).rows[0];
      let eventId = existing?.id;
      // A new closure or cancellation changes what the site says the studio or game is: Aaron OKs it first.
      // Linking one that's already on file changes nothing, so that goes ahead.
      if (
        !eventId &&
        HELD_FACT_TYPES.includes(fact.type) &&
        !ok.has(factKey(article.slug, fact))
      ) {
        summary.held.push(label);
        continue;
      }
      if (!eventId) {
        eventId = (
          await db.query<{ id: string }>(
            `INSERT INTO events (type, game_id, studio_id, date, date_precision, headline, summary, status, confidence)
             VALUES ($1, $2, $3, $4, $5, $6, $7, 'confirmed', 0.9) RETURNING id`,
            [
              eventTypeFor(fact.type, fact.headline),
              game?.id ?? null,
              studioId,
              fact.date,
              fact.datePrecision ?? "day",
              fact.headline.slice(0, 200),
              fact.summary?.slice(0, 600) ?? null,
            ],
          )
        ).rows[0].id;
      }
      const titles = new Map(article.sources.map((s) => [s.url, s.title]));
      for (const url of fact.sources) {
        const src = await sourceFor(
          db,
          url,
          titles.get(url) ?? fact.headline,
          article.published,
        );
        await db.query(
          "INSERT INTO event_sources (event_id, source_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
          [eventId, src],
        );
      }
      await db.query(
        `INSERT INTO article_fact_events (article_slug, fact_id, event_id, created) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING`,
        [article.slug, fact.id, eventId, !existing],
      );
      (existing ? summary.linked : summary.created).push(label);
    }
  }
  return summary;
}

/** Highlight id → the article that covers it, for "Read More" links. */
export async function articleForHighlights(
  db: Db,
): Promise<Map<string, string>> {
  await db.query(ENSURE_ARTICLE_FACTS);
  const rows = (
    await db.query<{ event_id: string; article_slug: string }>(
      "SELECT event_id::text, article_slug FROM article_fact_events",
    )
  ).rows;
  return new Map(rows.map((row) => [row.event_id, row.article_slug]));
}
