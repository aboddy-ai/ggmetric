import type { QueryResult, QueryResultRow } from "pg";
import {
  PEOPLE_FROM_STUDIOS,
  PERSON_MERGES,
  PUBLISHER_MERGES,
  STUDIO_MERGES,
  type PersonFromStudio,
  type PersonMerge,
  type PublisherMerge,
  type StudioMerge,
} from "../content/entity-fixes";

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ) => Promise<QueryResult<T>>;
};

export type EntityFixSummary = {
  studios: string[];
  publishers: string[];
  people: string[];
  releaseWindows: number;
  kaiCenatRole: boolean;
};

async function studioId(db: Db, slug: string): Promise<string | null> {
  const row = (
    await db.query<{ id: string }>("SELECT id::text AS id FROM studios WHERE slug = $1", [slug])
  ).rows[0];
  return row?.id ?? null;
}

async function publisherId(db: Db, slug: string): Promise<string | null> {
  const row = (
    await db.query<{ id: string }>("SELECT id::text AS id FROM publishers WHERE slug = $1", [slug])
  ).rows[0];
  return row?.id ?? null;
}

/**
 * Move every FK that points at `from` onto `into`, then retire the empty twin. studio_scores are append-only, so
 * the from-row is closed and slug-suffixed instead of deleted when scores exist.
 */
export async function mergeStudio(db: Db, fix: StudioMerge): Promise<boolean> {
  const fromId = await studioId(db, fix.from);
  const intoId = await studioId(db, fix.into);
  if (!fromId || !intoId || fromId === intoId) return false;

  await db.query("UPDATE games SET studio_id = $1 WHERE studio_id = $2", [intoId, fromId]);
  await db.query("UPDATE events SET studio_id = $1 WHERE studio_id = $2", [intoId, fromId]);
  await db.query("UPDATE roles SET studio_id = $1 WHERE studio_id = $2", [intoId, fromId]);
  await db.query("UPDATE eras SET studio_id = $1 WHERE studio_id = $2", [intoId, fromId]);
  await db.query(
    `UPDATE studio_ownership SET studio_id = $1 WHERE studio_id = $2
     AND NOT EXISTS (
       SELECT 1 FROM studio_ownership o
       WHERE o.studio_id = $1 AND o.publisher_id = studio_ownership.publisher_id
         AND o.start_date IS NOT DISTINCT FROM studio_ownership.start_date
     )`,
    [intoId, fromId],
  );
  await db.query("DELETE FROM studio_ownership WHERE studio_id = $1", [fromId]);
  await db.query("UPDATE studio_headcount SET studio_id = $1 WHERE studio_id = $2", [intoId, fromId]).catch(
    () => undefined,
  );
  await db
    .query("UPDATE studio_research SET studio_id = $1 WHERE studio_id = $2", [intoId, fromId])
    .catch(() => undefined);
  await db
    .query(
      `UPDATE fact_reviews SET studio_id = $1 WHERE studio_id = $2
       AND NOT EXISTS (SELECT 1 FROM fact_reviews f WHERE f.studio_id = $1 AND f.id = fact_reviews.id)`,
      [intoId, fromId],
    )
    .catch(() => undefined);
  await db
    .query("UPDATE breakouts SET studio_id = $1 WHERE studio_id = $2", [intoId, fromId])
    .catch(() => undefined);
  await db.query(
    "UPDATE badges SET entity_id = $1 WHERE entity_type = 'studio' AND entity_id = $2",
    [intoId, fromId],
  );
  await db.query("UPDATE articles SET studio_id = $1 WHERE studio_id = $2", [intoId, fromId]).catch(() => undefined);

  // Carry over missing profile fields.
  await db.query(
    `UPDATE studios AS keep SET
       location = COALESCE(keep.location, twin.location),
       founded = COALESCE(keep.founded, twin.founded),
       igdb_id = COALESCE(keep.igdb_id, twin.igdb_id),
       logo_url = COALESCE(keep.logo_url, twin.logo_url),
       current_owner_id = COALESCE(keep.current_owner_id, twin.current_owner_id)
     FROM studios twin
     WHERE keep.id = $1 AND twin.id = $2`,
    [intoId, fromId],
  );

  const scores = (
    await db.query<{ n: number }>("SELECT count(*)::int AS n FROM studio_scores WHERE studio_id = $1", [
      fromId,
    ])
  ).rows[0]?.n;
  if (scores && scores > 0) {
    await db.query(
      `UPDATE studios SET slug = $2, name = name || ' (merged)', closed = COALESCE(closed, CURRENT_DATE)
       WHERE id = $1`,
      [fromId, `${fix.from}-merged`],
    );
  } else {
    await db.query("DELETE FROM studios WHERE id = $1", [fromId]);
  }
  return true;
}

