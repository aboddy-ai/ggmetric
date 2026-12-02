import type { QueryResult, QueryResultRow } from "pg";
import { healthProblems } from "@/ingest/health";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const db = {
  query: async <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) =>
    ({ rows: await query<T>(text, params ?? []) }) as unknown as QueryResult<T>,
};

/** Public status for the daily GitHub check: 200 when healthy, 503 with the problems otherwise. */
export async function GET() {
  try {
    const health = await healthProblems(db);
    return Response.json({ ok: health.problems.length === 0, ...health }, { status: health.problems.length ? 503 : 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "health check failed";
    return Response.json({ ok: false, problems: [`Database: ${message}`] }, { status: 503 });
  }
}
