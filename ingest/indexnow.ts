import type { QueryResult, QueryResultRow } from "pg";
import { HYPE_KINDS, hypePath } from "../lib/hype-check";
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
  return ["/", "/rankings", "/receipts", ...rows.map((row) => `/games/${row.slug}`), ...(await hypePaths(db, rows.map((row) => row.slug)))];
}

/**
 * Hype Check pages for games whose score just moved, when the game is one of the 25 on Hype Check (same ranking as
 * lib/hype-queries hypeGames: most trailer views). Our Take on those pages shows the score, so they changed too.
 */
async function hypePaths(db: Db, changed: string[]): Promise<string[]> {
  const today = new Date().toISOString().slice(0, 10);
  const hyped = (
    await db.query<{ slug: string; upcoming: boolean }>(
      `SELECT g.slug, (g.release_date IS NULL OR g.release_date > $1::date) AS upcoming
       FROM games g
       JOIN LATERAL (SELECT max(value) AS views FROM metrics m WHERE m.game_id = g.id AND m.metric = 'yt_views') v ON v.views IS NOT NULL
       WHERE g.phase NOT IN ('cancelled', 'locked') AND NOT coalesce(g.is_dlc, false)
         AND (g.release_date IS NULL OR g.release_date >= $1::date - 60)
         AND (g.cover_url IS NOT NULL OR EXISTS (SELECT 1 FROM score_snapshots ss WHERE ss.game_id = g.id))
       ORDER BY v.views DESC LIMIT 25`,
      [today],
    )
  ).rows;
  const set = new Set(changed);
  const paths = hyped
    .filter((g) => set.has(g.slug))
    .flatMap((g) => (g.upcoming ? HYPE_KINDS : (["good"] as const)).map((kind) => hypePath(kind, g.slug)));
  return paths.length ? ["/hype-check", ...paths] : [];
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
