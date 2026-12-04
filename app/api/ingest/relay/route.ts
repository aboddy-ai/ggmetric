import type { QueryResult, QueryResultRow } from "pg";
import { studioQuery } from "@/ingest/extract";
import { trackedStudios } from "@/ingest/tracked";
import { collectFeeds, sweepQueries } from "@/ingest/feeds";
import { RELAY_FEEDS, keepHeadlines, saveRelay } from "@/ingest/relay";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** lib/db returns rows; the ingest helpers expect a pg-style result. */
const db = {
  query: async <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) =>
    ({ rows: await query<T>(text, params ?? []) }) as unknown as QueryResult<T>,
};

/**
 * GET: what the GitHub relay should fetch (search queries for tracked studios and open games,
 * plus the outlet feeds Cloudflare can't reach). Public: it lists only names and feed URLs.
 */
export async function GET() {
  const tracked = await trackedStudios(db);
  const studios = await query<{ slug: string; name: string }>(
    "SELECT slug, name FROM studios WHERE slug = ANY($1::text[]) ORDER BY name",
    [tracked],
  );
  const games = await query<{ title: string }>(
    `SELECT g.title FROM games g JOIN studios s ON s.id = g.studio_id
     WHERE s.slug = ANY($1::text[]) AND g.phase NOT IN ('locked', 'cancelled')
     ORDER BY g.title`,
    [tracked],
  );
  const queries = sweepQueries(studios, games.map((row) => row.title));
  return Response.json({
    queries,
    studioQueries: studios.map((studio) => studioQuery(studio)),
    feeds: RELAY_FEEDS,
  });
}

function authorized(request: Request): boolean {
  const secret = process.env.INGEST_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

/** POST: headlines from the relay. Same shared secret as /api/ingest. */
export async function POST(request: Request) {
  if (!authorized(request)) return Response.json({ error: "unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ error: "bad body" }, { status: 400 });
  try {
    const saved = await saveRelay(db, body as Parameters<typeof saveRelay>[1]);
    // Bank our own outlet feeds too (every 6 hours with the relay), so busy feeds can't roll headlines
    // off between the 3-day pulls. GNews is left off to save its daily quota.
    let banked: number | string = 0;
    try {
      const until = new Date().toISOString().slice(0, 10);
      const since = new Date(Date.now() - 2 * 86_400_000).toISOString().slice(0, 10);
      const own = await collectFeeds({ studios: [], openGameTitles: [], since, until, gnewsKey: "" });
      banked = await keepHeadlines(db, own.items);
    } catch (error) {
      banked = error instanceof Error ? error.message : "bank failed";
    }
    return Response.json({ ...saved, banked });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "relay failed" }, { status: 500 });
  }
}
