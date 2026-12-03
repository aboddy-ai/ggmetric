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
  const ups = moves.filter((move) => (move.delta ?? 0) > 0).length;
  const downs = moves.filter((move) => (move.delta ?? 0) < 0).length;
  const matched = calls.filter((call) => bandsOff(call.calledBand, call.outcome) === 0).length;
  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Receipts", path: "/receipts" },
        ])}
      />
      <header className="flex items-end justify-between gap-4">
        <h1 className="text-4xl font-extrabold tracking-tight">Receipts</h1>
        <Link href="/feed.xml" className="text-sm font-semibold text-[#5ee08a] hover:underline">
          RSS feed →
        </Link>
      </header>
      <p className="-mt-4 text-base leading-7 text-white/85">
        Every score has a date, a permanent link, and the news that moved it. Scores are never edited after the fact;
        a correction is a new entry. Misses stay next to the hits.
      </p>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile label="Called before launch" value={calls.length} color="#5ee08a" />
        <Tile label="Landed on the call" value={matched} color="#3bd671" />
        <Tile label="Big jumps, 90 days" value={ups} color="#ff5c5c" />
        <Tile label="Big drops, 90 days" value={downs} color="#5aa9ff" />
      </section>

      <section className="rounded-lg border border-white/10">
        <div className="flex items-baseline justify-between border-b border-white/10 px-5 py-3">
          <h2 className="text-lg font-extrabold tracking-tight">Called Before Launch</h2>
          <span className="text-sm text-white/50">No hindsight</span>
        </div>
        {calls.length === 0 ? (
          <p className="px-5 py-4 text-sm text-white/60">
            No game called before launch has locked yet. The first ones lock 90 days after release.
          </p>
        ) : (
          <ul className="divide-y divide-white/10">
            {calls.map((call) => {
              const gap = bandsOff(call.calledBand, call.outcome);
              return (
                <li key={call.slug} className="flex items-center gap-4 px-5 py-3">
                  <ScoreRing size="compact" value={call.flopRisk} caption="FLOP RISK" band={call.calledBand} />
                  <div className="min-w-0 flex-1">
                    <Link href={`/games/${call.slug}`} className="font-bold hover:text-[#5ee08a]">
                      {call.title}
                    </Link>
                    <div className="text-xs text-white/50">
                      Called {formatLongUtc(call.calledAt)} · Released {formatPrecision(call.releaseDate, "day")}
                    </div>
                  </div>
                  <div className="text-right text-sm">
                    <div>
                      {call.calledBand} <span className="text-white/40">→</span> <span className="font-bold">{call.outcome}</span>
                    </div>
                    <div className={`text-xs ${gap === 0 ? "text-[#3bd671]" : gap != null && gap > 0 ? "text-[#ff5c5c]" : "text-[#5aa9ff]"}`}>
                      {gap == null ? "" : gap === 0 ? "Called it" : bandsOffLabel(gap)}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="rounded-lg border border-white/10">
        <div className="flex items-baseline justify-between border-b border-white/10 px-5 py-3">
          <h2 className="text-lg font-extrabold tracking-tight">Biggest Score Moves</h2>
          <span className="text-sm text-white/50">5+ points, last 90 days</span>
        </div>
        {moves.length === 0 ? (
          <p className="px-5 py-4 text-sm text-white/60">No score moved 5 points or more in the last 90 days.</p>
        ) : (
          <ul className="divide-y divide-white/10">
            {moves.map((move) => {
              const up = move.delta != null && move.delta > 0;
              return (
                <li key={`${move.slug}-${move.key}`} className="px-5 py-3">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-xs font-bold tabular-nums ${
                        up ? "bg-[#ff5c5c]/15 text-[#ff5c5c]" : "bg-[#5aa9ff]/15 text-[#5aa9ff]"
                      }`}
                    >
                      {up ? "▲ +" : "▼ "}
                      {move.delta}
                    </span>
                    <Link href={`/games/${move.slug}`} className="font-bold hover:text-[#5ee08a]">
                      {move.title}
                    </Link>
                    <span className="text-sm text-white/60">
                      now {move.flopRisk}
                      {move.band ? ` · ${move.band}` : ""}
                    </span>
                    <Link href={`/games/${move.slug}/snapshots/${move.key}`} className="ml-auto text-xs text-[#5ee08a] hover:underline">
                      Receipt · {formatLongUtc(move.createdAt)}
                    </Link>
                  </div>
                  {move.note ? <p className="mt-1 text-sm leading-6 text-white/70">{move.note}</p> : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <p className="text-sm text-white/60">
        Older and hindsight-graded games are on the{" "}
        <Link href="/track-record" className="text-[#5ee08a] hover:underline">Track Record</Link> and{" "}
        <Link href="/rankings" className="text-[#5ee08a] hover:underline">Rankings</Link>. System health is on{" "}
        <Link href="/data-health" className="text-[#5ee08a] hover:underline">Data Health</Link>.
      </p>
    </article>
  );
}

function Tile({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-lg border border-white/10 px-4 py-3">
      <div className="text-3xl font-extrabold tabular-nums" style={{ color }}>
        {value}
      </div>
      <div className="mt-1 text-xs font-semibold text-white/70">{label}</div>
    </div>
  );
}
