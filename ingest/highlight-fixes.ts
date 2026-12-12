import type { QueryResult, QueryResultRow } from "pg";
import type { HighlightFix } from "../content/highlight-fixes";

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ) => Promise<QueryResult<T>>;
};

/** Only well-formed fixes run: two different event ids. */
export function validFixes(fixes: HighlightFix[]): HighlightFix[] {
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  return fixes.filter(
    (fix) => uuid.test(fix.id) && uuid.test(fix.mergeInto) && fix.id !== fix.mergeInto,
  );
}

/**
 * Merge each misfiled highlight into the one it belongs with (content/highlight-fixes.ts). Sources, badges and
 * article fact links move to the target, the bad highlight is removed, and the change is logged in editor_edits.
 * Fixes whose highlight is already gone, or whose target doesn't exist, are skipped.
 */
export async function applyHighlightFixes(
  db: Db,
  fixes: HighlightFix[],
): Promise<{ merged: string[] }> {
  const merged: string[] = [];
  for (const fix of validFixes(fixes)) {
    const rows = (
      await db.query<{ id: string; headline: string }>(
        "SELECT id::text, headline FROM events WHERE id = ANY($1::uuid[])",
        [[fix.id, fix.mergeInto]],
      )
    ).rows;
    const bad = rows.find((row) => row.id === fix.id);
    const target = rows.find((row) => row.id === fix.mergeInto);
    if (!bad || !target) continue;
    await db.query(
      "INSERT INTO event_sources (event_id, source_id) SELECT $1, source_id FROM event_sources WHERE event_id = $2 ON CONFLICT DO NOTHING",
      [fix.mergeInto, fix.id],
    );
    await db.query("DELETE FROM event_sources WHERE event_id = $1", [fix.id]);
    await db.query("UPDATE badges SET event_id = $1 WHERE event_id = $2", [fix.mergeInto, fix.id]);
    await db
      .query("UPDATE article_fact_events SET event_id = $1 WHERE event_id = $2", [fix.mergeInto, fix.id])
      .catch(() => undefined);
    await db.query("DELETE FROM events WHERE id = $1", [fix.id]);
    await db
      .query(
        "INSERT INTO editor_edits (event_id, action, before, after, note) VALUES ($1, 'merge', $2, $3, $4)",
        [fix.mergeInto, bad.headline, target.headline, `highlight fix: ${fix.note}`],
      )
      .catch(() => undefined);
    merged.push(fix.id);
  }
  return { merged };
}
