import { query } from "@/lib/db";
import { REFRESH_DAYS, RETRY_DAYS, SEARCH_PRIORITY } from "@/ingest/person-research";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * People the research desk should look up next, in the same order the site's own people research uses (never
 * researched first, then the people search sends visitors to, then people tied to upcoming games). Read-only; it
 * doesn't claim anyone, so the site's daily research and the Cursor desk can both read it. Not indexed.
 */
export async function GET() {
  try {
    const rows = await query<{ slug: string; name: string; researched_at: string | null; known: string[] | null }>(
      `SELECT p.slug, p.name, p.researched_at::text,
              (SELECT array_agg(r.title || ' at ' || COALESCE(s.name, to_jsonb(r) ->> 'company', '?')
                      || ' (' || COALESCE(r.start_date::text, '?') || ' to ' || COALESCE(r.end_date::text, 'now') || ')')
               FROM roles r LEFT JOIN studios s ON s.id = r.studio_id WHERE r.person_id = p.id AND r.game_id IS NULL) AS known
       FROM people p
       WHERE (p.research_tried_at IS NULL OR p.research_tried_at < now() - ($2 || ' days')::interval)
         AND (p.researched_at IS NULL OR p.researched_at < now() - ($3 || ' days')::interval)
       ORDER BY (p.researched_at IS NULL) DESC,
         COALESCE(array_position($1::text[], p.slug), 9999),
         EXISTS (SELECT 1 FROM roles r JOIN games g ON g.studio_id = r.studio_id
                 WHERE r.person_id = p.id AND g.phase IN ('announced','in_development','final_year','launch_window')) DESC,
         (SELECT count(*) FROM roles r WHERE r.person_id = p.id) DESC,
         p.name
       LIMIT 10`,
      [SEARCH_PRIORITY, String(RETRY_DAYS), String(REFRESH_DAYS)],
    );
    return Response.json(
      rows.map((row) => ({
        slug: row.slug,
        name: row.name,
        lastResearched: row.researched_at?.slice(0, 10) ?? null,
        known: row.known ?? [],
        link: `/people/${row.slug}`,
      })),
      { headers: { "cache-control": "no-store", "x-robots-tag": "noindex" } },
    );
  } catch {
    return Response.json({ error: "could not load people queue" }, { status: 503 });
  }
}
