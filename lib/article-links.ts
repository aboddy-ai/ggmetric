import { ARTICLES } from "@/content/articles";
import { toLink, type ArticleLink } from "@/lib/articles";

/** Lightweight article list for cards and "Read More" links (no article bodies). */
export const ARTICLE_LINKS: ArticleLink[] = ARTICLES.map(toLink);

export function articleForHighlight(id: string): ArticleLink | undefined {
  return ARTICLE_LINKS.find((article) => article.highlightIds.includes(id));
}

export function articlesForGame(slug: string): ArticleLink[] {
  return ARTICLE_LINKS.filter((article) => article.gameSlugs.includes(slug));
}

export function articlesForStudio(slug: string): ArticleLink[] {
  return ARTICLE_LINKS.filter((article) => article.studioSlugs.includes(slug));
}
