import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { ScoreRing } from "@/components/score-ring";
import { bandsOffLabel } from "@/lib/format";
import { listGames } from "@/lib/queries";
import { bandMatchRate, splitRankings } from "@/lib/rankings";
import { datasetStructuredData, pageMeta, siteOrigin } from "@/lib/search";
import { listLiveCalls } from "@/lib/seo-queries";
import { listUnscoredLocked } from "@/lib/site-pages";

export const dynamic = "force-dynamic";

const TRACK_DESCRIPTION = "Band-match rate for locked games: how many landed on the call band, how many missed, and which calls were made before launch.";

export const metadata: Metadata = pageMeta({
  title: "Track Record · GGMetric",
  description: TRACK_DESCRIPTION,
  path: "/track-record",
});

const BAND_COLOR: Record<string, string> = { Hit: "var(--hit)", Solid: "var(--solid)", Mixed: "var(--mixed)", Flop: "var(--flop)" };

export default async function TrackRecordPage() {
  const [games, unscored, live] = await Promise.all([listGames(), listUnscoredLocked(), listLiveCalls().catch(() => [])]);
  const split = splitRankings(games);
  const rate = bandMatchRate(split.calledIt.length, split.graded.length);
  const liveSlugs = new Set(live.map((call) => call.slug));
  const total = split.graded.length;
  const parts = [
    { label: "Called it", n: split.calledIt.length, color: "#3bd671" },
    { label: "Landed better", n: split.better.length, color: "#5aa9ff" },
    { label: "Landed worse", n: split.misses.length, color: "#ff5c5c" },
  ];

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8">
      <JsonLd
        data={datasetStructuredData({
          origin: siteOrigin(),
          name: "GGMetric track record",
          description: TRACK_DESCRIPTION,
          path: "/track-record",
          variables: ["Flop Risk", "Call band", "Outcome band", "Bands off"],
        })}
      />
      <header className="flex items-end justify-between gap-4">
        <h1 className="text-4xl font-extrabold tracking-tight">Track Record</h1>
        <Link href="/receipts" className="text-sm font-semibold text-[#5ee08a] hover:underline">
          Receipts →
        </Link>
      </header>

      <section className="rounded-lg border border-white/10 px-5 py-5">
        {total === 0 ? (
          <p className="text-base text-white/80">No locked game has both a launch-day call and an outcome yet.</p>
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-5xl font-extrabold tabular-nums text-[#3bd671]">{rate}</div>
                <div className="mt-1 text-sm text-white/60">band-match rate across {total} graded games</div>
              </div>
              <div className="text-right text-sm text-white/60">
                <div>
                  <span className="font-bold text-white">{live.length}</span> called before launch
                </div>
                <div>
                  <span className="font-bold text-white">{total - live.filter((call) => split.graded.some((g) => g.slug === call.slug)).length}</span> graded in hindsight
                </div>
              </div>
            </div>
            <div className="mt-4 flex h-4 overflow-hidden rounded-full bg-white/10">
              {parts.map((part) =>
                part.n ? <span key={part.label} title={`${part.label}: ${part.n}`} style={{ width: `${(part.n / total) * 100}%`, background: part.color }} /> : null,
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
              {parts.map((part) => (
                <span key={part.label} className="flex items-center gap-1.5">
                  <span className="inline-block size-2.5 rounded-sm" style={{ background: part.color }} />
                  <span className="text-white/80">{part.label}</span>
                  <span className="font-bold tabular-nums" style={{ color: part.color }}>
                    {part.n}
                  </span>
                </span>
              ))}
            </div>
          </>
        )}
      </section>

      <p className="text-sm leading-6 text-white/60">
        Hindsight grades were written from case files after the fact; live calls were on file before the game shipped
        and are the real test. Games lock and are graded 90 days after release.
        {split.ungraded > 0 ? ` ${split.ungraded} locked ${split.ungraded === 1 ? "game has" : "games have"} no call and outcome pair to grade.` : ""}
      </p>

      {total > 0 ? (
        <section className="rounded-lg border border-white/10">
          <div className="flex items-baseline justify-between border-b border-white/10 px-5 py-3">
            <h2 className="text-lg font-extrabold tracking-tight">Graded Games</h2>
            <span className="text-sm text-white/50">Call → outcome</span>
          </div>
          <ul className="divide-y divide-white/10">
            {split.graded.map((game) => {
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
        </section>
      ) : null}

      {unscored.length > 0 ? (
        <section className="rounded-lg border border-white/10 px-5 py-4">
          <h2 className="text-lg font-extrabold tracking-tight">Locked Without a Call</h2>
          <p className="mt-1 text-sm text-white/55">No Flop Risk on file, so these are not in the rate.</p>
          <div className="mt-3 flex flex-wrap gap-2">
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
        </section>
      ) : null}

      <p className="text-sm text-white/60">
        <Link href="/hall" className="text-[#5ee08a] hover:underline">Hall</Link>
        {" · "}
        <Link href="/rankings" className="text-[#5ee08a] hover:underline">Rankings</Link>
        {" · "}
        <Link href="/pundit-tracker" className="text-[#5ee08a] hover:underline">Pundit Tracker</Link>
        {" · "}
        <Link href="/outlet-gap" className="text-[#5ee08a] hover:underline">Outlet Gap</Link>
        {" · "}
        <Link href="/data-health" className="text-[#5ee08a] hover:underline">Data Health</Link>
      </p>
    </article>
  );
}
