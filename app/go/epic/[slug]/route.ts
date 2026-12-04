import { ENSURE_EPIC } from "@/ingest/epic";
import { query } from "@/lib/db";
import { epicStoreUrl, isEpicSlug } from "@/lib/epic";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Count the click, then send the reader to the game's Epic store page (with UTM tags). */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isEpicSlug(slug)) return Response.redirect("https://store.epicgames.com/en-US/free-games", 302);
  try {
    await query(ENSURE_EPIC[1]);
    await query(
      `INSERT INTO epic_clicks (page_slug, day, clicks) VALUES ($1, (now() AT TIME ZONE 'America/Chicago')::date, 1)
       ON CONFLICT (page_slug, day) DO UPDATE SET clicks = epic_clicks.clicks + 1`,
      [slug],
    );
  } catch {
    // Counting never blocks the redirect.
  }
  return new Response(null, {
    status: 302,
    headers: { location: epicStoreUrl(slug), "cache-control": "no-store", "x-robots-tag": "noindex" },
  });
}
