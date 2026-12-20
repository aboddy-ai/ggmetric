import { query } from "./db";
import { snapshotDateKeys } from "./snapshot-link";

export type CalendarGame = {
  slug: string;
  title: string;
  release_date: string | null;
  release_window: string | null;
  studio_slug: string;
  studio_name: string;
  phase: string;
  flop_risk: number | null;
  band: string | null;
  outcome_band: string | null;
};

export async function listCalendar(): Promise<CalendarGame[]> {
  return query<CalendarGame>(
    `SELECT g.slug, g.title, g.release_date::text, g.release_window,
            s.slug AS studio_slug, s.name AS studio_name, g.phase,
            latest.flop_risk, latest.band, locked.outcome_band
     FROM (SELECT * FROM games WHERE NOT is_dlc) g
     JOIN studios s ON s.id = g.studio_id
     LEFT JOIN LATERAL (
       SELECT snap.flop_risk::float8 AS flop_risk, snap.band
       FROM score_snapshots snap
       WHERE snap.game_id = g.id AND snap.flop_risk IS NOT NULL
       ORDER BY snap.created_at DESC LIMIT 1
     ) latest ON true
     LEFT JOIN LATERAL (
       SELECT snap.band AS outcome_band
       FROM score_snapshots snap
       WHERE snap.game_id = g.id AND snap.kind = 'lock'
       ORDER BY snap.created_at DESC LIMIT 1
     ) locked ON true
     ORDER BY g.release_date NULLS LAST, g.title`,
  );
}

export type DelayRow = {
  id: string;
  date: string | null;
  date_precision: string;
  headline: string;
  game_slug: string | null;
  game_title: string | null;
  studio_slug: string | null;
  studio_name: string | null;
};

export type PersonNote = {
  slug: string;
  name: string;
  bio: string | null;
  bio_url: string | null;
  bio_outlet: string | null;
  nationality: string | null;
  born_year: number | null;
  researched_at: string | null;
  roles: {
    title: string;
    /** Employer we don't track as a studio. */
    company: string | null;
    start_date: string | null;
    end_date: string | null;
    studio_slug: string | null;
    studio_name: string | null;
    game_slug: string | null;
    game_title: string | null;
  }[];
  events: {
    id: string;
    type: string;
    date: string | null;
    date_precision: string;
    headline: string;
    game_slug: string | null;
    game_title: string | null;
    studio_slug: string | null;
    studio_name: string | null;
  }[];
};

export async function getPersonNote(slug: string): Promise<PersonNote | null> {
  // to_jsonb: the research columns are added by the ingest; reading them this way never breaks before they exist.
  const people = await query<
    Omit<PersonNote, "roles" | "events" | "born_year"> & { born_year: string | null }
  >(
    `SELECT p.slug, p.name,
            to_jsonb(p) ->> 'bio' AS bio,
            to_jsonb(p) ->> 'nationality' AS nationality,
            to_jsonb(p) ->> 'born_year' AS born_year,
            to_jsonb(p) ->> 'researched_at' AS researched_at,
            src.url AS bio_url, src.outlet AS bio_outlet
     FROM people p
     LEFT JOIN sources src ON src.id::text = to_jsonb(p) ->> 'bio_source_id'
     WHERE p.slug = $1`,
    [slug],
  );
  const row = people[0];
  if (!row) return null;
  const person = {
    ...row,
    born_year: row.born_year ? Number(row.born_year) : null,
  };
  const roles = await query<PersonNote["roles"][number]>(
    `SELECT r.title, to_jsonb(r) ->> 'company' AS company, r.start_date::text, r.end_date::text,
            s.slug AS studio_slug, s.name AS studio_name,
            g.slug AS game_slug, g.title AS game_title
     FROM roles r
     JOIN people pe ON pe.id = r.person_id
     LEFT JOIN studios s ON s.id = r.studio_id
     LEFT JOIN games g ON g.id = r.game_id
     WHERE pe.slug = $1
     ORDER BY (r.end_date IS NULL AND r.start_date IS NOT NULL) DESC, r.start_date DESC NULLS LAST, r.title, g.title NULLS LAST`,
    [slug],
  );
  const events = await query<PersonNote["events"][number]>(
    `SELECT e.id, e.type, e.date::text, e.date_precision, e.headline,
            g.slug AS game_slug, g.title AS game_title,
            s.slug AS studio_slug, s.name AS studio_name
     FROM events e
     JOIN people pe ON pe.id = ANY (e.person_ids)
     LEFT JOIN games g ON g.id = e.game_id
     LEFT JOIN studios s ON s.id = e.studio_id
     WHERE pe.slug = $1 AND e.status = 'confirmed'
     ORDER BY e.date NULLS LAST, e.headline`,
    [slug],
  );
  return { ...person, roles, events };
}

export type PublisherNote = {
  slug: string;
  name: string;
  studios: {
    slug: string;
    name: string;
    location: string | null;
    founded: string | null;
  }[];
  ownership: {
    slug: string;
    name: string;
    start_date: string | null;
    end_date: string | null;
  }[];
  games: CalendarGame[];
  /** Newest games made by the studios it owns (for the description when it published none itself). */
  studioGames: { title: string }[];
};

