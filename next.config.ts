import type { NextConfig } from "next";
import { indexResearch } from "./scripts/index-research.mjs";

// Desk JSON is committed under content/research. Index it so the hourly job can file new records after deploy.
indexResearch();
import { Pool } from "pg";
import {
  LEGACY_GAME_SLUGS,
  LEGACY_PUBLISHER_SLUGS,
  LEGACY_STUDIO_SLUGS,
  snapshotDateKeys,
} from "./lib/snapshot-link";
import { STUDIO_TO_PERSON } from "./content/entity-fixes";

async function legacyRedirects(): Promise<
  { source: string; destination: string; permanent: boolean }[]
> {
  // Old game slugs answer with a real 301 (the in-page redirect() was served as a 200 with a client redirect).
  const blade = [
    ...Object.entries(LEGACY_GAME_SLUGS).flatMap(([from, to]) => [
      {
        source: `/games/${from}`,
        destination: `/games/${to}`,
        permanent: true,
      },
      {
        source: `/games/${from}/:path*`,
        destination: `/games/${to}/:path*`,
        permanent: true,
      },
    ]),
    ...Object.entries(LEGACY_STUDIO_SLUGS).map(([from, to]) => ({
      source: `/studios/${from}`,
      destination: `/studios/${to}`,
      permanent: true,
    })),
    ...Object.entries(LEGACY_PUBLISHER_SLUGS).map(([from, to]) => ({
      source: `/publishers/${from}`,
      destination: `/publishers/${to}`,
      permanent: true,
    })),
    // People who were filed as studios (Kai Cenat, Kenny Sun, Matthias Linda).
    ...Object.entries(STUDIO_TO_PERSON).map(([from, to]) => ({
      source: `/studios/${from}`,
      destination: `/people/${to}`,
      permanent: true,
    })),
    // Accented names lost their accented letter in the slug (fixed Dec 13, 2026).
    ...[
      ["kenz-tsujimoto", "kenzo-tsujimoto"],
      ["micha-nowakowski", "michal-nowakowski"],
      ["samuli-syv-huoko", "samuli-syvahuoko"],
      ["st-phane-roussel", "stephane-roussel"],
      // Duplicate people merged (Dec 24, 2026).
      ["bryan-intihar-creative-director", "bryan-intihar"],
      ["marcus-smith-creative-director", "marcus-smith"],
      ["liang-qiwei-soulframe", "liang-qiwei"],
      ["liang-qiwei-soulframe-liang", "liang-qiwei"],
    ].map(([from, to]) => ({
      source: `/people/${from}`,
      destination: `/people/${to}`,
      permanent: true,
    })),
    // The Xbox GTA VI achievement article was renamed when the unproven "vibe-coded" framing was dropped (Dec 14, 2026).
    {
      source: "/articles/xbox-gta-vi-achievement-ban-vibe-coded",
      destination: "/articles/xbox-gta-vi-achievement-feed-ban",
      permanent: true,
    },
  ];
  const pool = new Pool({
    connectionString:
      process.env.DATABASE_URL ??
      "postgresql://ggmetric:ggmetric@127.0.0.1:5432/ggmetric",
  });
  try {
    const result = await pool.query<{
      slug: string;
      id: string;
      created_at: string;
    }>(
      `SELECT g.slug, s.id::text, s.created_at::text AS created_at
       FROM score_snapshots s
       JOIN games g ON g.id = s.game_id
       ORDER BY g.slug, s.created_at, s.id`,
    );
    const bySlug = new Map<string, { id: string; created_at: string }[]>();
    for (const row of result.rows) {
      const list = bySlug.get(row.slug) ?? [];
      list.push(row);
      bySlug.set(row.slug, list);
    }
    const dated = [...bySlug.entries()].flatMap(([slug, rows]) => {
      const keys = snapshotDateKeys(rows.map((row) => row.created_at));
      return rows.map((row, index) => ({
        source: `/games/${slug}/snapshots/${row.id}`,
        destination: `/games/${slug}/snapshots/${keys[index]}`,
        permanent: true,
      }));
    });
    return [...blade, ...dated];
  } catch {
    return blade;
  } finally {
    await pool.end();
  }
}

const nextConfig: NextConfig = {
  // Put title, description, canonical and robots in <head> for every visitor. With streaming metadata (Next 15.2+)
  // they landed in <body> after ~130KB of HTML, and Google ignores a canonical in <body>: Search Console showed
  // "User-declared canonical: None" and 157 "Duplicate without user-selected canonical" pages (Dec 20, 2026).
  htmlLimitedBots: /.*/,
  async redirects() {
    return legacyRedirects();
  },
  // pg must be bundled: Workers cannot load external packages at runtime.
  serverExternalPackages: ["sharp"],
  images: {
    // Cloudflare Workers has no built-in Next image optimizer. This loader uses Cloudflare Image Transformations
    // when NEXT_PUBLIC_IMAGE_RESIZE=1, and otherwise serves the original image as-is.
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    deviceSizes: [384, 640, 828, 1200, 1920],
    imageSizes: [64, 128, 256],
    remotePatterns: [
      { protocol: "https", hostname: "cdn.akamai.steamstatic.com" },
      { protocol: "https", hostname: "shared.akamai.steamstatic.com" },
      { protocol: "https", hostname: "store-images.s-microsoft.com" },
      { protocol: "https", hostname: "vulcan.dl.playstation.net" },
      { protocol: "https", hostname: "apollo2.dl.playstation.net" },
      { protocol: "https", hostname: "image.api.playstation.com" },
      { protocol: "https", hostname: "gmedia.playstation.com" },
      { protocol: "https", hostname: "public.cdn.cdpr.app" },
      { protocol: "https", hostname: "staticctf.ubisoft.com" },
      { protocol: "https", hostname: "www.rockstargames.com" },
      { protocol: "https", hostname: "assets.nintendo.com" },
      { protocol: "https", hostname: "blz-contentstack-images.akamaized.net" },
      { protocol: "https", hostname: "gear.blizzard.com" },
      { protocol: "https", hostname: "images.gog-statics.com" },
      { protocol: "https", hostname: "images.igdb.com" },
    ],
  },
};

export default nextConfig;

// Lets `next dev` read Cloudflare bindings (Hyperdrive etc.) from wrangler.jsonc.
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
