import Link from "next/link";
import { Trophy } from "lucide-react";
import { GameArt } from "@/components/game-art";
import { ScoreRing } from "@/components/score-ring";
import type { AwardWinner } from "@/lib/awards";
import { EmptyAward } from "@/components/empty-award";

export function AwardSpot({
  kind,
  winner,
  cancelled,
  periodKey,
}: {
  kind: "flop" | "safe";
  winner: AwardWinner | null;
  cancelled: Set<string>;
  periodKey: string;
}) {
  const flop = kind === "flop";
  return (
    <article>
      <h3 className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <Trophy
          aria-hidden
          className={flop ? "size-4 rotate-180 text-white/35" : "size-4 text-primary"}
          strokeWidth={flop ? 1.25 : 2.25}
        />
        <span className="text-base font-extrabold">{flop ? "Worst Game" : "Best Game"}</span>
        {winner?.hindsight ? <span className="font-mono text-[11px] tracking-[0.16em] text-[#5ee08a] uppercase">Hindsight</span> : null}
      </h3>
      {winner ? (
        <Link href={`/games/${winner.slug}`} className="mt-3 flex items-start gap-4">
          <GameArt
            slug={winner.slug}
            title={winner.title}
            mark
            className="w-16 shrink-0 shadow-none"
            cancelled={cancelled.has(winner.slug)}
          />
          <span className="min-w-0">
            <span className="block text-lg font-extrabold tracking-tight">{winner.title}</span>
            <span className="mt-1 block text-sm text-white/60">{winner.studioName}</span>
            <span className="mt-3 flex items-center gap-3">
              <ScoreRing size="compact" value={winner.finalScore ?? winner.launchFlopRisk} caption="FINAL" band={winner.outcomeBand ?? winner.calledBand} />
              <span className="text-sm text-white/75">{winner.line}</span>
            </span>
          </span>
        </Link>
      ) : (
        <div className="mt-2">
          <EmptyAward kind={kind} periodKey={periodKey} />
        </div>
      )}
    </article>
  );
}
