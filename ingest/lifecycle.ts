import type { QueryResult, QueryResultRow } from "pg";
import { assessGame } from "../lib/red-flags";
import { CALL_LEAD_DAYS, expectationScore, lockDaysFor, MIN_PLAYER_RATINGS, salesScore } from "../lib/reception";
import {
  bandFromFlopRisk,
  bandFromSuccess,
  CURRENT_WEIGHT_VERSION,
  LOCK_AFTER_DAYS,
  SUCCESS_WEIGHTS,
  WEIGHT_VERSIONS,
  type SuccessKey,
} from "../lib/scoring";
import { ENSURE_RECEPTION_METRICS } from "./reception";
import { normalize } from "./text";

/**
 * Game lifecycle, run every ingest:
 * 1. Phases follow the release date: final_year inside 12 months, launch_window inside 30 days,
 *    post_launch once it ships. 90 days before release we save a dated call (an official prediction, red flags
 *    included). The call keeps following the score until launch day, when a launch-day call locks it; that
 *    launch-day number is what the game is graded against (version 1.2, Dec 23 2026).
 * 2. Steam (app ids, owner review %, concurrent players) arrives from the GitHub Steam job; see saveSteam.
 * 3. Lock: 60 days after release (90 for games graded before Dec 23, 2026) the game is graded with the methodology's Success Score and locked.
 *    Measured components (OpenCritic, Steam reviews, Steam retention) are used when they exist; the rest
 *    are judged by Claude from the stored news, each with a reason.
 */

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ) => Promise<QueryResult<T>>;
};

const DAY = 86_400_000;
export const LOCK_DAYS = LOCK_AFTER_DAYS;
/** Retaining this share of the launch peak scores 100 for Player Retention. */
const RETENTION_FULL_MARKS = 0.5;
const MAX_LOCKS_PER_RUN = 3;

const ENSURE = [
  `ALTER TABLE games ADD COLUMN IF NOT EXISTS lock_tried_at timestamptz`,
  `CREATE TABLE IF NOT EXISTS success_components (
     snapshot_id uuid NOT NULL REFERENCES score_snapshots (id),
     component text NOT NULL,
     value numeric NOT NULL CHECK (value >= 0 AND value <= 100),
     basis text NOT NULL CHECK (basis IN ('measured', 'judged')),
     reason text,
     PRIMARY KEY (snapshot_id, component)
   )`,
];

export type LifecycleSummary = {
  ok: boolean;
  error?: string;
  phases: string[];
  launchCalls: string[];
  calls?: string[];
  locked: string[];
  lockFailed: string[];
};

/** Shortens text to the last full sentence that fits, so a reason never ends mid-word. */
export function clipSentence(text: string, max: number): string {
  const clean = text.trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("; "));
  return end > 0
    ? cut.slice(0, end + 1)
    : `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY);
}

/** The phase a release date implies. Never used to move a locked or cancelled game. */
export function phaseForRelease(
  release: string,
  today: string,
  current: string,
): string {
  const days = daysBetween(today, release);
  if (days <= 0) return "post_launch";
  if (days <= 30) return "launch_window";
  if (days <= 365) return "final_year";
  return current === "post_launch" ||
    current === "launch_window" ||
    current === "final_year"
    ? "in_development"
    : current;
}

async function steamSource(
  db: Db,
  appId: number,
  title: string,
): Promise<string> {
  const url = `https://store.steampowered.com/app/${appId}`;
  const found = await db.query<{ id: string }>(
    "SELECT id FROM sources WHERE url = $1 LIMIT 1",
    [url],
  );
  if (found.rows[0]) return found.rows[0].id;
  const made = await db.query<{ id: string }>(
    `INSERT INTO sources (url, outlet, title, published_at, fetched_at, kind) VALUES ($1, 'Steam', $2, now(), now(), 'api') RETURNING id`,
    [url, `${title} on Steam`],
  );
  return made.rows[0].id;
}

// ---------- 1. Phases and launch-day calls ----------

