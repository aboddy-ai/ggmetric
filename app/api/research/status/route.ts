import { query } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Deep research activity for the pitch desk's report: what was researched lately and what is queued. Not indexed. */
export async function GET(request: Request) {
  const days = Math.min(30, Math.max(1, Number(new URL(request.url).searchParams.get("days")) || 3));
  try {
    const recent = await query<{ slug: string; name: string; mode: string | null; at: string; summary: string | null }>(
      `SELECT s.slug, s.name, r.mode, r.last_researched_at::text AS at, r.last_summary AS summary
       FROM studio_research r JOIN studios s ON s.id = r.studio_id
       WHERE r.last_researched_at >= now() - ($1::int * interval '1 day') ORDER BY r.last_researched_at DESC`,
      [days],
    ).catch(() => []);
    const queued = await query<{ slug: string; name: string; mode: string | null; priority: number; reasons: string[]; last_error: string | null }>(
      `SELECT s.slug, s.name, r.mode, r.priority, r.reasons, r.last_error
       FROM studio_research r JOIN studios s ON s.id = r.studio_id
       WHERE r.status IN ('queued', 'running') ORDER BY (r.mode = 'full') DESC, r.priority DESC`,
    ).catch(() => []);
    return Response.json(
      {
        days,
        researched: recent.map((row) => ({ ...row, link: `/studios/${row.slug}` })),
        queue: queued.map((row) => ({ ...row, link: `/studios/${row.slug}` })),
      },
      { headers: { "cache-control": "no-store", "x-robots-tag": "noindex" } },
    );
  } catch {
    return Response.json({ error: "could not load research status" }, { status: 503 });
  }
}
