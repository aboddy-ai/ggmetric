import { ImageResponse } from "next/og";
import { gameArt } from "@/lib/artwork";
import { query } from "@/lib/db";
import { loadDbCovers } from "@/lib/db-covers";
import { homeShareCard, loadCardFonts, type HomePick } from "@/lib/home-share-card";
import { siteOrigin } from "@/lib/search";

export const runtime = "nodejs";
export const alt = "GGMetric: know if a game will flop before it launches";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Box art as a data URL. Only PNG and JPEG (what the card renderer reads). */
async function coverData(slug: string): Promise<string | null> {
  try {
    const cover = gameArt(slug)?.cover;
    if (!cover) return null;
    const url = cover.startsWith("http") ? cover : `${siteOrigin()}${cover}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(2500) });
    const type = response.headers.get("content-type") ?? "";
    if (!response.ok || !/image\/(png|jpe?g)/.test(type)) return null;
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length > 1_500_000) return null;
    return `data:${type.split(";")[0]};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}

/** Three upcoming games we've scored, soonest first, preferring ones with box art. */
async function loadPicks(): Promise<HomePick[]> {
  try {
    await loadDbCovers();
    const rows = await query<{ slug: string; title: string; release_date: string; flop_risk: number; band: string }>(
      `SELECT g.slug, g.title, g.release_date::text AS release_date, s.flop_risk::float8 AS flop_risk, s.band
       FROM games g
       JOIN LATERAL (
         SELECT flop_risk, band FROM score_snapshots
         WHERE game_id = g.id AND flop_risk IS NOT NULL AND band IS NOT NULL
         ORDER BY created_at DESC LIMIT 1
       ) s ON true
       WHERE g.phase NOT IN ('locked', 'cancelled')
         AND g.release_date > now() AND g.release_date < now() + interval '400 days'
       ORDER BY g.release_date
       LIMIT 10`,
    );
    const picks = await Promise.all(
      rows.map(async (row) => ({
        slug: row.slug,
        title: row.title,
        release: row.release_date,
        flopRisk: Math.round(row.flop_risk),
        band: row.band,
        cover: await coverData(row.slug),
      })),
    );
    return [...picks.filter((pick) => pick.cover), ...picks.filter((pick) => !pick.cover)].slice(0, 3);
  } catch {
    return [];
  }
}

export default async function HomeShareCard() {
  const [picks, fonts] = await Promise.all([loadPicks(), loadCardFonts()]);
  return new ImageResponse(homeShareCard(picks), { ...size, fonts });
}
