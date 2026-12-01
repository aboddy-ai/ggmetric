import { studioQuery } from "./extract";
import { parseFeed } from "./rss";
import { inWindow } from "./text";
import type { CatalogStudio, FeedItem } from "./types";

/** Outlets named in the spec, plus Google News search for each sweep subject. */
export const OUTLET_FEEDS: { outlet: string; url: string }[] = [
  { outlet: "GamesIndustry.biz", url: "https://www.gamesindustry.biz/feed" },
  { outlet: "VGC", url: "https://www.videogameschronicle.com/feed/" },
  { outlet: "Eurogamer", url: "https://www.eurogamer.net/feed" },
  { outlet: "IGN", url: "https://feeds.ign.com/ign/games-all" },
  { outlet: "Kotaku", url: "https://kotaku.com/rss" },
  { outlet: "PC Gamer", url: "https://www.pcgamer.com/rss/" },
  { outlet: "Push Square", url: "https://www.pushsquare.com/feeds/latest" },
  { outlet: "Pure Xbox", url: "https://www.purexbox.com/feeds/latest" },
];

export function googleNewsUrl(query: string, since?: string): string {
  const windowed = since ? `${query} after:${since}` : `${query} when:3d`;
  const q = encodeURIComponent(windowed);
  return `https://news.google.com/rss/search?q=${q}&hl=en-US&gl=US&ceid=US:en`;
}

export function sweepQueries(studios: CatalogStudio[], openGameTitles: string[]): string[] {
  const queries = studios.map((studio) => studioQuery(studio));
  for (const title of openGameTitles) {
    const cleaned = title.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
    if (cleaned) queries.push(`"${cleaned}"`);
  }
  return queries;
}

export type FeedFetch = {
  outlet: string;
  url: string;
  ok: boolean;
  items: number;
  error?: string;
};

const UA = "GGMetricBot/0.1 (news sweep; headlines and links only)";

export async function fetchText(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" },
    redirect: "follow",
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response.text();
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

export async function collectFeeds(input: {
  studios: CatalogStudio[];
  openGameTitles: string[];
  since: string;
  until: string;
  fetchText?: (url: string) => Promise<string>;
}): Promise<{ items: FeedItem[]; feeds: FeedFetch[] }> {
  const fetchImpl = input.fetchText ?? fetchText;
  const jobs = [
    ...OUTLET_FEEDS.map((feed) => ({ outlet: feed.outlet, url: feed.url })),
    ...sweepQueries(input.studios, input.openGameTitles).map((query) => ({
      outlet: "Google News",
      url: googleNewsUrl(query, input.since),
    })),
  ];
  const feeds: FeedFetch[] = [];
  const items: FeedItem[] = [];
  const seen = new Set<string>();

  await eachLimited(jobs, 4, async (job) => {
    try {
      const xml = await fetchImpl(job.url);
      const parsed = parseFeed(xml, job.outlet).filter((item) =>
        inWindow(item.publishedAt, input.since, input.until),
      );
      let kept = 0;
      for (const item of parsed) {
        if (seen.has(item.url)) continue;
        seen.add(item.url);
        items.push(item);
        kept += 1;
      }
      feeds.push({ outlet: job.outlet, url: job.url, ok: true, items: kept });
    } catch (error) {
      feeds.push({
        outlet: job.outlet,
        url: job.url,
        ok: false,
        items: 0,
        error: error instanceof Error ? error.message : "fetch failed",
      });
    }
  });

  feeds.sort((a, b) => a.url.localeCompare(b.url));
  return { items, feeds };
}
