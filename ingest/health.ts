import type { QueryResult, QueryResultRow } from "pg";

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

/** How long without a finished run before it counts as stale (the cadence is 3 days). */
const STALE_DAYS = 4;

export const ENSURE_INGEST_RESULTS = `CREATE TABLE IF NOT EXISTS ingest_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  finished_at timestamptz NOT NULL DEFAULT now(),
  ok boolean NOT NULL,
  summary jsonb NOT NULL
)`;

type Pass = { ok?: boolean; error?: string } | undefined;
type Feed = { outlet: string; ok: boolean; error?: string };

/** A short, storable summary of one run: what failed, not the whole result. */
export function summarizeForHealth(result: unknown, error?: string) {
  if (error) return { ok: false, problems: [`Ingest crashed: ${error}`], details: {} };
  const r = (result ?? {}) as {
    fetchedItems?: number;
    feeds?: Feed[];
    verification?: { claude?: string; error?: string };
    igdb?: Pass;
    opencritic?: Pass;
    baselines?: Pass;
    lifecycle?: Pass & { lockFailed?: string[] };
    dossiers?: Pass;
    sentiment?: Pass;
    reception?: Pass;
  };
  const problems: string[] = [];
  if (!r.fetchedItems) problems.push("No headlines were collected.");
  const gnews = (r.feeds ?? []).filter((feed) => /gnews/i.test(feed.outlet));
  if (gnews.length && gnews.every((feed) => !feed.ok)) problems.push(`GNews failed: ${gnews[0]?.error ?? "every search failed"}`);
  const relay = (r.feeds ?? []).filter((feed) => /relay/i.test(feed.outlet));
  if (relay.some((feed) => !feed.ok && /no relay run|relay read failed/i.test(feed.error ?? ""))) {
    problems.push(`News relay: ${relay.find((feed) => !feed.ok)?.error}`);
  }
  if (r.verification?.claude === "error") problems.push(`Claude news check failed: ${r.verification.error ?? ""}`);
  for (const [name, pass] of Object.entries({
    IGDB: r.igdb,
    OpenCritic: r.opencritic,
    "Starting scores": r.baselines,
    Lifecycle: r.lifecycle,
    "Studio dossiers": r.dossiers,
    "YouTube sentiment": r.sentiment,
    "IGDB reception": r.reception,
  })) {
    if (pass && pass.ok === false) problems.push(`${name} failed: ${pass.error ?? "unknown error"}`);
  }
  // What the automatic steps did, kept for the data-health page and for debugging.
  const all = result as Record<string, unknown>;
  const details = {
    igdb: all.igdb,
    baselines: all.baselines,
    rechecks: all.rechecks,
    cancelled: all.cancelled,
    revived: all.revived,
    dossiers: all.dossiers,
    studioScores: all.studioScores,
    discord: all.discord,
    sentiment: all.sentiment,
    reception: all.reception,
    indexNow: all.indexNow,
    lifecycle: all.lifecycle,
  };
  return { ok: problems.length === 0, problems, details };
}

export async function recordIngestResult(db: Db, result: unknown, error?: string): Promise<void> {
  const summary = summarizeForHealth(result, error);
  await db.query(ENSURE_INGEST_RESULTS);
  await db.query("INSERT INTO ingest_results (ok, summary) VALUES ($1, $2)", [summary.ok, JSON.stringify(summary)]);
}

/** Problems a person should hear about. Empty means healthy. */
export async function healthProblems(db: Db, now = new Date()): Promise<{ problems: string[]; lastRun: string | null }> {
  await db.query(ENSURE_INGEST_RESULTS);
  const last = (
    await db.query<{ finished_at: string; summary: { problems?: string[] } }>(
      "SELECT finished_at::text, summary FROM ingest_results ORDER BY finished_at DESC LIMIT 1",
    )
  ).rows[0];
  const problems: string[] = [];
  if (!last) {
    // Before the first run that records results, fall back to the run log.
    const runs = await db
      .query<{ at: string | null }>("SELECT max(finished_at)::text AS at FROM ingest_runs")
      .catch(() => ({ rows: [{ at: null }] }));
    const at = runs.rows[0]?.at;
    if (!at) problems.push("No ingest run has been recorded yet.");
    else if ((now.getTime() - Date.parse(at)) / 86_400_000 > STALE_DAYS) {
      problems.push(`The last ingest run finished ${Math.floor((now.getTime() - Date.parse(at)) / 86_400_000)} days ago.`);
    }
  } else {
    const ageDays = (now.getTime() - Date.parse(last.finished_at)) / 86_400_000;
    if (ageDays > STALE_DAYS) problems.push(`The last ingest run finished ${Math.floor(ageDays)} days ago.`);
    problems.push(...(last.summary.problems ?? []));
  }
  // The hourly Steam job: once it has reported at least once, 6 hours of silence is a problem.
  const steam = await db
    .query<{ at: string | null }>("SELECT max(received_at)::text AS at FROM steam_runs")
    .catch(() => ({ rows: [{ at: null }] }));
  const steamAt = steam.rows[0]?.at;
  // The daily Game Pass check: once it has worked, two days without a good check is a problem.
  const gamePass = await db
    .query<{ at: string | null }>("SELECT max(ran_at)::text AS at FROM gp_sync WHERE ok")
    .catch(() => ({ rows: [{ at: null }] }));
  const gamePassAt = gamePass.rows[0]?.at;
  if (gamePassAt && (now.getTime() - Date.parse(gamePassAt)) / 3_600_000 > 48) {
    problems.push("The daily Game Pass check has not succeeded in over 2 days.");
  }
  const psPlus = await db
    .query<{ at: string | null }>("SELECT max(ran_at)::text AS at FROM ps_sync WHERE ok")
    .catch(() => ({ rows: [{ at: null }] }));
  const psPlusAt = psPlus.rows[0]?.at;
  if (psPlusAt && (now.getTime() - Date.parse(psPlusAt)) / 3_600_000 > 48) {
    problems.push("The daily PlayStation Plus check has not succeeded in over 2 days.");
  }
  if (steamAt && (now.getTime() - Date.parse(steamAt)) / 3_600_000 > 6) {
    problems.push("The hourly Steam job has not reported in over 6 hours.");
  }
  const relay = await db
    .query<{ at: string | null }>("SELECT max(received_at)::text AS at FROM relay_runs")
    .catch(() => ({ rows: [{ at: null }] }));
  const relayAt = relay.rows[0]?.at;
  if (!relayAt || (now.getTime() - Date.parse(relayAt)) / 86_400_000 > STALE_DAYS) {
    problems.push("The GitHub news relay has not delivered in over 4 days.");
  }
  return { problems: [...new Set(problems)], lastRun: last?.finished_at ?? null };
}
