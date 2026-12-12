import { query } from "./db";

export type SitemapRow = { path: string; updated: string | null };

/**
 * Every public page worth crawling. Game pages with no score, no news, and no sources are left out,
 * matching the noindex rule on the page itself (gameIsIndexable).
 */
export async function listSitemapRows(): Promise<SitemapRow[]> {
  const [games, studios, publishers, people] = await Promise.all([
    query<{ slug: string; updated: string | null }>(
      `SELECT g.slug, GREATEST(MAX(s.created_at), MAX(e.date::timestamptz))::text AS updated
       FROM (SELECT * FROM games WHERE NOT is_dlc) g
       LEFT JOIN score_snapshots s ON s.game_id = g.id
       LEFT JOIN events e ON e.game_id = g.id AND e.status = 'confirmed'
       GROUP BY g.id, g.slug
       HAVING COUNT(DISTINCT s.id) > 0 OR COUNT(DISTINCT e.id) >= 3`,
    ),
    query<{ slug: string; updated: string | null }>(
      `SELECT st.slug, MAX(e.date)::text AS updated FROM studios st
       LEFT JOIN events e ON e.studio_id = st.id GROUP BY st.id, st.slug`,
    ),
    // Same rules as publisherIndexable / personIndexable in lib/snippets.ts: thin pages stay out.
    query<{ slug: string }>(
      `SELECT p.slug FROM publishers p
       WHERE EXISTS (SELECT 1 FROM studios s WHERE s.current_owner_id = p.id)
          OR EXISTS (SELECT 1 FROM studio_ownership o WHERE o.publisher_id = p.id)`,
    ),
    query<{ slug: string }>(
      `SELECT pe.slug FROM people pe
       WHERE EXISTS (SELECT 1 FROM events e WHERE pe.id = ANY (e.person_ids) AND e.status = 'confirmed')
          OR (SELECT count(*) FROM roles r WHERE r.person_id = pe.id) >= 2
          OR EXISTS (SELECT 1 FROM roles r WHERE r.person_id = pe.id AND r.game_id IS NOT NULL)`,
    ),
  ]);
  return [
    ...games.map((row) => ({
      path: `/games/${row.slug}`,
      updated: row.updated,
    })),
    ...studios.map((row) => ({
      path: `/studios/${row.slug}`,
      updated: row.updated,
    })),
    ...publishers.map((row) => ({
      path: `/publishers/${row.slug}`,
      updated: null,
    })),
    ...people.map((row) => ({ path: `/people/${row.slug}`, updated: null })),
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