export async function mergePublisher(db: Db, fix: PublisherMerge): Promise<boolean> {
  const fromId = await publisherId(db, fix.from);
  const intoId = await publisherId(db, fix.into);
  if (!fromId || !intoId || fromId === intoId) return false;

  await db.query("UPDATE studios SET current_owner_id = $1 WHERE current_owner_id = $2", [intoId, fromId]);
  await db.query("UPDATE games SET publisher_id = $1 WHERE publisher_id = $2", [intoId, fromId]);
  await db.query(
    `UPDATE studio_ownership SET publisher_id = $1 WHERE publisher_id = $2
     AND NOT EXISTS (
       SELECT 1 FROM studio_ownership o
       WHERE o.publisher_id = $1 AND o.studio_id = studio_ownership.studio_id
         AND o.start_date IS NOT DISTINCT FROM studio_ownership.start_date
     )`,
    [intoId, fromId],
  );
  await db.query("DELETE FROM studio_ownership WHERE publisher_id = $1", [fromId]);
  await db.query("DELETE FROM publishers WHERE id = $1", [fromId]);

  if (fix.rename) {
    const taken = await publisherId(db, fix.rename.slug);
    if (taken && taken !== intoId) return true;
    await db.query("UPDATE publishers SET slug = $2, name = $3 WHERE id = $1", [
      intoId,
      fix.rename.slug,
      fix.rename.name,
    ]);
  }
  return true;
}

export async function filePersonFromStudio(db: Db, fix: PersonFromStudio): Promise<boolean> {
  const studio = (
    await db.query<{ id: string; name: string }>(
      "SELECT id::text AS id, name FROM studios WHERE slug = $1",
      [fix.studioSlug],
    )
  ).rows[0];
  if (!studio) return false;

  let person = (
    await db.query<{ id: string }>("SELECT id::text AS id FROM people WHERE slug = $1", [fix.personSlug])
  ).rows[0];
  if (!person) {
    person = (
      await db.query<{ id: string }>(
        "INSERT INTO people (slug, name) VALUES ($1, $2) RETURNING id::text AS id",
        [fix.personSlug, fix.personName],
      )
    ).rows[0];
  }

  const games = (
    await db.query<{ id: string }>("SELECT id::text AS id FROM games WHERE studio_id = $1 AND NOT is_dlc", [
      studio.id,
    ])
  ).rows;

  for (const game of games) {
    await db.query(
      `INSERT INTO roles (person_id, studio_id, game_id, title)
       SELECT $1, $2, $3, $4
       WHERE NOT EXISTS (
         SELECT 1 FROM roles r
         WHERE r.person_id = $1 AND r.game_id = $3 AND lower(r.title) = lower($4)
       )`,
      [person.id, studio.id, game.id, fix.roleTitle],
    );
  }

  // Studio-level credit so the person page isn't empty before game roles land.
  await db.query(
    `INSERT INTO roles (person_id, studio_id, title)
     SELECT $1, $2, $3
     WHERE NOT EXISTS (
       SELECT 1 FROM roles r
       WHERE r.person_id = $1 AND r.studio_id = $2 AND r.game_id IS NULL AND lower(r.title) = lower($3)
     )`,
    [person.id, studio.id, fix.roleTitle],
  );
  return true;
}

