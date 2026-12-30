import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/search";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/go/"] },
    sitemap: [`${siteOrigin()}/sitemap.xml`, `${siteOrigin()}/hype-check/sitemap.xml`],
  };
}
