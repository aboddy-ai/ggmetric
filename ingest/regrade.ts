import type { QueryResult, QueryResultRow } from "pg";
import { logCorrection } from "../lib/corrections";
import { lockDaysFor, MIN_PLAYER_RATINGS, salesScore } from "../lib/reception";
import {
  bandFromSuccess,
  SUCCESS_WEIGHTS,
  type SuccessKey,
} from "../lib/scoring";
import { regradeCandidates } from "./backfill";
import { expectedSteamPeak, retentionScore, weightedSuccess } from "./lifecycle";

/**
 * Regrades: games graded before backfill filled in their reviews or Steam numbers. The preview recomputes the
 * measured parts of the Success Score from today's data, keeps the parts that were judged from the news at lock time,
 * and shows old vs. new. Nothing changes until Aaron approves a game in content/regrades.ts; then a new final-grade
 * entry is added (the old one stays in the history) and the Corrections Log gets a row.
 */

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ) => Promise<QueryResult<T>>;
};

type Reason = { reason: string; basis: "measured" | "judged" };
export type Regrade = {
  slug: string;
  title: string;
  lockId: string;
  oldScore: number | null;
  oldBand: string | null;
  newScore: number | null;
  newBand: string | null;
  changed: string[];
  components: Partial<Record<SuccessKey, number>>;
  reasons: Partial<Record<SuccessKey, Reason>>;
  caps: string[];
};

function daysBetween(from: string, to: string): number {
  return Math.round(
    (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) /
      86_400_000,
  );
}

async function measured(db: Db, gameId: string, release: string) {
  const components: Partial<Record<SuccessKey, number>> = {};
  const reasons: Partial<Record<SuccessKey, Reason>> = {};
  const metric = async (name: string) =>
    (
      await db.query<{ value: string; outlet: string | null }>(
        `SELECT m.value::text, src.outlet FROM metrics m LEFT JOIN sources src ON src.id = m.source_id
         WHERE m.game_id = $1 AND m.metric = $2 ORDER BY m.as_of DESC NULLS LAST LIMIT 1`,
        [gameId, name],
      )
    ).rows[0];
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
      [gameId],
    )
  ).rows.map((row) => ({
    day: daysBetween(release, row.as_of),
    value: Number(row.value),
  }));
  const retention = retentionScore(samples, await expectedSteamPeak(db, gameId), lockDaysFor(release));
  if (retention) {
    components.player_retention = retention.score;
    reasons.player_retention = { reason: retention.reason, basis: "measured" };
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
  return { components, reasons };
}

export async function regradePreview(
  db: Db,
  only?: string[],
): Promise<Regrade[]> {
  const candidates = await regradeCandidates(db);
  const out: Regrade[] = [];
  for (const candidate of candidates) {
    if (only && !only.includes(candidate.slug)) continue;
    const game = (
      await db.query<{ id: string; studio_id: string; release_date: string }>(
        "SELECT id, studio_id, release_date::text FROM games WHERE slug = $1 AND NOT is_dlc",
        [candidate.slug],
      )
    ).rows[0];
    if (!game?.release_date) continue;
    const lock = (
      await db.query<{
        id: string;
        success_score: string | null;
        band: string | null;
      }>(
        `SELECT id::text, success_score::text, band FROM score_snapshots WHERE game_id = $1 AND kind = 'lock'
         ORDER BY created_at DESC LIMIT 1`,
        [game.id],
      )
    ).rows[0];
    if (!lock) continue;
    const old = (
      await db.query<{
        component: SuccessKey;
        value: string;
        basis: "measured" | "judged";
        reason: string;
      }>(
        "SELECT component, value::text, basis, reason FROM success_components WHERE snapshot_id = $1",
        [lock.id],
      )
    ).rows;
    const now = await measured(db, game.id, game.release_date);
    const components = { ...now.components };
    const reasons = { ...now.reasons };
    // Parts judged from the news at lock time stay as they were (no new judging here).
    for (const row of old) {
      if (components[row.component] == null && row.basis === "judged") {
        components[row.component] = Number(row.value);
        reasons[row.component] = { reason: row.reason, basis: "judged" };
      }
    }
    const changed = (Object.keys(SUCCESS_WEIGHTS) as SuccessKey[]).filter(
      (k) => {
        const before = old.find((row) => row.component === k);
        const after = components[k];
        return (
          (before ? Math.round(Number(before.value)) : null) !==
          (after != null ? Math.round(after) : null)
        );
      },
    );
    if (!changed.length) continue;
    const ended =
      (
        await db.query(
          `SELECT 1 FROM events WHERE type = 'shutdown' AND status = 'confirmed' AND date >= $3::date
           AND (game_id = $1 OR (game_id IS NULL AND studio_id = $2)) LIMIT 1`,
          [game.id, game.studio_id, game.release_date],
        )
      ).rows.length > 0;
    const graded =
      weightedSuccess(components, { ended }) ??
      weightedSuccess(components, { ended, finalTry: true });
    // Nothing to show if the data still can't grade it (hand-graded case files stay as they are).
    if (!graded) continue;
    out.push({
      slug: candidate.slug,
      title: candidate.title,
      lockId: lock.id,
      oldScore: lock.success_score != null ? Number(lock.success_score) : null,
      oldBand: lock.band,
      newScore: graded?.score ?? null,
      newBand: graded ? bandFromSuccess(graded.score) : null,
      changed,
      components,
      reasons,
      caps: graded?.caps ?? [],
    });
  }
  return out;
}

