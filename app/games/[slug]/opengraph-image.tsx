import { ImageResponse } from "next/og";
import { query } from "@/lib/db";

export const runtime = "nodejs";
export const alt = "GGMetric Flop Risk";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function ShareCard({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const rows = await query<{ title: string; flop_risk: number | null; band: string | null }>(
    `SELECT g.title,
            CASE
              WHEN g.phase = 'locked' OR lock.band IS NOT NULL THEN call.flop_risk
              ELSE COALESCE(latest.flop_risk, call.flop_risk)
            END::float8 AS flop_risk,
            CASE
              WHEN g.phase = 'locked' OR lock.band IS NOT NULL THEN call.band
              ELSE COALESCE(latest.band, call.band)
            END AS band
     FROM games g
     LEFT JOIN LATERAL (
       SELECT flop_risk, band FROM score_snapshots
       WHERE game_id = g.id AND is_official_prediction
       ORDER BY created_at DESC LIMIT 1
     ) call ON true
     LEFT JOIN LATERAL (
       SELECT flop_risk, band FROM score_snapshots
       WHERE game_id = g.id AND flop_risk IS NOT NULL
       ORDER BY created_at DESC LIMIT 1
     ) latest ON true
     LEFT JOIN LATERAL (
       SELECT band FROM score_snapshots
       WHERE game_id = g.id AND kind = 'lock'
       ORDER BY created_at DESC LIMIT 1
     ) lock ON true
     WHERE g.slug = $1`,
    [slug],
  );
  const game = rows[0];
  const title = game?.title ?? "GGMetric";
  const score = game?.flop_risk == null ? "Unscored" : String(game.flop_risk);
  const band = game?.band ? `${game.band} · ` : "";

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          background: "#111111",
          color: "white",
          padding: "64px",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 4 }}>GGMETRIC</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 64, fontWeight: 800, lineHeight: 1.1 }}>{title}</div>
          <div style={{ display: "flex", marginTop: 16, fontSize: 112, fontWeight: 800 }}>{score}</div>
          <div style={{ display: "flex", fontSize: 32 }}>{band}Flop Risk · lower is safer</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
