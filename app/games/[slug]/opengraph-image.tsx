import { ImageResponse } from "next/og";
import { BRAND_LOGO_PNG } from "@/lib/brand-logo";
import { gameArt } from "@/lib/artwork";
import { loadDbCovers } from "@/lib/db-covers";
import { siteOrigin } from "@/lib/search";
import { BAND_HEX, loadShareScore } from "@/lib/share-score";

export const runtime = "nodejs";
export const alt = "GGMetric Flop Risk";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Box art as a data URL. Only PNG and JPEG (what the card renderer reads); anything else is skipped. */
async function coverData(slug: string): Promise<string | null> {
  try {
    await loadDbCovers();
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

export default async function ShareCard({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [score, cover] = await Promise.all([loadShareScore(slug), coverData(slug)]);
  const title = score?.title ?? "GGMetric";
  const color = (score?.band && BAND_HEX[score.band]) || "#ffffff";
  const closed = score?.outcome != null && score.outcome in BAND_HEX;
  const status = score?.cancelled
    ? "Cancelled · last Flop Risk"
    : closed
      ? `Closed as ${score?.outcome} · called ${score?.band}`
      : score?.band
        ? `${score.band} · Flop Risk, lower is safer`
        : "Not scored yet";
  const question = score?.cancelled
    ? `Was ${title} cancelled? Yes.`
    : closed
      ? `How did ${title} turn out?`
      : `Is ${title} going to be good?`;

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#0b0b0b", color: "white", padding: 56 }}>
        {cover ? (
          <div style={{ display: "flex", position: "relative", marginRight: 56 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover} width={352} height={518} style={{ objectFit: "cover", borderRadius: 10 }} alt="" />
            {score?.cancelled ? (
              <div
                style={{
                  display: "flex",
                  position: "absolute",
                  top: 210,
                  left: -10,
                  padding: "8px 22px",
                  border: "6px solid #ff6b6b",
                  color: "#ff6b6b",
                  background: "rgba(0,0,0,0.75)",
                  fontSize: 54,
                  fontWeight: 800,
                  letterSpacing: 4,
                  transform: "rotate(-14deg)",
                }}
              >
                CANCELLED
              </div>
            ) : null}
          </div>
        ) : null}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={BRAND_LOGO_PNG} width={44} height={44} style={{ borderRadius: 22, marginRight: 14 }} alt="" />
            <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, color: "#5ee08a" }}>GGMETRIC</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 30, color: "rgba(255,255,255,0.7)" }}>{question}</div>
            <div style={{ display: "flex", fontSize: title.length > 28 ? 52 : 64, fontWeight: 800, lineHeight: 1.05, marginTop: 10 }}>
              {title}
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", marginTop: 18 }}>
              <div style={{ display: "flex", fontSize: 150, fontWeight: 800, lineHeight: 1, color }}>
                {score?.flopRisk == null ? "—" : String(score.flopRisk)}
              </div>
              <div style={{ display: "flex", fontSize: 40, marginLeft: 14, marginBottom: 22, color: "rgba(255,255,255,0.6)" }}>
                /100
              </div>
            </div>
            <div style={{ display: "flex", fontSize: 32, marginTop: 6, color }}>{status}</div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "rgba(255,255,255,0.55)" }}>
            <span>{score?.studio ?? ""}</span>
            <span>ggmetric.com</span>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
