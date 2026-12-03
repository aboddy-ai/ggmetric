import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { RankedGames } from "@/components/ranked-games";
import { listGames } from "@/lib/queries";
import { splitRankings } from "@/lib/rankings";
import { datasetStructuredData, pageMeta, siteOrigin } from "@/lib/search";

const RANKINGS_DESCRIPTION = "Every open game ranked by Flop Risk: the riskiest upcoming games and the safest bets.";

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
          variables: ["Flop Risk", "Band"],
        })}
      />
      <header>
        <h1 className="text-4xl font-extrabold tracking-tight">Rankings</h1>
        <p className="mt-3 text-base leading-7 text-white/85">
          Every game we&apos;re still watching, ranked by its current Flop Risk. Games that have shipped and been graded,
          including our best calls and biggest misses, are on{" "}
          <Link href="/receipts" className="text-[#5ee08a] hover:underline">
            Receipts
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
    </article>
  );
}
