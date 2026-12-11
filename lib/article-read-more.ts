import { ARTICLES } from "@/content/articles";
import { query } from "./db";

/**
 * Adds "Read More" article links to highlights that an article's facts created or linked (ingest/article-facts.ts).
 * Server only. If the link table isn't there yet, rows come back unchanged.
 */
export async function addReadMore<T extends { id: string }>(
  rows: T[],
): Promise<(T & { read_more?: { slug: string; title: string } })[]> {
  if (!rows.length) return rows;
  let links: { event_id: string; article_slug: string }[] = [];
  try {
    links = await query<{ event_id: string; article_slug: string }>(
      "SELECT event_id::text, article_slug FROM article_fact_events WHERE event_id::text = ANY($1::text[])",
      [rows.map((row) => row.id)],
    );
  } catch {
    return rows;
  }
  const titles = new Map(
    ARTICLES.map((article) => [article.slug, article.title]),
  );
  const bySlug = new Map(
    links.map((link) => [link.event_id, link.article_slug]),
  );
  return rows.map((row) => {
    const slug = bySlug.get(row.id);
    const title = slug ? titles.get(slug) : undefined;
    return slug && title ? { ...row, read_more: { slug, title } } : row;
  });
}
