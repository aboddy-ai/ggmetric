import type { QueryResult, QueryResultRow } from "pg";
import { healthProblems } from "@/ingest/health";
import { codeFor, recordCheck } from "@/ingest/status";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const db = {
  query: async <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) =>
    ({ rows: await query<T>(text, params ?? []) }) as unknown as QueryResult<T>,
};

function authorized(request: Request): boolean {
  const secret = process.env.INGEST_SECRET;
  return Boolean(secret) && request.headers.get("authorization") === `Bearer ${secret}`;
}

/**
 * Health for the daily GitHub check: 200 when healthy, 503 otherwise. The public answer names only status code
 * names (see /status); the full problem text is returned only with the ingest secret.
 */
export async function GET(request: Request) {
  const full = authorized(request);
  try {
    const health = await healthProblems(db);
    await recordCheck(db, health.problems).catch(() => undefined);
    const problems = full
      ? health.problems
      : [...new Set(health.problems.map((problem) => `${codeFor(problem)} needs attention`))];
    return Response.json(
      { ok: health.problems.length === 0, problems, lastRun: health.lastRun },
      { status: health.problems.length ? 503 : 200 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "health check failed";
    return Response.json({ ok: false, problems: [full ? `Database: ${message}` : "GATE needs attention"] }, { status: 503 });
  }
}
