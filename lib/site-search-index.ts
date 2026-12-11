import { ARTICLES } from "@/content/articles";
import { articleHref, PURPOSE_LABEL } from "./articles";
import { GAME_ART } from "./artwork";
import { query } from "./db";
import type { SearchDoc } from "./site-search";

let cached: { at: number; docs: SearchDoc[] } | null = null;
const TTL = 10 * 60 * 1000;

/** Everything searchable, rebuilt at most every 10 minutes per server instance. */
export async function searchDocs(): Promise<SearchDoc[]> {
  if (cached && Date.now() - cached.at < TTL) return cached.docs;
  const [games, studios] = await Promise.all([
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
  ];
  cached = { at: Date.now(), docs };
  return docs;
}
