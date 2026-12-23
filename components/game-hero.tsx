import Link from "next/link";
import { Lock } from "lucide-react";
import { GameArt } from "@/components/game-art";
import { IndieBadge, isIndieWin } from "@/components/indie-badge";
import { ScoreRing } from "@/components/score-ring";
import { ScreenshotGallery } from "@/components/screenshot-gallery";
import { StudioMark } from "@/components/studio-mark";
import { gameArt } from "@/lib/artwork";
import { coverPalette } from "@/lib/cover-palette";

const BAND_COLOR: Record<string, string> = {
  Hit: "var(--hit)",
  Solid: "var(--solid)",
  Mixed: "var(--mixed)",
  Flop: "var(--flop)",
};

export async function GameHero({
  slug,
  title,
  studioSlug,
  studioName,
  publisher,
  publisherSlug,
  platforms,
  genre,
  releaseWindow,
  closed,
  outcome,
  predictedBand,
  flopRisk,
  rangeLabel,
  gapLabel,
  cancelled = false,
  cancelReason = null,
  summary = null,
  statusLabel = null,
  indie = false,
}: {
  slug: string;
  title: string;
  studioSlug: string;
  studioName: string;
  publisher: string | null;
  publisherSlug: string | null;
  platforms: string[];
  genre: string | null;
  releaseWindow: string | null;
  closed: boolean;
  outcome: string | null;
  predictedBand: string | null;
  flopRisk: number | null;
  rangeLabel: string | null;
  gapLabel: string | null;
  cancelled?: boolean;
  /** The highlight that explains why the game was cancelled. */
  cancelReason?: { headline: string; date: string | null; href: string } | null;
  /** Replaces the score block for games that aren't cancelled: our call and how it's landing. */
  summary?: React.ReactNode;
  statusLabel?: string | null;
  /** Made by an independent studio. */
  indie?: boolean;
}) {
  const art = gameArt(slug);
  const result = closed ? outcome : predictedBand;
  const palette = await coverPalette(art?.cover ?? null);
  const wash = palette
    ? [
        "linear-gradient(102deg, rgba(6,6,6,0.92) 0%, rgba(6,6,6,0.78) 30%, rgba(6,6,6,0.42) 58%, rgba(6,6,6,0.55) 100%)",
        `linear-gradient(125deg, ${palette.deep}cc 0%, transparent 46%)`,
        `radial-gradient(80% 120% at 96% 8%, ${palette.bright}99, transparent 58%)`,
        `radial-gradient(55% 80% at 70% 100%, ${palette.mid}66, transparent 62%)`,
      ].join(", ")
    : "linear-gradient(102deg, rgba(6,6,6,0.92) 0%, rgba(6,6,6,0.55) 100%)";

  return (
    <section className="overflow-hidden rounded-md bg-black">
      <div className="relative overflow-hidden">
        {art?.cover ? (
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-24 scale-150 bg-cover bg-center blur-[20px] saturate-150"
            style={{ backgroundImage: `url("${art.cover}")` }}
          />
        ) : null}
        <div className="pointer-events-none absolute inset-0" style={{ background: wash }} />
        <div className="relative grid items-end gap-6 p-4 sm:p-8 md:grid-cols-[240px_1fr]">
          {(() => {
            const cover = (
              <GameArt
                slug={slug}
                title={title}
                window={releaseWindow}
                band={result}
                alt={`${title} cover`}
                className="w-40 sm:w-56"
                cancelled={cancelled}
                animateStamp={cancelled}
                // The cover is the page's largest element: load it first instead of lazily (mobile LCP was 12.4s).
                priority
                sizes="(min-width: 640px) 224px, 160px"
              />
            );
            // A cancelled cover links to the highlight that explains why.
            return cancelled && cancelReason ? (
              <Link href={cancelReason.href} aria-label={`Why ${title} was cancelled`} className="block w-fit">
                {cover}
              </Link>
            ) : (
              cover
            );
          })()}
          <div className="min-w-0 pb-1">
            <p className="flex max-w-full flex-wrap items-center gap-2 text-sm text-white/80">
              <Link href={`/studios/${studioSlug}`} className="inline-flex min-w-0 items-center hover:text-white">
                <StudioMark slug={studioSlug} name={studioName} className="h-5 w-44 max-w-full" />
              </Link>
              {publisher ? (
                <span className="text-white/50">
                  ·{" "}
                  {publisherSlug ? (
                    <Link href={`/publishers/${publisherSlug}`} className="hover:text-white">{publisher}</Link>
                  ) : (
                    publisher
                  )}
                </span>
              ) : null}
            </p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.85)] sm:text-6xl">
              {title}
            </h1>
            <div className="mt-3 flex flex-wrap gap-2">
              {indie ? <IndieBadge win={!cancelled && closed && isIndieWin(indie, outcome)} /> : null}
              {platforms.map((platform) => (
                <span key={platform} className="rounded-sm bg-white/10 px-2 py-1 text-xs text-white/80">
                  {platform}
                </span>
              ))}
              {genre ? <span className="rounded-sm bg-white/10 px-2 py-1 text-xs text-white/80">{genre}</span> : null}
              {releaseWindow ? (
                <span className="rounded-sm bg-white/10 px-2 py-1 text-xs text-white/80">{releaseWindow}</span>
              ) : null}
              <span className="rounded-sm bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground">
                {statusLabel ?? (cancelled ? "Cancelled" : closed ? "Closed" : "Open")}
              </span>
            </div>

            {cancelled ? (
              <div className="mt-6 flex flex-wrap items-center gap-6">
                <div
                  className="-rotate-3 rounded-sm border-[6px] border-[#ff2d2d] bg-black/70 max-w-full px-4 py-2 text-[clamp(1.75rem,9vw,3rem)] font-black tracking-[0.08em] sm:px-5 sm:tracking-[0.12em] text-[#ff2d2d] uppercase shadow-[0_0_30px_rgba(255,45,45,0.35)] sm:text-7xl"
                  style={{ fontFamily: "Arial Black, Impact, sans-serif" }}
                >
                  Cancelled
                </div>
                <div className="max-w-sm">
                  {cancelReason ? (
                    <Link href={cancelReason.href} className="text-base font-semibold text-white hover:underline">
                      Why: {cancelReason.headline} &rarr;
                    </Link>
                  ) : (
                    <p className="text-base font-semibold text-white">This game will not ship.</p>
                  )}
                  <p className="mt-2 text-sm text-white/75">
                    {flopRisk != null && predictedBand
                      ? `Last Flop Risk before cancellation: ${flopRisk} (${predictedBand}). The score history below is kept as the record.`
                      : "It was never given a Flop Risk."}
                  </p>
                </div>
              </div>
            ) : summary ? (
              summary
            ) : closed && outcome ? (
              <div className="mt-6 flex flex-wrap items-end gap-6">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-black">
                      <Lock className="size-4" aria-hidden />
                      <span className="sr-only">Closed</span>
                    </span>
                    <div
                      className="text-6xl font-extrabold tracking-tight uppercase"
                      style={{ color: BAND_COLOR[outcome] ?? "white" }}
                    >
                      {outcome}
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-white/80">
                    {predictedBand ? `Called ${predictedBand}` : "No call on file"}
                    {gapLabel ? ` · ${gapLabel}` : ""}
                  </p>
                </div>
                <div className="border-l border-white/25 pl-6">
                  <ScoreRing value={flopRisk} caption="FLOP RISK" band={predictedBand ?? outcome} />
                  {rangeLabel ? (
                    <p className="mt-1 text-sm font-semibold tabular-nums text-white">{rangeLabel}</p>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="mt-6 flex items-center gap-4">
                <ScoreRing value={flopRisk} caption="FLOP RISK" band={predictedBand} />
                <div>
                  {rangeLabel ? (
                    <p className="text-lg font-semibold tabular-nums text-white">{rangeLabel}</p>
                  ) : null}
                  <p className="max-w-xs text-sm text-white/75">
                    {predictedBand
                      ? `Still open. ${predictedBand}.`
                      : "Still open. This game was not given a Flop Risk."}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {art && art.shots.length > 0 ? <ScreenshotGallery title={title} shots={art.shots} cover={art.cover ?? null} /> : null}
    </section>
  );
}
