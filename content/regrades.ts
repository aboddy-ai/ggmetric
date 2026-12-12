/**
 * Regrades Aaron approved (game slugs). See GET /api/research/regrades for what's waiting. The hourly run adds a new
 * final-grade entry for each (the old one stays in the history) and a Corrections Log row. Runs once per game.
 */
// Approved by Aaron, Dec 11 2026. ARC Raiders and Battlefield 6 approved after measured sales were added.
export const APPROVED_REGRADES: string[] = [
  "arc-raiders",
  "battlefield-6",
  "fbc-firebreak",
  "black-jacket",
  "motogp-26",
  "wwe-2k26",
  "john-carpenters-toxic-commando",
  "a-game-about-digging-a-hole",
  "plants-vs-zombies-replanted",
  "ball-x-pit",
  "wobbly-life",
  "firefighting-simulator-ignite",
  "hell-is-us",
  "mafia-the-old-country",
  "ninja-gaiden-ragebound",
  "date-everything",
  "f1-25",
  "monster-train-2",
  "the-precinct",
  "the-midnight-walk",
  "monster-energy-supercross-25-the-official-video-game",
  "atomfall",
  "onimusha-way-of-the-sword",
  "forza-horizon-6",
  "marathon",
];
