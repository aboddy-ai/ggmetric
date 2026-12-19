import { ImageResponse } from "next/og";
import { BRAND_LOGO_PNG } from "@/lib/brand-logo";
import { getArticle } from "@/content/articles";
import { type Article, PURPOSE_LABEL } from "@/lib/articles";
import { loadCardFonts } from "@/lib/home-share-card";
import { gameArt } from "@/lib/artwork";
import { loadDbCovers } from "@/lib/db-covers";
import { siteOrigin } from "@/lib/search";

export const runtime = "nodejs";
export const alt = "GGMetric article";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

type CardFonts = Awaited<ReturnType<typeof loadCardFonts>>;
type HeadlineArt = { cover: string | null; backdrop: string | null };

/** One piece of art as a data URL. Only PNG, JPEG and SVG (what the card renderer reads); anything else is skipped. */
async function artData(src: string | undefined, maxBytes: number): Promise<string | null> {
  if (!src) return null;
  try {
    const url = src.startsWith("http") ? src : `${siteOrigin()}${src}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(2500) });
    const type = response.headers.get("content-type") ?? "";
    if (!response.ok || !/image\/(png|jpe?g|svg\+xml)/.test(type)) return null;
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length > maxBytes) return null;
    return `data:${type.split(";")[0]};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}

/** The same art the article shows at the top: its hero game's box art and key art, or its own header art. */
async function headlineArt(article: Article): Promise<HeadlineArt> {
  if (article.heroGame) {
    try {
      await loadDbCovers();
    } catch {
      // Covers from the database are a bonus; the art set in lib/artwork.ts still works without them.
    }
    const set = gameArt(article.heroGame);
    const hero = set?.hero && set.hero !== set.cover ? set.hero : undefined;
    const [cover, backdrop] = await Promise.all([artData(set?.cover, 1_500_000), artData(hero, 2_500_000)]);
    return { cover, backdrop };
  }
  if (article.heroPortrait) {
    return { cover: await artData(article.heroImage, 1_500_000), backdrop: null };
  }
  const [cover, backdrop] = await Promise.all([
    artData(article.coverImage, 1_500_000),
    artData(article.heroImage, 1_500_000),
  ]);
  return { cover, backdrop };
}

function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/** Share card with the headline art: key art behind, box art on the left, headline and verdict on the right. */
function artCard(article: Article, art: HeadlineArt, fonts: CardFonts) {
  const title = article.title;
  const titleSize = art.cover ? (title.length > 70 ? 42 : 50) : title.length > 70 ? 54 : 64;
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          position: "relative",
          width: "100%",
          height: "100%",
          background: "#0b0b0b",
          color: "white",
          fontFamily: fonts.length ? "Outfit" : undefined,
        }}
      >
        {art.backdrop ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={art.backdrop} width={1200} height={630} style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, objectFit: "cover" }} alt="" />
        ) : null}
        <div
          style={{
            display: "flex",
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            background: art.backdrop
              ? "linear-gradient(90deg, rgba(11,11,11,0.45) 0%, rgba(11,11,11,0.85) 40%, rgba(11,11,11,0.94) 100%)"
              : "linear-gradient(135deg, #1f3d24 0%, #0d0d0d 70%)",
          }}
        />
        <div style={{ display: "flex", position: "relative", width: "100%", height: "100%", padding: 56 }}>
          {art.cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={art.cover} width={352} height={518} style={{ objectFit: "cover", borderRadius: 10, marginRight: 48 }} alt="" />
          ) : null}
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <img src={BRAND_LOGO_PNG} width={56} height={56} style={{ borderRadius: 28 }} alt="" />
              <div style={{ display: "flex", fontSize: 30, fontWeight: 800, letterSpacing: 1 }}>GGMETRIC</div>
              <div style={{ display: "flex", marginLeft: 16, padding: "6px 16px", borderRadius: 999, background: "#5ee08a", color: "#0d0d0d", fontSize: 22, fontWeight: 800 }}>
                {PURPOSE_LABEL[article.purpose].toUpperCase()}
              </div>
            </div>
            <div style={{ display: "flex", fontSize: titleSize, fontWeight: 800, lineHeight: 1.1 }}>{title}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", fontSize: 26, fontWeight: 800, color: "#5ee08a" }}>OUR VERDICT: {article.verdict.label.toUpperCase()}</div>
              <div style={{ display: "flex", fontSize: 22, color: "rgba(255,255,255,0.8)" }}>{clip(article.verdict.text, art.cover ? 150 : 220)}</div>
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}

/** Article share card: purpose tag, headline, verdict. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getArticle(slug);
  const fonts = await loadCardFonts();
  if (article) {
    const art = await headlineArt(article);
    if (art.cover || art.backdrop) return artCard(article, art, fonts);
  }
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
          <img src={BRAND_LOGO_PNG} width={56} height={56} style={{ borderRadius: 28 }} alt="" />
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
