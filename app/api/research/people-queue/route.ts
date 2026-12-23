import type { QueryResult, QueryResultRow } from "pg";
import { query } from "@/lib/db";
import { listPeopleQueue } from "@/ingest/person-research";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** People the research desk should cover next. Not indexed. */
export async function GET() {
  try {
    const queue = await listPeopleQueue({
      query: async <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => {
        const rows = await query<T & Record<string, unknown>>(text, params);
        return { rows, rowCount: rows.length, command: "", oid: 0, fields: [] } as QueryResult<T>;
      },
    });
    return Response.json(queue, { headers: { "cache-control": "no-store", "x-robots-tag": "noindex" } });
  } catch {
    return Response.json({ error: "could not load people queue" }, { status: 503 });
  }
}
