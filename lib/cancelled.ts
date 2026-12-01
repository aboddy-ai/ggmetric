/** A game is cancelled only when `games.phase` is stored as this value. */
export const CANCELLED_PHASE = "cancelled";

export function isCancelledPhase(phase: string | null | undefined): boolean {
  return phase === CANCELLED_PHASE;
}
