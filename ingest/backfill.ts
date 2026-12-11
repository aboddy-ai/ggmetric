import type { QueryResult, QueryResultRow } from "pg";
import { LOCK_AFTER_DAYS } from "../lib/scoring";

/**
 * Backfill: look back for measures released games are missing, so grades rest on the methodology and not on
 * whatever happened to be collected while the game was new.
 *
 * - Steam (through the hourly GitHub relay, since Steam blocks Cloudflare): app ids for older PC games, the owner
 *   review summary for games past the live window, and launch, 30-day and 90-day peaks from SteamCharts' monthly
 *   table when we never sampled the game hourly.
 * - IGDB critic and player ratings for games released before the reception window (see ingest/reception.ts).
 *
 * Every attempt is written to backfill_checks. A measure that isn't found is retried at most 3 times, 14 days
 * apart, then marked "not available" so the job stops asking. Backfill only adds data: grades already given
 * don't change here (see regradeCandidates for what new data would change; those go to Aaron).
 */

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ) => Promise<QueryResult<T>>;
};

export const MAX_TRIES = 3;
export const RETRY_DAYS = 14;
/** Steam jobs per hourly relay run (each is one page fetch, 1.5s apart). */
export const STEAM_BACKFILL_PER_RUN = 15;

export const ENSURE_BACKFILL = `CREATE TABLE IF NOT EXISTS backfill_checks (
  game_id uuid NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  measure text NOT NULL,
  attempts integer NOT NULL DEFAULT 0,
  found boolean NOT NULL DEFAULT false,
  last_checked timestamptz NOT NULL DEFAULT now(),
  note text,
  PRIMARY KEY (game_id, measure)
)`;

export type BackfillMeasure =
  "steam_app_id" | "steam_reviews" | "steam_history" | "igdb";

/** SQL: this game/measure can be tried now (never tried, or not found yet, under the try limit and past the wait). */
export function tryable(alias: string, measure: BackfillMeasure): string {
  return `NOT EXISTS (
    SELECT 1 FROM backfill_checks b WHERE b.game_id = ${alias}.id AND b.measure = '${measure}'
      AND (b.found OR b.attempts >= ${MAX_TRIES} OR b.last_checked > now() - interval '${RETRY_DAYS} days')
  )`;
}

export async function recordCheck(
  db: Db,
  gameId: string,
  measure: BackfillMeasure,
  found: boolean,
  note: string | null = null,
) {
  await db.query(
    `INSERT INTO backfill_checks (game_id, measure, attempts, found, last_checked, note) VALUES ($1, $2, 1, $3, now(), $4)
     ON CONFLICT (game_id, measure) DO UPDATE
       SET attempts = backfill_checks.attempts + 1, found = $3, last_checked = now(), note = COALESCE($4, backfill_checks.note)`,
    [gameId, measure, found, note],
  );
}

// ---------- Steam ----------

export type SteamBackfillJobs = {
  lookups: { slug: string; title: string }[];
  reviews: { slug: string; appId: number }[];
  history: { slug: string; appId: number; release: string }[];
};

const isPc = (platforms: string[] | null) =>
  !platforms?.length || platforms.some((p) => /pc|win|steam/i.test(p));

/** Older released games the live Steam jobs no longer cover. */
export async function steamBackfillJobs(
  db: Db,
  today: string,
  limit = STEAM_BACKFILL_PER_RUN,
): Promise<SteamBackfillJobs> {
  await db.query(ENSURE_BACKFILL);
  const lookups = (
    await db.query<{ slug: string; title: string; platforms: string[] | null }>(
      `SELECT g.slug, g.title, g.platforms FROM (SELECT * FROM games WHERE NOT is_dlc) g
       WHERE g.steam_app_id IS NULL AND g.phase IN ('post_launch', 'locked')
         AND g.release_date IS NOT NULL AND g.release_date < $1::date - 7 AND ${tryable("g", "steam_app_id")}
       ORDER BY g.release_date DESC LIMIT $2`,
      [today, limit * 2],
    )
  ).rows
    .filter((game) => isPc(game.platforms))
    .slice(0, Math.ceil(limit / 3));
  const reviews = (
    await db.query<{ slug: string; steam_app_id: number }>(
      `SELECT g.slug, g.steam_app_id FROM (SELECT * FROM games WHERE NOT is_dlc) g
       WHERE g.steam_app_id IS NOT NULL AND g.phase = 'locked'
         AND NOT EXISTS (SELECT 1 FROM metrics m WHERE m.game_id = g.id AND m.metric = 'owner_review_pct')
         AND ${tryable("g", "steam_reviews")}
       ORDER BY g.release_date DESC LIMIT $1`,
      [Math.ceil(limit / 3)],
    )
  ).rows;
  const history = (
    await db.query<{ slug: string; steam_app_id: number; release: string }>(
      `SELECT g.slug, g.steam_app_id, g.release_date::text AS release FROM (SELECT * FROM games WHERE NOT is_dlc) g
       WHERE g.steam_app_id IS NOT NULL AND g.phase IN ('post_launch', 'locked')
         AND g.release_date IS NOT NULL AND g.release_date < $1::date - 35
         -- Only games we never sampled at launch: hourly samples beat monthly ones.
         AND NOT EXISTS (
           SELECT 1 FROM metrics m WHERE m.game_id = g.id AND m.metric = 'steam_peak'
             AND m.as_of BETWEEN g.release_date AND g.release_date + 14
         )
         AND ${tryable("g", "steam_history")}
       ORDER BY g.release_date DESC LIMIT $2`,
      [today, Math.ceil(limit / 3)],
    )
  ).rows;
  return {
    lookups: lookups.map((g) => ({ slug: g.slug, title: g.title })),
    reviews: reviews.map((g) => ({
      slug: g.slug,
      appId: Number(g.steam_app_id),
    })),
    history: history.map((g) => ({
      slug: g.slug,
      appId: Number(g.steam_app_id),
      release: g.release,
    })),
  };
}

