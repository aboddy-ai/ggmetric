import { query } from "@/lib/db";
import { APPROVED_SCORE_REVIEWS, REJECTED_SCORE_REVIEWS } from "@/content/score-reviews";
import { APPROVED_FACT_REVIEWS, REJECTED_FACT_REVIEWS } from "@/content/fact-reviews";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Score changes waiting for Aaron: deep research on a studio would move one of its games' Flop Risk. The pitch desk
 * shows these and commits his answer to content/score-reviews.ts. Read-only and not indexed.
 */
export async function GET() {
  try {
    const decided = new Set([...APPROVED_SCORE_REVIEWS, ...REJECTED_SCORE_REVIEWS]);
    const rows = await query<{
      id: string;
      game_slug: string;
      title: string;
      studio_slug: string;
      studio_name: string;
      current_risk: string | null;
      current_band: string | null;
      proposed_risk: string;
      proposed_band: string;
      proposed_reasons: Record<string, string>;
      summary: string | null;
      created_at: string;
    }>(
      `SELECT r.id::text, g.slug AS game_slug, g.title, s.slug AS studio_slug, s.name AS studio_name,
              r.current_risk::text, r.current_band, r.proposed_risk::text, r.proposed_band, r.proposed_reasons, r.summary,
              r.created_at::text
       FROM score_reviews r JOIN games g ON g.id = r.game_id JOIN studios s ON s.id = r.studio_id
       WHERE r.status = 'pending' ORDER BY r.created_at`,
    ).catch(() => []);
    const factDecided = new Set([...APPROVED_FACT_REVIEWS, ...REJECTED_FACT_REVIEWS]);
    const facts = await query<{
      id: string;
      studio_slug: string;
      studio_name: string;
      kind: string;
      field: string | null;
      current_value: string | null;
      proposed_value: string;
      effective_date: string | null;
      url: string;
      summary: string | null;
    }>(
      `SELECT f.id::text, s.slug AS studio_slug, s.name AS studio_name, f.kind, f.field, f.current_value, f.proposed_value,
              f.effective_date::text, f.url, f.summary
       FROM fact_reviews f JOIN studios s ON s.id = f.studio_id WHERE f.status = 'pending' ORDER BY f.created_at`,
    ).catch(() => []);
    return Response.json(
      {
        facts: facts
          .filter((row) => !factDecided.has(row.id))
          .map((row) => ({
            id: row.id,
            studio: { slug: row.studio_slug, name: row.studio_name, link: `/studios/${row.studio_slug}` },
            kind: row.kind,
            field: row.field,
            current: row.current_value,
            proposed: row.proposed_value,
            date: row.effective_date,
            source: row.url,
            why: row.summary,
          })),
        pending: rows
          .filter((row) => !decided.has(row.id))
          .map((row) => ({
            id: row.id,
            game: { slug: row.game_slug, title: row.title, link: `/games/${row.game_slug}` },
            studio: { slug: row.studio_slug, name: row.studio_name },
            current: row.current_risk === null ? null : { flopRisk: Number(row.current_risk), band: row.current_band },
            proposed: { flopRisk: Number(row.proposed_risk), band: row.proposed_band },
            why: row.summary,
            signalReasons: row.proposed_reasons,
            created: row.created_at,
          })),
      },
      { headers: { "cache-control": "no-store", "x-robots-tag": "noindex" } },
    );
  } catch {
    return Response.json({ error: "could not load reviews" }, { status: 503 });
  }
}
