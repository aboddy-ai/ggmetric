import type { QueryResult, QueryResultRow } from "pg";

/**
 * Data collector, sales: once a day, scan the stored news headlines (relay_items, last 200 days) for reported copies
 * sold of games we track, have Claude confirm each one is a real sales figure for that exact game, and save it as
 * units_sold with the headline as its source. Publisher sales stand in for player numbers on console-only games
 * (lib/reception.ts), so this is what lets a game like GTA VI land above Solid. Only adds data; never changes a grade.
 */

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ) => Promise<QueryResult<T>>;
};

export const ENSURE_SALES = `CREATE TABLE IF NOT EXISTS sales_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ran_at timestamptz NOT NULL DEFAULT now(),
  checked integer NOT NULL DEFAULT 0,
  saved jsonb NOT NULL DEFAULT '[]'
)`;

/** A headline that reports a number of copies, units or sales. */
export const SALES_PATTERN =
  /\b(\d[\d,.]*)\s*(million|m\b|k\b|thousand|billion)?\s*(copies|units|sales|sold)\b|\bsold\s+(?:over\s+|more than\s+|nearly\s+)?(\d[\d,.]*)\s*(million|m\b|k\b|thousand)?/i;

const ROMAN: Record<string, string> = {
  ii: "2",
  iii: "3",
  iv: "4",
  v: "5",
  vi: "6",
  vii: "7",
  viii: "8",
  ix: "9",
  x: "10",
  xi: "11",
  xii: "12",
};
/** Lowercase words only, with "GTA" spelled out and Roman numerals as digits, so "GTA 6" matches "Grand Theft Auto VI". */
const norm = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .flatMap((word) =>
      word === "gta" ? ["grand", "theft", "auto"] : [ROMAN[word] ?? word],
    )
    .join(" ");

const SEQUEL = /^(\d+|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii)$/;
/** Words that can follow a one-word title in a sales headline; anything else is likely a different game ("Halo Infinite"). */
const AFTER_SHORT = new Set([
  "sold",
  "sells",
  "has",
  "have",
  "passes",
  "hits",
  "tops",
  "is",
  "reaches",
  "crosses",
  "surpasses",
  "sales",
  "shipped",
  "ships",
  "now",
  "already",
  "s",
  "breaks",
  "becomes",
  "launch",
  "launches",
]);

/** Headline mentions the game: the full title (not a sequel of it), or a distinctive main title before a colon. */
export function mentionsGame(headline: string, title: string): boolean {
  const tokens = norm(headline).split(" ");
  const matchAt = (name: string): boolean => {
    const want = norm(name).split(" ").filter(Boolean);
    if (!want.length) return false;
    for (let i = 0; i + want.length <= tokens.length; i++) {
      if (!want.every((word, k) => tokens[i + k] === word)) continue;
      const next = tokens[i + want.length] ?? "";
      if (SEQUEL.test(next)) continue;
      if (want.length === 1 && next && !AFTER_SHORT.has(next)) continue;
      return true;
    }
    return false;
  };
  if (matchAt(title)) return true;
  const short = title.split(":")[0];
  return (
    short !== title &&
    norm(short).split(" ").length >= 2 &&
    norm(short).length >= 8 &&
    matchAt(short)
  );
}

export type SalesCandidate = {
  gameId: string;
  title: string;
  headline: string;
  url: string;
  outlet: string;
  published: string;
};
export type SalesSummary = {
  ran: boolean;
  checked: number;
  saved: string[];
  error?: string;
};

async function confirmWithClaude(
  candidates: SalesCandidate[],
): Promise<{ i: number; units: number | null }[]> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || !candidates.length) return [];
  const list = candidates
    .map((c, i) => `${i}. game: ${c.title} | headline: ${c.headline}`)
    .join("\n");
  const prompt =
    `Each line pairs a video game with a news headline. Decide if the headline reports how many copies of THAT EXACT game ` +
    `have been sold (or units shipped), as stated by the publisher, developer or official sales data. Give the number as a ` +
    `plain integer (e.g. "32.5 million" -> 32500000). Answer null when: it's a different game, a franchise total, wishlists, ` +
    `players or downloads of a free game, revenue in dollars, a prediction or estimate by analysts, or the number is unclear.\n\n` +
    `Return only a JSON array: [{"i": number, "units": number or null}].\n\n${list}`;
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    signal: AbortSignal.timeout(60_000),
    body: JSON.stringify({
      model: process.env.ANTHROPIC_EXTRACTION_MODEL ?? "claude-haiku-5-5",
      max_tokens: 2000,
      messages: [
        { role: "user", content: prompt },
        { role: "assistant", content: "[" },
      ],
    }),
  });
  if (!response.ok) throw new Error(`Claude ${response.status}`);
  const body = (await response.json()) as {
    content?: { type: string; text?: string }[];
  };
  const text = `[${body.content?.find((part) => part.type === "text")?.text ?? ""}`;
  return JSON.parse(text.slice(0, text.lastIndexOf("]") + 1)) as {
    i: number;
    units: number | null;
  }[];
}

