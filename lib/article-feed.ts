import type { HighlightRow } from "@/components/highlight-board";
import { ARTICLES } from "@/content/articles";
import { query } from "@/lib/db";

/** Article type values for the feed's Type filter: "article" plus one per purpose in use. */
export function articleFeedTypes(): string[] {
  const purposes = [...new Set(ARTICLES.map((article) => article.purpose))];
  return ARTICLES.length ? ["article", ...purposes.map((purpose) => `article:${purpose}`)] : [];
}

/** Our articles as rows for the highlights feed, filtered the same way as events. */
export async function articleFeedRows(filters: { type?: string; game?: string; impact?: string }): Promise<HighlightRow[]> {
  const type = filters.type && filters.type !== "all" ? filters.type : null;
  if (type && !type.startsWith("article")) return [];
  if (filters.impact === "scored") return [];
  const purpose = type?.startsWith("article:") ? type.slice("article:".length) : null;
  const game = filters.game && filters.game !== "all" ? filters.game : null;

  const picked = ARTICLES.filter(
    (article) => (!purpose || article.purpose === purpose) && (!game || article.gameSlugs.includes(game) || article.heroGame === game),
  );
  if (picked.length === 0) return [];

  const slugs = [...new Set(picked.flatMap((article) => [article.heroGame ?? article.gameSlugs[0]].filter(Boolean) as string[]))];
  const studioSlugs = [...new Set(picked.flatMap((article) => article.studioSlugs.slice(0, 1)))];
  let games = new Map<string, { title: string; studio_slug: string | null; studio_name: string | null }>();
  let studios = new Map<string, string>();
  try {
    if (slugs.length) {
      const rows = await query<{ slug: string; title: string; studio_slug: string | null; studio_name: string | null }>(
        `SELECT g.slug, g.title, s.slug AS studio_slug, s.name AS studio_name
         FROM games g LEFT JOIN studios s ON s.id = g.studio_id WHERE g.slug = ANY($1::text[])`,
        [slugs],
      );
      games = new Map(rows.map((row) => [row.slug, row]));
    }
    if (studioSlugs.length) {
      const rows = await query<{ slug: string; name: string }>("SELECT slug, name FROM studios WHERE slug = ANY($1::text[])", [studioSlugs]);
      studios = new Map(rows.map((row) => [row.slug, row.name]));
    }
  } catch {
    // Articles still list without game art or studio marks.
  }

  return picked.map((article) => {
    const gameSlug = article.heroGame ?? article.gameSlugs[0] ?? null;
    const gameRow = gameSlug ? games.get(gameSlug) : undefined;
    const studioSlug = article.studioSlugs[0] ?? null;
    return {
      id: `article-${article.slug}`,
      type: "article",
      date: article.published,
      date_precision: "day",
      headline: article.title,
      summary: article.dek,
      status: "confirmed",
      impact: null,
      game_slug: gameRow ? gameSlug : null,
      game_title: gameRow?.title ?? null,
      event_studio_slug: studioSlug && studios.has(studioSlug) ? studioSlug : null,
      event_studio_name: studioSlug ? studios.get(studioSlug) ?? null : null,
      game_studio_slug: gameRow?.studio_slug ?? null,
      game_studio_name: gameRow?.studio_name ?? null,
      sources: [],
      article: { slug: article.slug, purpose: article.purpose, author: article.author },
    };
  });
}

/** Newest first, the way the feed's date sort orders events. Impact sort keeps articles after scored events. */
export function mergeFeed(events: HighlightRow[], articles: HighlightRow[], sort: string): HighlightRow[] {
  if (articles.length === 0) return events;
  if (sort === "impact") return [...events, ...articles];
  return [...events, ...articles].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}
