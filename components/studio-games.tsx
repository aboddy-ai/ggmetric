"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { GameArt } from "@/components/game-art";
import { ScoreRing } from "@/components/score-ring";
import { buttonVariants } from "@/components/ui/button";
import { isCancelledPhase } from "@/lib/cancelled";
import { bandsOff, bandsOffLabel, displayRelease, listedCall } from "@/lib/format";

const PREVIEW = 5;
const BAND_COLOR: Record<string, string> = {
  Hit: "var(--hit)",
  Solid: "var(--solid)",
  Mixed: "var(--mixed)",
  Flop: "var(--flop)",
};

export type StudioGameTile = {
  slug: string;
  title: string;
  release_date?: string | null;
  release_window: string | null;
  flop_risk: number | null;
  predicted_band: string | null;
  outcome_band: string | null;
  phase: string;
};

export function StudioGames({ games }: { games: StudioGameTile[] }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? games : games.slice(0, PREVIEW);
  const hidden = games.length - shown.length;

  return (
    <div className="flex flex-col">
      <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {shown.map((game) => (
          <li key={game.slug}>
            <GameTile game={game} />
          </li>
        ))}
      </ul>
      {hidden > 0 ? (
        <button type="button" className={`${buttonVariants()} mt-4`} onClick={() => setExpanded(true)}>
          View more
        </button>
      ) : null}
    </div>
  );
}

function GameTile({ game }: { game: StudioGameTile }) {
  const label = listedCall(game);
  const closed = label !== "Open" && label !== "Unscored";
  const gap = bandsOff(game.predicted_band, game.outcome_band);
  return (
    <Link href={`/games/${game.slug}`} className="group flex h-full flex-col">
      <GameArt
        slug={game.slug}
        title={game.title}
        window={displayRelease(game.release_date, game.release_window)}
        band={game.outcome_band}
        className="w-full shadow-none"
        cancelled={isCancelledPhase(game.phase)}
      />
      <div className="mt-2 line-clamp-2 min-h-10 text-sm font-semibold leading-snug group-hover:text-[#5ee08a]">{game.title}</div>
      <div className="truncate text-xs text-white/50">
        {displayRelease(game.release_date, game.release_window) ?? "Date not set"}
      </div>
      <div className="mt-2 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <div
            className="flex items-center gap-1 text-lg font-extrabold tracking-tight uppercase"
            style={{ color: closed ? BAND_COLOR[game.outcome_band ?? ""] : "white" }}
          >
            {closed ? <Lock className="size-3.5 shrink-0" aria-hidden /> : null}
            {closed ? <span className="sr-only">Locked</span> : null}
            <span className="truncate">{label}</span>
          </div>
          {closed && gap != null ? (
            <div className="truncate text-[10px] font-semibold tracking-[0.14em] text-white/45">
              {game.predicted_band ? `Called ${game.predicted_band} · ` : ""}
              {bandsOffLabel(gap)}
            </div>
          ) : null}
        </div>
        {game.flop_risk != null ? (
          <ScoreRing
            size="compact"
            value={game.flop_risk}
            // Closed games: the number is the call made before launch, so it wears the call's color.
            caption={closed ? "CALL" : "FLOP RISK"}
            band={game.predicted_band}
          />
        ) : null}
      </div>
    </Link>
  );
}
