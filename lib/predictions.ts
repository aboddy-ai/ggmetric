export type PredictionCall = {
  slug: string;
  title: string;
  releaseDate: string;
  releaseWindow: string | null;
  flopRisk: number;
  band: string | null;
  studioName: string;
  phase?: string;
};

const NAMED = new Set(["grand-theft-auto-vi", "fable"]);

/** GTA VI, Fable, and the next other open game that has a stored date. Past dates stay off the strip. */
export function livePredictionCalls(games: PredictionCall[], today: string): PredictionCall[] {
  const day = today.slice(0, 10);
  const open = games.filter((game) => game.releaseDate.slice(0, 10) > day);
  const named = ["grand-theft-auto-vi", "fable"]
    .map((slug) => open.find((game) => game.slug === slug))
    .filter((game): game is PredictionCall => Boolean(game));
  const next = open
    .filter((game) => !NAMED.has(game.slug))
    .sort((a, b) => a.releaseDate.localeCompare(b.releaseDate) || a.title.localeCompare(b.title))[0];
  const picked = next ? [...named, next] : named;
  const seen = new Set<string>();
  return picked
    .filter((game) => {
      if (seen.has(game.slug)) return false;
      seen.add(game.slug);
      return true;
    })
    .sort((a, b) => a.releaseDate.localeCompare(b.releaseDate) || a.title.localeCompare(b.title));
}

export function countdownLabel(releaseDate: string, today: string): string {
  const start = Date.parse(`${today.slice(0, 10)}T00:00:00Z`);
  const end = Date.parse(`${releaseDate.slice(0, 10)}T00:00:00Z`);
  const days = Math.round((end - start) / 86_400_000);
  if (days <= 0) return "Today";
  return days === 1 ? "1 day" : `${days} days`;
}
