import type { QueryResult, QueryResultRow } from "pg";
import { siteOrigin } from "../lib/search";

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

/** Public IndexNow key. The same value is served at /1b30238cbb2e439532846c1850df82f0.txt so engines can check the site owns it. */
export const INDEXNOW_KEY = "1b30238cbb2e439532846c1850df82f0";

/** Pages whose score changed in the last 6 hours, plus the pages that list scores. */
export async function changedPaths(db: Db): Promise<string[]> {
  const rows = (
    await db.query<{ slug: string }>(
      `SELECT DISTINCT g.slug FROM score_snapshots s JOIN games g ON g.id = s.game_id
       WHERE s.created_at > now() - interval '6 hours' LIMIT 90`,
    )
  ).rows;
  if (!rows.length) return [];
  return ["/", "/rankings", "/receipts", ...rows.map((row) => `/games/${row.slug}`)];
}

/**
 * Sends changed URLs to IndexNow (Bing, Yandex, Seznam and others share it).
 * Returns how many were sent, or a short reason when nothing went out, so the run report shows why.
 */
export async function pingIndexNow(db: Db): Promise<number | string> {
  const origin = siteOrigin();
  if (!origin.startsWith("https://")) return `skipped: site origin is ${origin || "unset"}`;
  const paths = await changedPaths(db);
  if (!paths.length) return "skipped: no score changes in the last 6 hours";
  const host = new URL(origin).host;
  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host,
      key: INDEXNOW_KEY,
      keyLocation: `${origin}/${INDEXNOW_KEY}.txt`,
      urlList: paths.map((path) => `${origin}${path}`),
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (response.ok) return paths.length;
  const body = (await response.text().catch(() => "")).replace(/\s+/g, " ").slice(0, 160);
  return `failed: HTTP ${response.status}${body ? ` ${body}` : ""}`;
}
