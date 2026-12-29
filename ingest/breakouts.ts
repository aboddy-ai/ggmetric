import type { QueryResult, QueryResultRow } from "pg";
import { isIndieStudio } from "@/lib/indie-studios";
import { TRACKED_STUDIOS } from "./extract";
import { slugify } from "./text";

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

/**
 * Breakout hits: the rare new game that takes the internet by storm (Stardew Valley, Palworld, Lethal Company).
 * The hourly Steam job reads Steam's most-played chart. A game that clears the bar below becomes a Breakout:
 * its studio and game are added (even if we never tracked them), a Breakout highlight is posted, and the pitch
 * desk must write an article about it.
 */

/** The bar. Strict on purpose: a few games a year, not every good launch. */
export const BREAKOUT = {
  /** Concurrent players on Steam at the chart's daily peak. */
  minPeak: 50_000,
  /** Position on Steam's most-played chart. */
  maxRank: 25,
  /** Released this recently (days). Old games having a moment are not breakouts. */
  maxAgeDays: 90,
  /** Days on the chart at or above the bar, so a free weekend or a one-day spike doesn't count. */
  minDays: 2,
} as const;

export const ENSURE_BREAKOUTS = [
  `CREATE TABLE IF NOT EXISTS steam_chart (
     app_id integer NOT NULL,
     day date NOT NULL,
     rank integer NOT NULL,
     peak integer NOT NULL,
     PRIMARY KEY (app_id, day)
   )`,
  `CREATE TABLE IF NOT EXISTS steam_apps (
     app_id integer PRIMARY KEY,
     name text NOT NULL,
     developer text,
     publisher text,
     release_date date,
     is_free boolean NOT NULL DEFAULT false,
     header_url text,
     fetched_at timestamptz NOT NULL DEFAULT now()
   )`,
  `CREATE TABLE IF NOT EXISTS breakouts (
     app_id integer PRIMARY KEY,
     game_id uuid REFERENCES games (id),
     studio_id uuid REFERENCES studios (id),
     first_seen date NOT NULL,
     best_peak integer NOT NULL,
     best_rank integer NOT NULL,
     article_slug text
   )`,
];

/** Steam names a demo or playtest app after the game: "ALL PASSENGERS BUCKLE UP Demo". */
export const DEMO_SUFFIX = /\s*[-:(]?\s*\b(demo|playtest|prologue demo)\)?\s*$/i;

export async function ensureBreakouts(db: Db): Promise<void> {
  for (const sql of ENSURE_BREAKOUTS) await db.query(sql);
}

export type ChartRow = { appId: number; rank: number; peak: number };
export type SteamApp = {
  appId: number;
  name: string;
  developer: string | null;
  publisher: string | null;
  releaseDate: string | null;
  isFree: boolean;
  headerUrl: string | null;
};

export type BreakoutInput = {
  releaseDate: string | null;
  today: string;
  /** Days on the chart that cleared both the peak and rank bar. */
  strongDays: number;
  /** The studio is one we already track as a big, non-indie studio: a hit from them is expected, not a breakout. */
  majorStudio: boolean;
};

