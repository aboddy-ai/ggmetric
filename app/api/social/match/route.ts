import { query } from "@/lib/db";
import { ARTICLES } from "@/content/articles";
import { matchPost, type MatchGame } from "@/ingest/social-match";
import { siteOrigin } from "@/lib/search";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** POST { text } with the x-social-token header: what GGMetric has on the games a post talks about. */
export async function POST(request: Request) {
  const secret = process.env.SOCIAL_TOKEN;
  if (!secret || request.headers.get("x-social-token") !== secret)
    return Response.json({ error: "unauthorized" }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as { text?: string };
  const text = (body.text ?? "").slice(0, 2000);
  if (!text.trim()) return Response.json({ games: [], articles: [] });
  const games = await query<MatchGame>(
    `SELECT g.slug, g.title, s.band, s.flop_risk::float AS "flopRisk", g.phase
     FROM games g LEFT JOIN LATERAL (SELECT band, flop_risk FROM score_snapshots WHERE game_id = g.id ORDER BY created_at DESC LIMIT 1) s ON true
     WHERE NOT g.is_dlc AND length(g.title) >= 4`,
  );
  return Response.json(matchPost(text, games, ARTICLES, siteOrigin()), {
    headers: { "cache-control": "no-store" },
  });
}
