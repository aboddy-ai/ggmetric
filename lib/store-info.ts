import { query } from "@/lib/db";
import { listStoreLinks } from "@/lib/site-pages";
import { storeForUrl, type StoreInfo, type StoreKey } from "@/lib/stores";

async function safe<T>(run: () => Promise<T[]>): Promise<T[]> {
  try {
    return await run();
  } catch {
    // Service tables are created by the hourly job; a fresh database may not have them yet.
    return [];
  }
}

/** Everything the store buttons and the /go/buy redirect need for one game. Null when the game doesn't exist. */
export async function loadStoreInfo(slug: string): Promise<StoreInfo | null> {
  const games = await query<{ id: string; slug: string; title: string; platforms: string[]; steam_app_id: number | null; phase: string }>(
    "SELECT id, slug, title, platforms, steam_app_id, phase FROM games WHERE slug = $1",
    [slug],
  );
  const game = games[0];
  if (!game) return null;

  const [standard, xbox, epic, links] = await Promise.all([
    safe(() => query<{ xbox_store_id: string | null }>("SELECT xbox_store_id FROM games WHERE id = $1", [game.id])),
    safe(() =>
      query<{ store_id: string; in_catalog: boolean }>(
        `SELECT t.store_id, COALESCE(s.in_catalog, false) AS in_catalog
         FROM gp_titles t LEFT JOIN gp_state s ON s.store_id = t.store_id
         WHERE t.game_id = $1
         ORDER BY COALESCE(s.in_catalog, false) DESC, t.updated_at DESC
         LIMIT 1`,
        [game.id],
      ),
    ),
    safe(() =>
      query<{ page_slug: string }>(
        `SELECT page_slug FROM epic_free
         WHERE game_id = $1 AND page_slug IS NOT NULL AND page_slug <> '' AND NOT mystery
         ORDER BY start_at DESC LIMIT 1`,
        [game.id],
      ),
    ),
    listStoreLinks(game.id).catch(() => []),
  ]);

  const sourceUrls: Partial<Record<StoreKey, string>> = {};
  for (const link of links) {
    const store = storeForUrl(link.url);
    if (store && !sourceUrls[store]) sourceUrls[store] = link.url;
  }

  return {
    slug: game.slug,
    title: game.title,
    platforms: game.platforms ?? [],
    steamAppId: game.steam_app_id ? Number(game.steam_app_id) : null,
    // The Standard Edition from the hourly lookup; the Game Pass entry only as a fallback.
    xboxStoreId: standard[0]?.xbox_store_id ?? xbox[0]?.store_id ?? null,
    onGamePass: Boolean(xbox[0]?.in_catalog),
    epicPageSlug: epic[0]?.page_slug ?? null,
    sourceUrls,
  };
}
