import { dbCovers, dbLogos, hasCuratedArt, registerCovers, registerLogos, registerShots } from "./artwork";
import { query } from "./db";

const TTL_MS = 5 * 60 * 1000;
let loadedAt = 0;

/** Studio logos from IGDB, loaded alongside the covers. */
export function loadedLogos(): Record<string, string> {
  return dbLogos();
}

/** Loads IGDB covers for games without curated art (and IGDB studio logos). Cached per Worker isolate for five minutes. */
export async function loadDbCovers(): Promise<Record<string, string>> {
  if (Date.now() - loadedAt < TTL_MS) return dbCovers();
  try {
    const rows = await query<{ slug: string; cover_url: string }>(
      "SELECT slug, cover_url FROM games WHERE cover_url IS NOT NULL",
    );
    registerCovers(Object.fromEntries(rows.filter((row) => !hasCuratedArt(row.slug)).map((row) => [row.slug, row.cover_url])));
    const logos = await query<{ slug: string; logo_url: string }>(
      "SELECT slug, logo_url FROM studios WHERE logo_url IS NOT NULL",
    );
    registerLogos(Object.fromEntries(logos.map((row) => [row.slug, row.logo_url])));
    try {
      const shots = await query<{ slug: string; screenshots: string[] }>(
        "SELECT slug, screenshots FROM games WHERE cardinality(screenshots) > 0",
      );
      registerShots(Object.fromEntries(shots.map((row) => [row.slug, row.screenshots])));
    } catch {
      // The screenshots column is added by the first IGDB media run.
    }
    loadedAt = Date.now();
  } catch {
    // No covers is a soft failure: pages fall back to the generated tile.
  }
  return dbCovers();
}
