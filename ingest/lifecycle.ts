import type { QueryResult, QueryResultRow } from "pg";
import { bandFromSuccess, SUCCESS_WEIGHTS, WEIGHT_VERSIONS, type SuccessKey } from "../lib/scoring";
import { reviewPercent } from "./facts";
import { normalize } from "./text";

/**
 * Game lifecycle, run every ingest:
 * 1. Phases follow the release date: final_year inside 12 months, launch_window inside 30 days,
 *    post_launch once it ships. Shipping writes the launch-day call (an official prediction).
 * 2. Steam: link app ids, store owner review % and concurrent-player samples.
 * 3. Lock: 180 days after release the game is graded with the methodology's Success Score and locked.
 *    Measured components (OpenCritic, Steam reviews, Steam retention) are used when they exist; the rest
 *    are judged by Claude from the stored news, each with a reason.
 */

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

const DAY = 86_400_000;
export const LOCK_DAYS = 180;
/** Retaining this share of the launch peak scores 100 for Player Retention. */
const RETENTION_FULL_MARKS = 0.5;
const MAX_LOCKS_PER_RUN = 3;

const ENSURE = [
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
  steamLinked: string[];
  steamSamples: number;
  reviews: number;
  locked: string[];
  lockFailed: string[];
};

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY);
}

/** The phase a release date implies. Never used to move a locked or cancelled game. */
export function phaseForRelease(release: string, today: string, current: string): string {
  const days = daysBetween(today, release);
  if (days <= 0) return "post_launch";
  if (days <= 30) return "launch_window";
  if (days <= 365) return "final_year";
  return current === "post_launch" || current === "launch_window" || current === "final_year" ? "in_development" : current;
}

async function steamSource(db: Db, appId: number, title: string): Promise<string> {
  const url = `https://store.steampowered.com/app/${appId}`;
  const found = await db.query<{ id: string }>("SELECT id FROM sources WHERE url = $1 LIMIT 1", [url]);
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
    await db.query<{ id: string; slug: string; phase: string; release_date: string }>(
      `SELECT id, slug, phase, release_date::text FROM games
       WHERE release_date IS NOT NULL AND phase NOT IN ('locked', 'cancelled')`,
    )
  ).rows;
  for (const game of games) {
    const next = phaseForRelease(game.release_date, today, game.phase);
    if (next !== game.phase) {
      await db.query("UPDATE games SET phase = $2 WHERE id = $1", [game.id, next]);
      summary.phases.push(`${game.slug}: ${game.phase} → ${next}`);
    }
    // Launch-day call: the score as it stood when the game shipped (only near the release day).
    if (next === "post_launch" && daysBetween(game.release_date, today) <= 14) {
      const has = await db.query("SELECT 1 FROM score_snapshots WHERE game_id = $1 AND kind = 'launch'", [game.id]);
      if (has.rows.length) continue;
      const latest = (
        await db.query<{ id: string; flop_risk: string; band: string; weight_version_id: string | null }>(
          `SELECT id, flop_risk::text, band, weight_version_id FROM score_snapshots
           WHERE game_id = $1 AND flop_risk IS NOT NULL ORDER BY created_at DESC LIMIT 1`,
          [game.id],
        )
      ).rows[0];
      if (!latest) continue;
      const snap = await db.query<{ id: string }>(
        `INSERT INTO score_snapshots (game_id, kind, flop_risk, band, change_note, is_official_prediction, weight_version_id)
         VALUES ($1, 'launch', $2, $3, $4, true, $5) RETURNING id`,
        [
          game.id,
          latest.flop_risk,
          latest.band,
          `Launch-day call: the Flop Risk as it stood when the game shipped on ${game.release_date}. It is graded when the game locks ${LOCK_DAYS} days later.`,
          latest.weight_version_id,
        ],
      );
      await db.query(
        `INSERT INTO signal_scores (snapshot_id, signal, value, reason, source_ids)
         SELECT $1, signal, value, reason, source_ids FROM signal_scores WHERE snapshot_id = $2`,
        [snap.rows[0].id, latest.id],
      );
      summary.launchCalls.push(`${game.slug}: ${latest.flop_risk} ${latest.band}`);
    }
  }
}

