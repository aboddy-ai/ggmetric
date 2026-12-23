import type pg from "pg";

type Db = Pick<pg.Client, "query">;

/**
 * Daily budget for the Claude research steps (studio research, people research, studio profiles).
 * The hourly Steam job used to run them every hour, about 30 web searches an hour around the clock.
 * Each job now gets one run per day: the first hourly run of the day (UTC) claims the slot, later runs skip it.
 */
export const DAILY_AI_JOBS = [
  "deep-research",
  "people-research",
  "dossier",
] as const;
export type DailyAiJob = (typeof DAILY_AI_JOBS)[number];

const ENSURE = `CREATE TABLE IF NOT EXISTS ai_daily_runs (
  job text NOT NULL,
  day date NOT NULL,
  claimed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (job, day)
)`;

/**
 * True for the first caller of the day for this job, false after that. Set AI_RESEARCH_OFF=1 on the Worker to
 * stop all three steps (for example while the API key is being swapped).
 */
export async function claimDailyAiRun(
  db: Db,
  job: DailyAiJob,
  today: string,
): Promise<boolean> {
  if (process.env.AI_RESEARCH_OFF === "1") return false;
  await db.query(ENSURE);
  const won = await db.query(
    `INSERT INTO ai_daily_runs (job, day) VALUES ($1, $2::date) ON CONFLICT DO NOTHING RETURNING job`,
    [job, today],
  );
  return (won.rowCount ?? 0) > 0;
}
