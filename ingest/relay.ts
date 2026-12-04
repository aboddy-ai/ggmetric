import type { QueryResult, QueryResultRow } from "pg";
import type { FeedFetch } from "./feeds";
import type { FeedItem } from "./types";

/**
 * News relay. Some sources block requests from Cloudflare (Google News, Push Square, Pure Xbox),
 * and GDELT throttles shared IPs. A GitHub Actions job (.github/workflows/news-relay.yml) fetches
 * them shortly before each scheduled ingest and POSTs the headlines to /api/ingest/relay.
 * The ingest then merges relay headlines from the run window with its own.
 */

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

/** Outlet feeds fetched by the relay instead of the Worker. */
export const RELAY_FEEDS: { outlet: string; url: string }[] = [
  { outlet: "Push Square", url: "https://www.pushsquare.com/feeds/latest" },
  { outlet: "Pure Xbox", url: "https://www.purexbox.com/feeds/latest" },
];

export const ENSURE_RELAY = [
  `CREATE TABLE IF NOT EXISTS relay_items (
     url text PRIMARY KEY,
     title text NOT NULL,
     outlet text NOT NULL,
     published_at timestamptz NOT NULL,
     host text NOT NULL,
     received_at timestamptz NOT NULL DEFAULT now()
   )`,
  `CREATE TABLE IF NOT EXISTS relay_runs (
     id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
     received_at timestamptz NOT NULL DEFAULT now(),
     feeds jsonb NOT NULL
   )`,
];

export async function ensureRelay(db: Db): Promise<void> {
  for (const statement of ENSURE_RELAY) await db.query(statement);
}

function clean(item: Partial<FeedItem>): FeedItem | null {
  if (!item.title || !item.url || !item.publishedAt || !item.outlet) return null;
  if (!/^https?:\/\//.test(item.url)) return null;
  const published = new Date(item.publishedAt);
  if (Number.isNaN(published.getTime())) return null;
  return {
    title: String(item.title).slice(0, 400),
    url: String(item.url).slice(0, 2000),
    outlet: String(item.outlet).slice(0, 120),
    publishedAt: published.toISOString(),
    host: String(item.host ?? "").slice(0, 200),
  };
}

export async function saveRelay(db: Db, body: { items?: Partial<FeedItem>[]; feeds?: FeedFetch[] }) {
  await ensureRelay(db);
  const items = (body.items ?? []).slice(0, 2000).map(clean).filter((item): item is FeedItem => item !== null);
  for (const item of items) {
    await db.query(
      `INSERT INTO relay_items (url, title, outlet, published_at, host) VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (url) DO NOTHING`,
      [item.url, item.title, item.outlet, item.publishedAt, item.host],
    );
  }
  const feeds = (body.feeds ?? []).slice(0, 200).map((feed) => ({
    outlet: String(feed.outlet ?? "").slice(0, 120),
    url: String(feed.url ?? "").slice(0, 500),
    ok: Boolean(feed.ok),
    items: Number(feed.items) || 0,
    ...(feed.error ? { error: String(feed.error).slice(0, 200) } : {}),
  }));
  await db.query("INSERT INTO relay_runs (feeds) VALUES ($1)", [JSON.stringify(feeds)]);
  // Keep headlines long enough to cover the 90-day grading window of any game, with room to spare.
  await db.query("DELETE FROM relay_items WHERE published_at < now() - interval '200 days'");
  return { stored: items.length, feeds: feeds.length };
}

/**
 * Keeps every headline the run collected (GNews, RSS, relay), so a game graded 90 days after launch still has the
 * news from its launch window to judge sales and studio aftermath from.
 */
export async function keepHeadlines(db: Db, items: Partial<FeedItem>[]): Promise<number> {
  await ensureRelay(db);
  let kept = 0;
  for (const raw of items.slice(0, 3000)) {
    const host = raw.host || (raw.url ? (() => { try { return new URL(raw.url as string).host; } catch { return ""; } })() : "");
    const item = clean({ ...raw, host });
    if (!item) continue;
    const result = await db.query(
      `INSERT INTO relay_items (url, title, outlet, published_at, host) VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (url) DO NOTHING`,
      [item.url, item.title, item.outlet, item.publishedAt, item.host],
    );
    kept += result.rowCount ?? 0;
  }
  return kept;
}

/**
 * Saved headlines in the run window, plus any saved after the previous run finished (up to 10 days old):
 * those arrived too late for that run, so this one reads them. Also returns the latest relay run's feed results.
 */
export async function loadRelay(
  db: Db,
  window: { since: string; until: string },
  afterRun: string | null = null,
): Promise<{ items: FeedItem[]; feeds: FeedFetch[] }> {
  await ensureRelay(db);
  const rows = await db.query<{ url: string; title: string; outlet: string; published_at: string; host: string }>(
    `SELECT url, title, outlet, published_at::text, host FROM relay_items
     WHERE (published_at >= $1::date AND published_at < $2::date + 1)
        OR ($3::timestamptz IS NOT NULL AND received_at > $3::timestamptz
            AND published_at >= $2::date - 10 AND published_at < $2::date + 1)`,
    [window.since, window.until, afterRun],
  );
  const latest = await db.query<{ feeds: FeedFetch[]; received_at: string }>(
    `SELECT feeds, received_at::text FROM relay_runs ORDER BY received_at DESC LIMIT 1`,
  );
  const run = latest.rows[0];
  const fresh = run && Date.now() - Date.parse(run.received_at) < 2 * 86_400_000;
  const feeds: FeedFetch[] = fresh
    ? run.feeds.map((feed) => ({ ...feed, outlet: `${feed.outlet} (relay)` }))
    : [{ outlet: "Relay", url: "github-actions:news-relay", ok: false, items: 0, error: "no relay run in the last 2 days" }];
  return {
    items: rows.rows.map((row) => ({
      title: row.title,
      url: row.url,
      outlet: row.outlet,
      publishedAt: new Date(row.published_at).toISOString(),
      host: row.host,
    })),
    feeds,
  };
}
