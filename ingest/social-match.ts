import type { Article } from "../lib/articles";
import { mentionsGame } from "./sales";

/**
 * Chime-ins: matches a post from someone Aaron follows to what we have on it (a game card and any article), so the
 * reply brings something real to the conversation instead of a drive-by link.
 */

export type MatchGame = {
  slug: string;
  title: string;
  band: string | null;
  flopRisk: number | null;
  phase: string | null;
};
export type Match = {
  games: (MatchGame & { url: string })[];
  articles: { slug: string; title: string; verdict: string; url: string }[];
};

/** Games named in the post (longest titles first, so "Halo Infinite" wins over "Halo"), and articles about them. */
export function matchPost(
  text: string,
  games: MatchGame[],
  articles: Article[],
  origin: string,
): Match {
  const found: MatchGame[] = [];
  for (const game of [...games].sort(
    (a, b) => b.title.length - a.title.length,
  )) {
    if (found.length >= 3) break;
    if (
      found.some((f) =>
        f.title.toLowerCase().includes(game.title.toLowerCase()),
      )
    )
      continue;
    if (mentionsGame(text, game.title)) found.push(game);
  }
  const slugs = new Set(found.map((g) => g.slug));
  const lower = text.toLowerCase();
  const related = articles
    .filter(
      (a) =>
        a.gameSlugs.some((s) => slugs.has(s)) ||
        a.studioSlugs.some((s) => lower.includes(s.replace(/-/g, " "))),
    )
    .sort((a, b) => b.published.localeCompare(a.published))
    .slice(0, 2);
  return {
    games: found.map((g) => ({ ...g, url: `${origin}/games/${g.slug}` })),
    articles: related.map((a) => ({
      slug: a.slug,
      title: a.title,
      verdict: `${a.verdict.label}: ${a.verdict.text}`,
      url: `${origin}/articles/${a.slug}`,
    })),
  };
}
