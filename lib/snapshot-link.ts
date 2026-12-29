/** Date keys for snapshot permalinks. The second snapshot on a day is `YYYY-MM-DD-2`. */
export function snapshotKeyById(rows: { id: string; createdAt: string }[]): Map<string, string> {
  const ordered = [...rows].sort(
    (a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id),
  );
  const keys = snapshotDateKeys(ordered.map((row) => row.createdAt));
  return new Map(ordered.map((row, index) => [row.id, keys[index]]));
}

export function snapshotDateKeys(createdAts: string[]): string[] {
  const seen = new Map<string, number>();
  return createdAts.map((createdAt) => {
    const day = createdAt.slice(0, 10);
    const index = (seen.get(day) ?? 0) + 1;
    seen.set(day, index);
    return index === 1 ? day : `${day}-${index}`;
  });
}

/** Old game slugs that an apostrophe turned into a hyphen. */
export const LEGACY_GAME_SLUGS: Record<string, string> = {
  "marvel-s-blade": "marvels-blade",
  // The breakout tracker filed the free demo as the game (fixed Dec 28, 2026).
  "all-passengers-buckle-up-demo": "all-passengers-buckle-up",
  // Game Pass store labels that leaked into titles (fixed Dec 4, 2026).
  "schedule-i-game-preview": "schedule-i",
  "arkheron-game-preview": "arkheron",
  "gravhounds-game-preview": "gravhounds",
  "scramble-knights-online-game-preview": "scramble-knights-online",
  "football-manager-27-console": "football-manager-27",
  // Duplicate row merged Dec 13, 2026.
  "freestyle-football-2-standard-edition": "freestyle-football-2",
};

/** Twin studio rows merged Dec 18, 2026 (content/entity-fixes.ts). */
export const LEGACY_STUDIO_SLUGS: Record<string, string> = {
  "s-game-studio": "s-game",
  rebellion: "rebellion-developments",
  "milestone-s-r-l": "milestone",
};

/** Duplicate publisher rows merged Dec 18, 2026. */
export const LEGACY_PUBLISHER_SLUGS: Record<string, string> = {
  ea: "electronic-arts",
  "plaion-formerly-koch-media-part-of-embracer-group": "plaion",
  "plaion-formerly-koch-media-gmbh-an-embracer-group-company": "plaion",
  "plaion-gmbh-formerly-koch-media-part-of-embracer-group": "plaion",
  "sega-sega-europe": "sega-europe",
  // Duplicate publisher row; its studio moved to kalypso-media (Dec 20, 2026).
  "kalypso-media-group-gmbh": "kalypso-media",
};
