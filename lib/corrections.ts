import type { QueryResult, QueryResultRow } from "pg";

/**
 * The public Corrections Log (/methodology#corrections). Anything a reader could have seen that we got wrong and fixed
 * gets a row: scores and calls, dates, studio status, sales and other facts. Rows are never edited or removed.
 * `ref` keeps each fix to one row, so the hourly run can re-sync the log safely.
 */

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ) => Promise<QueryResult<T>>;
};

export const ENSURE_CORRECTIONS = [
  "ALTER TABLE corrections ADD COLUMN IF NOT EXISTS ref text",
  "ALTER TABLE corrections ADD COLUMN IF NOT EXISTS link text",
  "CREATE UNIQUE INDEX IF NOT EXISTS corrections_ref_idx ON corrections (ref)",
];

export type Correction = {
  /** Stable id for this fix, e.g. "2026-12-11:hindsight-calls". */
  ref: string;
  /** Day the fix went live (YYYY-MM-DD). Defaults to now. */
  date?: string;
  /** What it's about: a game, studio or "Site-wide". */
  entity: string;
  /** What was wrong and what it says now. */
  what: string;
  /** Why it was wrong / how we found it. */
  reason: string;
  /** Page where the fixed item lives. */
  link?: string;
  snapshotId?: string;
};

export async function logCorrection(db: Db, fix: Correction): Promise<void> {
  await db.query(
    `INSERT INTO corrections (ref, entity, what_changed, reason, link, snapshot_id, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7::timestamptz, now()))
     ON CONFLICT (ref) DO NOTHING`,
    [
      fix.ref,
      fix.entity,
      fix.what,
      fix.reason,
      fix.link ?? null,
      fix.snapshotId ?? null,
      fix.date ? `${fix.date}T12:00:00Z` : null,
    ],
  );
}

/** Makes sure every hand-made fix listed in content/corrections.ts is in the log. */
export async function syncCorrections(
  db: Db,
  fixes: Correction[],
): Promise<number> {
  for (const sql of ENSURE_CORRECTIONS) await db.query(sql);
  for (const fix of fixes) await logCorrection(db, fix);
  return fixes.length;
}
