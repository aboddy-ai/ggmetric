// News relay for GGMetric. Runs on GitHub Actions (.github/workflows/news-relay.yml) shortly
// before each scheduled ingest. It fetches sources that block Cloudflare (Google News search,
// Push Square, Pure Xbox) plus GDELT, and POSTs headlines and links (never article text)
// to /api/ingest/relay. No dependencies: Node 20+.

const SITE = (process.env.SITE_URL || "https://ggmetric.com").replace(/\/$/, "");
const SECRET = process.env.INGEST_SECRET;
const LOOKBACK_DAYS = Number(process.env.RELAY_LOOKBACK_DAYS || 4);
const UA = "GGMetricBot/0.1 (news relay; headlines and links only)";

if (!SECRET) {
  console.error("INGEST_SECRET is not set");
  process.exit(1);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const since = new Date(Date.now() - LOOKBACK_DAYS * 86_400_000);
const sinceDay = since.toISOString().slice(0, 10);

function decode(value) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .trim();
}

function tag(block, name) {
  const match = block.match(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`, "i"));
  return match ? decode(match[1]) : "";
}

function hostOf(url) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/** RSS or Atom items: title, link, date, and outlet (Google News puts it in <source>). */
function parseFeed(xml, fallbackOutlet) {
  const items = [];
  for (const match of xml.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const block = match[2];
    let title = tag(block, "title");
    let link = tag(block, "link");
    if (!link) link = (block.match(/<link\b[^>]*href=["']([^"']+)["']/i) || [])[1] || "";
    const date = tag(block, "pubDate") || tag(block, "published") || tag(block, "updated") || tag(block, "dc:date");
    const source = block.match(/<source\b([^>]*)>([\s\S]*?)<\/source>/i);
    let outlet = fallbackOutlet;
    let host = hostOf(link);
    if (source) {
      outlet = decode(source[2]) || outlet;
      const sourceUrl = (source[1].match(/url=["']([^"']+)["']/i) || [])[1];
      if (sourceUrl) host = hostOf(sourceUrl);
      // Google News appends " - Outlet" to the headline.
      if (title.endsWith(` - ${outlet}`)) title = title.slice(0, -(outlet.length + 3));
    } else if (fallbackOutlet === "GDELT") {
      outlet = host || "GDELT";
    }
    const published = new Date(date);
    if (!title || !link || Number.isNaN(published.getTime())) continue;
    if (published < since) continue;
    items.push({ title, url: link.trim(), outlet, publishedAt: published.toISOString(), host });
  }
  return items;
}

async function fetchText(url) {
  const response = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" },
    redirect: "follow",
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response.text();
}

async function main() {
  const plan = await (await fetch(`${SITE}/api/ingest/relay`, { headers: { "User-Agent": UA } })).json();
  const jobs = [
    ...plan.feeds.map((feed) => ({ outlet: feed.outlet, url: feed.url, wait: 500 })),
    ...plan.queries.map((query) => ({
      outlet: "Google News",
      url: `https://news.google.com/rss/search?q=${encodeURIComponent(`${query} after:${sinceDay}`)}&hl=en-US&gl=US&ceid=US:en`,
      wait: 1500,
    })),
    // GDELT throttles hard (one request per 5+ seconds, often 429 from shared runners),
    // so every studio goes into one OR query: a single request per run.
    {
      outlet: "GDELT",
      url:
        `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(
          `(${plan.studioQueries.filter((query) => !query.includes("(")).join(" OR ")}) sourcelang:english`,
        )}` + `&mode=artlist&format=rss&maxrecords=250&startdatetime=${sinceDay.replace(/-/g, "")}000000`,
      wait: 0,
    },
  ];

  const items = [];
  const feeds = [];
  const seen = new Set();
  for (const job of jobs) {
    try {
      const xml = await fetchText(job.url);
      if (job.outlet === "GDELT" && !/<item\b/i.test(xml) && /limit requests/i.test(xml)) throw new Error("rate limited");
      let kept = 0;
      for (const item of parseFeed(xml, job.outlet)) {
        if (seen.has(item.url)) continue;
        seen.add(item.url);
        items.push(item);
        kept += 1;
      }
      feeds.push({ outlet: job.outlet, url: job.url, ok: true, items: kept });
    } catch (error) {
      feeds.push({ outlet: job.outlet, url: job.url, ok: false, items: 0, error: String(error.message || error) });
    }
    await sleep(job.wait);
  }

  const response = await fetch(`${SITE}/api/ingest/relay`, {
    method: "POST",
    headers: { Authorization: `Bearer ${SECRET}`, "Content-Type": "application/json", "User-Agent": UA },
    body: JSON.stringify({ items, feeds }),
  });
  const result = await response.text();
  const failed = feeds.filter((feed) => !feed.ok);
  console.log(`relay: ${items.length} headlines from ${feeds.length - failed.length}/${feeds.length} feeds -> ${response.status} ${result}`);
  for (const feed of failed) console.log(`  failed: ${feed.outlet} ${feed.error}`);
  if (!response.ok) process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
