/**
 * Games Aaron pulled out of the homepage hero rotation. Any hero slide about one of these games is skipped and the
 * next slide fills its place. The game's own page, scores and highlights are unchanged.
 */
export const HERO_HIDDEN_GAMES: ReadonlySet<string> = new Set([
  "pubg-black-budget", // Dec 30, 2026: cancellation slide had run long enough.
]);
