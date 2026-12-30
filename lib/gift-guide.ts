/**
 * The holiday gift guide is seasonal: it opens on US Thanksgiving (fourth Thursday of November) and closes after
 * Christmas Day. Outside that window the page redirects, and it drops out of the menu and the sitemap.
 * Aaron (Dec 30, 2026): take it down for the year; it comes back next year after Thanksgiving.
 */
export function thanksgiving(year: number): string {
  const firstDay = new Date(Date.UTC(year, 10, 1)).getUTCDay(); // 0 = Sunday
  const firstThursday = 1 + ((4 - firstDay + 7) % 7);
  return `${year}-11-${String(firstThursday + 21).padStart(2, "0")}`;
}

/** True from Thanksgiving through December 25 (dates are YYYY-MM-DD, Chicago time). */
export function giftGuideOpen(today: string): boolean {
  const year = Number(today.slice(0, 4));
  return today >= thanksgiving(year) && today <= `${year}-12-25`;
}
