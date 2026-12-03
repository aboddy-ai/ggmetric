import { query } from "./db";

export const BAND_HEX: Record<string, string> = {
  Hit: "#5ee08a",
  Solid: "#b6e34a",
  Mixed: "#f5c451",
  Flop: "#ff6b6b",
};

export type ShareScore = {
  title: string;
  studio: string;
  flopRisk: number | null;
  band: string | null;
  outcome: string | null;
  cancelled: boolean;
};

/** The score a share card or badge shows: the call once a game closes, else the latest reading. */
export async function loadShareScore(slug: string): Promise<ShareScore | null> {
  const rows = await query<{
    title: string;
    studio: string;
    phase: string;
    flop_risk: number | null;
    band: string | null;
    outcome: string | null;
  }>(
    `SELECT g.title, s.name AS studio, g.phase,
            CASE WHEN g.phase = 'locked' OR lock.band IS NOT NULL THEN call.flop_risk
                 ELSE COALESCE(latest.flop_risk, call.flop_risk) END::float8 AS flop_risk,
            CASE WHEN g.phase = 'locked' OR lock.band IS NOT NULL THEN call.band
                 ELSE COALESCE(latest.band, call.band) END AS band,
            lock.band AS outcome
     FROM games g
     JOIN studios s ON s.id = g.studio_id
     LEFT JOIN LATERAL (
       SELECT flop_risk, band FROM score_snapshots
       WHERE game_id = g.id AND is_official_prediction ORDER BY created_at DESC LIMIT 1
     ) call ON true
     LEFT JOIN LATERAL (
       SELECT flop_risk, band FROM score_snapshots
       WHERE game_id = g.id AND flop_risk IS NOT NULL ORDER BY created_at DESC LIMIT 1
     ) latest ON true
     LEFT JOIN LATERAL (
       SELECT band FROM score_snapshots WHERE game_id = g.id AND kind = 'lock' ORDER BY created_at DESC LIMIT 1
     ) lock ON true
     WHERE g.slug = $1`,
    [slug],
  );
  const row = rows[0];
  if (!row) return null;
  return {
    title: row.title,
    studio: row.studio,
    flopRisk: row.flop_risk == null ? null : Math.round(row.flop_risk),
    band: row.band,
    outcome: row.outcome,
    cancelled: row.phase === "cancelled",
  };
}
