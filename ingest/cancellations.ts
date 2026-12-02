import type { QueryResult, QueryResultRow } from "pg";

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

/** Phases of a game that has not shipped yet. */
export const UNRELEASED = ["announced", "in_development", "final_year", "launch_window"];

/**
 * A closed studio can't ship its unreleased games, so they are marked cancelled.
 * Scores and history are kept; pages show a Cancelled stamp linked to the closure highlight.
 * Runs every ingest, so a closure from the news or a hand edit both carry down to the games.
 */
export async function cancelGamesOfClosedStudios(db: Db): Promise<string[]> {
  const result = await db.query<{ slug: string }>(
    `UPDATE games g SET phase = 'cancelled'
     FROM studios s
     WHERE s.id = g.studio_id AND s.closed IS NOT NULL
       AND g.phase = ANY($1::text[])
       AND (g.release_date IS NULL OR g.release_date > s.closed)
     RETURNING g.slug`,
    [UNRELEASED],
  );
  return result.rows.map((row) => row.slug);
}