async function advancePhases(db: Db, today: string, summary: LifecycleSummary) {
  const games = (
    await db.query<{
      id: string;
      slug: string;
      phase: string;
      release_date: string;
    }>(
      `SELECT id, slug, phase, release_date::text FROM games
       WHERE release_date IS NOT NULL AND phase NOT IN ('locked', 'cancelled')`,
    )
  ).rows;
  for (const game of games) {
    const next = phaseForRelease(game.release_date, today, game.phase);
    if (next !== game.phase) {
      await db.query("UPDATE games SET phase = $2 WHERE id = $1", [
        game.id,
        next,
      ]);
      summary.phases.push(`${game.slug}: ${game.phase} → ${next}`);
    }
    // Launch-day call: our call locks at launch. The score as it stands on release day (red flags included) is saved
    // as the official prediction the game is graded on, even when an earlier dated call exists (version 1.2).
    if (next === "post_launch" && daysBetween(game.release_date, today) <= 14) {
      // A hand-set Hindsight Score (content/hand-calls.ts) stays as is. A launch call already saved stays too.
      const has = await db.query(
        `SELECT 1 FROM score_snapshots WHERE game_id = $1 AND is_official_prediction
           AND ((kind = 'launch' AND created_at >= $2::date - 1 AND created_at < $2::date + 15)
                OR change_note LIKE 'Hindsight Score,%')`,
        [game.id, game.release_date],
      );
      if (has.rows.length) continue;
      const scored = await scoreWithFlags(db, game.id, today);
      if (!scored) continue;
      const snap = await db.query<{ id: string }>(
        `INSERT INTO score_snapshots (game_id, kind, flop_risk, band, change_note, is_official_prediction, weight_version_id)
         VALUES ($1, 'launch', $2, $3, $4, true, $5) RETURNING id`,
        [
          game.id,
          scored.risk,
          scored.band,
          `Our call, locked at launch on ${game.release_date}: ${scored.band}, Flop Risk ${scored.risk}` +
            (scored.added > 0 ? ` (red flags added ${scored.added})` : "") +
            `. This is the call the game is graded against ${lockDaysFor(game.release_date)} days after launch.`,
          scored.latest.weight_version_id ?? CURRENT_WEIGHT_VERSION,
        ],
      );
      await db.query(
        `INSERT INTO signal_scores (snapshot_id, signal, value, reason, source_ids)
         SELECT $1, signal, value, reason, source_ids FROM signal_scores WHERE snapshot_id = $2`,
        [snap.rows[0].id, scored.latest.id],
      );
      summary.launchCalls.push(`${game.slug}: ${scored.risk} ${scored.band}`);
    }
  }
}

/**
 * The score as the game page shows it: the latest Flop Risk plus red flags confirmed since it was set. A made call
 * already counts the flags before it, so flags are counted from its date (same rule as the game page).
 */
async function scoreWithFlags(db: Db, gameId: string, today: string) {
  const game = (
    await db.query<{
      title: string;
      slug: string;
      release_date: string | null;
      dev_start: string | null;
      studio_name: string;
    }>(
      `SELECT g.title, g.slug, g.release_date::text, g.dev_start::text, s.name AS studio_name
       FROM games g JOIN studios s ON s.id = g.studio_id WHERE g.id = $1`,
      [gameId],
    )
  ).rows[0];
  if (!game) return null;
  const snaps = (
    await db.query<{
      id: string;
      created_at: string;
      flop_risk: string;
      change_note: string | null;
      weight_version_id: string | null;
    }>(
      `SELECT id, created_at::text, flop_risk::text, change_note, weight_version_id FROM score_snapshots
       WHERE game_id = $1 AND flop_risk IS NOT NULL AND kind <> 'lock' ORDER BY created_at`,
      [gameId],
    )
  ).rows;
  const latest = snaps.at(-1);
  if (!latest) return null;
  const events = (
    await db.query<{
      id: string;
      type: string;
      date: string | null;
      date_precision: string;
      headline: string;
      summary: string | null;
      status: string;
      game_slug: string | null;
      sources: number;
    }>(
      `SELECT e.id, e.type, e.date::text, e.date_precision, e.headline, e.summary, e.status, g.slug AS game_slug,
              (SELECT count(*)::int FROM event_sources es WHERE es.event_id = e.id) AS sources
       FROM events e LEFT JOIN games g ON g.id = e.game_id
       WHERE e.game_id = $1 OR (e.game_id IS NULL AND e.studio_id = (SELECT studio_id FROM games WHERE id = $1))`,
      [gameId],
    )
  ).rows;
  const madeCall = (latest.change_note ?? "").startsWith("Our call,");
  const base = Number(latest.flop_risk);
  const assessment = assessGame({
    game: {
      title: game.title,
      slug: game.slug,
      studioName: game.studio_name,
      devStart: game.dev_start,
      releaseDate: game.release_date,
    },
    events: events.map((e) => ({
      id: e.id,
      type: e.type,
      date: e.date,
      datePrecision: e.date_precision,
      headline: e.headline,
      summary: e.summary,
      status: e.status,
      gameSlug: e.game_slug,
      sourceCount: Number(e.sources),
    })),
    flopRisk: base,
    asOf: today,
    baselineDate: (madeCall ? latest : snaps[0]).created_at.slice(0, 10),
    sweepNote: latest.change_note,
  });
  const risk = Math.min(100, Math.round(base + assessment.added));
  return { risk, band: bandFromFlopRisk(risk), added: assessment.added, latest };
}

