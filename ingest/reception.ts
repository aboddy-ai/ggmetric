import type { QueryResult, QueryResultRow } from "pg";
import { LOCK_AFTER_DAYS } from "../lib/scoring";
import { igdbBackfillGames, recordCheck } from "./backfill";
import { igdbClient, twitchToken } from "./igdb";

/**
 * Reception for released games inside the grading window (and a little after), from IGDB:
 * - player_rating / player_ratings: IGDB's player score and how many ratings it rests on. This is the player side
 *   for games that aren't on Steam (console exclusives).
 * - critic_avg: IGDB's critic aggregate, only when OpenCritic has no score on file.
 * Runs with the 3-day ingest. Steam reviews and player counts come hourly from the Steam relay.
 */

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ) => Promise<QueryResult<T>>;
};

export const ENSURE_RECEPTION_METRICS = `DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'metrics'::regclass AND contype = 'c' AND pg_get_constraintdef(oid) LIKE '%owner_review_count%'
  ) THEN
    ALTER TABLE metrics DROP CONSTRAINT IF EXISTS metrics_metric_check;
    ALTER TABLE metrics ADD CONSTRAINT metrics_metric_check CHECK (metric IN (
      'steam_peak', 'owner_review_pct', 'critic_avg', 'units_sold', 'twitch_viewers', 'yt_views', 'followers',
      'player_rating', 'player_ratings', 'critic_reviews', 'owner_review_count'
    ));
  END IF;
END $$`;

export type ReceptionSummary = {
  ok: boolean;
  error?: string;
  checked: number;
  updated: string[];
};

type IgdbRating = {
  id: number;
  rating?: number;
  rating_count?: number;
  aggregated_rating?: number;
  aggregated_rating_count?: number;
};

async function igdbSource(
  db: Db,
  igdbId: number,
  title: string,
): Promise<string> {
  const url = `https://www.igdb.com/games/${igdbId}`;
  const found = await db.query<{ id: string }>(
    "SELECT id FROM sources WHERE url = $1 LIMIT 1",
    [url],
  );
  if (found.rows[0]) return found.rows[0].id;
  return (
    await db.query<{ id: string }>(
      `INSERT INTO sources (url, outlet, title, published_at, fetched_at, kind) VALUES ($1, 'IGDB', $2, now(), now(), 'api') RETURNING id`,
      [url, `${title} on IGDB`],
    )
  ).rows[0].id;
}

/** Adds today's value unless the latest stored value is the same. */
async function saveMetric(
  db: Db,
  gameId: string,
  metric: string,
  value: number,
  today: string,
  sourceId: string,
): Promise<boolean> {
  const latest = await db.query<{ value: string; as_of: string | null }>(
    `SELECT value::text, as_of::text FROM metrics WHERE game_id = $1 AND metric = $2 ORDER BY as_of DESC NULLS LAST LIMIT 1`,
    [gameId, metric],
  );
  if (latest.rows[0] && Number(latest.rows[0].value) === value) return false;
  if (latest.rows[0]?.as_of === today) {
    await db.query(
      `UPDATE metrics SET value = $3 WHERE game_id = $1 AND metric = $2 AND as_of = $4::date`,
      [gameId, metric, value, today],
    );
    return true;
  }
  await db.query(
    `INSERT INTO metrics (game_id, metric, value, as_of, source_id) VALUES ($1, $2, $3, $4::date, $5)`,
    [gameId, metric, value, today, sourceId],
  );
  return true;
}

export async function runReceptionPass(
  db: Db,
  today: string,
): Promise<ReceptionSummary> {
  const summary: ReceptionSummary = { ok: true, checked: 0, updated: [] };
  await db.query(ENSURE_RECEPTION_METRICS);
  const clientId = process.env.TWITCH_CLIENT_ID;
  const secret = process.env.TWITCH_CLIENT_SECRET;
  if (!clientId || !secret)
    return {
      ...summary,
      ok: false,
      error: "TWITCH_CLIENT_ID / TWITCH_CLIENT_SECRET unset",
    };

  const games = (
    await db.query<{
      id: string;
      title: string;
      igdb_id: number;
      has_oc: boolean;
    }>(
      `SELECT g.id, g.title, g.igdb_id,
              EXISTS (
                SELECT 1 FROM metrics m JOIN sources s ON s.id = m.source_id
                WHERE m.game_id = g.id AND m.metric = 'critic_avg' AND s.outlet = 'OpenCritic'
              ) AS has_oc
       FROM (SELECT * FROM games WHERE NOT is_dlc) g
       WHERE g.igdb_id IS NOT NULL AND g.phase IN ('post_launch', 'locked')
         AND g.release_date <= $1::date AND g.release_date >= $1::date - ${LOCK_AFTER_DAYS + 30}
       ORDER BY g.release_date DESC LIMIT 200`,
      [today],
    )
  ).rows;
  // Backfill: older released games still missing a critic or player rating (tried at most 3 times each).
  const older = await igdbBackfillGames(db, today, 100);
  if (!games.length && !older.length) return summary;

  const igdb = igdbClient(clientId, await twitchToken(clientId, secret));
  await applyIgdb(db, igdb, games, today, summary, false);
  await applyIgdb(db, igdb, older, today, summary, true);
  return summary;
}

async function applyIgdb(
  db: Db,
  igdb: ReturnType<typeof igdbClient>,
  games: { id: string; title: string; igdb_id: number; has_oc: boolean }[],
  today: string,
  summary: ReceptionSummary,
  backfill: boolean,
) {
  for (let i = 0; i < games.length; i += 100) {
    const batch = games.slice(i, i + 100);
    const rows = await igdb<IgdbRating>(
      "games",
      `fields id,rating,rating_count,aggregated_rating,aggregated_rating_count; where id = (${batch.map((g) => g.igdb_id).join(",")}); limit 100;`,
    );
    const byId = new Map(rows.map((row) => [row.id, row]));
    for (const game of batch) {
      summary.checked += 1;
      const row = byId.get(Number(game.igdb_id));
      if (!row) {
        if (backfill)
          await recordCheck(db, game.id, "igdb", false, "not on IGDB");
        continue;
      }
      const source = await igdbSource(db, Number(game.igdb_id), game.title);
      const changed: string[] = [];
      if (row.rating != null && (row.rating_count ?? 0) > 0) {
        if (
          await saveMetric(
            db,
            game.id,
            "player_rating",
            Math.round(row.rating * 10) / 10,
            today,
            source,
          )
        )
          changed.push("players");
        await saveMetric(
          db,
          game.id,
          "player_ratings",
          row.rating_count ?? 0,
          today,
          source,
        );
      }
      if (
        !game.has_oc &&
        row.aggregated_rating != null &&
        (row.aggregated_rating_count ?? 0) >= 3
      ) {
        if (
          await saveMetric(
            db,
            game.id,
            "critic_avg",
            Math.round(row.aggregated_rating * 10) / 10,
            today,
            source,
          )
        )
          changed.push("critics");
        await saveMetric(
          db,
          game.id,
          "critic_reviews",
          row.aggregated_rating_count ?? 0,
          today,
          source,
        );
      }
      if (changed.length)
        summary.updated.push(
          `${backfill ? "backfill " : ""}${game.title}: ${changed.join(", ")}`,
        );
      if (backfill) {
        const found = row.rating != null || row.aggregated_rating != null;
        await recordCheck(
          db,
          game.id,
          "igdb",
          found,
          found ? null : "no IGDB critic or player rating yet",
        );
      }
    }
  }
}
