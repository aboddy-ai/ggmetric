import type { QueryResult, QueryResultRow } from "pg";
import { TRACKED_STUDIOS } from "./extract";
import { ENSURE_TRACKED } from "./igdb";

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

/** The hand-picked studios plus any the buzz check added (studios.tracked), minus closed ones. */
export async function trackedStudios(db: Db): Promise<string[]> {
  for (const sql of ENSURE_TRACKED) await db.query(sql);
  const added = await db.query<{ slug: string }>(
    "SELECT slug FROM studios WHERE tracked AND closed IS NULL ORDER BY slug",
  );
  return [...new Set<string>([...TRACKED_STUDIOS, ...added.rows.map((row) => row.slug)])];
}
