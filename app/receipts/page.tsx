import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { ScoreRing } from "@/components/score-ring";
import { bandsOff, bandsOffLabel, formatLongUtc, formatPrecision } from "@/lib/format";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";
import { listLiveCalls, listScoreMoves } from "@/lib/seo-queries";

export const dynamic = "force-dynamic";

const DESCRIPTION =
  "GGMetric's dated calls: every score move with the news behind it, and every game graded against the call made before it shipped.";

export const metadata: Metadata = pageMeta({
  title: "Receipts: Every GGMetric Call, Dated · GGMetric",
  description: DESCRIPTION,
  path: "/receipts",
});

export default async function ReceiptsPage() {
  const [calls, moves] = await Promise.all([
    listLiveCalls().catch(() => []),
    listScoreMoves({ days: 90, minDelta: 5, limit: 40 }).catch(() => []),
  ]);
  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-10">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Receipts", path: "/receipts" },
        ])}
      />
      <header>
        <h1 className="text-4xl font-extrabold tracking-tight">Receipts</h1>
        <p className="mt-3 text-base leading-7 text-white/85">
          Every score here has a date, a permanent link, and the news that moved it. Scores are never edited after
          the fact; a correction is a new entry. Misses stay on the page next to the hits. Follow new entries with
          the{" "}
          <Link href="/feed.xml" className="text-[#5ee08a] hover:underline">
            RSS feed
          </Link>
          .
        </p>
      </header>

      <section>
        <h2 className="text-2xl font-extrabold tracking-tight">Called Before Launch</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Locked games graded against the call that was on file before release day. No hindsight.
        </p>
        {calls.length === 0 ? (
          <p className="mt-3 text-sm text-white/60">No game called before launch has locked yet. The first ones lock 180 days after release.</p>
        ) : (
          <ul className="mt-3 divide-y divide-white/10 border-y border-white/10">
            {calls.map((call) => {
              const gap = bandsOff(call.calledBand, call.outcome);
              return (
                <li key={call.slug} className="flex items-center gap-4 py-3">
                  <ScoreRing size="compact" value={call.flopRisk} caption="FLOP RISK" band={call.calledBand} />
                  <div className="min-w-0">
                    <Link href={`/games/${call.slug}`} className="font-bold hover:text-[#5ee08a]">
                      {call.title}
                    </Link>
                    <p className="text-sm text-white/70">
                      Called {call.calledBand} on {formatLongUtc(call.calledAt)}. Released {formatPrecision(call.releaseDate, "day")}.
                      Closed {call.outcome}
                      {gap == null ? "" : gap === 0 ? ". Called it." : `. ${bandsOffLabel(gap)}.`}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-2xl font-extrabold tracking-tight">Biggest Score Moves, Last 90 Days</h2>
        <p className="mt-1 text-sm text-muted-foreground">Moves of 5 points or more, newest first, with the reason.</p>
        {moves.length === 0 ? (
          <p className="mt-3 text-sm text-white/60">No score moved 5 points or more in the last 90 days.</p>
        ) : (
          <ul className="mt-3 divide-y divide-white/10 border-y border-white/10">
            {moves.map((move) => (
              <li key={`${move.slug}-${move.key}`} className="py-3">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <Link href={`/games/${move.slug}`} className="font-bold hover:text-[#5ee08a]">
                    {move.title}
                  </Link>
                  <span className={`font-mono text-sm ${move.delta != null && move.delta > 0 ? "text-flop" : "text-hit"}`}>
                    {move.delta != null && move.delta > 0 ? "+" : ""}
                    {move.delta} → {move.flopRisk}
                    {move.band ? ` ${move.band}` : ""}
                  </span>
                  <Link href={`/games/${move.slug}/snapshots/${move.key}`} className="ml-auto text-xs text-[#5ee08a] hover:underline">
                    Receipt, {formatLongUtc(move.createdAt)}
                  </Link>
                </div>
                {move.note ? <p className="mt-1 text-sm text-white/70">{move.note}</p> : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="text-sm text-muted-foreground">
        Older and hindsight-graded games are on the{" "}
        <Link href="/rankings" className="text-[#5ee08a] hover:underline">rankings</Link> and{" "}
        <Link href="/track-record" className="text-[#5ee08a] hover:underline">track record</Link>.
      </p>
    </article>
  );
}