// ---------- 2. Steam ----------

async function linkSteam(db: Db, today: string, summary: LifecycleSummary) {
  const games = (
    await db.query<{ id: string; slug: string; title: string; platforms: string[] }>(
      `SELECT id, slug, title, platforms FROM games
       WHERE steam_app_id IS NULL AND phase NOT IN ('cancelled')
         AND (phase IN ('launch_window', 'post_launch') OR (release_date IS NOT NULL AND release_date <= $1::date + 120))
       LIMIT 10`,
      [today],
    )
  ).rows;
  for (const game of games) {
    if (game.platforms?.length && !game.platforms.some((p) => /pc|win|steam/i.test(p))) continue;
    try {
      const response = await fetch(
        `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(game.title)}&cc=us&l=en`,
        { signal: AbortSignal.timeout(15_000) },
      );
      if (!response.ok) continue;
      const body = (await response.json()) as { items?: { id: number; name: string; type?: string }[] };
      const want = normalize(game.title).replace(/[^a-z0-9]/g, "");
      const hit = body.items?.find((item) => normalize(item.name).replace(/[^a-z0-9]/g, "") === want);
      if (!hit) continue;
      await db.query("UPDATE games SET steam_app_id = $2 WHERE id = $1", [game.id, hit.id]);
      summary.steamLinked.push(`${game.slug}: ${hit.id}`);
    } catch {
      // A failed lookup is retried next run.
    }
  }
}

/** Store today's highest concurrent-player sample as steam_peak. Called every run and hourly. */
export async function sampleSteamPlayers(db: Db, today: string): Promise<number> {
  const games = (
    await db.query<{ id: string; title: string; steam_app_id: number }>(
      `SELECT id, title, steam_app_id FROM games
       WHERE steam_app_id IS NOT NULL AND phase IN ('launch_window', 'post_launch')
         AND (release_date IS NULL OR release_date >= $1::date - ${LOCK_DAYS + 10})`,
      [today],
    )
  ).rows;
  let samples = 0;
  for (const game of games) {
    try {
      const response = await fetch(
        `https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${game.steam_app_id}`,
        { signal: AbortSignal.timeout(15_000) },
      );
      if (!response.ok) continue;
      const body = (await response.json()) as { response?: { player_count?: number; result?: number } };
      const count = body.response?.player_count;
      if (body.response?.result !== 1 || typeof count !== "number") continue;
      const sourceId = await steamSource(db, game.steam_app_id, game.title);
      const updated = await db.query(
        `UPDATE metrics SET value = GREATEST(value, $3) WHERE game_id = $1 AND metric = 'steam_peak' AND as_of = $2::date`,
        [game.id, today, count],
      );
      if (!updated.rowCount) {
        await db.query(
          `INSERT INTO metrics (game_id, metric, value, as_of, source_id) VALUES ($1, 'steam_peak', $3, $2::date, $4)`,
          [game.id, today, count, sourceId],
        );
      }
      samples += 1;
    } catch {
      // Skip this sample; the next one is an hour away.
    }
  }
  return samples;
}