async function sourceFor(db: Db, c: SalesCandidate): Promise<string> {
  const found = await db.query<{ id: string }>(
    "SELECT id FROM sources WHERE url = $1 LIMIT 1",
    [c.url],
  );
  if (found.rows[0]) return found.rows[0].id;
  return (
    await db.query<{ id: string }>(
      `INSERT INTO sources (url, outlet, title, published_at, fetched_at, kind) VALUES ($1, $2, $3, $4, now(), 'news') RETURNING id`,
      [c.url, c.outlet, c.headline.slice(0, 300), c.published],
    )
  ).rows[0].id;
}

/** Runs at most once every 20 hours (it rides along with the hourly Steam job). */
export async function runSalesPass(
  db: Db,
  force = false,
): Promise<SalesSummary> {
  await db.query(ENSURE_SALES);
  const summary: SalesSummary = { ran: false, checked: 0, saved: [] };
  if (!force) {
    const last = (
      await db.query<{ recent: boolean }>(
        "SELECT max(ran_at) > now() - interval '20 hours' AS recent FROM sales_runs",
      )
    ).rows[0];
    if (last?.recent) return summary;
  }
  summary.ran = true;
  const games = (
    await db.query<{
      id: string;
      title: string;
      release: string;
      best: string | null;
    }>(
      `SELECT g.id, g.title, g.release_date::text AS release,
              (SELECT max(m.value)::text FROM metrics m WHERE m.game_id = g.id AND m.metric = 'units_sold') AS best
       FROM games g
       WHERE NOT g.is_dlc AND g.phase IN ('launch_window', 'post_launch', 'locked')
         AND g.release_date IS NOT NULL AND g.release_date > CURRENT_DATE - 400`,
    )
  ).rows;
  const headlines = (
    await db.query<{
      url: string;
      title: string;
      outlet: string;
      published: string;
    }>(
      `SELECT url, title, outlet, published_at::date::text AS published FROM relay_items
       WHERE published_at > now() - interval '200 days'`,
    )
  ).rows.filter((row) => SALES_PATTERN.test(row.title));
  const seen = new Set(
    (
      await db.query<{ url: string }>(
        "SELECT s.url FROM metrics m JOIN sources s ON s.id = m.source_id WHERE m.metric = 'units_sold'",
      )
    ).rows.map((r) => r.url),
  );
  const candidates: SalesCandidate[] = [];
  for (const row of headlines) {
    if (seen.has(row.url)) continue;
    for (const game of games) {
      if (
        row.published < game.release.slice(0, 10) &&
        !/pre-?(order|release|launch)/i.test(row.title)
      )
        continue;
      if (mentionsGame(row.title, game.title))
        candidates.push({
          gameId: game.id,
          title: game.title,
          headline: row.title,
          url: row.url,
          outlet: row.outlet,
          published: row.published,
        });
    }
  }
  summary.checked = candidates.length;
  try {
    for (let start = 0; start < candidates.length; start += 30) {
      const batch = candidates.slice(start, start + 30);
      for (const verdict of await confirmWithClaude(batch)) {
        const c = batch[verdict.i];
        const units =
          typeof verdict.units === "number" && Number.isFinite(verdict.units)
            ? Math.round(verdict.units)
            : null;
        if (!c || !units || units < 1000 || units > 500_000_000) continue;
        const source = await sourceFor(db, c);
        await db.query(
          `INSERT INTO metrics (game_id, metric, value, as_of, source_id)
           SELECT $1, 'units_sold', $2, $3::date, $4
           WHERE NOT EXISTS (SELECT 1 FROM metrics WHERE game_id = $1 AND metric = 'units_sold' AND as_of = $3::date AND value >= $2)`,
          [c.gameId, units, c.published, source],
        );
        summary.saved.push(
          `${c.title}: ${units.toLocaleString("en-US")} (${c.outlet})`,
        );
      }
    }
  } catch (error) {
    summary.error =
      error instanceof Error ? error.message : "sales check failed";
  }
  await db.query("INSERT INTO sales_runs (checked, saved) VALUES ($1, $2)", [
    summary.checked,
    JSON.stringify(summary.saved),
  ]);
  return summary;
}
