import type { QueryResult, QueryResultRow } from "pg";

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

/**
 * The public status page shows each moving part under a code name only. Which service sits behind a code name
 * is kept out of the page on purpose.
 */
export const STATUS_CODES = ["ATLAS", "BEACON", "COMET", "DRIFT", "ECHO", "FORGE", "GATE"] as const;
export type StatusCode = (typeof STATUS_CODES)[number];
export type DayState = "ok" | "degraded" | "down" | "none";

/** Which code a stored problem belongs to. Problems never leave this file in their raw wording. */
export function codeFor(problem: string): StatusCode {
  if (/crash|ingest run finished|no ingest run/i.test(problem)) return "ATLAS";
  if (/headline|gnews|news relay|relay has not|youtube|sentiment|twitch/i.test(problem)) return "BEACON";
  if (/steam|comet|game pass|playstation plus/i.test(problem)) return "COMET";
  if (/igdb|dossier/i.test(problem)) return "DRIFT";
  if (/claude|starting scores/i.test(problem)) return "ECHO";
  if (/lifecycle|opencritic|reception/i.test(problem)) return "FORGE";
  if (/database/i.test(problem)) return "GATE";
  return "ATLAS";
}

export const ENSURE_STATUS = [
  `CREATE TABLE IF NOT EXISTS steam_runs (
     id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
     received_at timestamptz NOT NULL DEFAULT now(),
     ok boolean NOT NULL,
     detail jsonb
   )`,
  `CREATE TABLE IF NOT EXISTS status_checks (
     id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
     checked_at timestamptz NOT NULL DEFAULT now(),
     ok boolean NOT NULL,
     codes text[] NOT NULL DEFAULT '{}'
   )`,
];

export async function ensureStatus(db: Db): Promise<void> {
  for (const sql of ENSURE_STATUS) await db.query(sql);
}

export async function recordSteamRun(db: Db, ok: boolean, detail: unknown): Promise<void> {
  await ensureStatus(db);
  await db.query("INSERT INTO steam_runs (ok, detail) VALUES ($1, $2)", [ok, JSON.stringify(detail ?? {})]);
  await db.query("DELETE FROM steam_runs WHERE received_at < now() - interval '120 days'");
}

/** One row per health check (the daily GitHub job, or anyone opening /api/health), at most one per 30 minutes. */
export async function recordCheck(db: Db, problems: string[]): Promise<void> {
  await ensureStatus(db);
  const recent = await db.query("SELECT 1 FROM status_checks WHERE checked_at > now() - interval '30 minutes' LIMIT 1");
  if (recent.rows.length) return;
  await db.query("INSERT INTO status_checks (ok, codes) VALUES ($1, $2)", [
    problems.length === 0,
    [...new Set(problems.map(codeFor))],
  ]);
}

const WORST: Record<DayState, number> = { none: 0, ok: 1, degraded: 2, down: 3 };
const worst = (a: DayState, b: DayState): DayState => (WORST[a] >= WORST[b] ? a : b);

export type StatusEvent = { at: string; code: StatusCode; state: DayState };

/**
 * Daily states for one component from timestamped readings. Between readings a component keeps its last state
 * for up to `cadenceDays`; a longer silence after the first reading counts as down (a missed run).
 */
export function dailyStates(input: {
  readings: { at: string; state: DayState }[];
  days: string[];
  cadenceDays: number;
}): DayState[] {
  const sorted = [...input.readings].sort((a, b) => a.at.localeCompare(b.at));
  return input.days.map((day) => {
    const today = sorted.filter((row) => row.at.slice(0, 10) === day);
    if (today.length) return today.map((row) => row.state).reduce(worst, "none" as DayState);
    const before = sorted.filter((row) => row.at.slice(0, 10) < day);
    const last = before.at(-1);
    if (!last) return "none";
    const gap = (Date.parse(`${day}T23:59:59Z`) - Date.parse(last.at)) / 86_400_000;
    return gap > input.cadenceDays + 1 ? "down" : last.state === "down" ? "down" : last.state;
  });
}

/** Hourly job: a day is healthy with 12+ good reports, degraded with fewer or any failure, down with none. */
export function hourlyDayState(reports: { ok: boolean }[], hoursElapsed: number): DayState {
  if (!reports.length) return hoursElapsed >= 3 ? "down" : "ok";
  if (reports.some((row) => !row.ok)) return "degraded";
  const expected = Math.min(24, Math.max(1, hoursElapsed));
  return reports.length >= Math.min(12, expected / 2) ? "ok" : "degraded";
}

export type ComponentStatus = {
  code: StatusCode;
  current: DayState;
  uptime: number | null;
  days: { date: string; state: DayState }[];
};

export type StatusBoard = {
  updatedAt: string;
  components: ComponentStatus[];
  incidents: { date: string; items: { code: StatusCode; state: DayState; at: string; resolved: boolean }[] }[];
};

