import { dbCovers, hasCuratedArt, registerCovers } from "./artwork";
import { query } from "./db";

const TTL_MS = 5 * 60 * 1000;
let loadedAt = 0;

/** Loads IGDB covers for games without curated art. Cached per Worker isolate for five minutes. */
export async function loadDbCovers(): Promise<Record<string, string>> {
  if (Date.now() - loadedAt < TTL_MS) return dbCovers();
  try {
    const rows = await query<{ slug: string; cover_url: string }>(
      "SELECT slug, cover_url FROM games WHERE cover_url IS NOT NULL",
    );
    registerCovers(Object.fromEntries(rows.filter((row) => !hasCuratedArt(row.slug)).map((row) => [row.slug, row.cover_url])));
    loadedAt = Date.now();
  } catch {
    // No covers is a soft failure: pages fall back to the generated tile.
  }
  return dbCovers();
}
