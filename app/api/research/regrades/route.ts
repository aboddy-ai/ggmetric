import pg from "pg";
import { hyperdriveUrl } from "@/lib/db";
import { regradePreview } from "@/ingest/regrade";
import { APPROVED_REGRADES } from "@/content/regrades";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Regrades waiting for Aaron: final grades that would change now that backfilled data is in. Read-only. */
export async function GET() {
  const client = new pg.Client({
    connectionString: hyperdriveUrl() ?? process.env.DATABASE_URL,
  });
  await client.connect();
  try {
    const rows = await regradePreview(client);
    return Response.json(
      rows.map((r) => ({
        slug: r.slug,
        title: r.title,
        old: `${r.oldBand ?? "not graded"}${r.oldScore != null ? ` ${r.oldScore}` : ""}`,
        now: `${r.newBand ?? "not gradable"}${r.newScore != null ? ` ${r.newScore}` : ""}`,
        bandChanges: r.oldBand !== r.newBand,
        changed: r.changed,
        caps: r.caps,
        approved: APPROVED_REGRADES.includes(r.slug),
      })),
      { headers: { "cache-control": "no-store" } },
    );
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error ? error.message : "regrade preview failed",
      },
      { status: 500 },
    );
  } finally {
    await client.end();
  }
}
