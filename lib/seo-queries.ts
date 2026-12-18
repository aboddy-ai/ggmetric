import { STUDIO_TO_PERSON } from "@/content/entity-fixes";
import { query } from "./db";
import { indexableSlugs } from "./index-inputs";
import { LEGACY_PUBLISHER_SLUGS, LEGACY_STUDIO_SLUGS } from "./snapshot-link";

export type SitemapRow = { path: string; updated: string | null };

const HIDDEN_STUDIO_SLUGS = new Set([
  ...Object.keys(STUDIO_TO_PERSON),
  ...Object.keys(LEGACY_STUDIO_SLUGS),
]);
const HIDDEN_PUBLISHER_SLUGS = new Set(Object.keys(LEGACY_PUBLISHER_SLUGS));

/**
 * Every public page worth crawling: exactly the pages whose robots tag says index (lib/index-inputs.ts).
 */
export async function listSitemapRows(): Promise<SitemapRow[]> {
  const [games, studios, people, publishers, indexable] = await Promise.all([
    query<{ slug: string; updated: string | null }>(
      `SELECT g.slug, GREATEST(MAX(s.created_at), MAX(e.date::timestamptz))::text AS updated
       FROM (SELECT * FROM games WHERE NOT is_dlc) g
       LEFT JOIN score_snapshots s ON s.game_id = g.id
       LEFT JOIN events e ON e.game_id = g.id AND e.status = 'confirmed'
       GROUP BY g.id, g.slug`,
    ),
    query<{ slug: string; updated: string | null }>(
      `SELECT st.slug, MAX(e.date)::text AS updated FROM studios st
       LEFT JOIN events e ON e.studio_id = st.id GROUP BY st.id, st.slug`,
    ),
    query<{ slug: string }>(`SELECT slug FROM people`),
    query<{ slug: string }>(`SELECT slug FROM publishers`),
    indexableSlugs(),
  ]);
  // Only pages whose own robots tag says index (same inputs and rules as the page metadata).
  return [
    ...games
      .filter((row) => indexable.games.has(row.slug))
      .map((row) => ({ path: `/games/${row.slug}`, updated: row.updated })),
    ...studios
      .filter((row) => !HIDDEN_STUDIO_SLUGS.has(row.slug))
      .map((row) => ({
        path: `/studios/${row.slug}`,
        updated: row.updated,
      })),
    ...publishers
      .filter(
        (row) =>
          indexable.publishers.has(row.slug) && !HIDDEN_PUBLISHER_SLUGS.has(row.slug),
      )
      .map((row) => ({ path: `/publishers/${row.slug}`, updated: null })),
    ...people
      .filter((row) => indexable.people.has(row.slug))
      .map((row) => ({ path: `/people/${row.slug}`, updated: null })),
  ];
}

export type ScoreMove = {
  slug: string;
  title: string;
  studio: string;
  key: string;
  createdAt: string;
  flopRisk: number;
  band: string | null;
  delta: number | null;
  note: string | null;
  kind: string;
};

/**
 * Score entries with their change from the entry before, newest first. `key` is the snapshot permalink key
 * (YYYY-MM-DD, or YYYY-MM-DD-2 for a second entry that day), so every row links to a dated receipt.
 */
export async function listScoreMoves(input: {
  days: number;
  minDelta: number;
  limit: number;
}): Promise<ScoreMove[]> {
  const rows = await query<{
    slug: string;
    title: string;
    studio: string;
    day: string;
    nth: number;
    created_at: string;
    flop_risk: number;
    band: string | null;
    delta: number | null;
    change_note: string | null;
    kind: string;
  }>(
    `WITH ordered AS (
       SELECT g.slug, g.title, st.name AS studio, s.kind,
              s.created_at, s.flop_risk::float8 AS flop_risk, s.band, s.change_note,
              to_char(s.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day,
              row_number() OVER (
                PARTITION BY g.id, (s.created_at AT TIME ZONE 'UTC')::date ORDER BY s.created_at, s.id
              ) AS nth,
              s.flop_risk::float8 - lag(s.flop_risk::float8) OVER (
                PARTITION BY g.id ORDER BY s.created_at, s.id
              ) AS delta
       FROM score_snapshots s
       JOIN games g ON g.id = s.game_id
       JOIN studios st ON st.id = g.studio_id
       WHERE s.flop_risk IS NOT NULL
     )
     SELECT slug, title, studio, day, nth::int, created_at::text, flop_risk, band, delta::float8, change_note, kind
     FROM ordered
     WHERE created_at > now() - make_interval(days => $1)
       AND ($2 = 0 OR abs(COALESCE(delta, 0)) >= $2)
     ORDER BY created_at DESC
     LIMIT $3`,
    [input.days, input.minDelta, input.limit],
  );
  return rows.map((row) => ({
    slug: row.slug,
    title: row.title,
    studio: row.studio,
    key: row.nth === 1 ? row.day : `${row.day}-${row.nth}`,
    createdAt: row.created_at,
    flopRisk: Math.round(row.flop_risk),
    band: row.band,
    delta: row.delta == null ? null : Math.round(row.delta),
    note: row.change_note,
    kind: row.kind,
  }));
}

export type LiveCall = {
  slug: string;
  title: string;
  studio: string;
  calledAt: string;
  releaseDate: string;
  flopRisk: number;
  calledBand: string;
  outcome: string;
};

/**
 * Real receipts: locked games whose call was on file before release day. Case-file games scored after the
 * fact are left out, so nothing here is hindsight.
 */
export async function listLiveCalls(): Promise<LiveCall[]> {
  const rows = await query<{
    slug: string;
    title: string;
    studio: string;
    called_at: string;
    release_date: string;
    flop_risk: number;
    called_band: string;
    outcome: string;
  }>(
    `SELECT g.slug, g.title, st.name AS studio, call.created_at::text AS called_at, g.release_date::text,
            call.flop_risk::float8 AS flop_risk, call.band AS called_band, lock.band AS outcome
     FROM (SELECT * FROM games WHERE NOT is_dlc) g
     JOIN studios st ON st.id = g.studio_id
     JOIN LATERAL (
       SELECT band FROM score_snapshots WHERE game_id = g.id AND kind = 'lock' AND band IS NOT NULL
       ORDER BY created_at DESC LIMIT 1
     ) lock ON true
     JOIN LATERAL (
       SELECT created_at, flop_risk, band FROM score_snapshots
       WHERE game_id = g.id AND is_official_prediction AND flop_risk IS NOT NULL
         AND created_at < g.release_date
       ORDER BY created_at DESC LIMIT 1
     ) call ON true
     WHERE g.release_date IS NOT NULL
     ORDER BY g.release_date DESC`,
  );
  return rows.map((row) => ({
    slug: row.slug,
    title: row.title,
    studio: row.studio,
    calledAt: row.called_at,
    releaseDate: row.release_date,
    flopRisk: Math.round(row.flop_risk),
    calledBand: row.called_band,
    outcome: row.outcome,
  }));
}
