import { bandsOff } from "./format";

export type RankedGame = {
  slug: string;
  title: string;
  studio_slug: string;
  studio_name: string;
  phase: string;
  flop_risk: number | null;
  predicted_band: string | null;
  outcome_band: string | null;
};

export function isLockedGame(game: RankedGame): boolean {
  return game.phase === "locked" || game.outcome_band != null;
}

export type GradedGame = RankedGame & {
  bands_off: number;
  hindsight: true;
};

function byTitle(a: RankedGame, b: RankedGame) {
  return a.title.localeCompare(b.title);
}

export function splitRankings<T extends RankedGame>(games: T[]) {
  const locked = games.filter(isLockedGame);
  const open = games
    // Cancelled games leave the watch list and safest list; they return if the game is revived.
    .filter((game) => !isLockedGame(game) && game.flop_risk != null && game.phase !== "cancelled")
    .sort((a, b) => (b.flop_risk ?? 0) - (a.flop_risk ?? 0) || byTitle(a, b));
  const graded: (T & { bands_off: number; hindsight: true })[] = locked
    .filter((game) => game.predicted_band && game.outcome_band)
    .map((game) => ({
      ...game,
      bands_off: bandsOff(game.predicted_band, game.outcome_band) ?? 0,
      hindsight: true as const,
    }))
    .sort(byTitle);
  const calledIt = graded.filter((game) => game.bands_off === 0);
  const misses = graded
    .filter((game) => game.bands_off > 0)
    .sort((a, b) => b.bands_off - a.bands_off || (b.flop_risk ?? 0) - (a.flop_risk ?? 0) || byTitle(a, b));
  const better = graded.filter((game) => game.bands_off < 0);
  return {
    watchList: open,
    safest: [...open].sort((a, b) => (a.flop_risk ?? 0) - (b.flop_risk ?? 0) || byTitle(a, b)),
    calledIt,
    misses,
    better,
    graded,
    locked,
    ungraded: locked.length - graded.length,
  };
}

export function bandMatchRate(matched: number, graded: number): string | null {
  if (graded <= 0) return null;
  return `${((matched / graded) * 100).toFixed(1)}%`;
}
