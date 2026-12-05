import { ImageResponse } from "next/og";
import { getArticle } from "@/content/articles";
import { PURPOSE_LABEL } from "@/lib/articles";
import { loadCardFonts } from "@/lib/home-share-card";

export const runtime = "nodejs";
export const alt = "GGMetric article";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Article share card: purpose tag, headline, verdict. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getArticle(slug);
  const fonts = await loadCardFonts();
  const title = article?.title ?? "GGMetric";
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "linear-gradient(135deg, #1f3d24 0%, #0d0d0d 70%)",
          color: "white",
          fontFamily: fonts.length ? "Outfit" : undefined,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ display: "flex", width: 52, height: 52, borderRadius: 26, background: "#107c10", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 800 }}>
            G
          </div>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 800, letterSpacing: 1 }}>GGMETRIC</div>
          {article ? (
            <div style={{ display: "flex", marginLeft: 16, padding: "6px 16px", borderRadius: 999, background: "#5ee08a", color: "#0d0d0d", fontSize: 22, fontWeight: 800 }}>
              {PURPOSE_LABEL[article.purpose].toUpperCase()}
            </div>
          ) : null}
        </div>
        <div style={{ display: "flex", fontSize: title.length > 70 ? 54 : 64, fontWeight: 800, lineHeight: 1.1 }}>{title}</div>
        {article ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", fontSize: 26, fontWeight: 800, color: "#5ee08a" }}>OUR VERDICT: {article.verdict.label.toUpperCase()}</div>
            <div style={{ display: "flex", fontSize: 24, color: "rgba(255,255,255,0.75)" }}>{article.verdict.text}</div>
          </div>
        ) : null}
      </div>
    ),
    { ...size, fonts },
  );
}
