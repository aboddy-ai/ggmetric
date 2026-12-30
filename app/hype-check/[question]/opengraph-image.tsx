import { ImageResponse } from "next/og";
import { BRAND_LOGO_PNG } from "@/lib/brand-logo";
import { gameArt } from "@/lib/artwork";
import { ensureCrowd, tally } from "@/lib/crowd";
import { loadDbCovers } from "@/lib/db-covers";
import { HYPE_ANSWERS, type HypeTally, hypeQuestion, hypeStage, MIN_ANSWERS, parseHypeSlug, priceAnswers } from "@/lib/hype-check";
import { hypeGame, tallyHype } from "@/lib/hype-queries";
import { siteOrigin } from "@/lib/search";

export const runtime = "nodejs";
export const alt = "GGMetric Hype Check";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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

/** The share card: the question on the game's art, with the crowd's live split once 5 people have answered. */
export default async function HypeShareCard({ params }: { params: Promise<{ question: string }> }) {
  const { question } = await params;
  const parsed = parseHypeSlug(question);
  const game = parsed ? await hypeGame(parsed.gameSlug).catch(() => null) : null;
  const today = new Date().toISOString().slice(0, 10);
  const stage = game ? hypeStage({ releaseDate: game.release_date, graded: game.outcome != null }, today) : "upcoming";
  const q = parsed && game ? hypeQuestion(parsed.kind, game.title, stage) : "Hype Check";
  const answers = !parsed ? [] : parsed.kind === "price" ? priceAnswers(game?.platforms ?? []) : HYPE_ANSWERS[parsed.kind];
  let counts: HypeTally = { counts: {}, total: 0 };
  if (parsed && game) {
    if (parsed.kind === "good") {
      await ensureCrowd();
      const t = await tally(game.id);
      counts = { counts: t.counts, total: t.total };
    } else counts = await tallyHype(parsed.kind, game.id).catch(() => counts);
  }
  const cover = game ? await coverData(game.slug) : null;
  const show = counts.total >= MIN_ANSWERS;

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#0b0b0b", color: "white", padding: 56 }}>
        {cover ? (
          <div style={{ display: "flex", marginRight: 52 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover} width={352} height={518} style={{ objectFit: "cover", borderRadius: 10 }} alt="" />
          </div>
        ) : null}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={BRAND_LOGO_PNG} width={44} height={44} style={{ borderRadius: 22, marginRight: 14 }} alt="" />
            <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, color: "#5ee08a" }}>GGMETRIC · HYPE CHECK</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: q.length > 34 ? 50 : 60, fontWeight: 800, lineHeight: 1.08 }}>{q}</div>
            {show ? (
              <div style={{ display: "flex", flexDirection: "column", marginTop: 22 }}>
                {answers.map((a) => {
                  const pct = Math.round(((counts.counts[a.key] ?? 0) / counts.total) * 100);
                  return (
                    <div key={a.key} style={{ display: "flex", alignItems: "center", marginTop: 8 }}>
                      <div style={{ display: "flex", width: 300, fontSize: 26, color: a.color }}>{a.label}</div>
                      <div style={{ display: "flex", width: 260, height: 16, background: "rgba(255,255,255,0.12)", borderRadius: 8 }}>
                        <div style={{ display: "flex", width: `${Math.max(3, pct)}%`, height: 16, background: a.color, borderRadius: 8 }} />
                      </div>
                      <div style={{ display: "flex", fontSize: 26, marginLeft: 14 }}>{pct}%</div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ display: "flex", fontSize: 32, marginTop: 22, color: "rgba(255,255,255,0.75)" }}>
                Be one of the first to answer. One tap.
              </div>
            )}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "rgba(255,255,255,0.55)" }}>
            <span>{show ? `${counts.total} real answers` : "What's your call?"}</span>
            <span>ggmetric.com/hype-check</span>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
