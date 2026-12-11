import { NextResponse } from "next/server";
import { groupForDropdown, rankSearch } from "@/lib/site-search";
import { searchDocs } from "@/lib/site-search-index";

/** Typeahead: the best few games, studios and articles for what's been typed so far. */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.slice(0, 80) ?? "";
  if (q.trim().length < 2) return NextResponse.json({ q, hits: [] });
  const hits = groupForDropdown(rankSearch(q, await searchDocs(), 40), q, 4).map(({ kind, title, href, meta, image }) => ({
    kind,
    title,
    href,
    meta,
    image: image ?? null,
  }));
  return NextResponse.json({ q, hits }, { headers: { "Cache-Control": "public, max-age=60" } });
}
