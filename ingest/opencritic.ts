import type { QueryResult, QueryResultRow } from "pg";
import { ENSURE_RECEPTION_METRICS } from "./reception";
import { slugify } from "./text";

/**
 * OpenCritic critic averages through RapidAPI (x-rapidapi-key header, not api.opencritic.com).
 * Free plan: 25 searches and 200 requests a day, 4 per second. Each game is searched once;
 * its OpenCritic id is saved on games.opencritic_id, so later runs only fetch the game.
 */

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

const HOST = "opencritic-api.p.rapidapi.com";
/** Stay under the free plan's daily limits even if two runs land on the same day. */
const MAX_SEARCHES = 10;
const MAX_FETCHES = 80;
/** Critic averages settle within a few months of launch; older games are refreshed only once. */
const REFRESH_DAYS = 120;

export type OpenCriticSummary = {
  ok: boolean;
  error?: string;
  linked: number;
  scored: string[];
  unmatched: string[];
  searches: number;
  fetches: number;
  /** What RapidAPI said was left of the plan after the last call ("requests 34/200"). */
  quota?: string;
  /** Set when the pass stopped early to keep a quota buffer. */
  stopped?: string;
};

/** Stop when less than this share of any RapidAPI quota is left: the BASIC plan bills overage, it doesn't block. */
const QUOTA_BUFFER = 0.15;

type Quota = { name: string; limit: number; remaining: number };

/** RapidAPI reports each plan quota as x-ratelimit-<name>-limit / -remaining (requests, plus any per-object ones). */
export function readQuotas(headers: { forEach: (cb: (value: string, key: string) => void) => void }): Quota[] {
  const limits = new Map<string, number>();
  const remaining = new Map<string, number>();
  headers.forEach((value, key) => {
    const match = /^x-ratelimit-(.+)-(limit|remaining)$/i.exec(key);
    if (!match || !Number.isFinite(Number(value))) return;
    (match[2].toLowerCase() === "limit" ? limits : remaining).set(match[1].toLowerCase(), Number(value));
  });
  return [...limits].filter(([name]) => remaining.has(name)).map(([name, limit]) => ({ name, limit, remaining: remaining.get(name)! }));
}

