import type { QueryResult, QueryResultRow } from "pg";

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ) => Promise<QueryResult<T>>;
};

/** Measured inputs the rubric names. A missing key uses the local mock, which stores nothing. */
export const KEYED_FACT_SOURCES: { env: string; service: string }[] = [
  { env: "OPENCRITIC_API_KEY", service: "OpenCritic critic averages" },
  { env: "STEAM_WEB_API_KEY", service: "Steam Web API player counts" },
  { env: "YOUTUBE_API_KEY", service: "YouTube Data API" },
  { env: "TWITCH_CLIENT_ID", service: "Twitch viewer counts" },
  { env: "ANTHROPIC_API_KEY", service: "Claude judgment proposals" },
];

export type MeasuredFact = {
  gameSlug: string;
  metric: "owner_review_pct";
  value: number;
  asOf: string;
  url: string;
  outlet: string;
  title: string;
};

export function missingFactKeys(env: NodeJS.ProcessEnv = process.env): { env: string; service: string }[] {
  return KEYED_FACT_SOURCES.filter((item) => !env[item.env]);
}

export function factSourceNotes(env: NodeJS.ProcessEnv = process.env): string[] {
  return missingFactKeys(env).map(
    (item) => `${item.service} stayed on the local mock: ${item.env} is unset, so that source did not write a number.`,
  );
}

const STEAM_APP = /steam\/apps\/(\d+)\//;

export function steamAppIdFromUrl(url: string): number | null {
  const match = url.match(STEAM_APP);
  if (!match) return null;
  const id = Number(match[1]);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function steamAppsFromArt(art: Record<string, { cover?: string; hero?: string }>): Map<string, number> {
  const map = new Map<string, number>();
  for (const [slug, set] of Object.entries(art)) {
    const id = steamAppIdFromUrl(set.cover ?? "") ?? steamAppIdFromUrl(set.hero ?? "");
    if (id) map.set(slug, id);
  }
  return map;
}

/** Public Steam review summary. No key. A store page with no reviews is not stored as 0. */
export function reviewPercent(body: unknown): number | null {
  if (!body || typeof body !== "object") return null;
  const summary = (body as { query_summary?: { total_positive?: unknown; total_reviews?: unknown } }).query_summary;
  if (!summary) return null;
  const total = summary.total_reviews;
  const positive = summary.total_positive;
  if (typeof total !== "number" || typeof positive !== "number") return null;
  if (!Number.isFinite(total) || !Number.isFinite(positive) || total < 1) return null;
  if (positive < 0 || positive > total) return null;
  return Math.round((positive / total) * 100);
}

async function eachLimited<T>(items: T[], limit: number, run: (item: T) => Promise<void>): Promise<void> {
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next;
      next += 1;
      await run(items[index]);
    }
  });
  await Promise.all(workers);
}

export async function collectSteamReviews(input: {
  slugs: string[];
  apps: Map<string, number>;
  asOf: string;
  fetchJson?: (url: string) => Promise<unknown>;
}): Promise<MeasuredFact[]> {
  const jobs = input.slugs.flatMap((slug) => {
    const id = input.apps.get(slug);
    return id ? [{ slug, id }] : [];
  });
  const fetchJson =
    input.fetchJson ??
    (async (url: string) => {
      const response = await fetch(url, {
        headers: { "User-Agent": "GGMetricBot/0.1 (public Steam review summary)" },
        signal: AbortSignal.timeout(15_000),
      });
      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
      return response.json() as Promise<unknown>;
    });
  const facts: MeasuredFact[] = [];
  await eachLimited(jobs, 4, async (job) => {
    const url = `https://store.steampowered.com/appreviews/${job.id}?json=1&language=all&purchase_type=all&num_per_page=0`;
    try {
      const percent = reviewPercent(await fetchJson(url));
      if (percent == null) return;
      facts.push({
        gameSlug: job.slug,
        metric: "owner_review_pct",
        value: percent,
        asOf: input.asOf,
        url: `https://store.steampowered.com/app/${job.id}`,
        outlet: "Steam",
        title: "Steam owner reviews",
      });
    } catch {
      // One store page failing does not stop the pass.
    }
  });
  facts.sort((a, b) => a.gameSlug.localeCompare(b.gameSlug));
  return facts;
}

export async function writeMeasuredFacts(client: Db, facts: MeasuredFact[]): Promise<number> {
  let written = 0;
  for (const fact of facts) {
    const game = await client.query<{ id: string }>("SELECT id FROM games WHERE slug = $1", [fact.gameSlug]);
    const gameId = game.rows[0]?.id;
    if (!gameId) continue;
    const existingSource = await client.query<{ id: string }>("SELECT id FROM sources WHERE url = $1 LIMIT 1", [
      fact.url,
    ]);
    let sourceId = existingSource.rows[0]?.id;
    if (!sourceId) {
      const inserted = await client.query<{ id: string }>(
        `INSERT INTO sources (url, outlet, title, published_at, fetched_at, kind)
         VALUES ($1, $2, $3, $4, now(), 'api') RETURNING id`,
        [fact.url, fact.outlet, fact.title, fact.asOf],
      );
      sourceId = inserted.rows[0].id;
    }
    const saved = await client.query<{ id: string }>(
      `INSERT INTO metrics (game_id, metric, value, as_of, source_id)
       SELECT $1, $2, $3, $4, $5
       WHERE NOT EXISTS (
         SELECT 1 FROM metrics
         WHERE game_id = $1 AND metric = $2 AND as_of = $4::date AND value = $3
       )
       RETURNING id`,
      [gameId, fact.metric, fact.value, fact.asOf, sourceId],
    );
    if (saved.rows[0]) written += 1;
  }
  return written;
}
