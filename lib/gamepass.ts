import { lockDateFor } from "./reception";
import { query } from "./db";

export type GamePassRow = {
  store_id: string;
  title: string;
  developer: string | null;
  publisher: string | null;
  release_date: string | null;
  poster_url: string | null;
  in_catalog: boolean;
  coming: boolean;
  leaving: boolean;
  platforms: string[];
  since: string | null;
  coming_since: string | null;
  leaving_since: string | null;
  returned: boolean;
  left_before: boolean;
  slug: string | null;
  phase: string | null;
  flop_risk: number | null;
  band: string | null;
  outcome_band: string | null;
  success_score: number | null;
};

export type GamePassTag = "Day One" | "Returning" | "New" | "Leaving Soon";

export type GamePassEntry = GamePassRow & {
  /** "YYYY-MM" the game joins (or joined) the service; null when Microsoft hasn't given a date. */
  month: string | null;
  /** The day it joins, when known. */
  day: string | null;
  /** True when the day is only "on or before" (added before our first look). */
  approximate: boolean;
  tags: GamePassTag[];
  score:
    | { kind: "graded"; band: string; value: number | null }
    | { kind: "call"; band: string; value: number }
    | { kind: "pending"; until: string | null }
    | { kind: "awaiting" }
    | { kind: "none" };
};

const DAY_MS = 86_400_000;

export function addDays(day: string, days: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Where a title sits on the Game Pass calendar, which labels it gets, and what score it shows. */
export function gamePassEntry(row: GamePassRow, today: string, firstLook: string | null = null): GamePassEntry {
  const day = row.coming
    ? row.release_date && row.release_date >= today
      ? row.release_date
      : null
    : row.since;
  const tags: GamePassTag[] = [];
  const joined = day ?? row.since;
  if (row.release_date && joined && Math.abs(Date.parse(row.release_date) - Date.parse(joined)) <= 7 * DAY_MS) tags.push("Day One");
  else if (row.coming && row.release_date && row.release_date >= today) tags.push("Day One");
  if (row.returned || (row.coming && row.left_before)) tags.push("Returning");
  else if (!tags.includes("Day One")) tags.push("New");
  if (row.leaving) tags.push("Leaving Soon");

  let score: GamePassEntry["score"] = { kind: "none" };
  if (row.outcome_band) score = { kind: "graded", band: row.outcome_band, value: row.success_score };
  else if (row.flop_risk != null && row.band && row.phase && row.phase !== "post_launch") score = { kind: "call", band: row.band, value: row.flop_risk };
  else if (row.slug && row.release_date && row.release_date <= today) {
    // Older games are graded on the next run; recent ones at their final grade.
    const until = lockDateFor(row.release_date) ?? addDays(row.release_date, 60);
    score = { kind: "pending", until: until > today ? until : null };
  }
  else if (row.slug) score = { kind: "awaiting" };
  // Games already in "Recently added" on our first look have no exact day: they arrived some time before it.
  const approximate = !row.coming && firstLook != null && row.since === firstLook;
  return { ...row, month: day ? day.slice(0, 7) : null, day, approximate, tags, score };
}

/** Best first: graded games by Success Score, then calls by lowest Flop Risk, then everything still waiting. */
export function rankEntries<T extends Pick<GamePassEntry, "score" | "title">>(entries: T[]): T[] {
  const weight = (entry: T) =>
    entry.score.kind === "graded"
      ? 300 + (entry.score.value ?? 0)
      : entry.score.kind === "call"
        ? 200 - entry.score.value
        : entry.score.kind === "pending" || entry.score.kind === "awaiting"
          ? 50
          : 0;
  return [...entries].sort((a, b) => weight(b) - weight(a) || a.title.localeCompare(b.title));
}

export async function listGamePass(): Promise<{ rows: GamePassRow[]; lastSync: string | null; firstLook: string | null; catalog: number }> {
  try {
    const rows = await query<GamePassRow>(
      `SELECT t.store_id, t.title, t.developer, t.publisher, t.release_date::text, t.poster_url,
              s.in_catalog, s.coming, s.leaving, s.platforms, s.since::text, s.coming_since::text, s.leaving_since::text,
              EXISTS (SELECT 1 FROM gp_events e WHERE e.store_id = t.store_id AND e.kind = 'returned' AND e.on_date = s.since) AS returned,
              EXISTS (SELECT 1 FROM gp_events e WHERE e.store_id = t.store_id AND e.kind = 'left') AS left_before,
              g.slug, g.phase, latest.flop_risk, latest.band, lock.band AS outcome_band, lock.success_score
       FROM gp_titles t
       JOIN gp_state s ON s.store_id = t.store_id
       LEFT JOIN games g ON g.id = t.game_id
       LEFT JOIN LATERAL (
         SELECT snap.flop_risk::float8 AS flop_risk, snap.band FROM score_snapshots snap
         WHERE snap.game_id = g.id AND snap.flop_risk IS NOT NULL ORDER BY snap.created_at DESC LIMIT 1
       ) latest ON true
       LEFT JOIN LATERAL (
         SELECT snap.band, snap.success_score::float8 AS success_score FROM score_snapshots snap
         WHERE snap.game_id = g.id AND snap.kind = 'lock' ORDER BY snap.created_at DESC LIMIT 1
       ) lock ON true
       WHERE s.coming OR s.leaving OR (s.in_catalog AND s.since >= CURRENT_DATE - 180)
       ORDER BY t.title`,
    );
    const meta = await query<{ at: string | null; first: string | null; catalog: string }>(
      `SELECT (SELECT max(ran_at)::text FROM gp_sync WHERE ok) AS at,
              (SELECT min(on_date)::text FROM gp_events) AS first,
              (SELECT count(*)::text FROM gp_state WHERE in_catalog) AS catalog`,
    );
    return { rows, lastSync: meta[0]?.at ?? null, firstLook: meta[0]?.first ?? null, catalog: Number(meta[0]?.catalog ?? 0) };
  } catch {
    // The tables are created by the first sync.
    return { rows: [], lastSync: null, firstLook: null, catalog: 0 };
  }
}
