/**
 * Calls Aaron makes by hand for games that launched without a score on file (for example a game that sat in paid
 * early access and was never scored before 1.0). The hourly ingest (ingest/hand-calls.ts) saves each one once, as an
 * official snapshot with all eight signals and their reasons. A call saved after the game's release shows on the
 * game page as a Hindsight Score, never as a pre-launch "Our Call", and it doesn't count toward our call record.
 *
 * Every signal is 0 (no risk) to 10 (maximum risk), on the same definitions as the automatic scores (lib/scoring.ts).
 * The Flop Risk and band are computed from the signals; `expectedFlopRisk` is a check that the file says what we meant.
 */

import type { SignalKey } from "../lib/scoring";

export type HandCall = {
  /** Game slug on ggmetric.com. */
  game: string;
  /** YYYY-MM-DD the call was approved. */
  approved: string;
  /** Who approved it and when, for the record. */
  approvedBy: string;
  signals: Record<SignalKey, { value: number; reason: string }>;
  /** The Flop Risk these signals produce under the current weights. The test fails if they drift apart. */
  expectedFlopRisk: number;
  /** Short summary saved in the snapshot's note. */
  summary: string;
  sources: string[];
};

export const HAND_CALLS: HandCall[] = [
  {
    game: "path-of-exile-2",
    approved: "2026-12-20",
    approvedBy: "Aaron (xebosley), Dec 20 2026",
    expectedFlopRisk: 22,
    summary:
      "Path of Exile 2 spent two years in paid early access and was never scored before its free 1.0 launch on Dec 11, 2026. Scored after launch: Solid, one point off Hit. The team that made Path of Exile is still running it; the risk is in the long early access, an endgame GGG says wasn't balanced at launch, and the loss of co-founder Chris Wilson.",
    signals: {
      veteran_exodus: {
        value: 3,
        reason:
          "Co-founder and longtime face of Path of Exile Chris Wilson stopped being a GGG director in January 2025. Directors Jonathan Rogers and Mark Roberts still lead the game.",
      },
      dev_turmoil: {
        value: 4,
        reason:
          "The beta slipped from June 2024 and early access from November to Dec 6, 2024. Two years in early access, endgame maps meant for 1.0 held back, and GGG said parts of the endgame didn't get enough balance attention before launch.",
      },
      publisher_interference: {
        value: 1,
        reason:
          "Tencent owns GGG outright, but there's no sign of mandates: the game stayed fair free-to-play (cosmetics and stash tabs, no pay-to-win) and the studio set its own 1.0 date.",
      },
      franchise_drift: {
        value: 3,
        reason:
          "Slower, more deliberate combat than Path of Exile 1. The 2025 Dawn of the Hunt update drew backlash over slow pacing and nerfs, but the core ARPG loop and skill-gem system carried over.",
      },
      messaging_over_story: {
        value: 0.5,
        reason:
          "Marketing leads with classes, bosses, acts and the endgame league. No sign of talking points over the game.",
      },
      audience_stance: {
        value: 2,
        reason:
          "GGG answers backlash with patch notes and public explanations (Dawn of the Hunt fixes, the 1.0 endgame admissions), though fixes have sometimes come only after reviews dropped.",
      },
      team_genre_fit: {
        value: 0.5,
        reason:
          "The same studio has shipped and run Path of Exile, one of the biggest ARPGs, since 2013.",
      },
      public_sentiment: {
        value: 2,
        reason:
          "958,000 players at once across all platforms on Dec 14 and a new Steam record, with 77% of Steam reviews positive over the game's life and about 80% lately. It fell short of GGG's own goal of 1 million on Steam alone.",
      },
    },
    sources: [
      "https://www.gamedeveloper.com/business/grinding-gear-co-founder-chris-wilson-quietly-departed-path-of-exile-dev",
      "https://www.pcgamer.com/games/rpg/path-of-exile-2-dev-details-post-launch-fixes-as-players-complain-that-its-endgame-is-too-hard-there-were-quite-a-few-things-in-the-endgame-that-didnt-get-enough-balance-attention-before-launch/",
      "https://godisageek.com/2026/12/path-of-exile-2-concurrent-players/",
      "https://www.videogamer.com/news/path-of-exile-2-hits-682000-steam-players/",
      "https://www.escapistmagazine.com/path-of-exile-2-hits-958000-players-at-free-1-0-launch-short-of-1-million-steam-goal/",
      "https://allthings.how/path-of-exile-2-pay-to-win/",
      "https://www.aol.com/path-exile-2-dev-announces-105937362.html",
    ],
  },
];