async function storeSteamReviews(db: Db, today: string): Promise<number> {
  const games = (
    await db.query<{ id: string; title: string; steam_app_id: number }>(
      `SELECT g.id, g.title, g.steam_app_id FROM games g
       WHERE g.steam_app_id IS NOT NULL AND g.phase = 'post_launch'
         AND NOT EXISTS (SELECT 1 FROM metrics m WHERE m.game_id = g.id AND m.metric = 'owner_review_pct' AND m.as_of = $1::date)`,
      [today],
    )
  ).rows;
  let stored = 0;
  for (const game of games) {
    try {
      const response = await fetch(
        `https://store.steampowered.com/appreviews/${game.steam_app_id}?json=1&language=all&purchase_type=all&num_per_page=0`,
        { signal: AbortSignal.timeout(15_000) },
      );
      if (!response.ok) continue;
      const pct = reviewPercent(await response.json());
      if (pct == null) continue;
      const sourceId = await steamSource(db, game.steam_app_id, game.title);
      await db.query(
        `INSERT INTO metrics (game_id, metric, value, as_of, source_id) VALUES ($1, 'owner_review_pct', $2, $3::date, $4)`,
        [game.id, pct, today, sourceId],
      );
      stored += 1;
    } catch {
      // Retried next run.
    }
  }
  return stored;
}

// ---------- 3. Lock ----------

/** Player Retention from Steam samples: players at ~30 and ~90 days as a share of the launch peak. */
export function retentionScore(samples: { day: number; value: number }[]): { score: number; reason: string } | null {
  const peak = Math.max(0, ...samples.filter((s) => s.day >= 0 && s.day <= 14).map((s) => s.value));
  if (peak < 50) return null;
  const near = (from: number, to: number) => {
    const values = samples.filter((s) => s.day >= from && s.day <= to).map((s) => s.value);
    return values.length ? Math.max(...values) : null;
  };
  const d30 = near(26, 34);
  const d90 = near(84, 96);
  const shares = [d30, d90].filter((v): v is number => v != null).map((v) => v / peak);
  if (!shares.length) return null;
  const average = shares.reduce((a, b) => a + b, 0) / shares.length;
  const score = Math.round(Math.min(100, (average / RETENTION_FULL_MARKS) * 100));
  const parts = [
    `launch peak ${peak.toLocaleString("en-US")}`,
    d30 != null ? `${Math.round((d30 / peak) * 100)}% at 30 days` : null,
    d90 != null ? `${Math.round((d90 / peak) * 100)}% at 90 days` : null,
  ].filter(Boolean);
  return { score, reason: `Steam concurrent players: ${parts.join(", ")}. Keeping half the launch peak scores 100.` };
}

type Judged = Partial<Record<SuccessKey, { value: number | null; reason: string }>>;

async function judgeWithClaude(input: {
  title: string;
  release: string;
  missing: SuccessKey[];
  measured: string;
  news: string;
}): Promise<Judged> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("ANTHROPIC_API_KEY unset");
  const meta = WEIGHT_VERSIONS.find((version) => version.id === "v1")?.weights.successMeta;
  const definitions = input.missing.map((k) => `- ${k} (${meta?.[k]?.name ?? k}): ${meta?.[k]?.measures ?? ""}`).join("\n");
  const prompt =
    `You grade how a video game actually did, for GGMetric's Success Score. Score each component below from 0 ` +
    `(disaster) to 100 (exceptional), using ONLY these definitions:\n${definitions}\n\n` +
    `Game: ${input.title}, released ${input.release}.\n\nMeasured data already on file:\n${input.measured}\n\n` +
    `News on file since release:\n${input.news}\n\n` +
    `Rules: use only the data and news above. Do not invent sales numbers, player counts, or events. If the news ` +
    `gives no real evidence for a component, return null for it. Each reason is one plain sentence a reader can check.\n\n` +
    `Return only JSON: {"<component>": {"value": number or null, "reason": string}, ...}`;
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    signal: AbortSignal.timeout(90_000),
    body: JSON.stringify({
      model: process.env.ANTHROPIC_BASELINE_MODEL ?? "claude-sonnet-5-5",
      max_tokens: 1500,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!response.ok) throw new Error(`Claude ${response.status}: ${(await response.text()).slice(0, 160)}`);
  const body = (await response.json()) as { content?: { type: string; text?: string }[] };
  const text = body.content?.find((part) => part.type === "text")?.text ?? "";
  return JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)) as Judged;
}

