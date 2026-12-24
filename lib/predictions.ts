export type PredictionCall = {
  slug: string;
  title: string;
  releaseDate: string;
  releaseWindow: string | null;
  flopRisk: number;
  band: string | null;
  studioName: string;
  phase?: string;
  /** Most-viewed trailer; picks the headliners. */
  trailerViews?: number | null;
};

/** A headliner releases within this many days... */
export const HEADLINER_DAYS = 90;
/** ...and has a trailer with at least this many views. */
export const HEADLINER_MIN_VIEWS = 1_000_000;

const DAY = 86_400_000;
const byDate = (a: PredictionCall, b: PredictionCall) =>
  a.releaseDate.localeCompare(b.releaseDate) || a.title.localeCompare(b.title);

/**
 * Homepage Coming Up: three open games with a date still ahead. Slot one is always the next game out. The other two
 * go to headliners, the most-watched trailers among games releasing within 90 days (1M views or more). When there
 * aren't two headliners, the next games by date fill the rest. Shown in date order.
 */
export function livePredictionCalls(games: PredictionCall[], today: string, slots = 3): PredictionCall[] {
  const day = today.slice(0, 10);
  const open = games.filter((game) => game.releaseDate.slice(0, 10) > day).sort(byDate);
  if (!open.length) return [];
  const next = open[0];
  const horizon = Date.parse(`${day}T00:00:00Z`) + HEADLINER_DAYS * DAY;
  const headliners = open
    .filter(
      (game) =>
        game.slug !== next.slug &&
        (game.trailerViews ?? 0) >= HEADLINER_MIN_VIEWS &&
        Date.parse(`${game.releaseDate.slice(0, 10)}T00:00:00Z`) <= horizon,
    )
    .sort((a, b) => (b.trailerViews ?? 0) - (a.trailerViews ?? 0) || byDate(a, b))
    .slice(0, slots - 1);
  const picked = [next, ...headliners];
  for (const game of open) {
    if (picked.length >= slots) break;
    if (!picked.some((p) => p.slug === game.slug)) picked.push(game);
  }
  return picked.sort(byDate);
}

export function countdownLabel(releaseDate: string, today: string): string {
  const start = Date.parse(`${today.slice(0, 10)}T00:00:00Z`);
  const end = Date.parse(`${releaseDate.slice(0, 10)}T00:00:00Z`);
  const days = Math.round((end - start) / 86_400_000);
  if (days <= 0) return "Today";
  return days === 1 ? "1 day" : `${days} days`;
}
