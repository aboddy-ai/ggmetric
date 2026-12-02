import { query } from "@/lib/db";
import { ENSURE_INGEST_RUNS } from "./record";

/** One day. The gather-and-rate pass runs every three of these, not on a boot clock. */
export const DAY_MS = 24 * 60 * 60 * 1000;
export const CADENCE_DAYS = 3;
export const CADENCE_MS = CADENCE_DAYS * DAY_MS;

export const ENSURE_INGEST_SCHEDULE = `
CREATE TABLE IF NOT EXISTS ingest_schedule (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  next_run_at timestamptz NOT NULL
)`;

export function cadenceMs(env: string | undefined = process.env.INGEST_INTERVAL_MS): number {
  const parsed = Number(env ?? CADENCE_MS);
  return Number.isFinite(parsed) && parsed >= 60_000 ? parsed : CADENCE_MS;
}

/**
 * The stored time wins, including when it is already due.
 * With nothing stored, the next pass is one cadence after the last finish,
 * stepped forward only until it is still ahead of now.
 */
export function resolveNextRun(input: {
  stored: Date | null;
  lastFinished: Date | null;
  now: Date;
  intervalMs: number;
}): Date {
  if (input.stored) return input.stored;
  const anchor = input.lastFinished ?? input.now;
  let next = anchor.getTime() + input.intervalMs;
  while (next <= input.now.getTime()) next += input.intervalMs;
  return new Date(next);
}

/** Keep the three-day beat. A run that finishes late does not start a new clock. */
export function followingRun(scheduled: Date, finished: Date, intervalMs: number): Date {
  let next = scheduled.getTime() + intervalMs;
  while (next <= finished.getTime()) next += intervalMs;
  return new Date(next);
}

function asDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

const ENSURE_INTERVAL = `ALTER TABLE ingest_schedule ADD COLUMN IF NOT EXISTS interval_ms bigint`;

export async function ensureNextRun(now = new Date()): Promise<Date> {
  await query(ENSURE_INGEST_SCHEDULE);
  await query(ENSURE_INTERVAL);
  await query(ENSURE_INGEST_RUNS);
  const interval = cadenceMs();
  const storedRows = await query<{ next_run_at: string; interval_ms: string | null }>(
    `SELECT next_run_at::text, interval_ms::text FROM ingest_schedule WHERE id = 1`,
  );
  const stored = asDate(storedRows[0]?.next_run_at);
  const storedInterval = storedRows[0]?.interval_ms == null ? null : Number(storedRows[0].interval_ms);
  if (stored && storedInterval === interval) return stored;

  const lastRows = await query<{ finished_at: string | null }>(
    `SELECT max(finished_at)::text AS finished_at FROM ingest_runs`,
  );
  const next = resolveNextRun({
    stored: null,
    lastFinished: asDate(lastRows[0]?.finished_at),
    now,
    intervalMs: interval,
  });
  await query(
    `INSERT INTO ingest_schedule (id, next_run_at, interval_ms) VALUES (1, $1, $2)
     ON CONFLICT (id) DO UPDATE SET next_run_at = EXCLUDED.next_run_at, interval_ms = EXCLUDED.interval_ms`,
    [next, interval],
  );
  return next;
}

export async function advanceNextRun(scheduled: Date, finished: Date): Promise<Date> {
  const interval = cadenceMs();
  const next = followingRun(scheduled, finished, interval);
  await query(
    `INSERT INTO ingest_schedule (id, next_run_at, interval_ms) VALUES (1, $1, $2)
     ON CONFLICT (id) DO UPDATE SET next_run_at = EXCLUDED.next_run_at, interval_ms = EXCLUDED.interval_ms`,
    [next, interval],
  );
  return next;
}

/**
 * The next time the 3-day Cloudflare cron (wrangler.jsonc) fires: 09:00 UTC on days 1, 4, 7, … 31 of each month.
 * This is the real schedule, so the public "next pass" line matches it.
 */
export function nextScheduledRun(now: Date = new Date()): Date {
  const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 9));
  for (let i = 0; i < 40; i += 1) {
    const candidate = new Date(day.getTime() + i * DAY_MS);
    if ((candidate.getUTCDate() - 1) % 3 === 0 && candidate.getTime() > now.getTime()) return candidate;
  }
  return new Date(now.getTime() + CADENCE_MS);
}
