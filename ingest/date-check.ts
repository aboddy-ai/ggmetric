import { HIGH_IMPACT } from "./verify";
import type { Cluster } from "./types";

/**
 * Highlights are dated by the earliest headline we saw, but late coverage can arrive weeks after the news broke
 * (BioWare's closure was announced Oct 21; we first saw it in a Nov 27 write-up). For new high-impact events, this
 * asks Claude, with web search, when the news was FIRST made public and moves the date back when it is clearly
 * earlier.
 */

/** How far back a correction may move a date. Older than this is a different story, not late coverage. */
export const MAX_BACKDATE_DAYS = 180;
/** Ignore tiny gaps: time zones and next-morning write-ups. */
export const MIN_BACKDATE_DAYS = 2;

function days(a: string, b: string): number {
  return Math.round((Date.parse(`${a}T00:00:00Z`) - Date.parse(`${b}T00:00:00Z`)) / 86_400_000);
}

/** The date to keep: the found first-announced date when it is a valid, clearly earlier day; else the cluster's own date. */
export function pickEventDate(clusterDate: string, found: string | null | undefined): string {
  if (!found || !/^\d{4}-\d{2}-\d{2}$/.test(found) || Number.isNaN(Date.parse(`${found}T00:00:00Z`))) return clusterDate;
  const gap = days(clusterDate, found);
  if (gap < MIN_BACKDATE_DAYS || gap > MAX_BACKDATE_DAYS) return clusterDate;
  return found;
}

type DateVerdict = { i: number; first_date: string | null; url?: string | null };

async function askFirstDates(items: { cluster: Cluster; studioName: string; gameTitle: string | null }[]): Promise<DateVerdict[] | null> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || items.length === 0) return null;
  const list = items
    .map(
      ({ cluster, studioName, gameTitle }, i) =>
        `${i}. ${cluster.type} · ${studioName}${gameTitle ? ` · ${gameTitle}` : ""} · earliest headline we saw: ${cluster.date}\n` +
        cluster.sources
          .slice(0, 3)
          .map((source) => `   - ${source.title} (${source.outlet}, ${source.publishedAt.slice(0, 10)})`)
          .join("\n"),
    )
    .join("\n");
  const prompt =
    `For each numbered video game news event, search the web and find the date it was FIRST made public ` +
    `(the official announcement or the first credible report), not the date of later coverage. ` +
    `If the earliest you can find is the same as the earliest headline date, return that date. If you can't tell, return null.\n\n` +
    `Return only a JSON array: [{"i": number, "first_date": "YYYY-MM-DD" or null, "url": source url or null}]. No other text.\n\n${list}`;
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    signal: AbortSignal.timeout(120_000),
    body: JSON.stringify({
      model: process.env.ANTHROPIC_EXTRACTION_MODEL ?? "claude-haiku-5-5",
      max_tokens: 3000,
      tools: [{ type: "web_search_20250305", name: "web_search", max_uses: Math.min(10, items.length * 2) }],
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!response.ok) throw new Error(`Claude date check ${response.status}: ${(await response.text()).slice(0, 160)}`);
  const body = (await response.json()) as { content?: { type: string; text?: string }[] };
  const text = (body.content ?? [])
    .filter((part) => part.type === "text")
    .map((part) => part.text ?? "")
    .join("");
  const start = text.lastIndexOf("[");
  const end = text.lastIndexOf("]");
  if (start < 0 || end < start) return null;
  return JSON.parse(text.slice(start, end + 1)) as DateVerdict[];
}

export type DateCheckSummary = { checked: number; moved: string[]; claude: "used" | "unavailable" | "error"; error?: string };

/** Moves high-impact clusters back to their first-announced date. Never moves a date forward; never drops a cluster. */
export async function checkEventDates(
  clusters: Cluster[],
  names: { studios: Map<string, string>; games: Map<string, string> },
): Promise<{ clusters: Cluster[]; summary: DateCheckSummary }> {
  const targets = clusters
    .map((cluster, index) => ({ cluster, index }))
    .filter(({ cluster }) => HIGH_IMPACT.has(cluster.type) && cluster.type !== "delay");
  const summary: DateCheckSummary = { checked: targets.length, moved: [], claude: "used" };
  if (targets.length === 0) return { clusters, summary };
  let verdicts: DateVerdict[] | null = null;
  try {
    verdicts = await askFirstDates(
      targets.map(({ cluster }) => ({
        cluster,
        studioName: names.studios.get(cluster.studio) ?? cluster.studio,
        gameTitle: cluster.game ? (names.games.get(cluster.game) ?? cluster.game) : null,
      })),
    );
    if (!verdicts) summary.claude = "unavailable";
  } catch (error) {
    summary.claude = "error";
    summary.error = error instanceof Error ? error.message : "date check failed";
  }
  if (!verdicts) return { clusters, summary };
  const out = [...clusters];
  targets.forEach(({ cluster, index }, i) => {
    const verdict = verdicts!.find((row) => row.i === i);
    const date = pickEventDate(cluster.date, verdict?.first_date);
    if (date !== cluster.date) {
      summary.moved.push(`${cluster.headline.slice(0, 60)}: ${cluster.date} → ${date}`);
      out[index] = { ...cluster, date };
    }
  });
  return { clusters: out, summary };
}