/**
 * First dated call: 90 days before release, the score as it stands (red flags included) is saved as an official
 * prediction. A game first scored inside 90 days gets it at the next run. The call keeps following the score
 * until launch day, when the launch-day call locks it.
 */
async function makeCalls(db: Db, today: string, summary: LifecycleSummary) {
  const due = (
    await db.query<{ id: string; slug: string; release_date: string }>(
      `SELECT g.id, g.slug, g.release_date::text
       FROM (SELECT * FROM games WHERE NOT is_dlc) g
       WHERE g.release_date IS NOT NULL AND g.phase NOT IN ('locked', 'cancelled', 'post_launch')
         AND g.release_date > $1::date AND g.release_date <= $1::date + ${CALL_LEAD_DAYS}
         AND NOT EXISTS (
           SELECT 1 FROM score_snapshots o WHERE o.game_id = g.id AND o.is_official_prediction
             AND o.created_at >= g.release_date - ${CALL_LEAD_DAYS} AND o.created_at < g.release_date + 1
         )
       ORDER BY g.release_date LIMIT 40`,
      [today],
    )
  ).rows;
  for (const game of due) {
    const scored = await scoreWithFlags(db, game.id, today);
    if (!scored) continue;
    const { risk, band } = scored;
    const days = daysBetween(today, game.release_date);
    const snap = await db.query<{ id: string }>(
      `INSERT INTO score_snapshots (game_id, kind, flop_risk, band, change_note, is_official_prediction, weight_version_id)
       VALUES ($1, 'scheduled', $2, $3, $4, true, $5) RETURNING id`,
      [
        game.id,
        risk,
        band,
        `Our call, made ${days} days before the ${game.release_date} release: ${band}, Flop Risk ${risk}` +
          (scored.added > 0
            ? ` (red flags since the starting score added ${scored.added})`
            : "") +
          `. It follows the news until launch day, when it locks and becomes the call the game is graded on.`,
        scored.latest.weight_version_id ?? CURRENT_WEIGHT_VERSION,
      ],
    );
    await db.query(
      `INSERT INTO signal_scores (snapshot_id, signal, value, reason, source_ids)
       SELECT $1, signal, value, reason, source_ids FROM signal_scores WHERE snapshot_id = $2`,
      [snap.rows[0].id, scored.latest.id],
    );
    (summary.calls ??= []).push(`${game.slug}: ${risk} ${band} (${days}d out)`);
  }
}

// ---------- 2. Steam ----------

/**
 * Steam blocks requests from Cloudflare, so Steam is read by the GitHub job scripts/steam-relay.mjs
 * (hourly). It asks GET /api/ingest/steam for the jobs below and posts the results back.
 */
export type SteamJobs = {
  lookups: { slug: string; title: string }[];
  apps: { slug: string; appId: number; players: boolean; reviews: boolean }[];
};

export async function steamJobs(db: Db, today: string): Promise<SteamJobs> {
  const lookups = (
    await db.query<{ slug: string; title: string; platforms: string[] }>(
      `SELECT slug, title, platforms FROM games
       WHERE NOT is_dlc AND steam_app_id IS NULL AND phase NOT IN ('cancelled', 'locked')
         AND (phase IN ('launch_window', 'post_launch') OR (release_date IS NOT NULL AND release_date <= $1::date + 120))
       ORDER BY release_date NULLS LAST LIMIT 20`,
      [today],
    )
  ).rows.filter(
    (game) =>
      !game.platforms?.length ||
      game.platforms.some((p) => /pc|win|steam/i.test(p)),
  );
  const apps = (
    await db.query<{
      slug: string;
      steam_app_id: number;
      recent: boolean;
      reviewed: boolean;
      phase: string;
    }>(
      `SELECT g.slug, g.steam_app_id, g.phase,
              (g.release_date IS NULL OR g.release_date >= $1::date - ${LOCK_DAYS + 10}) AS recent,
              EXISTS (SELECT 1 FROM metrics m WHERE m.game_id = g.id AND m.metric = 'owner_review_pct' AND m.as_of = $1::date) AS reviewed
       FROM (SELECT * FROM games WHERE NOT is_dlc) g
       WHERE g.steam_app_id IS NOT NULL AND g.phase IN ('launch_window', 'post_launch')`,
      [today],
    )
  ).rows;
  return {
    lookups: lookups.map((game) => ({ slug: game.slug, title: game.title })),
    apps: apps.map((game) => ({
      slug: game.slug,
      appId: Number(game.steam_app_id),
      players: game.recent,
      reviews: game.phase === "post_launch" && !game.reviewed,
    })),
  };
}

