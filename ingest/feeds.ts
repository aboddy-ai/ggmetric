import { studioQuery } from "./extract";
import { parseFeed } from "./rss";
import { hostOf, inWindow } from "./text";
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

const RELAY_OUTLETS = new Set(["Push Square", "Pure Xbox"]);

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


/** GNews search. Free plan: 100 requests/day, 1 request/second, 10 articles, about 30 days back. */
const GNEWS_HISTORY_DAYS = 29;

export function gnewsUrl(query: string, since: string, until: string, key: string, today = new Date()): string {
  const floor = new Date(today.getTime() - GNEWS_HISTORY_DAYS * 86_400_000).toISOString().slice(0, 10);
  const from = since > floor ? since : floor;
  const params = new URLSearchParams({
    q: query,
    lang: "en",
    max: "10",
    sortby: "publishedAt",
    from: `${from}T00:00:00Z`,
    to: `${until}T23:59:59Z`,
    apikey: key,
  });
  return `https://gnews.io/api/v4/search?${params.toString()}`;
}

type GNewsArticle = { title?: string; url?: string; publishedAt?: string; source?: { name?: string; url?: string } };

export function parseGNews(json: string): FeedItem[] {
  const body = JSON.parse(json) as { articles?: GNewsArticle[]; errors?: unknown };
  if (body.errors) throw new Error(`GNews: ${JSON.stringify(body.errors).slice(0, 160)}`);
  return (body.articles ?? []).flatMap((article) => {
    if (!article.title || !article.url || !article.publishedAt) return [];
    return [{
      title: article.title,
      url: article.url,
      outlet: article.source?.name || "GNews",
      publishedAt: article.publishedAt,
      host: hostOf(article.source?.url || article.url),
    }];
  });
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The key is redacted from the URL kept in the run log. */
function logUrl(url: string): string {
  return url.replace(/([?&]apikey=)[^&]+/, "$1***");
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
  gnewsKey?: string;
}): Promise<{ items: FeedItem[]; feeds: FeedFetch[] }> {
  const fetchImpl = input.fetchText ?? fetchText;
  // Google News, Push Square and Pure Xbox block Cloudflare, so the GitHub relay fetches them
  // (see ingest/relay.ts). The Worker reads the outlets that answer it directly.
  const jobs = OUTLET_FEEDS.filter((feed) => !RELAY_OUTLETS.has(feed.outlet)).map((feed) => ({
    outlet: feed.outlet,
    url: feed.url,
  }));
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

  const gnewsKey = input.gnewsKey ?? process.env.GNEWS_API_KEY;
  if (gnewsKey) {
    const fetchGNews = input.fetchText ?? fetchText;
    for (const query of sweepQueries(input.studios, input.openGameTitles)) {
      const url = gnewsUrl(query, input.since, input.until, gnewsKey);
      try {
        const parsed = parseGNews(await fetchGNews(url)).filter((item) =>
          inWindow(item.publishedAt, input.since, input.until),
        );
        let kept = 0;
        for (const item of parsed) {
          if (seen.has(item.url)) continue;
          seen.add(item.url);
          items.push(item);
          kept += 1;
        }
        feeds.push({ outlet: "GNews", url: logUrl(url), ok: true, items: kept });
      } catch (error) {
        feeds.push({
          outlet: "GNews",
          url: logUrl(url),
          ok: false,
          items: 0,
          error: error instanceof Error ? error.message : "fetch failed",
        });
      }
      await sleep(1_100);
    }
  }

  feeds.sort((a, b) => a.url.localeCompare(b.url));
  return { items, feeds };
}
