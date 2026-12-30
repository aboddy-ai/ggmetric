import { ARTICLES } from "@/content/articles";
import type { MetadataRoute } from "next";
import { chicagoDate, closedPeriodKeys } from "@/lib/awards";
import { siteOrigin } from "@/lib/search";
import { listSitemapRows } from "@/lib/seo-queries";
import { awardPeriodSlug } from "@/lib/award-pages";
import { giftGuideOpen } from "@/lib/gift-guide";

export const dynamic = "force-dynamic";

const STATIC_PATHS = [
  "/",
  "/rankings",
  "/receipts",
  "/awards",
  "/highlights",
  "/articles",
  "/calendar",
  "/free-games",
  "/game-pass",
  "/ps-plus",
  "/methodology",
  "/about",
  "/privacy",
  "/terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin();
  const today = chicagoDate(new Date());
  const rows = await listSitemapRows().catch(() => []);
  return [
    ...ARTICLES.map((article) => ({ url: `${origin}/articles/${article.slug}`, lastModified: article.updated ?? article.published })),
    ...[...STATIC_PATHS, ...(giftGuideOpen(today) ? ["/gift-guide"] : [])].map((path) => ({ url: `${origin}${path}`, changeFrequency: "daily" as const })),
    ...closedPeriodKeys(today).map((period) => ({ url: `${origin}/awards/${awardPeriodSlug(period.kind, period.key)}` })),
    ...rows.map((row) => ({
      url: `${origin}${row.path}`,
      ...(row.updated ? { lastModified: new Date(row.updated) } : {}),
    })),
  ];
}
