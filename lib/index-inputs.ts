import { query } from "./db";
import { gameIsIndexable } from "./search";
import { personIndexable, publisherIndexable } from "./snippets";

/**
 * One source of truth for "is this page indexed?". Page metadata (robots) and the sitemap both read these
 * queries and run them through the same predicates, so a page can't be noindex while the sitemap lists it.
 * Each query takes an optional slug: one row for a page, every row for the sitemap.
 *
 * Game inputs mirror what the game page counts (lib/queries.ts getGamePage): signals with a value on the
 * shown snapshot, confirmed highlights tied to the game, and unique sources across those signals, the game's
 * and studio-wide events, and metrics.
 */
const GAME_INDEX_SQL = `
WITH g AS (
  SELECT id, slug, studio_id, phase FROM games
  WHERE NOT is_dlc AND ($1::text IS NULL OR slug = $1)
),
shown AS (
  SELECT g.id AS game_id,
    CASE WHEN g.phase = 'locked' OR EXISTS (SELECT 1 FROM score_snapshots s WHERE s.game_id = g.id AND s.kind = 'lock')
      THEN (SELECT s.id FROM score_snapshots s WHERE s.game_id = g.id AND s.is_official_prediction ORDER BY s.created_at DESC, s.kind DESC LIMIT 1)
      ELSE COALESCE(
        (SELECT s.id FROM score_snapshots s WHERE s.game_id = g.id AND s.flop_risk IS NOT NULL ORDER BY s.created_at DESC, s.kind DESC LIMIT 1),
        (SELECT s.id FROM score_snapshots s WHERE s.game_id = g.id AND s.is_official_prediction ORDER BY s.created_at DESC, s.kind DESC LIMIT 1))
    END AS snapshot_id
  FROM g
),
sig AS (
  SELECT sn.game_id, ss.value, ss.source_ids
  FROM signal_scores ss
  JOIN score_snapshots sn ON sn.id = ss.snapshot_id
  JOIN shown ON shown.game_id = sn.game_id
  WHERE shown.snapshot_id IS NULL OR ss.snapshot_id = shown.snapshot_id
)
SELECT g.slug,
  (SELECT count(*) FROM sig WHERE sig.game_id = g.id AND sig.value IS NOT NULL)::int AS signals,
  (SELECT count(*) FROM events e WHERE e.game_id = g.id AND e.status = 'confirmed')::int AS highlights,
  (SELECT count(DISTINCT src.id) FROM (
     SELECT unnest(sig.source_ids) AS sid FROM sig WHERE sig.game_id = g.id
     UNION ALL
     SELECT es.source_id FROM event_sources es JOIN events e ON e.id = es.event_id
       WHERE e.game_id = g.id OR (e.studio_id = g.studio_id AND e.game_id IS NULL)
     UNION ALL
     SELECT m.source_id FROM metrics m WHERE m.game_id = g.id AND m.source_id IS NOT NULL
   ) u JOIN sources src ON src.id = u.sid)::int AS sources
FROM g`;

const PERSON_INDEX_SQL = `
SELECT pe.slug,
  length(coalesce(pe.bio, ''))::int AS bio_length,
  (SELECT count(*) FROM roles r WHERE r.person_id = pe.id)::int AS roles,
  (SELECT count(*) FROM roles r WHERE r.person_id = pe.id AND r.game_id IS NOT NULL)::int AS role_games,
  (SELECT count(*) FROM events e WHERE pe.id = ANY (e.person_ids) AND e.status = 'confirmed')::int AS events
FROM people pe
WHERE $1::text IS NULL OR pe.slug = $1`;

// Same studio list the publisher page shows: studios it currently owns (not past ownership).
const PUBLISHER_INDEX_SQL = `
SELECT p.slug, (SELECT count(*) FROM studios s WHERE s.current_owner_id = p.id)::int AS studios
FROM publishers p
WHERE $1::text IS NULL OR p.slug = $1`;

type GameRow = {
  slug: string;
  signals: number;
  highlights: number;
  sources: number;
};
type PersonRow = {
  slug: string;
  bio_length: number;
  roles: number;
  role_games: number;
  events: number;
};
type PublisherRow = { slug: string; studios: number };

async function gameRows(slug: string | null): Promise<GameRow[]> {
  return query<GameRow>(GAME_INDEX_SQL, [slug]);
}
async function personRows(slug: string | null): Promise<PersonRow[]> {
  return query<PersonRow>(PERSON_INDEX_SQL, [slug]);
}
async function publisherRows(slug: string | null): Promise<PublisherRow[]> {
  return query<PublisherRow>(PUBLISHER_INDEX_SQL, [slug]);
}

const gameOk = (row: GameRow) => gameIsIndexable(row);
const personOk = (row: PersonRow) =>
  personIndexable({
    roles: row.roles,
    roleGames: row.role_games,
    events: row.events,
    bioLength: row.bio_length,
  });
const publisherOk = (row: PublisherRow) =>
  publisherIndexable({ studios: row.studios });

export async function gameIndexable(slug: string): Promise<boolean> {
  const [row] = await gameRows(slug);
  return row ? gameOk(row) : false;
}
export async function personPageIndexable(slug: string): Promise<boolean> {
  const [row] = await personRows(slug);
  return row ? personOk(row) : false;
}
export async function publisherPageIndexable(slug: string): Promise<boolean> {
  const [row] = await publisherRows(slug);
  return row ? publisherOk(row) : false;
}

/** Every indexable game, person and publisher slug, for the sitemap. */
export async function indexableSlugs(): Promise<{
  games: Set<string>;
  people: Set<string>;
  publishers: Set<string>;
}> {
  const [games, people, publishers] = await Promise.all([
    gameRows(null),
    personRows(null),
    publisherRows(null),
  ]);
  return {
    games: new Set(games.filter(gameOk).map((row) => row.slug)),
    people: new Set(people.filter(personOk).map((row) => row.slug)),
    publishers: new Set(publishers.filter(publisherOk).map((row) => row.slug)),
  };
}
