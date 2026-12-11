import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { GameExplorer } from "@/components/game-explorer";
import { formatLongUtc } from "@/lib/format";
import { isIndieStudio } from "@/lib/indie-studios";
import { listGames } from "@/lib/queries";
import { splitRankings } from "@/lib/rankings";
import { datasetStructuredData, pageMeta, siteOrigin } from "@/lib/search";

const RANKINGS_DESCRIPTION =
  "Every open game ranked by Flop Risk: the riskiest upcoming games and the safest bets.";

export const metadata: Metadata = pageMeta({
  title: "Rankings · GGMetric",
  description: RANKINGS_DESCRIPTION,
  path: "/rankings",
});

export const dynamic = "force-dynamic";

export default async function RankingsPage() {
  const split = splitRankings(await listGames());
  const games = split.watchList.map((game) => ({
    ...game,
    indie: isIndieStudio(game.studio_slug),
  }));
  const lastScan = games.reduce<string | null>(
    (max, game) =>
      game.scanned_at && (!max || game.scanned_at > max)
        ? game.scanned_at
        : max,
    null,
  );
  const now = Date.now();

  return (
    <article className="mx-auto flex max-w-4xl flex-col gap-6">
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
          Every game we&apos;re still watching, by its current Flop Risk: 0 is
          safest, 100 is riskiest. Filter by band, platform, release or studio.
          Shipped and graded games, with our hits and misses, are on{" "}
          <Link href="/receipts" className="text-[#5ee08a] hover:underline">
            Receipts
          </Link>
          .
        </p>
        <p className="mt-2 text-xs text-white/50">
          {games.length} open games
          {lastScan ? ` · data last updated ${formatLongUtc(lastScan)}` : ""}.
          Each row shows when we last added anything for that game.
        </p>
      </header>
      <GameExplorer games={games} mode="open" now={now} />
    </article>
  );
}
