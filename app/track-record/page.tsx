import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { ScoreRing } from "@/components/score-ring";
import { bandsOffLabel } from "@/lib/format";
import { listGames } from "@/lib/queries";
import { bandMatchRate, splitRankings } from "@/lib/rankings";
import { datasetStructuredData, pageMeta, siteOrigin } from "@/lib/search";
import { listUnscoredLocked } from "@/lib/site-pages";

const TRACK_DESCRIPTION = "Band-match rate for locked games. Every current grade is hindsight.";

export const metadata: Metadata = pageMeta({
  title: "Track record · GGMetric",
  description: TRACK_DESCRIPTION,
  path: "/track-record",
});

export default async function TrackRecordPage() {
  const [games, unscored] = await Promise.all([listGames(), listUnscoredLocked()]);
  const split = splitRankings(games);
  const rate = bandMatchRate(split.calledIt.length, split.graded.length);

  return (
    <article className="flex flex-col gap-8">
      <JsonLd
        data={datasetStructuredData({
          origin: siteOrigin(),
          name: "GGMetric track record",
          description: TRACK_DESCRIPTION,
          path: "/track-record",
          variables: ["Flop Risk", "Call band", "Outcome band", "Bands off"],
        })}
      />
      <header className="mx-auto w-full max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight">Track record</h1>
        <p className="mt-3 text-base leading-7 text-white/85">
          {split.graded.length === 0
            ? "No locked game has both a launch-day call and an outcome."
            : `${split.calledIt.length} of ${split.graded.length} graded games landed on the call band${rate ? `, a band-match rate of ${rate}` : ""}. ${split.misses.length} landed worse. ${split.better.length} landed better.`}
        </p>
        <p className="mt-3 text-base leading-7 text-white/85">
          Every locked game is hindsight. These scores were written from case files after the fact. There is no
          pre-release grade in the database.
          {split.ungraded > 0
            ? ` ${split.ungraded} locked ${split.ungraded === 1 ? "game has" : "games have"} no call and outcome pair to grade.`
            : ""}
        </p>
        {unscored.length > 0 ? (
          <p className="mt-3 text-base leading-7 text-white/85">
            {unscored.length} other locked {unscored.length === 1 ? "game has" : "games have"} no Flop Risk on file, so {unscored.length === 1 ? "it is" : "they are"} not in the rate. {unscored.length === 1 ? "It is" : "They are"} still hindsight:{" "}
            {unscored.map((game, index) => (
              <span key={game.slug}>
                {index > 0 ? (index === unscored.length - 1 ? ", and " : ", ") : ""}
                <Link href={`/games/${game.slug}`} className="text-[#5ee08a] hover:underline">{game.title}</Link>
              </span>
            ))}
            .
          </p>
        ) : null}
        <p className="mt-3 text-sm text-white/60">
          <Link href="/hall" className="text-[#5ee08a] hover:underline">Hall</Link>
          {" · "}
          <Link href="/rankings" className="text-[#5ee08a] hover:underline">Rankings</Link>
          {" · "}
          <Link href="/pundit-tracker" className="text-[#5ee08a] hover:underline">Pundit Tracker</Link>
          {" · "}
          <Link href="/outlet-gap" className="text-[#5ee08a] hover:underline">Outlet Gap</Link>
        </p>
      </header>

      {split.graded.length === 0 ? (
        <p className="text-sm text-muted-foreground">The graded list stays empty until a game has both bands.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-white/15 text-left text-white/50">
                <th className="py-2 pr-3 font-semibold">Game</th>
                <th className="py-2 pr-3 font-semibold">Call</th>
                <th className="py-2 pr-3 font-semibold">Outcome</th>
                <th className="py-2 pr-3 font-semibold">Bands off</th>
                <th className="py-2 pr-3 font-semibold">Flop Risk</th>
                <th className="py-2 font-semibold">Record</th>
              </tr>
            </thead>
            <tbody>
              {split.graded.map((game) => (
                <tr key={game.slug} className="border-b border-white/10">
                  <td className="py-2 pr-3">
                    <Link href={`/games/${game.slug}`} className="font-semibold hover:text-[#5ee08a]">
                      {game.title}
                    </Link>
                    <span className="text-white/45"> · </span>
                    <Link href={`/studios/${game.studio_slug}`} className="text-white/70 hover:text-[#5ee08a]">
                      {game.studio_name}
                    </Link>
                  </td>
                  <td className="py-2 pr-3">{game.predicted_band}</td>
                  <td className="py-2 pr-3">{game.outcome_band}</td>
                  <td className="py-2 pr-3">{bandsOffLabel(game.bands_off)}</td>
                  <td className="py-2 pr-3">
                    {game.flop_risk != null ? (
                      <ScoreRing size="compact" value={game.flop_risk} caption="FLOP RISK" band={game.predicted_band} />
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="py-2 text-white/60">Hindsight</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </article>
  );
}
