import type { MetadataRoute } from "next";
import { HYPE_KINDS, hypePath, hypeStage, openKinds } from "@/lib/hype-check";
import { hypeGames } from "@/lib/hype-queries";
import { siteOrigin } from "@/lib/search";

export const dynamic = "force-dynamic";

/** Hype Check's own sitemap (/hype-check/sitemap.xml), listed in robots.txt beside the main one. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin();
  const today = new Date().toISOString().slice(0, 10);
  const games = await hypeGames(today).catch(() => []);
  return [
    { url: `${origin}/hype-check`, changeFrequency: "daily" },
    ...games.flatMap((g) => {
      const stage = hypeStage({ releaseDate: g.release_date, graded: g.outcome != null }, today);
      return HYPE_KINDS.filter((k) => stage === "upcoming" || openKinds(stage).includes(k)).map((k) => ({
        url: `${origin}${hypePath(k, g.slug)}`,
        changeFrequency: "daily" as const,
      }));
    }),
  ];
}
