import pg from "pg";
import { sampleSteamPlayers } from "@/ingest/lifecycle";
import { hyperdriveUrl } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function authorized(request: Request): boolean {
  const secret = process.env.INGEST_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

/** Hourly: one Steam concurrent-player sample per game around launch. Peaks need more than one read every 3 days. */
export async function POST(request: Request) {
  if (!authorized(request)) return Response.json({ error: "unauthorized" }, { status: 401 });
  const client = new pg.Client({ connectionString: hyperdriveUrl() ?? process.env.DATABASE_URL });
  await client.connect();
  try {
    const samples = await sampleSteamPlayers(client, new Date().toISOString().slice(0, 10));
    return Response.json({ samples });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "sample failed" }, { status: 500 });
  } finally {
    await client.end();
  }
}
