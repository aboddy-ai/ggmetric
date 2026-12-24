/**
 * Homepage Studios row order. Studios with news in the last NEWS_DAYS lead, newest first. Then studios with a
 * release within RELEASE_DAYS (upcoming or just out), closest to today first. Everyone else is shuffled once a day
 * (same order for every visitor that day). Ties at each step are shuffled the same way, so the row keeps moving.
 */
export const NEWS_DAYS = 30;
export const RELEASE_DAYS = 90;

export type StudioActivity = {
  slug: string;
  latest_news: string | null;
  next_release: string | null;
  last_release: string | null;
};

const DAY = 86_400_000;
const days = (a: string, b: string) =>
  Math.round((Date.parse(a) - Date.parse(b)) / DAY);

/** Stable per-day shuffle key: a small string hash of slug + date. */
export function dailyKey(slug: string, today: string): number {
  let h = 2166136261;
  for (const c of `${today}|${slug}`) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  // Final mix so a one-day change reshuffles the whole order, not just a few places.
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

function rank(studio: StudioActivity, today: string): [number, number] {
  if (studio.latest_news) {
    const age = days(today, studio.latest_news.slice(0, 10));
    if (age >= 0 && age <= NEWS_DAYS) return [0, age];
  }
  const gaps = [
    studio.next_release ? days(studio.next_release.slice(0, 10), today) : null,
    studio.last_release ? days(today, studio.last_release.slice(0, 10)) : null,
  ].filter(
    (gap): gap is number => gap != null && gap >= 0 && gap <= RELEASE_DAYS,
  );
  if (gaps.length) return [1, Math.min(...gaps)];
  return [2, 0];
}

export function orderStudios<T extends StudioActivity>(
  studios: T[],
  today: string,
): T[] {
  return studios
    .map((studio) => ({
      studio,
      rank: rank(studio, today),
      key: dailyKey(studio.slug, today),
    }))
    .sort(
      (a, b) => a.rank[0] - b.rank[0] || a.rank[1] - b.rank[1] || a.key - b.key,
    )
    .map((entry) => entry.studio);
}
