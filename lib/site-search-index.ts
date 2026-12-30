import { ARTICLES } from "@/content/articles";
import { articleHref, PURPOSE_LABEL } from "./articles";
import { GAME_ART } from "./artwork";
import { query } from "./db";
import { HYPE_KINDS, hypePath, hypeQuestion, hypeStage, openKinds } from "./hype-check";
import { hypeGames } from "./hype-queries";

/** Other ways people ask each Hype Check question, so "is fable worth it" finds the price question. */
const HYPE_WORDS: Record<string, string> = {
  good: "is will be any good worth it buy hit flop",
  price: "is worth it full price buy sale cost money",
  delay: "will get delayed delay slip pushed back release date",
  broken: "will launch broken bugs buggy performance patch",
};
import type { SearchDoc } from "./site-search";

let cached: { at: number; docs: SearchDoc[] } | null = null;
const TTL = 10 * 60 * 1000;

/** Everything searchable, rebuilt at most every 10 minutes per server instance. */
export async function searchDocs(): Promise<SearchDoc[]> {
  if (cached && Date.now() - cached.at < TTL) return cached.docs;
  const today0 = new Date().toISOString().slice(0, 10);
  const [games, studios, hyped] = await Promise.all([
    query<{
      slug: string;
      title: string;
      studio_name: string;
      release_date: string | null;
      release_window: string | null;
      peak: number | null;
      scored: boolean;
      cancelled: boolean;
    }>(
      `SELECT g.slug, g.title, s.name AS studio_name, g.release_date::text, g.release_window,
              (SELECT max(m.value)::float8 FROM metrics m WHERE m.game_id = g.id AND m.metric = 'steam_peak') AS peak,
              EXISTS (SELECT 1 FROM score_snapshots snap WHERE snap.game_id = g.id) AS scored,
              g.phase = 'cancelled' AS cancelled
       FROM (SELECT * FROM games WHERE NOT is_dlc) g JOIN studios s ON s.id = g.studio_id`,
    ),
    query<{ slug: string; name: string; games: number }>(
      `SELECT s.slug, s.name, (SELECT count(*)::int FROM (SELECT * FROM games WHERE NOT is_dlc) g WHERE g.studio_id = s.id) AS games FROM studios s`,
    ),
    hypeGames(today0).catch(() => []),
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const docs: SearchDoc[] = [
    ...games.map((game): SearchDoc => {
      const peak = game.peak ?? 0;
      const soon = game.release_date && game.release_date >= today ? 0.2 : 0;
      const popularity = Math.min(
        1,
        (peak > 0 ? Math.log10(peak) / 6 : 0) + (game.scored ? 0.3 : 0) + soon,
      );
      const when = game.release_date ?? game.release_window ?? "No date";
      return {
        kind: "game",
        slug: game.slug,
        title: game.title,
        extra: `${game.studio_name} ${game.slug.replace(/-/g, " ")}`,
        popularity,
        href: `/games/${game.slug}`,
        meta: `Game · ${game.studio_name} · ${game.cancelled ? "Cancelled" : when}`,
        image: GAME_ART[game.slug]?.cover ?? null,
      };
    }),
    ...studios.map((studio): SearchDoc => ({
      kind: "studio",
      slug: studio.slug,
      title: studio.name,
      extra: studio.slug.replace(/-/g, " "),
      popularity: Math.min(1, studio.games / 10),
      href: `/studios/${studio.slug}`,
      meta: `Studio · ${studio.games} ${studio.games === 1 ? "game" : "games"} tracked`,
    })),
    ...ARTICLES.map((article): SearchDoc => ({
      kind: "article",
      slug: article.slug,
      title: article.title,
      extra: `${article.dek} ${article.tags.join(" ")} ${article.gameSlugs.join(" ").replace(/-/g, " ")} ${article.studioSlugs
        .join(" ")
        .replace(/-/g, " ")}`,
      // Newer articles rank a little higher.
      popularity: Math.max(
        0,
        1 - (Date.now() - Date.parse(article.published)) / (180 * 86_400_000),
      ),
      href: articleHref(article.slug),
      meta: `${PURPOSE_LABEL[article.purpose]} · ${article.published.slice(0, 10)}`,
      image: article.heroGame
        ? (GAME_ART[article.heroGame]?.cover ?? null)
        : (article.heroImage ?? null),
    })),
    // Hype Check: the hub, then every open question for the 25 hyped games (the same set as its sitemap).
    {
      kind: "hype",
      slug: "hype-check",
      title: "Hype Check: Will These Games Be Good?",
      extra: "hype check survey poll vote predictions upcoming games worth it delayed broken",
      popularity: 0.6,
      href: "/hype-check",
      meta: "Hype Check · Vote on the most hyped games",
    },
    ...hyped.flatMap((game, rank) => {
      const stage = hypeStage({ releaseDate: game.release_date, graded: game.outcome != null }, today0);
      return HYPE_KINDS.filter((kind) => stage === "upcoming" || openKinds(stage).includes(kind)).map(
        (kind): SearchDoc => ({
          kind: "hype",
          slug: `${kind}-${game.slug}`,
          title: hypeQuestion(kind, game.title, stage),
          extra: `${game.title} ${game.slug.replace(/-/g, " ")} ${HYPE_WORDS[kind]} hype check vote`,
          popularity: Math.max(0.1, 0.8 - rank * 0.02) - (kind === "good" ? 0 : 0.15),
          href: hypePath(kind, game.slug),
          meta: "Hype Check · One-tap vote",
          image: GAME_ART[game.slug]?.cover ?? null,
        }),
      );
    }),
  ];
  cached = { at: Date.now(), docs };
  return docs;
}
