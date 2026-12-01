import type { QueryResult, QueryResultRow } from "pg";

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ) => Promise<QueryResult<T>>;
};

export const ENSURE_INGEST_RUNS = `
CREATE TABLE IF NOT EXISTS ingest_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  finished_at timestamptz NOT NULL,
  window_since date NOT NULL,
  window_until date NOT NULL,
  feeds_returned integer NOT NULL,
  headlines_read integer NOT NULL,
  events_kept integer NOT NULL,
  events_unconfirmed integer NOT NULL,
  scores_moved integer NOT NULL,
  corrections integer NOT NULL
)`;

export type RunSummaryInput = {
  window: { since: string; until: string };
  feeds: { ok: boolean }[];
  fetchedItems: number;
  events: { status: string }[];
  inserted: number;
  snapshots: { written: boolean }[];
};

/** Counts a finished pass may publish. Feed addresses and errors stay out. */
export type RunSummary = {
  windowSince: string;
  windowUntil: string;
  feedsReturned: number;
  headlinesRead: number;
  eventsKept: number;
  eventsUnconfirmed: number;
  scoresMoved: number;
  corrections: number;
};

export function summarizeRun(result: RunSummaryInput, corrections = 0): RunSummary {
  return {
    windowSince: result.window.since,
    windowUntil: result.window.until,
    feedsReturned: result.feeds.filter((feed) => feed.ok).length,
    headlinesRead: result.fetchedItems,
    eventsKept: result.inserted,
    eventsUnconfirmed: result.events.filter((event) => event.status === "unconfirmed").length,
    scoresMoved: result.snapshots.filter((row) => row.written).length,
    corrections,
  };
}

export async function ensureIngestRuns(client: Db): Promise<void> {
  await client.query(ENSURE_INGEST_RUNS);
}

export async function saveIngestRun(client: Db, summary: RunSummary, finishedAt: Date = new Date()): Promise<void> {
  await client.query(
    `INSERT INTO ingest_runs (
       finished_at, window_since, window_until, feeds_returned, headlines_read,
       events_kept, events_unconfirmed, scores_moved, corrections
     )
     SELECT $1, $2, $3, $4, $5, $6, $7, $8, $9
     WHERE NOT EXISTS (
       SELECT 1 FROM ingest_runs
       WHERE window_since = $2::date
         AND window_until = $3::date
         AND feeds_returned = $4
         AND headlines_read = $5
         AND events_kept = $6
         AND events_unconfirmed = $7
         AND scores_moved = $8
         AND corrections = $9
     )`,
    [
      finishedAt,
      summary.windowSince,
      summary.windowUntil,
      summary.feedsReturned,
      summary.headlinesRead,
      summary.eventsKept,
      summary.eventsUnconfirmed,
      summary.scoresMoved,
      summary.corrections,
    ],
  );
}
