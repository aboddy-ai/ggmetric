import { query } from "@/lib/db";
import { indieReviewed } from "@/lib/indie-studios";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Studios with no Indie call yet (in neither list in lib/indie-studios.ts), newest first, for the pitch desk to
 * put in front of Aaron. Read-only and not indexed.
 */
export async function GET() {
  try {
    const rows = await query<{ slug: string; name: string; location: string | null; owner: string | null; games: string[] }>(
      `SELECT s.slug, s.name, s.location, p.name AS owner,
              coalesce(array_agg(g.title ORDER BY g.release_date DESC NULLS FIRST) FILTER (WHERE g.id IS NOT NULL), '{}') AS games
       FROM studios s
       LEFT JOIN publishers p ON p.id = s.current_owner_id
       LEFT JOIN games g ON g.studio_id = s.id
       WHERE s.closed IS NULL
       GROUP BY s.id, p.name
       ORDER BY s.added_at DESC NULLS LAST, s.name`,
    );
    const pending = rows.filter((row) => !indieReviewed(row.slug)).slice(0, 20);
    return Response.json(
      {
        pending: pending.map((row) => ({
          slug: row.slug,
          name: row.name,
          location: row.location,
          ownedBy: row.owner,
          games: row.games.slice(0, 3),
          link: `/studios/${row.slug}`,
        })),
      },
      { headers: { "cache-control": "no-store", "x-robots-tag": "noindex" } },
    );
  } catch {
    return Response.json({ error: "could not load studios" }, { status: 503 });
  }
}