/** Applies Aaron's approved regrades: a new final-grade entry plus a Corrections Log row. Runs once per game. */
export async function applyRegrades(
  db: Db,
  approved: string[],
): Promise<string[]> {
  if (!approved.length) return [];
  const applied: string[] = [];
  for (const regrade of await regradePreview(db, approved)) {
    if (regrade.newScore == null || regrade.newBand == null) continue;
    const ref = `regrade:${regrade.lockId}`;
    const done = await db.query("SELECT 1 FROM corrections WHERE ref = $1", [
      ref,
    ]);
    if (done.rows.length) continue;
    const game = (
      await db.query<{ id: string }>("SELECT id FROM games WHERE slug = $1", [
        regrade.slug,
      ])
    ).rows[0];
    const call = (
      await db.query<{
        flop_risk: string | null;
        weight_version_id: string | null;
      }>(
        "SELECT flop_risk::text, weight_version_id FROM score_snapshots WHERE id = $1",
        [regrade.lockId],
      )
    ).rows[0];
    const note =
      `Correction: regraded after missing data came in (${regrade.changed.join(", ")}). ` +
      `Success Score ${regrade.newScore} (${regrade.newBand}), was ${regrade.oldScore ?? "not graded"}` +
      `${regrade.oldBand ? ` (${regrade.oldBand})` : ""}.${regrade.caps.length ? ` ${regrade.caps.join(" ")}` : ""}`;
    const snap = await db.query<{ id: string }>(
      `INSERT INTO score_snapshots (game_id, kind, flop_risk, success_score, band, change_note, is_official_prediction, weight_version_id)
       VALUES ($1, 'lock', $2, $3, $4, $5, false, $6) RETURNING id`,
      [
        game.id,
        call?.flop_risk ?? null,
        regrade.newScore,
        regrade.newBand,
        note,
        call?.weight_version_id ?? null,
      ],
    );
    for (const [k, v] of Object.entries(regrade.reasons)) {
      const value = regrade.components[k as SuccessKey];
      if (value == null || !v) continue;
      await db.query(
        "INSERT INTO success_components (snapshot_id, component, value, basis, reason) VALUES ($1, $2, $3, $4, $5)",
        [snap.rows[0].id, k, value, v.basis, v.reason],
      );
    }
    await logCorrection(db, {
      ref,
      entity: regrade.title,
      what: `${regrade.title}'s final grade was ${regrade.oldBand ?? "not graded"}${regrade.oldScore != null ? ` (${regrade.oldScore})` : ""}. It's now ${regrade.newBand} (${regrade.newScore}).`,
      reason: `It was graded before its ${regrade.changed.join(", ").replace(/_/g, " ")} data came in. The old grade stays in the score history.`,
      link: `/games/${regrade.slug}`,
      snapshotId: snap.rows[0].id,
    });
    applied.push(`${regrade.slug}: ${regrade.oldBand} → ${regrade.newBand}`);
  }
  return applied;
}
