import type { QueryResult, QueryResultRow } from "pg";
import { normalizePlatforms } from "@/lib/platforms";
import { igdbClient, twitchToken } from "./igdb";

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

/**
 * Games added from one store's catalog (Game Pass, PS Plus, Steam) only know that store's platform, so RuneScape:
 * Dragonwilds showed "PS5" alone. This takes IGDB's full platform list for open games that list one platform or
 * fewer and merges it in. Never removes a platform.
 */
export async function refreshPlatforms(db: Db, limit = 50): Promise<{ updated: string[]; error?: string }> {
  const clientId = process.env.TWITCH_CLIENT_ID;
  const secret = process.env.TWITCH_CLIENT_SECRET;
  if (!clientId || !secret) return { updated: [], error: "TWITCH_CLIENT_ID / TWITCH_CLIENT_SECRET unset" };
  await db.query("ALTER TABLE games ADD COLUMN IF NOT EXISTS platforms_checked_at timestamptz");
  const games = (
    await db.query<{ id: string; slug: string; igdb_id: number; platforms: string[] }>(
      `SELECT id, slug, igdb_id, platforms FROM games
       WHERE igdb_id IS NOT NULL AND phase NOT IN ('locked', 'cancelled') AND cardinality(platforms) <= 1
         AND (platforms_checked_at IS NULL OR platforms_checked_at < now() - interval '14 days')
       ORDER BY release_date DESC NULLS LAST LIMIT $1`,
      [limit],
    )
  ).rows;
  if (games.length === 0) return { updated: [] };
  const igdb = igdbClient(clientId, await twitchToken(clientId, secret));
  const rows = await igdb<{ id: number; platforms?: { abbreviation?: string; name?: string }[] }>(
    "games",
    `where id = (${games.map((game) => game.igdb_id).join(",")}); fields id,platforms.abbreviation,platforms.name; limit ${games.length};`,
  );
  const byId = new Map(rows.map((row) => [row.id, (row.platforms ?? []).map((p) => p.abbreviation || p.name || "").filter(Boolean)]));
  const updated: string[] = [];
  for (const game of games) {
    const found = byId.get(game.igdb_id) ?? [];
    const merged = normalizePlatforms([...game.platforms, ...found]);
    const changed = merged.join("|") !== game.platforms.join("|");
    await db.query(
      `UPDATE games SET platforms_checked_at = now()${changed ? ", platforms = $2" : ""} WHERE id = $1`,
      changed ? [game.id, merged] : [game.id],
    );
    if (changed) updated.push(`${game.slug}: ${merged.join(", ")}`);
  }
  return { updated };
}