function ageDays(releaseDate: string, today: string): number {
  return Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${releaseDate}T00:00:00Z`)) / 86_400_000);
}

/** Does this game clear the Breakout bar? */
export function isBreakout(input: BreakoutInput): boolean {
  if (input.majorStudio) return false;
  if (!input.releaseDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.releaseDate)) return false;
  const age = ageDays(input.releaseDate, input.today);
  if (age < 0 || age > BREAKOUT.maxAgeDays) return false;
  return input.strongDays >= BREAKOUT.minDays;
}

/** What the Steam job should look up: chart apps we have no store details for yet. */
export async function breakoutJobs(db: Db): Promise<number[]> {
  await ensureBreakouts(db);
  const rows = await db.query<{ app_id: number }>(
    `SELECT DISTINCT c.app_id FROM steam_chart c
     LEFT JOIN steam_apps a ON a.app_id = c.app_id
     WHERE c.day >= CURRENT_DATE - 3 AND c.rank <= $1 AND a.app_id IS NULL
     LIMIT 30`,
    [BREAKOUT.maxRank],
  );
  return rows.rows.map((row) => row.app_id);
}

/** Store today's chart (keeping each app's best peak of the day) and any store details the job fetched. */
export async function saveChart(db: Db, today: string, chart: ChartRow[] = [], apps: SteamApp[] = []): Promise<number> {
  await ensureBreakouts(db);
  let saved = 0;
  for (const row of chart.slice(0, 100)) {
    if (!Number.isInteger(row.appId) || !Number.isInteger(row.rank) || !Number.isInteger(row.peak)) continue;
    await db.query(
      `INSERT INTO steam_chart (app_id, day, rank, peak) VALUES ($1, $2, $3, $4)
       ON CONFLICT (app_id, day) DO UPDATE SET peak = GREATEST(steam_chart.peak, EXCLUDED.peak),
         rank = LEAST(steam_chart.rank, EXCLUDED.rank)`,
      [row.appId, today, row.rank, row.peak],
    );
    saved += 1;
  }
  for (const app of apps.slice(0, 50)) {
    if (!Number.isInteger(app.appId) || !app.name) continue;
    await db.query(
      `INSERT INTO steam_apps (app_id, name, developer, publisher, release_date, is_free, header_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (app_id) DO UPDATE SET name = EXCLUDED.name, developer = EXCLUDED.developer,
         publisher = EXCLUDED.publisher, release_date = EXCLUDED.release_date, is_free = EXCLUDED.is_free,
         header_url = EXCLUDED.header_url, fetched_at = now()`,
      [app.appId, app.name, app.developer, app.publisher, app.releaseDate, app.isFree, app.headerUrl],
    );
  }
  return saved;
}

export type BreakoutSummary = { checked: number; added: string[]; error?: string };

/**
 * Finds new Breakouts, adds their studio and game when missing, links the Steam app (so player and review
 * numbers start flowing), and posts one Breakout highlight per game.
 */
export async function runBreakouts(db: Db, today: string): Promise<BreakoutSummary> {
  await ensureBreakouts(db);
  const candidates = await db.query<{
    app_id: number;
    name: string;
    developer: string | null;
    publisher: string | null;
    release_date: string | null;
    header_url: string | null;
    strong_days: number;
    best_peak: number;
    best_rank: number;
  }>(
    `SELECT a.app_id, a.name, a.developer, a.publisher, a.release_date::text, a.header_url,
            count(*) FILTER (WHERE c.peak >= $1 AND c.rank <= $2)::int AS strong_days,
            max(c.peak)::int AS best_peak, min(c.rank)::int AS best_rank
     FROM steam_chart c
     JOIN steam_apps a ON a.app_id = c.app_id
     LEFT JOIN breakouts b ON b.app_id = c.app_id
     WHERE b.app_id IS NULL AND c.day >= $3::date - 14
     GROUP BY a.app_id
     HAVING count(*) FILTER (WHERE c.peak >= $1 AND c.rank <= $2) > 0`,
    [BREAKOUT.minPeak, BREAKOUT.maxRank, today],
  );
  const summary: BreakoutSummary = { checked: candidates.rows.length, added: [] };
  for (const row of candidates.rows) {
    // A free demo or playtest topping the chart is news about the game, not its launch: track the full game, still
    // unreleased, so it gets a Flop Risk call before launch instead of a grade (ALL PASSENGERS BUCKLE UP, Dec 2026).
    const demo = DEMO_SUFFIX.test(row.name);
    if (demo) {
      row.name = row.name.replace(DEMO_SUFFIX, "").trim();
      row.release_date = null;
    }
    const maker = row.developer || row.publisher;
    if (!maker) continue;
    const studio = await db.query<{ id: string; slug: string }>(
      "SELECT id, slug FROM studios WHERE slug = $1 OR lower(name) = lower($2) LIMIT 1",
      [slugify(maker), maker],
    );
    const known = studio.rows[0];
    // The hand-picked big studios: a hit from them is expected. Everyone else can break out.
    const majorStudio = Boolean(known && !isIndieStudio(known.slug) && (TRACKED_STUDIOS as readonly string[]).includes(known.slug));
    if (!demo && !isBreakout({ releaseDate: row.release_date, today, strongDays: row.strong_days, majorStudio })) continue;
    if (demo && majorStudio) continue;

    let studioId = known?.id;
    if (!studioId) {
      const made = await db.query<{ id: string }>(
        `INSERT INTO studios (slug, name, tracked) VALUES ($1, $2, true)
         ON CONFLICT (slug) DO UPDATE SET tracked = true RETURNING id`,
        [slugify(maker), maker],
      );
      studioId = made.rows[0].id;
    } else {
      await db.query("UPDATE studios SET tracked = true WHERE id = $1", [studioId]);
    }

    let game = (
      await db.query<{ id: string; slug: string }>(
        "SELECT id, slug FROM games WHERE (steam_app_id = $1 AND NOT $4) OR (lower(title) = lower($2) AND studio_id = $3) LIMIT 1",
        [row.app_id, row.name, studioId, demo],
      )
    ).rows[0];
    if (!game) {
      const base = slugify(row.name) || `steam-${row.app_id}`;
      const taken = await db.query("SELECT 1 FROM games WHERE slug = $1", [base]);
      const slug = taken.rows.length ? `${base}-${row.release_date?.slice(0, 4) ?? row.app_id}` : base;
      const made = await db.query<{ id: string; slug: string }>(
        `INSERT INTO games (slug, title, studio_id, platforms, release_date, phase, steam_app_id, cover_url)
         VALUES ($1, $2, $3, $4, $5, $8, $6, $7) ON CONFLICT (slug) DO NOTHING RETURNING id, slug`,
        // The demo's Steam app isn't the game's, so a demo leaves steam_app_id for the full game to fill in.
        [slug, row.name, studioId, ["PC"], row.release_date, demo ? null : row.app_id, row.header_url, demo ? "announced" : "post_launch"],
      );
      game = made.rows[0];
      if (!game) continue;
    } else {
      if (!demo) await db.query("UPDATE games SET steam_app_id = COALESCE(steam_app_id, $2) WHERE id = $1", [game.id, row.app_id]);
    }

    const peak = row.best_peak.toLocaleString("en-US");
    await db.query(
      `INSERT INTO events (type, game_id, studio_id, date, date_precision, headline, summary, status, confidence)
       VALUES ('breakout', $1, $2, $3, 'day', $4, $5, 'confirmed', 1)`,
      [
        game.id,
        studioId,
        today,
        demo ? `${row.name} demo breaks out: ${peak} players at once on Steam` : `${row.name} breaks out: ${peak} players at once on Steam`,
        demo
          ? `The free demo hit #${row.best_rank} on Steam's most-played chart before the full game's launch.`
          : `Hit #${row.best_rank} on Steam's most-played chart within ${Math.max(0, Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${row.release_date}T00:00:00Z`)) / 86_400_000))} days of launch.`,
      ],
    );
    await db.query(
      `INSERT INTO breakouts (app_id, game_id, studio_id, first_seen, best_peak, best_rank) VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (app_id) DO NOTHING`,
      [row.app_id, game.id, studioId, today, row.best_peak, row.best_rank],
    );
    summary.added.push(`${game.slug} (${peak} peak, #${row.best_rank})`);
  }
  return summary;
}

/** Breakouts the pitch desk still owes an article. */
export async function openBreakouts(db: Db) {
  await ensureBreakouts(db);
  const rows = await db.query<{
    app_id: number;
    game_slug: string;
    title: string;
    studio_slug: string;
    studio_name: string;
    first_seen: string;
    best_peak: number;
    best_rank: number;
    release_date: string | null;
  }>(
    `SELECT b.app_id, g.slug AS game_slug, g.title, s.slug AS studio_slug, s.name AS studio_name,
            b.first_seen::text, b.best_peak, b.best_rank, g.release_date::text
     FROM breakouts b JOIN games g ON g.id = b.game_id JOIN studios s ON s.id = b.studio_id
     WHERE b.article_slug IS NULL
     ORDER BY b.first_seen DESC`,
  );
  return rows.rows.map((row) => ({ ...row, indie: isIndieStudio(row.studio_slug) }));
}
