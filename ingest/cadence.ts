import type { QueryResult, QueryResultRow } from "pg";

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ) => Promise<QueryResult<T>>;
};

/**
 * Adaptive pull cadence. The Cloudflare cron fires daily at 09:00 UTC. The full gather-and-rate pass runs:
 * - daily while there is a backlog it alone clears (games to grade, games to link on IGDB, upcoming games with no
 *   score), as long as that backlog is still shrinking, so one stuck game can't keep it daily forever;
 * - otherwise every 3 days, as before.
 * Per-pass caps are unchanged, so each pass stays inside the API limits (GNews 100/day, OpenCritic 25 searches and
 * 200 requests/day, Claude spend caps).
 */

export const QUIET_DAYS = 3;

export type Backlog = { toGrade: number; toLink: number; unscored: number };

export function backlogTotal(backlog: Backlog): number {
  return backlog.toGrade + backlog.toLink + backlog.unscored;
}

/** Run today? `previous` is the backlog total recorded at the last pass (null when unknown). */
export function shouldRun(input: {
  daysSinceLast: number | null;
  backlog: Backlog;
  previous: number | null;
}): {
  run: boolean;
  mode: "daily" | "quiet";
} {
  const total = backlogTotal(input.backlog);
  const shrinking = input.previous === null || total < input.previous;
  const daily = total > 0 && shrinking;
  if (input.daysSinceLast === null)
    return { run: true, mode: daily ? "daily" : "quiet" };
  if (daily) return { run: input.daysSinceLast >= 0.75, mode: "daily" };
  return { run: input.daysSinceLast >= QUIET_DAYS - 0.25, mode: "quiet" };
}

export async function measureBacklog(db: Db, today: string): Promise<Backlog> {
  await db.query(
    "ALTER TABLE games ADD COLUMN IF NOT EXISTS lock_tried_at timestamptz",
  );
  const row = (
    await db.query<{ to_grade: number; to_link: number; unscored: number }>(
      `SELECT
         (SELECT count(*)::int FROM (SELECT * FROM games WHERE NOT is_dlc) g WHERE g.phase = 'post_launch' AND g.release_date <= $1::date - 30
            AND NOT EXISTS (SELECT 1 FROM score_snapshots s WHERE s.game_id = g.id AND s.kind = 'lock')
            AND (g.lock_tried_at IS NULL OR g.lock_tried_at < now() - interval '3 days')) AS to_grade,
         (SELECT count(*)::int FROM games WHERE igdb_id IS NULL AND phase NOT IN ('locked', 'cancelled')
            AND (igdb_tried_at IS NULL OR igdb_tried_at < now() - interval '30 days')) AS to_link,
         (SELECT count(*)::int FROM (SELECT * FROM games WHERE NOT is_dlc) g WHERE g.phase NOT IN ('locked', 'cancelled')
            AND (g.phase = 'post_launch' OR g.release_date IS NULL OR g.release_date > $1::date)
            AND NOT EXISTS (SELECT 1 FROM score_snapshots s JOIN signal_scores sig ON sig.snapshot_id = s.id WHERE s.game_id = g.id)) AS unscored`,
      [today],
    )
  ).rows[0];
  return {
    toGrade: row?.to_grade ?? 0,
    toLink: row?.to_link ?? 0,
    unscored: row?.unscored ?? 0,
  };
}

const ENSURE = [
  `CREATE TABLE IF NOT EXISTS ingest_cadence (
     id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
     mode text NOT NULL,
     backlog integer,
     next_run_at timestamptz NOT NULL,
     updated_at timestamptz NOT NULL DEFAULT now()
   )`,
];

/** Decide whether today's cron runs the pass, and record the mode and the next expected pass for the data page. */
export async function decideCadence(
  db: Db,
  now: Date,
): Promise<{ run: boolean; mode: string; backlog: Backlog }> {
  for (const sql of ENSURE) await db.query(sql);
  const today = now.toISOString().slice(0, 10);
  const backlog = await measureBacklog(db, today);
  const last = (
    await db.query<{ finished_at: string | null }>(
      "SELECT max(finished_at)::text AS finished_at FROM ingest_runs",
    )
  ).rows[0]?.finished_at;
  const prev =
    (
      await db.query<{ backlog: number | null }>(
        "SELECT backlog FROM ingest_cadence WHERE id = 1",
      )
    ).rows[0]?.backlog ?? null;
  const daysSinceLast = last
    ? (now.getTime() - Date.parse(last)) / 86_400_000
    : null;
  const decision = shouldRun({ daysSinceLast, backlog, previous: prev });
  const nextDays =
    decision.mode === "daily"
      ? 1
      : decision.run
        ? QUIET_DAYS
        : Math.max(1, Math.ceil(QUIET_DAYS - (daysSinceLast ?? 0)));
  const next = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() + nextDays,
      9,
    ),
  );
  await db.query(
    `INSERT INTO ingest_cadence (id, mode, backlog, next_run_at, updated_at) VALUES (1, $1, $2, $3, now())
     ON CONFLICT (id) DO UPDATE SET mode = EXCLUDED.mode, next_run_at = EXCLUDED.next_run_at, updated_at = now(),
       backlog = CASE WHEN $4 THEN EXCLUDED.backlog ELSE ingest_cadence.backlog END`,
    [decision.mode, backlogTotal(backlog), next, decision.run],
  );
  return { ...decision, backlog };
}