export type SteamPayload = {
  ids?: { slug: string; appId: number }[];
  players?: { slug: string; count: number }[];
  reviews?: { slug: string; positive: number; total: number }[];
};

const positiveInt = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0;

/** Stores what the GitHub Steam job found. Only games the jobs list asked about are accepted. */
export async function saveSteam(db: Db, today: string, payload: SteamPayload) {
  const jobs = await steamJobs(db, today);
  const wantedIds = new Set(jobs.lookups.map((job) => job.slug));
  const apps = new Map(jobs.apps.map((job) => [job.slug, job]));
  const saved = { ids: 0, players: 0, reviews: 0 };
  const game = async (slug: string) =>
    (
      await db.query<{
        id: string;
        title: string;
        steam_app_id: number | null;
      }>("SELECT id, title, steam_app_id FROM games WHERE slug = $1", [slug])
    ).rows[0];

  for (const row of payload.ids ?? []) {
    if (!wantedIds.has(row.slug) || !positiveInt(row.appId) || row.appId === 0)
      continue;
    await db.query(
      "UPDATE games SET steam_app_id = $2 WHERE slug = $1 AND steam_app_id IS NULL",
      [row.slug, row.appId],
    );
    saved.ids += 1;
  }
  for (const row of payload.players ?? []) {
    const job = apps.get(row.slug);
    if (!job?.players || !positiveInt(row.count)) continue;
    const g = await game(row.slug);
    if (!g?.steam_app_id) continue;
    const sourceId = await steamSource(db, Number(g.steam_app_id), g.title);
    const updated = await db.query(
      `UPDATE metrics SET value = GREATEST(value, $3) WHERE game_id = $1 AND metric = 'steam_peak' AND as_of = $2::date`,
      [g.id, today, row.count],
    );
    if (!updated.rowCount) {
      await db.query(
        `INSERT INTO metrics (game_id, metric, value, as_of, source_id) VALUES ($1, 'steam_peak', $3, $2::date, $4)`,
        [g.id, today, row.count, sourceId],
      );
    }
    saved.players += 1;
  }
  let metricsReady = false;
  for (const row of payload.reviews ?? []) {
    const job = apps.get(row.slug);
    if (
      !job?.reviews ||
      !positiveInt(row.positive) ||
      !positiveInt(row.total) ||
      row.total < 1 ||
      row.positive > row.total
    )
      continue;
    const g = await game(row.slug);
    if (!g?.steam_app_id) continue;
    const sourceId = await steamSource(db, Number(g.steam_app_id), g.title);
    await db.query(
      `INSERT INTO metrics (game_id, metric, value, as_of, source_id) VALUES ($1, 'owner_review_pct', $2, $3::date, $4)`,
      [g.id, Math.round((row.positive / row.total) * 100), today, sourceId],
    );
    // How many reviews the % comes from: a grade needs a real sample, not a few hundred players.
    if (!metricsReady) {
      await db.query(ENSURE_RECEPTION_METRICS);
      metricsReady = true;
    }
    await db.query(
      `INSERT INTO metrics (game_id, metric, value, as_of, source_id) VALUES ($1, 'owner_review_count', $2, $3::date, $4)`,
      [g.id, row.total, today, sourceId],
    );
    saved.reviews += 1;
  }
  return saved;
}

// ---------- 3. Lock ----------

/**
 * What this studio's earlier games usually drew on Steam: the median of their highest concurrent players, from games
 * released before this one (same rule as the game page's early read). Null when there's no earlier Steam launch.
 */
