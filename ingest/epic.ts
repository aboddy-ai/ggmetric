import type { QueryResult, QueryResultRow } from "pg";
import { EPIC_FEED_URL, parseEpicFeed } from "../lib/epic";
import { normalize } from "./text";

/**
 * Epic free games sync. Rides along with the hourly job, like Game Pass. It reads Epic's public promotions feed at
 * most every 6 hours, and right away once a giveaway has ended (Thursdays, 8 AM Pacific), so the new game shows up
 * within the hour. Each giveaway is matched to a GGMetric game by title so we can show our grade next to it.
 */

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

const SYNC_EVERY_HOURS = 6;

export const ENSURE_EPIC = [
  `CREATE TABLE IF NOT EXISTS epic_free (
    offer_id text NOT NULL,
    start_at timestamptz NOT NULL,
    end_at timestamptz NOT NULL,
    title text NOT NULL,
    page_slug text,
    image text,
    original_cents integer NOT NULL DEFAULT 0,
    mystery boolean NOT NULL DEFAULT false,
    game_id uuid,
    first_seen timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (offer_id, start_at)
  )`,
  `CREATE TABLE IF NOT EXISTS epic_clicks (
    page_slug text NOT NULL,
    day date NOT NULL,
    clicks integer NOT NULL DEFAULT 0,
    PRIMARY KEY (page_slug, day)
  )`,
];

export type EpicSummary = { ok: boolean; skipped?: boolean; promos?: number; linked?: number; error?: string };

/** Match a giveaway to a game we track: same title once trademark marks and punctuation are dropped. */
export function matchTitle(title: string, games: { id: string; title: string }[]): string | null {
  const key = normalize(title.replace(/[™®©]/g, ""));
  if (!key) return null;
  const exact = games.find((game) => normalize(game.title) === key);
  return exact?.id ?? null;
}

export async function runEpicSync(
  db: Db,
  now = new Date(),
  options: { force?: boolean; fetchFeed?: () => Promise<unknown> } = {},
): Promise<EpicSummary> {
  for (const statement of ENSURE_EPIC) await db.query(statement);
  if (!options.force) {
    const state = await db.query<{ last: string | null; flipped: boolean }>(
      `SELECT max(updated_at)::text AS last,
              EXISTS (SELECT 1 FROM epic_free WHERE end_at <= now() AND updated_at < end_at) AS flipped
       FROM epic_free`,
    );
    const last = state.rows[0]?.last ? new Date(state.rows[0].last) : null;
    const fresh = last && now.getTime() - last.getTime() < SYNC_EVERY_HOURS * 3_600_000;
    if (fresh && !state.rows[0]?.flipped) return { ok: true, skipped: true };
  }
  const json = options.fetchFeed
    ? await options.fetchFeed()
    : await fetch(EPIC_FEED_URL, { signal: AbortSignal.timeout(15_000), headers: { accept: "application/json" } }).then((response) => {
        if (!response.ok) throw new Error(`Epic feed ${response.status}`);
        return response.json();
      });
  const promos = parseEpicFeed(json);
  if (promos.length === 0) return { ok: false, error: "Epic feed had no free games" };
  const games = (await db.query<{ id: string; title: string }>(`SELECT id::text, title FROM games`)).rows;
  let linked = 0;
  for (const promo of promos) {
    const gameId = promo.mystery ? null : matchTitle(promo.title, games);
    if (gameId) linked += 1;
    await db.query(
      `INSERT INTO epic_free (offer_id, start_at, end_at, title, page_slug, image, original_cents, mystery, game_id, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now())
       ON CONFLICT (offer_id, start_at) DO UPDATE SET
         end_at = EXCLUDED.end_at, title = EXCLUDED.title, page_slug = EXCLUDED.page_slug, image = EXCLUDED.image,
         original_cents = GREATEST(epic_free.original_cents, EXCLUDED.original_cents), mystery = EXCLUDED.mystery,
         game_id = COALESCE(EXCLUDED.game_id, epic_free.game_id), updated_at = now()`,
      [promo.offerId, promo.startAt, promo.endAt, promo.title, promo.pageSlug, promo.image, promo.originalCents, promo.mystery, gameId],
    );
  }
  // Touch every row so the "ended since last sync" check resets.
  await db.query(`UPDATE epic_free SET updated_at = now() WHERE end_at <= now() AND updated_at < end_at`);
  return { ok: true, promos: promos.length, linked };
}
