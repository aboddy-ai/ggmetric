import { decodeXml, hostOf } from "./text";
import type { FeedItem } from "./types";

function tag(block: string, name: string): string | null {
  const match = block.match(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`, "i"));
  if (!match) return null;
  const text = decodeXml(match[1]);
  return text || null;
}

function atomLink(block: string): string | null {
  const href = block.match(/<link\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*\/?>/i);
  if (href) return href[1].trim();
  return tag(block, "link");
}

function rssLink(block: string): string | null {
  const match = block.match(/<link\b[^>]*>([^<]+)<\/link>/i) ?? block.match(/<link>([^<]+)<\/link>/i);
  if (match) return decodeXml(match[1]);
  const bare = block.match(/<link>\s*(https?:\/\/\S+?)\s*<\/link>/i);
  return bare ? bare[1] : atomLink(block);
}

function sourceTag(block: string): { outlet: string; host: string } | null {
  const match = block.match(/<source\b([^>]*)>([\s\S]*?)<\/source>/i);
  if (!match) return null;
  const url = match[1].match(/\burl\s*=\s*["']([^"']+)["']/i);
  let host = "";
  if (url) host = hostOf(url[1]);
  const outlet = decodeXml(match[2]);
  if (!outlet) return null;
  return { outlet, host };
}

function blocks(xml: string): string[] {
  const found: string[] = [];
  const re = /<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(xml))) found.push(match[2]);
  return found;
}

/**
 * Pull headline, link, outlet, and date. Description and content:encoded
 * are never copied onto the item, so article text cannot be stored.
 */
export function parseFeed(xml: string, fallbackOutlet: string): FeedItem[] {
  const google = fallbackOutlet === "Google News";
  const items: FeedItem[] = [];
  for (const block of blocks(xml)) {
    const rawTitle = tag(block, "title");
    const url = rssLink(block);
    if (!rawTitle || !url || !url.startsWith("http")) continue;
    const source = sourceTag(block);
    let outlet = source?.outlet ?? (google ? "" : fallbackOutlet);
    let title = rawTitle;
    if (!outlet) {
      const split = rawTitle.match(/^(.+?)\s+[-–—|]\s+([^-–—|]{2,40})$/);
      if (!split) continue;
      title = split[1].trim();
      outlet = split[2].trim();
    }
    const rawDate =
      tag(block, "pubDate") ?? tag(block, "updated") ?? tag(block, "published") ?? tag(block, "dc:date");
    if (!rawDate) continue;
    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.getTime())) continue;
    const host = source?.host || hostOf(url);
    items.push({
      title,
      url,
      outlet,
      publishedAt: parsed.toISOString(),
      host,
    });
  }
  return items;
}