function dayList(now: Date, count: number): string[] {
  const out: string[] = [];
  for (let i = count - 1; i >= 0; i -= 1) out.push(new Date(now.getTime() - i * 86_400_000).toISOString().slice(0, 10));
  return out;
}

export async function buildStatus(db: Db, now = new Date()): Promise<StatusBoard> {
  await ensureStatus(db);
  const days = dayList(now, 90);
  const since = days[0];
  const runs = (
    await db
      .query<{ at: string; summary: { problems?: string[] } }>(
        `SELECT finished_at::text AS at, summary FROM ingest_results WHERE finished_at >= $1::date ORDER BY finished_at`,
        [since],
      )
      .catch(() => ({ rows: [] as { at: string; summary: { problems?: string[] } }[] }))
  ).rows;
  const relays = (
    await db
      .query<{ at: string; feeds: { ok: boolean }[] }>(
        `SELECT received_at::text AS at, feeds FROM relay_runs WHERE received_at >= $1::date ORDER BY received_at`,
        [since],
      )
      .catch(() => ({ rows: [] as { at: string; feeds: { ok: boolean }[] }[] }))
  ).rows;
  const steam = (
    await db.query<{ at: string; ok: boolean }>(
      `SELECT received_at::text AS at, ok FROM steam_runs WHERE received_at >= $1::date ORDER BY received_at`,
      [since],
    )
  ).rows;
  const checks = (
    await db.query<{ at: string; codes: string[] }>(
      `SELECT checked_at::text AS at, codes FROM status_checks WHERE checked_at >= $1::date ORDER BY checked_at`,
      [since],
    )
  ).rows;

  // Readings per component from each recorded run.
  const readings = new Map<StatusCode, { at: string; state: DayState }[]>(STATUS_CODES.map((code) => [code, []]));
  for (const run of runs) {
    const hit = new Set((run.summary.problems ?? []).map(codeFor));
    const crashed = (run.summary.problems ?? []).some((problem) => /crash/i.test(problem));
    readings.get("ATLAS")!.push({ at: run.at, state: crashed ? "down" : "ok" });
    for (const code of ["BEACON", "DRIFT", "ECHO", "FORGE"] as const) {
      readings.get(code)!.push({ at: run.at, state: crashed ? "down" : hit.has(code) ? "degraded" : "ok" });
    }
  }
  for (const relay of relays) {
    const feeds = Array.isArray(relay.feeds) ? relay.feeds : [];
    const okShare = feeds.length ? feeds.filter((feed) => feed.ok).length / feeds.length : 0;
    readings.get("BEACON")!.push({ at: relay.at, state: okShare >= 0.7 ? "ok" : okShare > 0 ? "degraded" : "down" });
  }
  for (const check of checks) {
    readings.get("GATE")!.push({ at: check.at, state: check.codes.includes("GATE") ? "down" : "ok" });
  }
  // The page itself rendering from the database is a live reading for GATE.
  readings.get("GATE")!.push({ at: now.toISOString(), state: "ok" });

  const components: ComponentStatus[] = STATUS_CODES.map((code) => {
    let states: DayState[];
    if (code === "COMET") {
      const first = steam[0]?.at.slice(0, 10);
      states = days.map((day) => {
        if (!first || day < first) return "none";
        const reports = steam.filter((row) => row.at.slice(0, 10) === day);
        const isToday = day === days.at(-1);
        const hours = isToday ? now.getUTCHours() + now.getUTCMinutes() / 60 : 24;
        return hourlyDayState(reports, hours);
      });
    } else {
      states = dailyStates({ readings: readings.get(code)!, days, cadenceDays: code === "GATE" ? 1 : 3 });
    }
    const counted = states.filter((state) => state !== "none");
    const uptime = counted.length
      ? Math.round((counted.reduce((sum, state) => sum + (state === "ok" ? 1 : state === "degraded" ? 0.9 : 0), 0) / counted.length) * 10000) / 100
      : null;
    return { code, current: states.at(-1) ?? "none", uptime, days: days.map((date, i) => ({ date, state: states[i] })) };
  });

  // Incidents: every non-ok reading in the last 7 days, resolved once a later reading for that code is ok.
  const recentDays = days.slice(-7).reverse();
  const allReadings: { code: StatusCode; at: string; state: DayState }[] = [];
  for (const [code, list] of readings) for (const row of list) allReadings.push({ code, ...row });
  for (const row of steam) allReadings.push({ code: "COMET", at: row.at, state: row.ok ? "ok" : "degraded" });
  allReadings.sort((a, b) => a.at.localeCompare(b.at));
  const incidents = recentDays.map((date) => ({
    date,
    items: allReadings
      .filter((row) => row.at.slice(0, 10) === date && row.state !== "ok" && row.state !== "none")
      .map((row) => ({
        code: row.code,
        state: row.state,
        at: row.at,
        resolved: allReadings.some((later) => later.code === row.code && later.at > row.at && later.state === "ok"),
      })),
  }));
  return { updatedAt: now.toISOString(), components, incidents };
}
