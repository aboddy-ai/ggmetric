export type OutletReport = {
  outlet: string;
  official: boolean;
};

export type ClaimStatus = "confirmed" | "unconfirmed";

/**
 * Named-person claims need an official statement or two independent outlets.
 * The same outlet twice does not count as two outlets.
 */
export function personClaimStatus(reports: OutletReport[]): ClaimStatus {
  if (reports.some((report) => report.official)) return "confirmed";
  const outlets = new Set(reports.map((report) => report.outlet).filter(Boolean));
  return outlets.size >= 2 ? "confirmed" : "unconfirmed";
}

export function personClaimMovesScore(status: ClaimStatus): boolean {
  return status === "confirmed";
}

/** More than 10 points. A change of exactly 10 is not a Big Move. */
export function isBigMove(previous: number | null, next: number): boolean {
  if (previous === null || Number.isNaN(previous)) return false;
  return Math.abs(next - previous) > 10;
}

/**
 * Sentiment spikes are flagged. The spec does not define the discount,
 * so the value is left unchanged rather than inventing a factor.
 */
export function applySentimentSpike(
  value: number,
  spike: boolean,
): { value: number; flagged: boolean; discounted: boolean } {
  return { value, flagged: spike, discounted: false };
}