export async function expectedSteamPeak(
  db: Db,
  gameId: string,
): Promise<{ value: number; games: number } | null> {
  const row = (
    await db.query<{ value: string | null; games: string }>(
      `WITH me AS (SELECT studio_id, release_date FROM games WHERE id = $1),
       peaks AS (
         SELECT g.id, max(m.value)::float AS peak
         FROM games g JOIN metrics m ON m.game_id = g.id AND m.metric = 'steam_peak', me
         WHERE g.studio_id = me.studio_id AND g.id <> $1 AND NOT g.is_dlc
           AND g.release_date IS NOT NULL AND (me.release_date IS NULL OR g.release_date < me.release_date)
         GROUP BY g.id
       )
       SELECT (percentile_cont(0.5) WITHIN GROUP (ORDER BY peak))::text AS value, count(*)::text AS games FROM peaks`,
      [gameId],
    )
  ).rows[0];
  const value = Number(row?.value ?? 0);
  const games = Number(row?.games ?? 0);
  return games > 0 && value > 0 ? { value: Math.round(value), games } : null;
}

/**
 * Players measure at the final grade. How much of the launch peak a game kept, averaged with how big that launch was
 * against the studio's earlier games (grading update, Dec 22 2026). Keeping half of a small launch is not a Hit-level audience.
 */
export function retentionScore(
  samples: { day: number; value: number }[],
  expected?: { value: number; games: number } | null,
  /** The day the game is graded: 60 (version 1.2), or 90 for games graded under version 1.1. */
  gradeDay: number = LOCK_AFTER_DAYS,
): { score: number; reason: string } | null {
  const peak = Math.max(
    0,
    ...samples.filter((s) => s.day >= 0 && s.day <= 14).map((s) => s.value),
  );
  if (peak < 50) return null;
  const near = (from: number, to: number) => {
    const values = samples
      .filter((s) => s.day >= from && s.day <= to)
      .map((s) => s.value);
    return values.length ? Math.max(...values) : null;
  };
  const d30 = near(26, 34);
  const dEnd = near(gradeDay - 6, gradeDay + 6);
  const shares = [d30, dEnd]
    .filter((v): v is number => v != null)
    .map((v) => v / peak);
  if (!shares.length) return null;
  const average = shares.reduce((a, b) => a + b, 0) / shares.length;
  const kept = Math.round(
    Math.min(100, (average / RETENTION_FULL_MARKS) * 100),
  );
  const size =
    expected && expected.value > 0
      ? expectationScore(peak, expected.value)
      : null;
  const score = size == null ? kept : Math.round((kept + size) / 2);
  const parts = [
    `launch peak ${peak.toLocaleString("en-US")}`,
    d30 != null ? `${Math.round((d30 / peak) * 100)}% at 30 days` : null,
    dEnd != null ? `${Math.round((dEnd / peak) * 100)}% at ${gradeDay} days` : null,
  ].filter(Boolean);
  const against =
    size == null
      ? ""
      : ` The studio's earlier games usually peaked near ${expected!.value.toLocaleString("en-US")}, so the launch scores ${size} for size; retention ${kept} and size ${size} average to ${score}.`;
  return {
    score,
    reason: `Steam concurrent players: ${parts.join(", ")}. Keeping half the launch peak scores 100 for retention.${against}`,
  };
}

type Judged = Partial<
  Record<SuccessKey, { value: number | null; reason: string }>
>;

async function judgeWithClaude(input: {
  title: string;
  release: string;
  missing: SuccessKey[];
  measured: string;
  news: string;
}): Promise<Judged> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("ANTHROPIC_API_KEY unset");
  const meta = WEIGHT_VERSIONS.find((version) => version.id === "v1")?.weights
    .successMeta;
  const definitions = input.missing
    .map(
      (k) => `- ${k} (${meta?.[k]?.name ?? k}): ${meta?.[k]?.measures ?? ""}`,
    )
    .join("\n");
  const prompt =
    `You grade how a video game actually did, for GGMetric's Success Score. Score each component below from 0 ` +
    `(disaster) to 100 (exceptional), using ONLY these definitions:\n${definitions}\n\n` +
    `Game: ${input.title}, released ${input.release}.\n\nMeasured data already on file:\n${input.measured}\n\n` +
    `News on file since release:\n${input.news}\n\n` +
    `Rules: use only the data and news above. Do not invent sales numbers, player counts, or events. ` +
    `studio_aftermath: if the news shows no sequel or DLC greenlight, layoffs, cancelled DLC, leadership exits, or ` +
    `closure since release, score it 50 (no change) and say so. For the other components, if the news gives no real ` +
    `evidence, return null. Each reason is one plain sentence a reader can check.\n\n` +
    `Return only JSON: {"<component>": {"value": number or null, "reason": string}, ...}`;
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    signal: AbortSignal.timeout(90_000),
    body: JSON.stringify({
      model: process.env.ANTHROPIC_BASELINE_MODEL ?? "claude-sonnet-5-5",
      max_tokens: 1500,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!response.ok)
    throw new Error(
      `Claude ${response.status}: ${(await response.text()).slice(0, 160)}`,
    );
  const body = (await response.json()) as {
    content?: { type: string; text?: string }[];
  };
  const text = body.content?.find((part) => part.type === "text")?.text ?? "";
  return JSON.parse(
    text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1),
  ) as Judged;
}

