import type { QueryResult, QueryResultRow } from "pg";
import { CURRENT_WEIGHT_VERSION, WEIGHT_VERSIONS } from "../lib/scoring";

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

/** Adds the current weight version row once, so snapshots filed under it point at a real, published version. */
export async function ensureCurrentWeightVersion(db: Db): Promise<void> {
  const version = WEIGHT_VERSIONS.find((row) => row.id === CURRENT_WEIGHT_VERSION);
  if (!version) return;
  await db.query(
    `INSERT INTO weight_versions (id, effective_date, weights, note) VALUES ($1, $2, $3, $4) ON CONFLICT (id) DO NOTHING`,
    [version.id, version.effectiveDate, JSON.stringify(version.weights), version.note],
  );
}
