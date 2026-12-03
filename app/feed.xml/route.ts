import { siteOrigin } from "@/lib/search";
import { listScoreMoves } from "@/lib/seo-queries";

export const dynamic = "force-dynamic";

function xml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c] as string);
}

/**
 * Every new score entry as RSS: starting scores, score moves, launch calls, and locks. Feed readers, Discord
 * and Reddit bots, and auto-posting tools can follow it, and each item links to a dated receipt.
 */
export async function GET() {
  const origin = siteOrigin();
  const moves = await listScoreMoves({ days: 120, minDelta: 0, limit: 60 }).catch(() => []);
  const items = moves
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
      return `<item>
<title>${xml(`${move.title}: ${change}`)}</title>
<link>${xml(link)}</link>
<guid isPermaLink="true">${xml(link)}</guid>
<pubDate>${new Date(move.createdAt).toUTCString()}</pubDate>
<description>${xml(move.note ?? `${move.title} by ${move.studio}.`)}</description>
</item>`;
    })
    .join("\n");
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>GGMetric Score Moves</title>
<link>${origin}/receipts</link>
<atom:link href="${origin}/feed.xml" rel="self" type="application/rss+xml"/>
<description>Every GGMetric Flop Risk call and score change, with the dated receipt.</description>
<language>en-us</language>
${items}
</channel>
</rss>`;
  return new Response(body, {
    headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=1800" },
  });
}
