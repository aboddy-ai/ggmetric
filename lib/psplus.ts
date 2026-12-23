import { lockDateFor } from "./reception";
import { gameArt } from "./artwork";
import { query } from "./db";
import { addDays } from "./gamepass";

export type PsPlusRow = {
  key: string;
  title: string;
  tier: "Essential" | "Extra" | "Premium";
  platforms: string[];
  available_from: string | null;
  returning: boolean;
  slug: string | null;
  phase: string | null;
  release_date: string | null;
  cover_url: string | null;
  studio_name: string | null;
  flop_risk: number | null;
  band: string | null;
  outcome_band: string | null;
  success_score: number | null;
};

export type PsPlusTag = "Essential" | "Extra" | "Premium" | "Returning" | "Day One";

export type PsPlusEntry = PsPlusRow & {
  month: string | null;
  tags: PsPlusTag[];
  poster: string | null;
  score:
    | { kind: "graded"; band: string; value: number | null }
    | { kind: "call"; band: string; value: number }
    | { kind: "pending"; until: string | null }
    | { kind: "awaiting" }
    | { kind: "none" };
};

export function psPlusEntry(row: PsPlusRow, today: string): PsPlusEntry {
  const tags: PsPlusTag[] = [row.tier];
  if (
    row.release_date &&
    row.available_from &&
    Math.abs(Date.parse(row.release_date) - Date.parse(row.available_from)) <= 7 * 86_400_000
  ) {
    tags.push("Day One");
  }
  if (row.returning) tags.push("Returning");
  let score: PsPlusEntry["score"] = { kind: "none" };
  if (row.outcome_band) score = { kind: "graded", band: row.outcome_band, value: row.success_score };
  else if (row.flop_risk != null && row.band && row.phase && row.phase !== "post_launch") score = { kind: "call", band: row.band, value: row.flop_risk };
  else if (row.slug && row.release_date && row.release_date <= today) {
    const until = lockDateFor(row.release_date) ?? addDays(row.release_date, 60);
    score = { kind: "pending", until: until > today ? until : null };
  } else if (row.slug) score = { kind: "awaiting" };
  const poster = (row.slug ? gameArt(row.slug)?.cover : null) ?? row.cover_url;
  return { ...row, month: row.available_from?.slice(0, 7) ?? null, tags, poster, score };
}

export async function listPsPlus(): Promise<{ rows: PsPlusRow[]; lastSync: string | null; posts: number }> {
  try {
    const rows = await query<PsPlusRow>(
      `SELECT e.key, e.title, e.tier, e.platforms, e.available_from::text,
              EXISTS (
                SELECT 1 FROM ps_entries prior
                WHERE prior.key = e.key AND prior.available_from < date_trunc('month', e.available_from)
              ) AS returning,
              g.slug, g.phase, g.release_date::text, g.cover_url, s.name AS studio_name,
              latest.flop_risk, latest.band, lock.band AS outcome_band, lock.success_score
       FROM ps_entries e
       LEFT JOIN games g ON g.id = e.game_id
       LEFT JOIN studios s ON s.id = g.studio_id
       LEFT JOIN LATERAL (
         SELECT snap.flop_risk::float8 AS flop_risk, snap.band FROM score_snapshots snap
         WHERE snap.game_id = g.id AND snap.flop_risk IS NOT NULL ORDER BY snap.created_at DESC LIMIT 1
       ) latest ON true
       LEFT JOIN LATERAL (
         SELECT snap.band, snap.success_score::float8 AS success_score FROM score_snapshots snap
         WHERE snap.game_id = g.id AND snap.kind = 'lock' ORDER BY snap.created_at DESC LIMIT 1
       ) lock ON true
       WHERE e.available_from >= CURRENT_DATE - 240
       ORDER BY e.available_from DESC, e.title`,
    );
    const meta = await query<{ at: string | null; posts: string }>(
      `SELECT (SELECT max(ran_at)::text FROM ps_sync WHERE ok) AS at, (SELECT count(*)::text FROM ps_posts WHERE ok) AS posts`,
    );
    return { rows, lastSync: meta[0]?.at ?? null, posts: Number(meta[0]?.posts ?? 0) };
  } catch {
    return { rows: [], lastSync: null, posts: 0 };
  }
}