/** Wyld Games stays the studio; Kai Cenat is the person. Ensure the role link exists. */
export async function ensureKaiCenatRole(db: Db): Promise<boolean> {
  const person = (
    await db.query<{ id: string }>("SELECT id::text AS id FROM people WHERE slug = 'kai-cenat'")
  ).rows[0];
  const studio = (
    await db.query<{ id: string }>("SELECT id::text AS id FROM studios WHERE slug = 'wyld-games'")
  ).rows[0];
  const game = (
    await db.query<{ id: string }>("SELECT id::text AS id FROM games WHERE slug = 'escaping-agent'")
  ).rows[0];
  if (!person || !studio) return false;

  await db.query(
    `INSERT INTO roles (person_id, studio_id, game_id, title)
     SELECT $1, $2, $3, 'Creator'
     WHERE $3::uuid IS NOT NULL AND NOT EXISTS (
       SELECT 1 FROM roles r WHERE r.person_id = $1 AND r.game_id = $3
     )`,
    [person.id, studio.id, game?.id ?? null],
  );
  await db.query(
    `INSERT INTO roles (person_id, studio_id, title)
     SELECT $1, $2, 'Creator'
     WHERE NOT EXISTS (
       SELECT 1 FROM roles r
       WHERE r.person_id = $1 AND r.studio_id = $2 AND r.game_id IS NULL
     )`,
    [person.id, studio.id],
  );
  return true;
}

/** Cards were printing release_window='TBA' even when release_date was set. */
export async function clearStaleTbaWindows(db: Db): Promise<number> {
  const result = await db.query(
    `UPDATE games SET release_window = NULL
     WHERE release_date IS NOT NULL AND release_window IS NOT NULL
       AND lower(release_window) IN ('tba', 'to be announced', 'tbd')`,
  );
  return result.rowCount ?? 0;
}

async function personIdBySlug(db: Db, slug: string): Promise<string | null> {
  const row = (
    await db.query<{ id: string }>("SELECT id::text AS id FROM people WHERE slug = $1", [slug])
  ).rows[0];
  return row?.id ?? null;
}

/** Move roles onto the kept person, point event credits at them, then retire the twin. */
export async function mergePerson(db: Db, fix: PersonMerge): Promise<boolean> {
  const fromId = await personIdBySlug(db, fix.from);
  const intoId = await personIdBySlug(db, fix.into);
  if (!fromId || !intoId || fromId === intoId) return false;

  await db.query("UPDATE roles SET person_id = $1 WHERE person_id = $2", [intoId, fromId]);
  await db.query(
    `UPDATE events SET person_ids = array_replace(person_ids, $2::uuid, $1::uuid)
     WHERE $2::uuid = ANY(person_ids)`,
    [intoId, fromId],
  );
  await db.query(
    `UPDATE people AS keep SET
       name = $3,
       bio = COALESCE(keep.bio, twin.bio),
       bio_source_id = COALESCE(keep.bio_source_id, twin.bio_source_id),
       nationality = COALESCE(keep.nationality, twin.nationality),
       born_year = COALESCE(keep.born_year, twin.born_year)
     FROM people twin
     WHERE keep.id = $1 AND twin.id = $2`,
    [intoId, fromId, fix.name],
  );
  await db.query("DELETE FROM people WHERE id = $1", [fromId]);
  return true;
}

export async function applyEntityFixes(db: Db): Promise<EntityFixSummary> {
  const summary: EntityFixSummary = {
    studios: [],
    publishers: [],
    people: [],
    releaseWindows: 0,
    kaiCenatRole: false,
  };

  for (const fix of STUDIO_MERGES) {
    if (await mergeStudio(db, fix)) summary.studios.push(`${fix.from}→${fix.into}`);
  }
  for (const fix of PUBLISHER_MERGES) {
    if (await mergePublisher(db, fix)) {
      const label = fix.rename ? `${fix.from}→${fix.rename.slug}` : `${fix.from}→${fix.into}`;
      summary.publishers.push(label);
    }
  }
  for (const fix of PEOPLE_FROM_STUDIOS) {
    if (await filePersonFromStudio(db, fix)) summary.people.push(fix.personSlug);
  }
  for (const fix of PERSON_MERGES) {
    if (await mergePerson(db, fix)) summary.people.push(`${fix.from}→${fix.into}`);
  }
  summary.kaiCenatRole = await ensureKaiCenatRole(db);
  summary.releaseWindows = await clearStaleTbaWindows(db);
  return summary;
}
