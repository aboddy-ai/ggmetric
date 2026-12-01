import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { RankedGames } from "@/components/ranked-games";
import { listGames } from "@/lib/queries";
import { splitRankings } from "@/lib/rankings";
import { datasetStructuredData, pageMeta, siteOrigin } from "@/lib/search";

const RANKINGS_DESCRIPTION = "Watch List, Safest Bets, Called It, and Biggest Misses from the scores on file.";

export const metadata: Metadata = pageMeta({
  title: "Rankings · GGMetric",
  description: RANKINGS_DESCRIPTION,
  path: "/rankings",
});

export default async function RankingsPage() {
  const split = splitRankings(await listGames());

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-10">
      <JsonLd
        data={datasetStructuredData({
          origin: siteOrigin(),
          name: "GGMetric rankings",
          description: RANKINGS_DESCRIPTION,
          path: "/rankings",
          variables: ["Flop Risk", "Band", "Outcome band"],
        })}
      />
      <header>
        <h1 className="text-4xl font-extrabold tracking-tight">Rankings</h1>
        <p className="mt-3 text-base leading-7 text-white/85">
          Four lists the stored scores can fill. Watch List and Safest Bets are still open. Called It and Biggest Misses
          are locked games. Every locked game was scored from a case file after the fact, so those two lists are
          hindsight. The band-match rate is on the{" "}
          <Link href="/track-record" className="text-[#5ee08a] hover:underline">
            track record
          </Link>
          .
        </p>
      </header>
      <section>
        <h2 className="text-2xl font-extrabold tracking-tight">Watch List</h2>
        <p className="mt-1 text-sm text-muted-foreground">Open games, highest Flop Risk first.</p>
        <RankedGames games={split.watchList} empty="No open game has a Flop Risk." />
      </section>
      <section>
        <h2 className="text-2xl font-extrabold tracking-tight">Safest Bets</h2>
        <p className="mt-1 text-sm text-muted-foreground">Open games, lowest Flop Risk first.</p>
        <RankedGames games={split.safest} empty="No open game has a Flop Risk." />
      </section>
      <section>
        <h2 className="text-2xl font-extrabold tracking-tight">Called It</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Locked games whose outcome band matches the launch-day call. Hindsight, scored after the fact.
        </p>
        <RankedGames games={split.calledIt} empty="No locked game landed on its call band." showOutcome />
      </section>
      <section>
        <h2 className="text-2xl font-extrabold tracking-tight">Biggest Misses</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Locked games whose outcome landed further toward Flop than the call. The widest miss is first. Hindsight,
          scored after the fact.
        </p>
        <RankedGames games={split.misses} empty="No locked game landed worse than its call." showOutcome />
      </section>
    </article>
  );
}
