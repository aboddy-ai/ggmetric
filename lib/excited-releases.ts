/** A release Aaron wants circled on the month grid. Adding a row circles that day. */
export type ExcitedRelease = {
  slug: string;
  date: string;
};

export const excitedReleases: ExcitedRelease[] = [{ slug: "grand-theft-auto-vi", date: "2026-11-19" }];

export function excitedOnDay(date: string, slugs: string[]): boolean {
  return excitedReleases.some((item) => item.date === date && slugs.includes(item.slug));
}