export async function getPublisherNote(
  slug: string,
): Promise<PublisherNote | null> {
  const publishers = await query<{ slug: string; name: string }>(
    `SELECT slug, name FROM publishers WHERE slug = $1`,
    [slug],
  );
  const publisher = publishers[0];
  if (!publisher) return null;
  const studios = await query<PublisherNote["studios"][number]>(
    `SELECT s.slug, s.name, s.location, s.founded::text
     FROM studios s
     JOIN publishers p ON p.id = s.current_owner_id
     WHERE p.slug = $1
     ORDER BY s.name`,
    [slug],
  );
  const ownership = await query<PublisherNote["ownership"][number]>(
    `SELECT s.slug, s.name, o.start_date::text, o.end_date::text
     FROM studio_ownership o
     JOIN studios s ON s.id = o.studio_id
     JOIN publishers p ON p.id = o.publisher_id
     WHERE p.slug = $1
     ORDER BY o.start_date NULLS LAST, s.name`,
    [slug],
  );
  const games = await query<CalendarGame>(
    `SELECT g.slug, g.title, g.release_date::text, g.release_window,
            s.slug AS studio_slug, s.name AS studio_name
     FROM (SELECT * FROM games WHERE NOT is_dlc) g
     JOIN studios s ON s.id = g.studio_id
     JOIN publishers p ON p.id = g.publisher_id
     WHERE p.slug = $1
     ORDER BY g.release_date NULLS LAST, g.title`,
    [slug],
  );
  const studioGames = await query<{ title: string }>(
    `SELECT g.title
     FROM (SELECT * FROM games WHERE NOT is_dlc) g
     JOIN studios s ON s.id = g.studio_id
     JOIN publishers p ON p.id = s.current_owner_id
     WHERE p.slug = $1 AND g.release_date IS NOT NULL AND g.release_date <= CURRENT_DATE
     ORDER BY g.release_date DESC
     LIMIT 3`,
    [slug],
  );
  return { ...publisher, studios, ownership, games, studioGames };
}

export async function listUnscoredLocked(): Promise<CalendarGame[]> {
  return query<CalendarGame>(
    `SELECT g.slug, g.title, g.release_date::text, g.release_window,
            s.slug AS studio_slug, s.name AS studio_name
     FROM (SELECT * FROM games WHERE NOT is_dlc) g
     JOIN studios s ON s.id = g.studio_id
     WHERE g.phase = 'locked'
       AND NOT EXISTS (
         SELECT 1 FROM score_snapshots snap
         WHERE snap.game_id = g.id AND snap.flop_risk IS NOT NULL
       )
     ORDER BY g.title`,
  );
}

export async function listDelays(): Promise<DelayRow[]> {
  return query<DelayRow>(
    `SELECT e.id, e.date::text, e.date_precision, e.headline,
            g.slug AS game_slug, g.title AS game_title,
            s.slug AS studio_slug, s.name AS studio_name
     FROM events e
     LEFT JOIN games g ON g.id = e.game_id
     LEFT JOIN studios s ON s.id = e.studio_id
     WHERE e.type = 'delay' AND e.status = 'confirmed'
     ORDER BY e.date NULLS LAST, e.headline`,
  );
}

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const STORE_HOST = `substring(src.url from '^https?://([^/]+)') ~* '^(store\\.steampowered\\.com|store\\.playstation\\.com|(www\\.)?xbox\\.com|store\\.epicgames\\.com|(www\\.)?gog\\.com|(www\\.)?nintendo\\.com)$'`;

export type StoreLink = { id: string; url: string; label: string };
export type ViewerCount = { metric: string; value: number };

export async function listStoreLinks(gameId: string): Promise<StoreLink[]> {
  if (!UUID.test(gameId)) return [];
  return query<StoreLink>(
    `SELECT DISTINCT src.id, src.url, COALESCE(src.title, src.outlet, src.url) AS label
     FROM sources src
     WHERE src.url IS NOT NULL
       AND ${STORE_HOST}
       AND (
         EXISTS (
           SELECT 1 FROM event_sources es
           JOIN events e ON e.id = es.event_id
           WHERE es.source_id = src.id AND e.game_id = $1
         )
         OR EXISTS (
           SELECT 1 FROM metrics m WHERE m.source_id = src.id AND m.game_id = $1
         )
         OR EXISTS (
           SELECT 1 FROM signal_scores sig
           JOIN score_snapshots snap ON snap.id = sig.snapshot_id
           WHERE snap.game_id = $1 AND src.id = ANY (sig.source_ids)
         )
       )
     ORDER BY label`,
    [gameId],
  );
}

export async function listViewerCounts(gameId: string): Promise<ViewerCount[]> {
  if (!UUID.test(gameId)) return [];
  return query<ViewerCount>(
    `SELECT metric, value::float8 AS value
     FROM metrics
     WHERE game_id = $1 AND metric IN ('twitch_viewers', 'yt_views', 'followers')
     ORDER BY metric`,
    [gameId],
  );
}

export type SnapshotPermalink = {
  slug: string;
  title: string;
  id: string;
  created_at: string;
  kind: string;
  flop_risk: number | null;
  band: string | null;
  change_note: string | null;
  is_official_prediction: boolean;
  release_date: string | null;
  phase: string;
  /** Date permalink, `YYYY-MM-DD` or `YYYY-MM-DD-2` when the day is shared. */
  key: string;
};

export async function getSnapshotPermalink(
  slug: string,
  id: string,
): Promise<SnapshotPermalink | null> {
  const rows = await query<Omit<SnapshotPermalink, "key">>(
    `SELECT g.slug, g.title, s.id, s.created_at::text, s.kind,
            s.flop_risk::float8 AS flop_risk, s.band, s.change_note, s.is_official_prediction,
            g.release_date::text, g.phase
     FROM score_snapshots s
     JOIN games g ON g.id = s.game_id
     WHERE g.slug = $1
     ORDER BY s.created_at, s.id`,
    [slug],
  );
  if (rows.length === 0) return null;
  const keys = snapshotDateKeys(rows.map((row) => row.created_at));
  const index = UUID.test(id)
    ? rows.findIndex((row) => row.id === id)
    : keys.indexOf(id);
  if (index < 0) return null;
  return { ...rows[index], key: keys[index] };
}
