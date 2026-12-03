import type { QueryResult, QueryResultRow } from "pg";
import { isLowSample, studioSuccessScore } from "../lib/scoring";

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

/**
 * Studio Success Score from the studio's graded games: newer games count more (5-year half-life) and a prior of 50
 * keeps a one-game studio from looking perfect. Studio scores are append-only, so a new row is written only when the
 * number moves (a game locked). This keeps hand-built and auto-built studios scored the same way.
 */
export async function refreshStudioScores(db: Db, today: string): Promise<string[]> {
  const rows = (
    await db.query<{ studio_id: string; slug: string; success: string; release_date: string; locked_at: string }>(
      `SELECT g.studio_id, s.slug, lock.success_score::text AS success, g.release_date::text, lock.created_at::text AS locked_at
       FROM games g
       JOIN studios s ON s.id = g.studio_id
       JOIN LATERAL (
         SELECT success_score, created_at FROM score_snapshots
         WHERE game_id = g.id AND kind = 'lock' AND success_score IS NOT NULL
         ORDER BY created_at DESC LIMIT 1
       ) lock ON true
       WHERE g.release_date IS NOT NULL`,
    )
  ).rows;
  const byStudio = new Map<string, { slug: string; lastLock: string; games: { successScore: number; ageYears: number }[] }>();
  for (const row of rows) {
    const entry = byStudio.get(row.studio_id) ?? { slug: row.slug, lastLock: "", games: [] };
    if (row.locked_at > entry.lastLock) entry.lastLock = row.locked_at;
    entry.games.push({
      successScore: Number(row.success),
      ageYears: Math.max(0, (Date.parse(today) - Date.parse(row.release_date)) / (365.25 * 86_400_000)),
    });
    byStudio.set(row.studio_id, entry);
  }
  const changed: string[] = [];
  for (const [studioId, entry] of byStudio) {
    const score = Math.round(studioSuccessScore(entry.games) * 10) / 10;
    const low = isLowSample(entry.games.length);
    const last = (
      await db.query<{ success_score: string | null; low_sample: boolean; created_at: string }>(
        `SELECT success_score::text, low_sample, created_at::text FROM studio_scores WHERE studio_id = $1 ORDER BY created_at DESC LIMIT 1`,
        [studioId],
      )
    ).rows[0];
    // Recompute only after a game locks (hand-built scores stay as filed until then), and only when it moves.
    if (last && entry.lastLock <= last.created_at) continue;
    if (last && last.success_score != null && Math.abs(Number(last.success_score) - score) < 0.5 && last.low_sample === low) continue;
    await db.query(`INSERT INTO studio_scores (studio_id, success_score, studio_flop_risk, low_sample) VALUES ($1, $2, NULL, $3)`, [
      studioId,
      score,
      low,
    ]);
    changed.push(`${entry.slug}: ${score}`);
  }
  return changed;
}
