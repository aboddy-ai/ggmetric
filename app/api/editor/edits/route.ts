import { query } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * What the editor agent changed lately: rewritten highlight headlines and merged duplicates, with the text before
 * each change so any edit can be undone. Read-only, newest first; ?limit= up to 500.
 */
export async function GET(request: Request) {
  const limit = Math.min(500, Math.max(1, Number(new URL(request.url).searchParams.get("limit")) || 100));
  try {
    const rows = await query<Record<string, unknown>>(
      `SELECT e.created_at::text AS at, e.action, e.before, e.after, ev.headline AS now_reads,
              coalesce(g.slug, s.slug) AS page
       FROM editor_edits e
       LEFT JOIN events ev ON ev.id = e.event_id
       LEFT JOIN games g ON g.id = ev.game_id
       LEFT JOIN studios s ON s.id = ev.studio_id
       ORDER BY e.created_at DESC LIMIT $1`,
      [limit],
    );
    return Response.json(rows, { headers: { "cache-control": "no-store", "x-robots-tag": "noindex" } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "editor edits failed" }, { status: 500 });
  }
}