/**
 * Success Score with the methodology weights. A missing component is left out and the rest are re-weighted, but a
 * grade has to be measured, not just reviewed:
 *  - reception (critic or owner reviews) plus at least three components in all;
 *  - at least one of sales (commercial) or players (retention), so reviews alone never grade a game. On the last
 *    try (`finalTry`) a game with neither still grades, but no better than Solid;
 *  - a Hit needs sales or players at Hit level too, not just reviews;
 *  - a shutdown since launch (`ended`: servers off or the studio closed) is a Flop.
 */
export function weightedSuccess(
  components: Partial<Record<SuccessKey, number>>,
  opts: { ended?: boolean; finalTry?: boolean } = {},
): { score: number; missing: SuccessKey[]; caps: string[] } | null {
  const keys = Object.keys(SUCCESS_WEIGHTS) as SuccessKey[];
  const present = keys.filter((k) => components[k] != null);
  const missing = keys.filter((k) => components[k] == null);
  if (present.length < 3) return null;
  if (components.critic_reception == null && components.owner_reviews == null)
    return null;
  const sales = components.commercial_performance ?? null;
  const playing = components.player_retention ?? null;
  const measuredReach = sales != null || playing != null;
  if (!measuredReach && !opts.finalTry) return null;
  const weight = present.reduce((sum, k) => sum + SUCCESS_WEIGHTS[k], 0);
  let score =
    present.reduce(
      (sum, k) => sum + SUCCESS_WEIGHTS[k] * (components[k] as number),
      0,
    ) / weight;
  const caps: string[] = [];
  const reach = Math.max(sales ?? -1, playing ?? -1);
  if (score >= 80 && reach < 80) {
    score = 79;
    caps.push(
      measuredReach
        ? "Held at Solid: sales and players weren't at Hit level."
        : "Held at Solid: no sales or player data, only reviews.",
    );
  }
  // A Hit needs the whole picture: with the studio aftermath (a fifth of the grade) unknown, hold at Solid (grading update, Dec 22 2026).
  if (score >= 80 && components.studio_aftermath == null) {
    score = 79;
    caps.push("Held at Solid: the studio aftermath isn't in yet.");
  }
  if (opts.ended && score >= 40) {
    score = 39;
    caps.push("Flop: it shut down after launch.");
  }
  return { score: Math.round(score * 10) / 10, missing, caps };
}

