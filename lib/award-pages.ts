/** URL slug for an award period: "2026" for a year, "2026-q4" for a quarter. */
export function awardPeriodSlug(kind: "season" | "year", key: string): string {
  return kind === "year" ? key : key.toLowerCase();
}

export function parseAwardPeriodSlug(slug: string): { kind: "season" | "year"; key: string } | null {
  if (/^\d{4}$/.test(slug)) return { kind: "year", key: slug };
  const match = slug.match(/^(\d{4})-q([1-4])$/i);
  return match ? { kind: "season", key: `${match[1]}-Q${match[2]}` } : null;
}
