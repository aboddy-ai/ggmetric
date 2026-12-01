import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { listGames } from "@/lib/queries";
import { bandMatchRate, splitRankings } from "@/lib/rankings";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";
import { listUnscoredLocked } from "@/lib/site-pages";

const HALL_DESCRIPTION = "The short track-record count. Every current grade is hindsight.";

export const metadata: Metadata = pageMeta({
  title: "Hall · GGMetric",
  description: HALL_DESCRIPTION,
  path: "/hall",
});

export default async function HallPage() {
  const [games, unscored] = await Promise.all([listGames(), listUnscoredLocked()]);
  const split = splitRankings(games);
  const rate = bandMatchRate(split.calledIt.length, split.graded.length);

  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-6">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Hall", path: "/hall" },
        ])}
      />
      <header>
        <h1 className="text-4xl font-extrabold tracking-tight">Hall</h1>
        <p className="mt-3 text-base leading-7 text-white/85">
          The short count of graded games. The game-by-game list is the{" "}
          <Link href="/track-record" className="text-[#5ee08a] hover:underline">
            track record
          </Link>
          .
        </p>
      </header>
      <dl className="border-t border-white/10">
        <Stat label="Graded games" value={String(split.graded.length)} note="A call band and a locked outcome" />
        <Stat label="Band-match rate" value={rate ?? "—"} note={`${split.calledIt.length} landed on the call band`} />
        <Stat label="Called it" value={String(split.calledIt.length)} note="Same band" />
        <Stat label="Worse" value={String(split.misses.length)} note="Outcome further toward Flop" />
        <Stat label="Better" value={String(split.better.length)} note="Outcome further toward Hit" />
      </dl>
      <p className="text-base leading-7 text-white/85">
        Every one of these grades is hindsight. The locked games were scored from case files after the fact. There is no
        pre-release grade in the database.
        {unscored.length > 0
          ? ` ${unscored.length} locked ${unscored.length === 1 ? "game has" : "games have"} no Flop Risk, so ${unscored.length === 1 ? "it is" : "they are"} left out of the rate and still labeled hindsight on the track record.`
          : ""}
      </p>
    </article>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="grid gap-1 border-b border-white/10 py-4 sm:grid-cols-[12rem_1fr] sm:items-baseline">
      <dt className="text-white/55">{label}</dt>
      <dd>
        <span className="text-2xl font-extrabold tabular-nums">{value}</span>
        <span className="ml-3 text-sm text-white/50">{note}</span>
      </dd>
    </div>
  );
}
