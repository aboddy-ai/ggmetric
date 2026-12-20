import type { QueryResult, QueryResultRow } from "pg";
import { HAND_CALLS, type HandCall } from "../content/hand-calls";
import {
  bandFromFlopRisk,
  CURRENT_WEIGHT_VERSION,
  flopRisk,
  SIGNAL_ORDER,
  VERSION_1_WEIGHTS,
} from "../lib/scoring";

/**
 * Saves the calls Aaron made by hand (content/hand-calls.ts), once per game. Each is an official snapshot with its
 * eight signals and reasons. Saved after release, the game page shows it as a Hindsight Score, not a pre-launch call.
 * Skipped when the game is unknown, DLC, already has an official Flop Risk, or already has this hand call.
 */

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ) => Promise<QueryResult<T>>;
};

/** Every hand call's snapshot note starts with this, so the run can tell it's already saved. */
export const HAND_CALL_NOTE_PREFIX = "Hindsight Score,";

export type HandCallSummary = { saved: string[]; skipped: string[] };

export function handCallScore(call: HandCall): { risk: number; band: string } {
  const values = Object.fromEntries(
    SIGNAL_ORDER.map((key) => [key, call.signals[key].value]),
  );
  const risk = flopRisk(values, VERSION_1_WEIGHTS);
  if (risk == null) throw new Error(`${call.game}: hand call is missing a signal`);
  return { risk, band: bandFromFlopRisk(risk) };
}

export function handCallNote(call: HandCall, risk: number, band: string): string {
  return (
    `${HAND_CALL_NOTE_PREFIX} set by hand on ${call.approved} after launch (approved by ${call.approvedBy}): ` +
    `${band}, Flop Risk ${risk}. The game had no score on file before release, so this is not a pre-launch call ` +
    `and doesn't count toward our call record. ${call.summary}`
  );
}

export async function applyHandCalls(
  db: Db,
  calls: HandCall[] = HAND_CALLS,
): Promise<HandCallSummary> {
  const summary: HandCallSummary = { saved: [], skipped: [] };
  for (const call of calls) {
    const game = (
      await db.query<{ id: string; is_dlc: boolean }>(
        "SELECT id::text AS id, is_dlc FROM games WHERE slug = $1",
        [call.game],
      )
    ).rows[0];
    if (!game || game.is_dlc) {
      summary.skipped.push(`${call.game}: ${game ? "DLC" : "not found"}`);
      continue;
    }
    const existing = await db.query(
      `SELECT 1 FROM score_snapshots WHERE game_id = $1 AND is_official_prediction
         AND (flop_risk IS NOT NULL OR change_note LIKE $2) LIMIT 1`,
      [game.id, `${HAND_CALL_NOTE_PREFIX}%`],
    );
    if (existing.rows.length) {
      summary.skipped.push(`${call.game}: already has an official score`);
      continue;
    }
    const { risk, band } = handCallScore(call);
    await db.query("BEGIN");
    try {
      const snap = await db.query<{ id: string }>(
        `INSERT INTO score_snapshots (game_id, kind, flop_risk, band, change_note, is_official_prediction, weight_version_id)
         VALUES ($1, 'launch', $2, $3, $4, true, $5) RETURNING id`,
        [game.id, risk, band, handCallNote(call, risk, band), CURRENT_WEIGHT_VERSION],
      );
      for (const key of SIGNAL_ORDER) {
        await db.query(
          "INSERT INTO signal_scores (snapshot_id, signal, value, reason) VALUES ($1, $2, $3, $4)",
          [snap.rows[0].id, key, call.signals[key].value, call.signals[key].reason],
        );
      }
      await db.query("COMMIT");
      summary.saved.push(`${call.game}: ${risk} ${band}`);
    } catch (error) {
      await db.query("ROLLBACK");
      throw error;
    }
  }
  return summary;
}