/**
 * Success Score with the methodology weights. A missing component is left out and the rest are
 * re-weighted, but only when critic or owner reception and at least three components are present.
 */
export function weightedSuccess(components: Partial<Record<SuccessKey, number>>): { score: number; missing: SuccessKey[] } | null {
  const keys = Object.keys(SUCCESS_WEIGHTS) as SuccessKey[];
  const present = keys.filter((k) => components[k] != null);
  const missing = keys.filter((k) => components[k] == null);
  if (present.length < 3) return null;
  if (components.critic_reception == null && components.owner_reviews == null) return null;
  const weight = present.reduce((sum, k) => sum + SUCCESS_WEIGHTS[k], 0);
  const score = present.reduce((sum, k) => sum + SUCCESS_WEIGHTS[k] * (components[k] as number), 0) / weight;
  return { score: Math.round(score * 10) / 10, missing };
}

async function lockGames(db: Db, today: string, summary: LifecycleSummary) {
  const due = (
    await db.query<{ id: string; slug: string; title: string; release_date: string; studio_id: string }>(
      `SELECT g.id, g.slug, g.title, g.release_date::text, g.studio_id FROM games g
       WHERE g.phase = 'post_launch' AND g.release_date IS NOT NULL AND g.release_date <= $1::date - ${LOCK_DAYS}
         AND NOT EXISTS (SELECT 1 FROM score_snapshots s WHERE s.game_id = g.id AND s.kind = 'lock')
       ORDER BY g.release_date LIMIT ${MAX_LOCKS_PER_RUN}`,
      [today],
    )
  ).rows;
  for (const game of due) {
    try {
      const call = (
        await db.query<{ flop_risk: string; band: string; weight_version_id: string | null }>(
          `SELECT flop_risk::text, band, weight_version_id FROM score_snapshots
           WHERE game_id = $1 AND is_official_prediction AND flop_risk IS NOT NULL
           ORDER BY (kind = 'launch') DESC, created_at DESC LIMIT 1`,
          [game.id],
        )
      ).rows[0];
      const metric = async (name: string) =>
        (
          await db.query<{ value: string; as_of: string | null }>(
            `SELECT value::text, as_of::text FROM metrics WHERE game_id = $1 AND metric = $2 ORDER BY as_of DESC NULLS LAST LIMIT 1`,
            [game.id, name],
          )
        ).rows[0];
      const components: Partial<Record<SuccessKey, number>> = {};
      const reasons: Partial<Record<SuccessKey, { reason: string; basis: "measured" | "judged" }>> = {};
      const critic = await metric("critic_avg");
      if (critic) {
        components.critic_reception = Math.min(100, Number(critic.value));
        reasons.critic_reception = { reason: `OpenCritic average ${critic.value}.`, basis: "measured" };
      }
      const owners = await metric("owner_review_pct");
      if (owners) {
        components.owner_reviews = Number(owners.value);
        reasons.owner_reviews = { reason: `${owners.value}% of Steam owner reviews are positive.`, basis: "measured" };
      }
      const samples = (
        await db.query<{ as_of: string; value: string }>(
          `SELECT as_of::text, value::text FROM metrics WHERE game_id = $1 AND metric = 'steam_peak' AND as_of IS NOT NULL`,
          [game.id],
        )
      ).rows.map((row) => ({ day: daysBetween(game.release_date, row.as_of), value: Number(row.value) }));
      const retention = retentionScore(samples);
      if (retention) {
        components.player_retention = retention.score;
        reasons.player_retention = { reason: retention.reason, basis: "measured" };
      }

      const missing = (Object.keys(SUCCESS_WEIGHTS) as SuccessKey[]).filter((k) => components[k] == null);
      if (missing.length) {
        const events = (
          await db.query<{ date: string | null; type: string; status: string; headline: string }>(
            `SELECT date::text, type, status, headline FROM events
             WHERE (game_id = $1 OR (game_id IS NULL AND studio_id = $2)) AND date >= $3::date
             ORDER BY date LIMIT 40`,
            [game.id, game.studio_id, game.release_date],
          )
        ).rows;
        const headlines = game.title.length >= 4
          ? (
              await db.query<{ published_at: string; outlet: string; title: string }>(
                `SELECT published_at::date::text AS published_at, outlet, title FROM relay_items
                 WHERE published_at >= $1::date AND title ILIKE $2 ORDER BY published_at DESC LIMIT 60`,
                [game.release_date, `%${game.title.replace(/[%_]/g, "")}%`],
              ).catch(() => ({ rows: [] as { published_at: string; outlet: string; title: string }[] }))
            ).rows
          : [];
        const news = [
          ...events.map((e) => `- ${e.date ?? ""} [${e.type}, ${e.status}] ${e.headline}`),
          ...headlines.map((h) => `- ${h.published_at} ${h.outlet}: ${h.title}`),
        ];
        const measured = Object.entries(reasons)
          .map(([k, v]) => `- ${k}: ${components[k as SuccessKey]} (${v?.reason})`)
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
            reasons[k] = { reason: `AI-judged from the news on file: ${String(row.reason ?? "").slice(0, 300)}`, basis: "judged" };
          }
        }
      }

      const graded = weightedSuccess(components);
      if (!graded) {
        // Not enough evidence yet. Keep trying for 60 more days, then lock as not gradable.
        if (daysBetween(game.release_date, today) < LOCK_DAYS + 60) {
          summary.lockFailed.push(`${game.slug}: not enough data to grade yet`);
          continue;
        }
      }
      const outcome = graded ? bandFromSuccess(graded.score) : null;
      const missingNote = graded?.missing.length
        ? ` Not available: ${graded.missing.join(", ")}; the other components were re-weighted.`
        : "";
      const note = graded
        ? `Locked ${LOCK_DAYS} days after release. Success Score ${graded.score} (${outcome}).${missingNote}` +
          (call ? ` The official call was Flop Risk ${call.flop_risk} (${call.band}).` : "")
        : `Locked ${LOCK_DAYS + 60} days after release without enough data to grade.`;
      const snap = await db.query<{ id: string }>(
        `INSERT INTO score_snapshots (game_id, kind, flop_risk, success_score, band, change_note, is_official_prediction, weight_version_id)
         VALUES ($1, 'lock', $2, $3, $4, $5, false, $6) RETURNING id`,
        [game.id, call?.flop_risk ?? null, graded?.score ?? null, outcome, note, call?.weight_version_id ?? "v1"],
      );
      for (const [k, v] of Object.entries(reasons)) {
        const value = components[k as SuccessKey];
        if (value == null || !v) continue;
        await db.query(
          `INSERT INTO success_components (snapshot_id, component, value, basis, reason) VALUES ($1, $2, $3, $4, $5)`,
          [snap.rows[0].id, k, value, v.basis, v.reason],
        );
      }
      await db.query("UPDATE games SET phase = 'locked' WHERE id = $1", [game.id]);
      summary.locked.push(`${game.slug}: ${graded ? `${graded.score} ${outcome}` : "ungraded"}`);
    } catch (error) {
      summary.lockFailed.push(`${game.slug}: ${error instanceof Error ? error.message : "lock failed"}`);
    }
  }
}

export async function runLifecycle(db: Db, today: string): Promise<LifecycleSummary> {
  const summary: LifecycleSummary = {
    ok: true,
    phases: [],
    launchCalls: [],
    steamLinked: [],
    steamSamples: 0,
    reviews: 0,
    locked: [],
    lockFailed: [],
  };
  for (const sql of ENSURE) await db.query(sql);
  await advancePhases(db, today, summary);
  await linkSteam(db, today, summary);
  summary.steamSamples = await sampleSteamPlayers(db, today);
  summary.reviews = await storeSteamReviews(db, today);
  await lockGames(db, today, summary);
  return summary;
}

