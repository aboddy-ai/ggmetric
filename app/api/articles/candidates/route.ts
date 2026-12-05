import { loadArticleCandidates } from "@/lib/article-candidates-query";
import { chicagoDate } from "@/lib/awards";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Highlights worth turning into articles (the editorial queue). Read-only: highlights are already public.
 * Not indexed. Covered or passed highlights drop off automatically (content/articles + passed.ts).
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const days = Math.min(90, Math.max(1, Number(url.searchParams.get("days")) || 30));
  const limit = Math.min(25, Math.max(1, Number(url.searchParams.get("limit")) || 10));
  const today = chicagoDate(new Date());
  try {
    const candidates = await loadArticleCandidates(today, days, limit);
    return Response.json(
      {
        today,
        days,
        candidates: candidates.map((c) => ({
          id: c.id,
          score: c.score,
          reasons: c.reasons,
          purpose: c.purpose,
          angle: c.angle,
          type: c.type,
          date: c.date,
          headline: c.headline,
          summary: c.summary,
          sources: c.sourceCount,
          game: c.gameSlug ? { slug: c.gameSlug, title: c.gameTitle } : null,
          studio: c.studioSlug ? { slug: c.studioSlug, name: c.studioName } : null,
          link: c.gameSlug ? `/games/${c.gameSlug}#e-${c.id}` : `/highlights#e-${c.id}`,
        })),
      },
      { headers: { "cache-control": "no-store", "x-robots-tag": "noindex" } },
    );
  } catch {
    return Response.json({ error: "could not load candidates" }, { status: 503 });
  }
}
