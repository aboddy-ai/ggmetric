import { openBreakouts } from "@/ingest/breakouts";
import { query } from "@/lib/db";
import { ARTICLES } from "@/content/articles";
import type { QueryResult, QueryResultRow } from "pg";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const db = {
  query: async <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) =>
    ({ rows: await query<T>(text, params ?? []) }) as unknown as QueryResult<T>,
};

/**
 * Breakout hits the pitch desk owes an article. A breakout is covered once any article lists its game in gameSlugs.
 * Read-only and not indexed.
 */
export async function GET() {
  try {
    const covered = new Set(ARTICLES.flatMap((article) => article.gameSlugs));
    const rows = await openBreakouts(db);
    return Response.json(
      {
        breakouts: rows
          .filter((row) => !covered.has(row.game_slug))
          .map((row) => ({
            game: { slug: row.game_slug, title: row.title, link: `/games/${row.game_slug}`, released: row.release_date },
            studio: { slug: row.studio_slug, name: row.studio_name, indie: row.indie, link: `/studios/${row.studio_slug}` },
            steam: { appId: row.app_id, bestPeak: row.best_peak, bestRank: row.best_rank },
            firstSeen: row.first_seen,
          })),
      },
      { headers: { "cache-control": "no-store", "x-robots-tag": "noindex" } },
    );
  } catch {
    return Response.json({ error: "could not load breakouts" }, { status: 503 });
  }
}
