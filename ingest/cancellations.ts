import type { QueryResult, QueryResultRow } from "pg";

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ) => Promise<QueryResult<T>>;
};

/** Phases of a game that has not shipped yet. */
export const UNRELEASED = [
  "announced",
  "in_development",
  "final_year",
  "launch_window",
];

export const ENSURE_CANCEL_REASON = `ALTER TABLE games ADD COLUMN IF NOT EXISTS cancel_reason text`;

/**
 * A closed studio can't ship its unreleased games, so they are marked cancelled.
 * Scores and history are kept; pages show a Cancelled stamp linked to the closure highlight.
 * Runs every ingest, so a closure from the news or a hand edit both carry down to the games.
 */
export async function cancelGamesOfClosedStudios(db: Db): Promise<string[]> {
  const result = await db.query<{ slug: string }>(
    `UPDATE games g SET phase = 'cancelled', cancel_reason = 'studio_closed'
     FROM studios s
     WHERE s.id = g.studio_id AND s.closed IS NOT NULL
       AND g.phase = ANY($1::text[])
       AND (g.release_date IS NULL OR g.release_date > s.closed)
       AND NOT EXISTS (
         SELECT 1 FROM events e
         WHERE e.game_id = g.id AND e.type = 'revival' AND e.status = 'confirmed'
           AND (e.date IS NULL OR e.date >= s.closed)
       )
     RETURNING g.slug`,
    [UNRELEASED],
  );
  return result.rows.map((row) => row.slug);
}

/**
 * A confirmed cancellation event already on file cancels an unreleased game, even when the game was
 * added after the news broke (the news sweep only acts on clusters it sees in the same run).
 * A later confirmed revival keeps the game open.
 */
export async function cancelGamesWithCancellationEvents(
  db: Db,
): Promise<string[]> {
  const result = await db.query<{ slug: string }>(
    `UPDATE games g SET phase = 'cancelled', cancel_reason = 'news'
     WHERE g.phase = ANY($1::text[])
       AND EXISTS (
         SELECT 1 FROM events c
         WHERE c.game_id = g.id AND c.type = 'cancellation' AND c.status = 'confirmed'
           AND NOT EXISTS (
             SELECT 1 FROM events r
             WHERE r.game_id = g.id AND r.type = 'revival' AND r.status = 'confirmed'
               AND (r.date IS NULL OR c.date IS NULL OR r.date >= c.date)
           )
       )
     RETURNING g.slug`,
    [UNRELEASED],
  );
  return result.rows.map((row) => row.slug);
}

/**
 * Games cancelled only because their studio closed come back when the studio is reopened (closed cleared).
 * Games cancelled by news come back through a confirmed revival event (see markConfirmedClosures).
 * The lifecycle pass then moves them to the right phase from their release date.
 */
export async function reviveGamesOfReopenedStudios(db: Db): Promise<string[]> {
  const result = await db.query<{ slug: string }>(
    `UPDATE games g SET phase = 'in_development', cancel_reason = NULL
     FROM studios s
     WHERE s.id = g.studio_id AND s.closed IS NULL
       AND g.phase = 'cancelled' AND g.cancel_reason = 'studio_closed'
     RETURNING g.slug`,
  );
  return result.rows.map((row) => row.slug);
}
