import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { ScoreRing } from "@/components/score-ring";
import { YourRecord } from "@/components/your-call";
import { crowdLedger } from "@/lib/crowd";
import { bandShift } from "@/lib/reception";
import { bandsOff, bandsOffLabel, formatLongUtc, formatPrecision } from "@/lib/format";
import { listGames } from "@/lib/queries";
import { bandMatchRate, splitRankings } from "@/lib/rankings";
import { crumbGraph, datasetStructuredData, pageMeta, siteOrigin } from "@/lib/search";
import { listLiveCalls, listScoreMoves } from "@/lib/seo-queries";
import { listUnscoredLocked } from "@/lib/site-pages";

export const dynamic = "force-dynamic";

const DESCRIPTION =
  "GGMetric's track record: the band-match rate, every call made before launch, every graded game, and every big score move with the news behind it.";

export const metadata: Metadata = pageMeta({
  title: "Receipts: Every GGMetric Call, Dated and Graded · GGMetric",
  description: DESCRIPTION,
  path: "/receipts",
});

const BAND_COLOR: Record<string, string> = { Hit: "var(--hit)", Solid: "var(--solid)", Mixed: "var(--mixed)", Flop: "var(--flop)" };

const FILTERS = [
  { key: "all", label: "All" },
  { key: "called", label: "Called It" },
  { key: "missed", label: "Biggest Misses" },
  { key: "better", label: "Landed Better" },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

export default async function ReceiptsPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const { show } = await searchParams;
  const filter: FilterKey = FILTERS.some((item) => item.key === show) ? (show as FilterKey) : "all";
  const [games, unscored, calls, moves] = await Promise.all([
    listGames(),
    listUnscoredLocked(),
    listLiveCalls().catch(() => []),
    listScoreMoves({ days: 90, minDelta: 5, limit: 40 }).catch(() => []),
  ]);
  const crowd = await crowdLedger().catch(() => []);
  const crowdRight = crowd.filter((row) => bandShift(row.crowd, row.outcome) === 0).length;
  const usRight = crowd.filter((row) => bandShift(row.call, row.outcome) === 0).length;
  const split = splitRankings(games);
  const total = split.graded.length;
  const rate = bandMatchRate(split.calledIt.length, total);
  const liveSlugs = new Set(calls.map((call) => call.slug));
  const liveGraded = split.graded.filter((game) => liveSlugs.has(game.slug)).length;
  const parts = [
    { key: "called", label: "Called it", n: split.calledIt.length, color: "#3bd671" },
    { key: "better", label: "Landed better", n: split.better.length, color: "#5aa9ff" },
    { key: "missed", label: "Landed worse", n: split.misses.length, color: "#ff5c5c" },
  ];
  const list = filter === "called" ? split.calledIt : filter === "missed" ? split.misses : filter === "better" ? split.better : split.graded;
  const ups = moves.filter((move) => (move.delta ?? 0) > 0).length;
  const downs = moves.filter((move) => (move.delta ?? 0) < 0).length;

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Receipts", path: "/receipts" },
        ])}
      />
      <JsonLd
        data={datasetStructuredData({
          origin: siteOrigin(),
          name: "GGMetric track record",
          description: DESCRIPTION,
          path: "/receipts",
          variables: ["Flop Risk", "Call band", "Outcome band", "Bands off"],
        })}
      />
      <header>
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] tracking-[0.16em] text-[#5ee08a] uppercase">Track record</p>
            <h1 className="text-4xl font-extrabold tracking-tight">Receipts</h1>
          </div>
          <Link href="/feed.xml" className="text-sm font-semibold text-[#5ee08a] hover:underline">
            RSS feed →
          </Link>
        </div>
        <p className="mt-2 text-base leading-7 text-white/75">
          Every score has a date, a permanent link, and the news that moved it. We never edit a score after the fact; a
          correction is a new entry. Misses stay right next to the hits.
        </p>
      </header>

      <section id="scorecard" className="rounded-lg border border-white/10 px-5 py-5">
        {total === 0 ? (
          <p className="text-base text-white/80">No graded game has both a call and an outcome yet.</p>
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-5xl font-extrabold tabular-nums text-[#3bd671]">{rate}</div>
                <div className="mt-1 text-sm text-white/60">band-match rate across {total} graded games</div>
              </div>
              <div className="text-right text-sm text-white/60">
                <div>
                  <span className="font-bold text-white">{calls.length}</span> called before launch
                </div>
                <div>
                  <span className="font-bold text-white">{total - liveGraded}</span> graded in hindsight
                </div>
              </div>
            </div>
            <div className="mt-4 flex h-4 overflow-hidden rounded-full bg-white/10">
              {parts.map((part) =>
                part.n ? (
                  <span key={part.label} title={`${part.label}: ${part.n}`} style={{ width: `${(part.n / total) * 100}%`, background: part.color }} />
                ) : null,
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
              {parts.map((part) => (
                <Link key={part.label} href={`/receipts?show=${part.key}#graded`} className="flex items-center gap-1.5 hover:underline">
                  <span className="inline-block size-2.5 rounded-sm" style={{ background: part.color }} />
                  <span className="text-white/80">{part.label}</span>
                  <span className="font-bold tabular-nums" style={{ color: part.color }}>
                    {part.n}
                  </span>
                </Link>
              ))}
            </div>
          </>
        )}
        <p className="mt-4 border-t border-white/10 pt-3 text-xs leading-5 text-white/50">
          Hindsight grades were scored from case files after the game shipped. Calls made before launch are the real test.
          Games are graded 90 days after release.
        </p>
      </section>

      <section id="called-before-launch" className="rounded-lg border border-white/10">
        <div className="flex items-baseline justify-between border-b border-white/10 px-5 py-3">
          <h2 className="text-lg font-extrabold tracking-tight">Called Before Launch</h2>
          <span className="text-sm text-white/50">No hindsight</span>
        </div>
        {calls.length === 0 ? (
          <p className="px-5 py-4 text-sm text-white/60">
            No game we called before launch has been graded yet. The first ones are graded 90 days after release.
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

      {total > 0 ? (
        <section id="graded" className="scroll-mt-20 rounded-lg border border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
            <h2 className="text-lg font-extrabold tracking-tight">Graded Games</h2>
            <div className="flex flex-wrap gap-1.5">
              {FILTERS.map((item) => (
                <Link
                  key={item.key}
                  href={item.key === "all" ? "/receipts#graded" : `/receipts?show=${item.key}#graded`}
                  scroll={false}
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold transition ${
                    filter === item.key ? "border-[#5ee08a] bg-[#5ee08a]/15 text-[#5ee08a]" : "border-white/15 text-white/60 hover:border-white/40"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          {list.length === 0 ? (
            <p className="px-5 py-4 text-sm text-white/60">No graded game fits this filter.</p>
          ) : (
            <ul className="divide-y divide-white/10">
              {list.map((game) => {
                const isLive = liveSlugs.has(game.slug);
                const off = game.bands_off;
                return (
                  <li key={game.slug} className="flex items-center gap-4 px-5 py-3">
                    {game.flop_risk != null ? (
                      <ScoreRing size="compact" value={game.flop_risk} caption="FLOP RISK" band={game.predicted_band} />
                    ) : null}
                    <div className="min-w-0 flex-1">
                      <Link href={`/games/${game.slug}`} className="font-bold hover:text-[#5ee08a]">
                        {game.title}
                      </Link>
                      <div className="text-xs text-white/50">
                        <Link href={`/studios/${game.studio_slug}`} className="hover:text-[#5ee08a]">
                          {game.studio_name}
                        </Link>
                      </div>
                    </div>
                    <div className="text-right text-sm">
                      <div>
                        <span style={{ color: BAND_COLOR[game.predicted_band ?? ""] }}>{game.predicted_band}</span>
                        <span className="text-white/40"> → </span>
                        <span className="font-bold" style={{ color: BAND_COLOR[game.outcome_band ?? ""] }}>
                          {game.outcome_band}
                        </span>
                      </div>
                      <div className={`text-xs ${off === 0 ? "text-[#3bd671]" : off > 0 ? "text-[#ff5c5c]" : "text-[#5aa9ff]"}`}>
                        {off === 0 ? "Called it" : bandsOffLabel(off)}
                      </div>
                    </div>
                    <span
                      className={`hidden rounded px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.15em] sm:inline ${
                        isLive ? "bg-[#3bd671] text-black" : "bg-white/10 text-white/60"
                      }`}
                    >
                      {isLive ? "LIVE" : "HINDSIGHT"}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          {unscored.length > 0 ? (
            <div className="border-t border-white/10 px-5 py-4">
              <p className="text-sm font-semibold">Graded Without a Call</p>
              <p className="mt-0.5 text-xs text-white/50">No Flop Risk was on file before launch, so these are left out of the rate.</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {unscored.map((game) => (
                  <Link
                    key={game.slug}
                    href={`/games/${game.slug}`}
                    className="rounded border border-white/10 px-2.5 py-1 text-sm hover:border-[#5ee08a] hover:text-[#5ee08a]"
                  >
                    {game.title}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      <section id="moves" className="rounded-lg border border-white/10">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 px-5 py-3">
          <h2 className="text-lg font-extrabold tracking-tight">Biggest Score Moves</h2>
          <span className="text-sm text-white/50">
            5+ points, last 90 days · <span className="text-[#ff5c5c]">{ups} up</span> ·{" "}
            <span className="text-[#5aa9ff]">{downs} down</span>
          </span>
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

      <section id="us-vs-crowd" className="scroll-mt-20 rounded-lg border border-white/10">
        <div className="border-b border-white/10 px-5 py-4">
          <h2 className="text-lg font-extrabold tracking-tight">Us vs. the Crowd</h2>
          <p className="mt-1 text-sm leading-6 text-white/60">
            Readers make their own call on every upcoming game, on its page under Your Call. Voting closes at launch, and
            the crowd is graded the same way we are.
          </p>
        </div>
        {crowd.length === 0 ? (
          <p className="px-5 py-4 text-sm text-white/60">
            No game with at least 5 reader votes has been graded yet. The first ones show here 90 days after they launch.
          </p>
        ) : (
          <>
            <p className="px-5 pt-4 text-sm text-white/80">
              On {crowd.length} graded {crowd.length === 1 ? "game" : "games"}: we were right on {usRight}, the crowd on {crowdRight}.
            </p>
            <ul className="divide-y divide-white/10">
              {crowd.map((row) => (
                <li key={row.slug} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm">
                  <Link href={`/games/${row.slug}`} className="min-w-40 font-bold hover:text-[#5ee08a]">
                    {row.title}
                  </Link>
                  <span className="text-white/60">
                    Us <span style={{ color: BAND_COLOR[row.call ?? ""] }}>{row.call ?? "no call"}</span>
                  </span>
                  <span className="text-white/60">
                    Crowd <span style={{ color: BAND_COLOR[row.crowd ?? ""] }}>{row.crowd}</span> ({row.votes} votes)
                  </span>
                  <span className="ml-auto font-bold" style={{ color: BAND_COLOR[row.outcome] }}>
                    Landed {row.outcome}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="border-t border-white/10 px-5 py-4">
          <h3 className="mb-2 text-sm font-bold">Your Record</h3>
          <YourRecord />
        </div>
      </section>
    </article>
  );
}