async function lockGames(
  db: Db,
  today: string,
  summary: LifecycleSummary,
  limit = MAX_LOCKS_PER_RUN,
) {
  const due = (
    await db.query<{
      id: string;
      slug: string;
      title: string;
      release_date: string;
      studio_id: string;
    }>(
      `SELECT g.id, g.slug, g.title, g.release_date::text, g.studio_id FROM (SELECT * FROM games WHERE NOT is_dlc) g
       WHERE g.phase = 'post_launch' AND g.release_date IS NOT NULL AND g.release_date <= $1::date - ${LOCK_DAYS}
         -- Back-catalog games wait two days after they're added, so the hourly Steam job can fetch their reviews first.
         AND (g.catalog_added_at IS NULL OR g.catalog_added_at < now() - interval '2 days')
         AND NOT EXISTS (SELECT 1 FROM score_snapshots s WHERE s.game_id = g.id AND s.kind = 'lock')
         -- A game without enough evidence yet waits 3 days before another try, so it can't block the queue.
         AND (g.lock_tried_at IS NULL OR g.lock_tried_at < now() - interval '3 days')
       ORDER BY g.lock_tried_at NULLS FIRST, g.release_date LIMIT ${limit}`,
      [today],
    )
  ).rows;
  for (const game of due) {
    try {
      const call = (
        await db.query<{
          flop_risk: string;
          band: string;
          weight_version_id: string | null;
        }>(
          `SELECT flop_risk::text, band, weight_version_id FROM score_snapshots
           WHERE game_id = $1 AND is_official_prediction AND flop_risk IS NOT NULL
           ORDER BY (created_at < $2::date + 1 OR (kind = 'launch' AND created_at < $2::date + 15)) DESC, created_at DESC LIMIT 1`,
          [game.id, game.release_date],
        )
      ).rows[0];
      const metric = async (name: string) =>
        (
          await db.query<{
            value: string;
            as_of: string | null;
            outlet: string | null;
          }>(
            `SELECT m.value::text, m.as_of::text, src.outlet FROM metrics m LEFT JOIN sources src ON src.id = m.source_id
             WHERE m.game_id = $1 AND m.metric = $2 ORDER BY m.as_of DESC NULLS LAST LIMIT 1`,
            [game.id, name],
          )
        ).rows[0];
      const components: Partial<Record<SuccessKey, number>> = {};
      const reasons: Partial<
        Record<SuccessKey, { reason: string; basis: "measured" | "judged" }>
      > = {};
      const critic = await metric("critic_avg");
      if (critic) {
        components.critic_reception = Math.min(100, Number(critic.value));
        reasons.critic_reception = {
          reason: `Critic average ${critic.value} (${critic.outlet ?? "OpenCritic"}).`,
          basis: "measured",
        };
      }
      const owners = await metric("owner_review_pct");
      if (owners) {
        components.owner_reviews = Number(owners.value);
        reasons.owner_reviews = {
          reason: `${owners.value}% of Steam owner reviews are positive.`,
          basis: "measured",
        };
      } else {
        const players = await metric("player_rating");
        const count = await metric("player_ratings");
        if (players && count && Number(count.value) >= MIN_PLAYER_RATINGS) {
          components.owner_reviews = Math.round(Number(players.value));
          reasons.owner_reviews = {
            reason: `Players rate it ${Math.round(Number(players.value))}/100 on IGDB (${count.value} ratings). Not on Steam.`,
            basis: "measured",
          };
        }
      }
      const samples = (
        await db.query<{ as_of: string; value: string }>(
          `SELECT as_of::text, value::text FROM metrics WHERE game_id = $1 AND metric = 'steam_peak' AND as_of IS NOT NULL`,
          [game.id],
        )
      ).rows.map((row) => ({
        day: daysBetween(game.release_date, row.as_of),
        value: Number(row.value),
      }));
      const retention = retentionScore(
        samples,
        await expectedSteamPeak(db, game.id),
        lockDaysFor(game.release_date),
      );
      if (retention) {
        components.player_retention = retention.score;
        reasons.player_retention = {
          reason: retention.reason,
          basis: "measured",
        };
      }
      // Publisher-announced sales (stored in millions) are measured, not judged.
      const sold = await metric("units_sold");
      if (sold && Number(sold.value) > 0) {
        const units = Math.round(Number(sold.value) * 1_000_000);
        components.commercial_performance = salesScore(units);
        reasons.commercial_performance = {
          reason: `${units.toLocaleString("en-US")} copies sold, as announced${sold.outlet ? ` (${sold.outlet})` : ""}.`,
          basis: "measured",
        };
      }

      const missing = (Object.keys(SUCCESS_WEIGHTS) as SuccessKey[]).filter(
        (k) => components[k] == null,
      );
      if (missing.length) {
        const events = (
          await db.query<{
            date: string | null;
            type: string;
            status: string;
            headline: string;
          }>(
            `SELECT date::text, type, status, headline FROM events
             WHERE (game_id = $1 OR (game_id IS NULL AND studio_id = $2)) AND date >= $3::date
             ORDER BY date LIMIT 40`,
            [game.id, game.studio_id, game.release_date],
          )
        ).rows;
        const headlines =
          game.title.length >= 4
            ? (
                await db
                  .query<{
                    published_at: string;
                    outlet: string;
                    title: string;
                  }>(
                    `SELECT published_at::date::text AS published_at, outlet, title FROM relay_items
                 WHERE published_at >= $1::date AND title ILIKE $2 ORDER BY published_at DESC LIMIT 60`,
                    [game.release_date, `%${game.title.replace(/[%_]/g, "")}%`],
                  )
                  .catch(() => ({
                    rows: [] as {
                      published_at: string;
                      outlet: string;
                      title: string;
                    }[],
                  }))
              ).rows
            : [];
        const news = [
          ...events.map(
            (e) => `- ${e.date ?? ""} [${e.type}, ${e.status}] ${e.headline}`,
          ),
          ...headlines.map(
            (h) => `- ${h.published_at} ${h.outlet}: ${h.title}`,
          ),
        ];
        const measured = Object.entries(reasons)
          .map(
            ([k, v]) => `- ${k}: ${components[k as SuccessKey]} (${v?.reason})`,
          )
          .join("\n");
        const judged = await judgeWithClaude({
          title: game.title,
          release: game.release_date,
          missing,
          measured: measured || "None.",
          news: news.length ? news.join("\n") : "None on file.",
        });
        for (const k of missing) {
          const row = judged[k];
          const value = Number(row?.value);
          if (row && row.value != null && Number.isFinite(value)) {
            components[k] = Math.min(100, Math.max(0, Math.round(value)));
            reasons[k] = {
              reason: `Judged from the news on file: ${clipSentence(String(row.reason ?? ""), 600)}`,
              basis: "judged",
            };
          }
        }
      }

      const ended =
        (
          await db.query(
            `SELECT 1 FROM events WHERE type = 'shutdown' AND status = 'confirmed' AND date >= $3::date
             AND (game_id = $1 OR (game_id IS NULL AND studio_id = $2)) LIMIT 1`,
            [game.id, game.studio_id, game.release_date],
          )
        ).rows.length > 0;
      const lastTry = daysBetween(game.release_date, today) >= LOCK_DAYS + 60;
      const graded =
        weightedSuccess(components, { ended }) ??
        (lastTry
          ? weightedSuccess(components, { ended, finalTry: true })
          : null);
      if (!graded) {
        // Not enough evidence yet. Keep trying for 60 more days, then lock as not gradable.
        if (daysBetween(game.release_date, today) < LOCK_DAYS + 60) {
          summary.lockFailed.push(`${game.slug}: not enough data to grade yet`);
          await db.query(
            "UPDATE games SET lock_tried_at = now() WHERE id = $1",
            [game.id],
          );
          continue;
        }
      }
      const outcome = graded ? bandFromSuccess(graded.score) : null;
      const missingNote =
        (graded?.missing.length
          ? ` Not available: ${graded.missing.join(", ")}; the other components were re-weighted.`
          : "") + (graded?.caps.length ? ` ${graded.caps.join(" ")}` : "");
      const note = graded
        ? `Locked at the final grade, ${lockDaysFor(game.release_date)} days after release. Success Score ${graded.score} (${outcome}).${missingNote}` +
          (call
            ? ` The official call was Flop Risk ${call.flop_risk} (${call.band}).`
            : "")
        : `Locked ${LOCK_DAYS + 60} days after release without enough data to grade.`;
      const snap = await db.query<{ id: string }>(
        `INSERT INTO score_snapshots (game_id, kind, flop_risk, success_score, band, change_note, is_official_prediction, weight_version_id)
         VALUES ($1, 'lock', $2, $3, $4, $5, false, $6) RETURNING id`,
        [
          game.id,
          call?.flop_risk ?? null,
          graded?.score ?? null,
          outcome,
          note,
          call?.weight_version_id ?? CURRENT_WEIGHT_VERSION,
        ],
      );
      for (const [k, v] of Object.entries(reasons)) {
        const value = components[k as SuccessKey];
        if (value == null || !v) continue;
        await db.query(
          `INSERT INTO success_components (snapshot_id, component, value, basis, reason) VALUES ($1, $2, $3, $4, $5)`,
          [snap.rows[0].id, k, value, v.basis, v.reason],
        );
      }
      await db.query("UPDATE games SET phase = 'locked' WHERE id = $1", [
        game.id,
      ]);
      summary.locked.push(
        `${game.slug}: ${graded ? `${graded.score} ${outcome}` : "ungraded"}`,
      );
    } catch (error) {
      summary.lockFailed.push(
        `${game.slug}: ${error instanceof Error ? error.message : "lock failed"}`,
      );
      await db
        .query("UPDATE games SET lock_tried_at = now() WHERE id = $1", [
          game.id,
        ])
        .catch(() => undefined);
    }
  }
}

export async function runLifecycle(
  db: Db,
  today: string,
  lockLimit = MAX_LOCKS_PER_RUN,
): Promise<LifecycleSummary> {
  const summary: LifecycleSummary = {
    ok: true,
    phases: [],
    launchCalls: [],
    locked: [],
    lockFailed: [],
  };
  for (const sql of ENSURE) await db.query(sql);
  await makeCalls(db, today, summary);
  await advancePhases(db, today, summary);
  await lockGames(db, today, summary, lockLimit);
  return summary;
}

/** Locks only, for the hourly backlog batches between full passes. */
export async function runLocks(
  db: Db,
  today: string,
  limit: number,
): Promise<LifecycleSummary> {
  const summary: LifecycleSummary = {
    ok: true,
    phases: [],
    launchCalls: [],
    locked: [],
    lockFailed: [],
  };
  for (const sql of ENSURE) await db.query(sql);
  await lockGames(db, today, summary, limit);
  return summary;
}