/** One row of SteamCharts' monthly table. `month` is YYYY-MM. */
export type MonthPeak = { month: string; peak: number };

export type SteamBackfillPayload = {
  /** appId null: Steam has no exact match. */
  lookups?: { slug: string; appId: number | null }[];
  /** positive/total null: no review summary on the store page. */
  reviews?: { slug: string; positive: number | null; total: number | null }[];
  /** months empty: SteamCharts has no page for the app. */
  history?: { slug: string; months: MonthPeak[] }[];
};

function addDays(iso: string, days: number): string {
  const date = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/**
 * Turns SteamCharts' monthly peaks into the three samples grading uses: launch (release day), 30 days and 90 days.
 * Each is the peak of the calendar month that holds that day, so 30/90-day values read a little high (a month's
 * best hour, not that day's). The launch peak must be at least 50 players, like hourly retention.
 */
export function historySamples(
  release: string,
  months: MonthPeak[],
): { asOf: string; value: number; label: string }[] {
  const byMonth = new Map(
    months
      .filter((m) => /^\d{4}-\d{2}$/.test(m.month) && m.peak >= 0)
      .map((m) => [m.month, m.peak]),
  );
  const monthOf = (days: number) => addDays(release, days).slice(0, 7);
  // SteamCharts often starts the month after a late-month launch: then that first full month is the launch peak.
  let launchMonth = monthOf(0);
  if (
    !byMonth.has(launchMonth) &&
    Number(release.slice(8, 10)) >= 15 &&
    byMonth.has(monthOf(20))
  )
    launchMonth = monthOf(20);
  const launch = byMonth.get(launchMonth);
  if (launch == null || launch < 50) return [];
  const samples = [
    { asOf: release.slice(0, 10), value: Math.round(launch), label: "launch" },
  ];
  for (const days of [30, 90]) {
    const month = monthOf(days);
    // A later sample must come from a later month, or it would just repeat the launch peak.
    const peak = month > launchMonth ? byMonth.get(month) : undefined;
    if (peak != null)
      samples.push({
        asOf: addDays(release, days),
        value: Math.round(peak),
        label: `${days} days`,
      });
  }
  return samples;
}

async function namedSource(
  db: Db,
  url: string,
  outlet: string,
  title: string,
): Promise<string> {
  const found = await db.query<{ id: string }>(
    "SELECT id FROM sources WHERE url = $1 LIMIT 1",
    [url],
  );
  if (found.rows[0]) return found.rows[0].id;
  return (
    await db.query<{ id: string }>(
      `INSERT INTO sources (url, outlet, title, published_at, fetched_at, kind) VALUES ($1, $2, $3, now(), now(), 'api') RETURNING id`,
      [url, outlet, title],
    )
  ).rows[0].id;
}

const positiveInt = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0;

export type SteamBackfillSummary = {
  ids: number;
  reviews: number;
  history: number;
  notFound: number;
};

/** Saves what the relay found for the backfill jobs. Only slugs on this hour's job list are accepted. */
export async function saveSteamBackfill(
  db: Db,
  today: string,
  payload: SteamBackfillPayload,
): Promise<SteamBackfillSummary> {
  const jobs = await steamBackfillJobs(db, today);
  const summary: SteamBackfillSummary = {
    ids: 0,
    reviews: 0,
    history: 0,
    notFound: 0,
  };
  const game = async (slug: string) =>
    (
      await db.query<{
        id: string;
        title: string;
        steam_app_id: number | null;
        release: string | null;
      }>(
        "SELECT id, title, steam_app_id, release_date::text AS release FROM games WHERE slug = $1",
        [slug],
      )
    ).rows[0];

  const lookupSlugs = new Set(jobs.lookups.map((j) => j.slug));
  for (const row of payload.lookups ?? []) {
    if (!lookupSlugs.has(row.slug)) continue;
    const g = await game(row.slug);
    if (!g) continue;
    if (positiveInt(row.appId) && row.appId > 0) {
      await db.query(
        "UPDATE games SET steam_app_id = $2 WHERE id = $1 AND steam_app_id IS NULL",
        [g.id, row.appId],
      );
      await recordCheck(db, g.id, "steam_app_id", true);
      summary.ids += 1;
    } else {
      await recordCheck(
        db,
        g.id,
        "steam_app_id",
        false,
        "no exact Steam match",
      );
      summary.notFound += 1;
    }
  }

  const reviewSlugs = new Set(jobs.reviews.map((j) => j.slug));
  for (const row of payload.reviews ?? []) {
    if (!reviewSlugs.has(row.slug)) continue;
    const g = await game(row.slug);
    if (!g?.steam_app_id) continue;
    if (
      positiveInt(row.positive) &&
      positiveInt(row.total) &&
      row.total > 0 &&
      row.positive <= row.total
    ) {
      const source = await namedSource(
        db,
        `https://store.steampowered.com/app/${g.steam_app_id}`,
        "Steam",
        `${g.title} on Steam`,
      );
      await db.query(
        `INSERT INTO metrics (game_id, metric, value, as_of, source_id) VALUES ($1, 'owner_review_pct', $2, $3::date, $4)`,
        [g.id, Math.round((row.positive / row.total) * 100), today, source],
      );
      await db.query(
        `INSERT INTO metrics (game_id, metric, value, as_of, source_id) VALUES ($1, 'owner_review_count', $2, $3::date, $4)`,
        [g.id, row.total, today, source],
      );
      await recordCheck(db, g.id, "steam_reviews", true);
      summary.reviews += 1;
    } else {
      await recordCheck(
        db,
        g.id,
        "steam_reviews",
        false,
        "no review summary on the store page",
      );
      summary.notFound += 1;
    }
  }

  const historyJobs = new Map(jobs.history.map((j) => [j.slug, j]));
  for (const row of payload.history ?? []) {
    const job = historyJobs.get(row.slug);
    if (!job) continue;
    const g = await game(row.slug);
    if (!g) continue;
    const samples = historySamples(
      job.release,
      Array.isArray(row.months) ? row.months : [],
    );
    if (!samples.length) {
      await recordCheck(
        db,
        g.id,
        "steam_history",
        false,
        "no SteamCharts history for the launch month",
      );
      summary.notFound += 1;
      continue;
    }
    const source = await namedSource(
      db,
      `https://steamcharts.com/app/${job.appId}`,
      "SteamCharts",
      `${g.title}: monthly peak players on SteamCharts`,
    );
    for (const sample of samples) {
      // Never replace a real hourly sample for that day.
      await db.query(
        `INSERT INTO metrics (game_id, metric, value, as_of, source_id)
         SELECT $1, 'steam_peak', $2, $3::date, $4
         WHERE NOT EXISTS (SELECT 1 FROM metrics WHERE game_id = $1 AND metric = 'steam_peak' AND as_of = $3::date)`,
        [g.id, sample.value, sample.asOf, source],
      );
    }
    await recordCheck(
      db,
      g.id,
      "steam_history",
      true,
      samples.map((s) => `${s.label} ${s.value}`).join(", "),
    );
    summary.history += 1;
  }
  return summary;
}

// ---------- IGDB ----------

/** Released games older than the live reception window that still lack a critic or player rating. */
export async function igdbBackfillGames(db: Db, today: string, limit = 100) {
  await db.query(ENSURE_BACKFILL);
  return (
    await db.query<{
      id: string;
      title: string;
      igdb_id: number;
      has_oc: boolean;
    }>(
      `SELECT g.id, g.title, g.igdb_id,
              EXISTS (
                SELECT 1 FROM metrics m JOIN sources s ON s.id = m.source_id
                WHERE m.game_id = g.id AND m.metric = 'critic_avg' AND s.outlet = 'OpenCritic'
              ) AS has_oc
       FROM (SELECT * FROM games WHERE NOT is_dlc) g
       WHERE g.igdb_id IS NOT NULL AND g.phase IN ('post_launch', 'locked')
         AND g.release_date < $1::date - ${LOCK_AFTER_DAYS + 30}
         AND (
           NOT EXISTS (SELECT 1 FROM metrics m WHERE m.game_id = g.id AND m.metric = 'critic_avg')
           OR NOT EXISTS (SELECT 1 FROM metrics m WHERE m.game_id = g.id AND m.metric IN ('player_rating', 'owner_review_pct'))
         )
         AND ${tryable("g", "igdb")}
       ORDER BY g.release_date DESC LIMIT $2`,
      [today, limit],
    )
  ).rows;
}

// ---------- What new data would change ----------

/** Graded games whose measures were backfilled after their final grade: these get a regrade check for Aaron. */
export async function regradeCandidates(db: Db) {
  return (
    await db.query<{
      slug: string;
      title: string;
      graded_at: string;
      added: string;
    }>(
      `SELECT g.slug, g.title, s.created_at::text AS graded_at,
              string_agg(DISTINCT b.measure, ', ') AS added
       FROM games g
       JOIN score_snapshots s ON s.game_id = g.id AND s.kind = 'lock'
       JOIN backfill_checks b ON b.game_id = g.id AND b.found AND b.last_checked > s.created_at
       GROUP BY g.slug, g.title, s.created_at
       ORDER BY s.created_at DESC`,
    )
  ).rows;
}
