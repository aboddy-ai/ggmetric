/**
 * Per-pass caps. Normal passes keep the original small caps. While a backlog is clearing (ingest/cadence.ts), passes
 * run at the maximum each source allows, so a backlog clears as fast as the limits permit:
 * - OpenCritic (RapidAPI free Basic): 25 searches and 200 requests a day. One pass a day, so 22 and 180 leave a buffer.
 * - IGDB: 4 requests a second, no daily cap. Linking is one search per game.
 * - Claude: grading and starting scores are capped by count and the console spend limit.
 */
export type Caps = { locks: number; baselines: number; igdbLinks: number; ocSearches: number; ocFetches: number };

export const NORMAL_CAPS: Caps = { locks: 3, baselines: 6, igdbLinks: 30, ocSearches: 10, ocFetches: 80 };
export const BACKLOG_CAPS: Caps = { locks: 25, baselines: 20, igdbLinks: 100, ocSearches: 22, ocFetches: 180 };

/** Between full passes, the hourly job keeps working a backlog in small batches (no OpenCritic: daily quota). */
export const HOURLY_BACKLOG = { locks: 6, baselines: 3 };
