import { ARTICLES } from "@/content/articles";
import { articleHref } from "@/lib/articles";
import { GAME_ART } from "@/lib/artwork";
import { siteOrigin } from "@/lib/search";
import { listScoreMoves } from "@/lib/seo-queries";

export const dynamic = "force-dynamic";

function xml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c] as string);
}

/** Official key art for a game, as the item's image in feed readers (Flipboard, Feedly). Empty when we have none. */
function media(slug: string | undefined): string {
  const art = slug ? GAME_ART[slug] : undefined;
  const url = art?.hero || art?.cover;
  if (!url || !/^https:\/\//.test(url)) return "";
  return `\n<media:content url="${xml(url)}" medium="image"/>`;
}

/**
 * GGMetric's articles plus every new score entry as RSS: starting scores, score moves, launch calls, and locks. Feed readers, Discord
 * and Reddit bots, and auto-posting tools can follow it, and each item links to a dated receipt.
 */
export async function GET() {
  const origin = siteOrigin();
  const moves = await listScoreMoves({ days: 120, minDelta: 0, limit: 60 }).catch(() => []);
  const today = new Date().toISOString().slice(0, 10);
  // Articles: newest 30 already published. Dates are days, so they sort as noon UTC that day.
  const articleItems = ARTICLES.filter((article) => article.published <= today)
    .slice(0, 30)
    .map((article) => {
      const link = `${origin}${articleHref(article.slug)}`;
      return {
        at: Date.parse(`${article.published}T12:00:00Z`),
        xml: `<item>
<title>${xml(article.title)}</title>
<link>${xml(link)}</link>
<guid isPermaLink="true">${xml(link)}</guid>
<pubDate>${new Date(`${article.published}T12:00:00Z`).toUTCString()}</pubDate>
<category>Article</category>
<dc:creator>${xml(article.author)}</dc:creator>
<description>${xml(article.seoDescription ?? article.dek)}</description>${media(article.heroGame)}
</item>`,
      };
    });
  const moveItems = moves
    .map((move) => {
      const change =
        move.kind === "lock"
          ? `closed as ${move.band ?? "graded"}`
          : move.delta == null
            ? `starting Flop Risk ${move.flopRisk}${move.band ? ` (${move.band})` : ""}`
            : move.delta === 0
              ? `Flop Risk holds at ${move.flopRisk}${move.band ? ` (${move.band})` : ""}`
              : `Flop Risk ${move.delta > 0 ? "up" : "down"} ${Math.abs(move.delta)} to ${move.flopRisk}${move.band ? ` (${move.band})` : ""}`;
      const link = `${origin}/games/${move.slug}/snapshots/${move.key}`;
      return { at: Date.parse(move.createdAt), xml: `<item>
<title>${xml(`${move.title}: ${change}`)}</title>
<link>${xml(link)}</link>
<guid isPermaLink="true">${xml(link)}</guid>
<pubDate>${new Date(move.createdAt).toUTCString()}</pubDate>
<category>Score move</category>
<dc:creator>GGMetric</dc:creator>
<description>${xml(move.note ?? `${move.title} by ${move.studio}.`)}</description>${media(move.slug)}
</item>` };
    });
  const items = [...articleItems, ...moveItems]
    .sort((a, b) => b.at - a.at)
    .map((item) => item.xml)
    .join("\n");
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/">
<channel>
<title>GGMetric: Articles and Score Moves</title>
<link>${origin}/articles</link>
<atom:link href="${origin}/feed.xml" rel="self" type="application/rss+xml"/>
<description>GGMetric articles, plus every Flop Risk call and score change with the dated receipt.</description>
<language>en-us</language>
${items}
</channel>
</rss>`;
  return new Response(body, {
    headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=1800" },
  });
}
