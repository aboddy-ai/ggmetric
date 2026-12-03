import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AwardSpot } from "@/components/award-spot";
import { JsonLd } from "@/components/json-ld";
import { parseAwardPeriodSlug } from "@/lib/award-pages";
import type { AwardWinner } from "@/lib/awards";
import { formatPrecision } from "@/lib/format";
import { loadAwards, type StoredAward } from "@/lib/queries";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";

export const dynamic = "force-dynamic";

async function findPeriod(slug: string): Promise<StoredAward | null> {
  const wanted = parseAwardPeriodSlug(slug);
  if (!wanted) return null;
  const board = await loadAwards();
  return board.archive.find((item) => item.period.kind === wanted.kind && item.period.key === wanted.key) ?? null;
}

function winnerSentence(kind: "flop" | "safe", label: string, winner: AwardWinner | null): string {
  const award = kind === "flop" ? "Biggest Flop" : "Safest Bet";
  if (!winner) return `No game qualified for ${award} of ${label}.`;
  return `${award} of ${label}: ${winner.title} from ${winner.studioName}. ${winner.line}`;
}

/** The auto-written post for a closed period, used for the page intro and the search description. */
function writeUp(period: StoredAward): string {
  const label = period.period.label;
  return [
    `${label} is closed and its awards are frozen.`,
    winnerSentence("flop", label, period.biggestFlop),
    winnerSentence("safe", label, period.safestBet),
  ].join(" ");
}

export async function generateMetadata({ params }: { params: Promise<{ period: string }> }): Promise<Metadata> {
  const { period: slug } = await params;
  const period = await findPeriod(slug);
  if (!period) return { title: "Award period not found · GGMetric", robots: { index: false, follow: true } };
  return pageMeta({
    title: `Biggest Flop and Safest Bet of ${period.period.label} · GGMetric`,
    description: writeUp(period).slice(0, 300),
    path: `/awards/${slug}`,
  });
}

export default async function AwardPeriodPage({ params }: { params: Promise<{ period: string }> }) {
  const { period: slug } = await params;
  const period = await findPeriod(slug);
  if (!period) notFound();
  const cancelled = new Set((await loadAwards()).cancelledSlugs);
  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Awards", path: "/awards" },
          { name: period.period.label, path: `/awards/${slug}` },
        ])}
      />
      <header>
        <p className="font-mono text-xs tracking-[0.16em] text-[#5ee08a] uppercase">
          Frozen {formatPrecision(period.period.end, "day")}
        </p>
        <h1 className="mt-1 text-4xl font-extrabold tracking-tight">
          Biggest Flop and Safest Bet of {period.period.label}
        </h1>
        <p className="mt-3 text-base leading-7 text-white/85">{writeUp(period)}</p>
      </header>
      <AwardSpot kind="flop" winner={period.biggestFlop} cancelled={cancelled} periodKey={period.period.key} />
      <AwardSpot kind="safe" winner={period.safestBet} cancelled={cancelled} periodKey={period.period.key} />
      <section className="text-sm leading-6 text-muted-foreground">
        <h2 className="text-lg font-bold text-white">How These Are Picked</h2>
        <p className="mt-1">
          Only games released in the period whose final score (90 days after release) also landed in the period can
          win. Biggest Flop goes to the worst finish among those that ended Mixed or Flop, then the biggest miss on
          the call. Safest Bet goes to the lowest launch-day Flop Risk among those that ended Hit or Solid. Winners
          freeze when the period ends and never change.{" "}
          <Link href="/awards" className="text-[#5ee08a] hover:underline">See the open awards</Link>.
        </p>
      </section>
    </article>
  );
}
