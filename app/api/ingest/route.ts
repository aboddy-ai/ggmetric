import { TRACKED_STUDIOS } from "@/ingest/extract";
import { skippedSources } from "@/ingest/credentials";
import type { QueryResult, QueryResultRow } from "pg";
import { recordIngestResult } from "@/ingest/health";
import { runIngest } from "@/ingest/run";
import { query } from "@/lib/db";
import { decideCadence } from "@/ingest/cadence";

const db = {
  query: async <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) =>
    ({ rows: await query<T>(text, params ?? []) }) as unknown as QueryResult<T>,
};

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const contract = {
  method: "POST",
  path: "/api/ingest",
  body: {
    studios: [...TRACKED_STUDIOS],
    since: "YYYY-MM-DD",
    until: "YYYY-MM-DD",
    dryRun: false,
  },
  notes:
    "The app runs this gather-and-rate pass every 3 days. `npm run ingest` or POST /api/ingest runs it once. The pass reads public RSS, reads public Steam owner reviews when a game has a Steam app id, then rates open games with the current scoring rules. Keyed sources stay on a local mock that writes no numbers. It does not call n8n or Supabase.",
};

export function GET() {
  return Response.json({ ...contract, skippedSources: skippedSources() });
}

/**
 * POST runs a real ingest pass, so it needs the shared secret. Cloudflare's
 * scheduled trigger (worker.ts) sends it; nobody else should have it.
 * Locally, with no INGEST_SECRET set, the check is skipped so `npm run dev` still works.
 */
function authorized(request: Request): boolean {
  const secret = process.env.INGEST_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

export async function POST(request: Request) {
  if (!authorized(request)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => ({}))) as {
    studios?: string[];
    since?: string;
    until?: string;
    dryRun?: boolean;
    scheduled?: boolean;
  };
  try {
    // The daily cron only runs the full pass when it is due: daily while a backlog is clearing, else every 3 days.
    let backlog = false;
    if (body.scheduled === true) {
      const cadence = await decideCadence(db, new Date());
      if (!cadence.run) return Response.json({ skipped: true, ...cadence });
      backlog = cadence.mode === "daily";
    }
    const result = await runIngest({
      backlog,
      studios: body.studios,
      since: body.since,
      until: body.until,
      dryRun: body.dryRun === true,
    });
    if (body.dryRun !== true) await recordIngestResult(db, result).catch(() => undefined);
    return Response.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "ingest failed";
    await recordIngestResult(db, null, message).catch(() => undefined);
    return Response.json({ error: message }, { status: 500 });
  }
}
