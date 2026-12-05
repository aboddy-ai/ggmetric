import { ARTICLES } from "@/content/articles";
import { PASSED_HIGHLIGHTS } from "@/content/articles/passed";
import { rankCandidates, type ArticleCandidate, type CandidateInput } from "@/lib/article-candidates";
import { query } from "@/lib/db";

/** Highlights from the last `days` days that are worth turning into articles, best first. */
export async function loadArticleCandidates(today: string, days = 30, limit = 10): Promise<ArticleCandidate[]> {
  const rows = await query<{
    id: string;
    type: string;
    status: string;
    headline: string;
    summary: string | null;
    impact: number | null;
    source_count: number;
    date: string | null;
    game_slug: string | null;
    game_title: string | null;
    studio_slug: string | null;
    studio_name: string | null;
  }>(
    `SELECT e.id, e.type, e.status, e.headline, e.summary, e.impact::float8 AS impact,
            (SELECT count(*)::int FROM event_sources es WHERE es.event_id = e.id) AS source_count,
            e.date::text AS date, g.slug AS game_slug, g.title AS game_title,
            s.slug AS studio_slug, s.name AS studio_name
     FROM events e
     LEFT JOIN games g ON g.id = e.game_id
     LEFT JOIN studios s ON s.id = COALESCE(e.studio_id, g.studio_id)
     WHERE e.date >= ($1::date - $2::int) AND e.date <= $1::date
     ORDER BY e.date DESC
     LIMIT 500`,
    [today, days],
  );
  const events: CandidateInput[] = rows.map((row) => ({
    id: row.id,
    type: row.type,
    status: row.status,
    headline: row.headline,
    summary: row.summary,
    impact: row.impact == null ? null : Number(row.impact),
    sourceCount: Number(row.source_count),
    date: row.date,
    gameSlug: row.game_slug,
    gameTitle: row.game_title,
    studioSlug: row.studio_slug,
    studioName: row.studio_name,
  }));
  const covered = new Set([...ARTICLES.flatMap((article) => article.highlightIds), ...PASSED_HIGHLIGHTS]);
  return rankCandidates(events, today, covered, limit);
}
