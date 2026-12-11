import type { Metadata } from "next";
import { addReadMore } from "@/lib/article-read-more";
import { JsonLd } from "@/components/json-ld";
import { HighlightBoard } from "@/components/highlight-board";
import {
  articleFeedRows,
  articleFeedTypes,
  mergeFeed,
} from "@/lib/article-feed";
import { listHighlights } from "@/lib/queries";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";

export const metadata: Metadata = pageMeta({
  title: "Highlights · GGMetric",
  description: "Confirmed events on file for tracked games and studios.",
  path: "/highlights",
});

export default async function HighlightsPage({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    game?: string;
    studio?: string;
    impact?: string;
    sort?: string;
  }>;
}) {
  const params = await searchParams;
  const studio =
    params.studio && params.studio !== "all" ? params.studio : "all";
  const isArticleType = Boolean(params.type?.startsWith("article"));
  const [data, articles] = await Promise.all([
    listHighlights({
      ...params,
      type: isArticleType ? "__none__" : params.type,
      studio: undefined,
    }),
    articleFeedRows(params),
  ]);
  const rows = mergeFeed(
    isArticleType ? [] : await addReadMore(data.events),
    articles,
    data.filters.sort,
  );
  return (
    <div className="flex flex-col gap-4">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Highlights", path: "/highlights" },
        ])}
      />
      <header>
        <p className="font-mono text-[11px] tracking-[0.16em] text-[#5ee08a] uppercase">
          Event feed
        </p>
        <h1 className="font-display text-4xl font-extrabold">
          {params.type === "delay" ? "Delays" : "Highlights"}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-white/60">
          {params.type === "delay"
            ? "Every confirmed delay we have on file, newest first. A delay adds 1 to the game's Dev Turmoil. We don't predict whether a date will slip."
            : "Every confirmed event we track: leads leaving, layoffs, delays, restarts, reveals, acquisitions, launches, and more, plus our articles. Filter by type, game, or studio."}
        </p>
      </header>
      <HighlightBoard
        rows={rows}
        types={[...articleFeedTypes(), ...data.types]}
        games={data.games}
        studios={data.studios}
        filters={{
          ...data.filters,
          type: isArticleType ? (params.type as string) : data.filters.type,
          studio,
        }}
        showCount
      />
    </div>
  );
}
