import Link from "next/link";
import { GameArt } from "@/components/game-art";
import { ScoreRing } from "@/components/score-ring";
import { isCancelledPhase } from "@/lib/cancelled";
import { bandsOffLabel } from "@/lib/format";
import type { RankedGame } from "@/lib/rankings";

export function RankedGames({
  games,
  empty,
  showOutcome = false,
}: {
  games: (RankedGame & { bands_off?: number; hindsight?: true })[];
  empty: string;
  showOutcome?: boolean;
}) {
  if (games.length === 0) {
    return <p className="mt-3 text-sm text-muted-foreground">{empty}</p>;
  }
  return (
    <ol className="mt-3 border-t border-white/10">
      {games.map((game, index) => (
        <li key={game.slug} className="flex items-center justify-between gap-x-4 gap-y-1 border-b border-white/10 py-3">
          <span className="flex min-w-0 items-center gap-3">
            <GameArt slug={game.slug} title={game.title} sizes="44px" className="w-11 shrink-0 shadow-none" mark cancelled={isCancelledPhase(game.phase)} />
            <span className="min-w-0">
            <span className="mr-2 tabular-nums text-white/40">{index + 1}</span>
            <Link href={`/games/${game.slug}`} className="font-semibold hover:text-[#5ee08a]">
              {game.title}
            </Link>
            {game.hindsight ? <span className="ml-2 text-xs font-semibold text-white/50">Hindsight</span> : null}
            <span className="text-white/45"> · </span>
            <Link href={`/studios/${game.studio_slug}`} className="text-sm text-white/70 hover:text-[#5ee08a]">
              {game.studio_name}
            </Link>
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-3 text-sm text-white/75">
            {game.flop_risk != null ? (
              <ScoreRing size="compact" value={game.flop_risk} caption="FLOP RISK" band={game.predicted_band} />
            ) : (
              "—"
            )}
            <span>
              {game.predicted_band ?? ""}
              {showOutcome && game.outcome_band ? ` · locked ${game.outcome_band}` : ""}
              {showOutcome && game.bands_off != null ? ` · ${bandsOffLabel(game.bands_off)}` : ""}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