/** The quota that's closest to running out, if any is inside the buffer. */
export function quotaLow(quotas: Quota[], buffer = QUOTA_BUFFER): Quota | null {
  const low = quotas.filter((quota) => quota.limit > 0 && quota.remaining / quota.limit < buffer);
  return low.sort((a, b) => a.remaining / a.limit - b.remaining / b.limit)[0] ?? null;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function client(key: string, onQuota: (quotas: Quota[]) => void) {
  return async function oc<T>(path: string): Promise<T> {
    await sleep(300);
    const response = await fetch(`https://${HOST}${path}`, {
      headers: { "x-rapidapi-key": key, "x-rapidapi-host": HOST, Accept: "application/json" },
    });
    onQuota(readQuotas(response.headers));
    if (!response.ok) throw new Error(`OpenCritic ${path.split("?")[0]} ${response.status}`);
    return (await response.json()) as T;
  };
}

function same(a: string, b: string): boolean {
  return slugify(a).replace(/-/g, "") === slugify(b).replace(/-/g, "");
}

export async function runOpenCriticPass(
  db: Db,
  input: { today: string; maxSearches?: number; maxFetches?: number },
): Promise<OpenCriticSummary> {
  const maxSearches = Math.min(input.maxSearches ?? MAX_SEARCHES, 22);
  const maxFetches = Math.min(input.maxFetches ?? MAX_FETCHES, 180);
  const summary: OpenCriticSummary = { ok: true, linked: 0, scored: [], unmatched: [], searches: 0, fetches: 0 };
  const key = process.env.OPENCRITIC_API_KEY;
  if (!key) return { ...summary, ok: false, error: "OPENCRITIC_API_KEY unset" };
  let quotas: Quota[] = [];
  const oc = client(key, (seen) => {
    if (seen.length) {
      quotas = seen;
      summary.quota = seen.map((quota) => `${quota.name} ${quota.remaining}/${quota.limit}`).join(", ");
    }
  });
  await db.query(ENSURE_RECEPTION_METRICS);

  const games = (
    await db.query<{ id: string; slug: string; title: string; opencritic_id: number | null; has_score: boolean }>(
      `SELECT g.id, g.slug, g.title, g.opencritic_id,
              EXISTS (SELECT 1 FROM metrics m WHERE m.game_id = g.id AND m.metric = 'critic_avg') AS has_score
       FROM games g
       WHERE g.release_date IS NOT NULL AND g.release_date <= $1::date AND g.phase <> 'cancelled'
         AND (
           g.release_date >= $1::date - ${REFRESH_DAYS}
           OR NOT EXISTS (SELECT 1 FROM metrics m WHERE m.game_id = g.id AND m.metric = 'critic_avg')
         )
       ORDER BY g.release_date DESC`,
      [input.today],
    )
  ).rows;

  for (const game of games) {
    if (summary.fetches >= maxFetches) break;
    const low = quotaLow(quotas);
    if (low) {
      summary.stopped = `Stopped with ${low.remaining} of ${low.limit} ${low.name} left, to stay clear of overage fees.`;
      break;
    }
    let id = game.opencritic_id;
    if (!id) {
      if (summary.searches >= maxSearches) continue;
      summary.searches += 1;
      const hits = await oc<{ id: number; name: string; dist: number }[]>(
        `/game/search?criteria=${encodeURIComponent(game.title)}`,
      );
      const hit = hits.find((row) => same(row.name, game.title)) ?? (hits[0] && hits[0].dist <= 0.1 ? hits[0] : undefined);
      if (!hit) {
        summary.unmatched.push(game.slug);
        continue;
      }
      id = hit.id;
      await db.query("UPDATE games SET opencritic_id = $2 WHERE id = $1", [game.id, id]);
      summary.linked += 1;
    }

    summary.fetches += 1;
    const detail = await oc<{ id: number; name: string; topCriticScore?: number; numTopCriticReviews?: number }>(
      `/game/${id}`,
    );
    const score = detail.topCriticScore ?? -1;
    if (score <= 0) continue;
    const value = Math.round(score * 10) / 10;
    const reviews = detail.numTopCriticReviews ?? 0;
    if (reviews > 0) {
      const count = await db.query<{ value: string }>(
        `SELECT value::text FROM metrics WHERE game_id = $1 AND metric = 'critic_reviews' ORDER BY as_of DESC NULLS LAST LIMIT 1`,
        [game.id],
      );
      if (Number(count.rows[0]?.value ?? -1) !== reviews) {
        await db.query(`INSERT INTO metrics (game_id, metric, value, as_of) VALUES ($1, 'critic_reviews', $2, $3)`, [
          game.id,
          reviews,
          input.today,
        ]);
      }
    }
    const latest = await db.query<{ value: string }>(
      `SELECT value::text FROM metrics WHERE game_id = $1 AND metric = 'critic_avg' ORDER BY as_of DESC NULLS LAST LIMIT 1`,
      [game.id],
    );
    if (latest.rows[0] && Number(latest.rows[0].value) === value) continue;
    const url = `https://opencritic.com/game/${id}/${slugify(detail.name)}`;
    const existing = await db.query<{ id: string }>("SELECT id FROM sources WHERE url = $1 LIMIT 1", [url]);
    const sourceId =
      existing.rows[0]?.id ??
      (
        await db.query<{ id: string }>(
          `INSERT INTO sources (url, outlet, title, published_at, fetched_at, kind)
           VALUES ($1, 'OpenCritic', $2, now(), now(), 'api') RETURNING id`,
          [url, `${detail.name} on OpenCritic`],
        )
      ).rows[0].id;
    await db.query(
      `INSERT INTO metrics (game_id, metric, value, as_of, source_id) VALUES ($1, 'critic_avg', $2, $3, $4)`,
      [game.id, value, input.today, sourceId],
    );
    summary.scored.push(`${game.slug}: ${value}`);
  }
  return summary;
}
