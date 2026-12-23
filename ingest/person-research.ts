import type { QueryResult, QueryResultRow } from "pg";
import { askClaude, normUrl, sourceId } from "./deep-research";

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

/**
 * People research: the people pages Google sends searchers to ("mike laidlaw", "rockstar games ceo") had a name and
 * one old role. This fills in who they are now: a short bio, current role, nationality, birth year and career history.
 *
 * Same rule as studio research: every fact must cite a page the web search actually returned, or it is dropped.
 * Bios are written in our own words, never copied. Facts only, no private details (no family, address or health).
 */

export const ENSURE_PERSON_RESEARCH = [
  `ALTER TABLE people ADD COLUMN IF NOT EXISTS bio text`,
  `ALTER TABLE people ADD COLUMN IF NOT EXISTS bio_source_id uuid REFERENCES sources (id)`,
  `ALTER TABLE people ADD COLUMN IF NOT EXISTS nationality text`,
  `ALTER TABLE people ADD COLUMN IF NOT EXISTS born_year integer`,
  `ALTER TABLE people ADD COLUMN IF NOT EXISTS researched_at timestamptz`,
  `ALTER TABLE people ADD COLUMN IF NOT EXISTS research_tried_at timestamptz`,
  `ALTER TABLE people ADD COLUMN IF NOT EXISTS research_note text`,
  // An employer we don't track as a studio (a publisher, a platform holder, a new indie): kept as text on the role.
  `ALTER TABLE roles ADD COLUMN IF NOT EXISTS company text`,
];

/**
 * People Search Console showed getting impressions (Dec 2026), researched first. After them: people tied to studios
 * with an upcoming game, then everyone else with the most roles on file.
 */
export const SEARCH_PRIORITY = [
  "mike-laidlaw", "james-ohlen", "tomonobu-itagaki", "brian-horton", "rob-nelson", "rod-fergusson", "rob-pardo",
  "kenzo-tsujimoto", "casey-hudson", "gary-foreman", "aaron-garbut", "sam-houser", "jason-west", "rupert-humphries",
  "steve-sinclair", "terry-donovan", "junya-ishizaki", "changhan-kim", "rebecca-ford", "christian-cantamessa",
  "andrey-pryakhin", "dan-houser", "leslie-benzies", "drew-karpyshyn", "chad-robertson",
];

/** Researched people are looked at again after this long: careers move. */
export const REFRESH_DAYS = 120;
/** A failed or empty attempt waits this long before another try. */
export const RETRY_DAYS = 7;

export type FoundPerson = {
  bio?: string | null;
  bio_url?: string | null;
  nationality?: string | null;
  nationality_url?: string | null;
  born_year?: number | null;
  born_url?: string | null;
  current?: { title?: string; company?: string; since?: string | null; url?: string } | null;
  roles?: { title?: string; company?: string; start?: string | null; end?: string | null; game?: string | null; url?: string }[];
};

const isDate = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
/** "The Initiative (Xbox Game Studios)" → "The Initiative": the aside is about the owner, not the employer's name. */
export function cleanCompany(company: string): string {
  return company.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
}
const norm = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Bio check: 2-4 sentences, no first person, no hype words. Anything else is dropped rather than shown. */
export function cleanBio(bio: unknown, name: string): string | null {
  if (typeof bio !== "string") return null;
  const text = bio.replace(/\s+/g, " ").trim();
  if (text.length < 60 || text.length > 600) return null;
  if (/\b(I|we|our)\b/.test(text)) return null;
  if (/\b(legendary|visionary|iconic|genius|beloved)\b/i.test(text)) return null;
  const last = name.split(" ").slice(-1)[0];
  if (!text.includes(last)) return null;
  return text;
}

export function cleanYear(year: unknown, today = new Date()): number | null {
  const y = typeof year === "string" ? Number(year) : year;
  if (typeof y !== "number" || !Number.isInteger(y)) return null;
  // Adults in the industry only.
  return y >= 1930 && y <= today.getUTCFullYear() - 18 ? y : null;
}

export type PersonResearchSummary = { researched: string[]; failed: string[]; error?: string };

/** Research up to `count` people, highest priority first. */
export async function runPersonResearch(db: Db, count = 2): Promise<PersonResearchSummary> {
  for (const sql of ENSURE_PERSON_RESEARCH) await db.query(sql);
  // Claim atomically: two overlapping runs never research the same person (that saved roles twice).
  const next = (
    await db.query<{ id: string; slug: string; name: string }>(
      `UPDATE people SET research_tried_at = now()
       WHERE id IN (
         SELECT p.id FROM people p
         WHERE (p.research_tried_at IS NULL OR p.research_tried_at < now() - ($3 || ' days')::interval)
           AND (p.researched_at IS NULL OR p.researched_at < now() - ($4 || ' days')::interval)
         ORDER BY (p.researched_at IS NULL) DESC,
           COALESCE(array_position($1::text[], p.slug), 9999),
           EXISTS (SELECT 1 FROM roles r JOIN games g ON g.studio_id = r.studio_id
                   WHERE r.person_id = p.id AND g.phase IN ('announced','in_development','final_year','launch_window')) DESC,
           (SELECT count(*) FROM roles r WHERE r.person_id = p.id) DESC,
           p.name
         LIMIT $2
         FOR UPDATE SKIP LOCKED)
       RETURNING id, slug, name`,
      [SEARCH_PRIORITY, count, String(RETRY_DAYS), String(REFRESH_DAYS)],
    )
  ).rows;
  const summary: PersonResearchSummary = { researched: [], failed: [] };
  await Promise.all(
    next.map(async (person) => {
      try {
        const added = await researchOne(db, person);
        summary.researched.push(`${person.slug} (${added})`);
      } catch (error) {
        const message = error instanceof Error ? error.message : "failed";
        await db.query("UPDATE people SET research_note = $2 WHERE id = $1", [person.id, message.slice(0, 300)]);
        summary.failed.push(`${person.slug}: ${message.slice(0, 120)}`);
      }
    }),
  );
  return summary;
}

async function researchOne(db: Db, person: { id: string; slug: string; name: string }): Promise<string> {
  const known = (
    await db.query<{ title: string; studio: string | null; company: string | null; start: string | null; end: string | null }>(
      `SELECT r.title, s.name AS studio, to_jsonb(r) ->> 'company' AS company, r.start_date::text AS start, r.end_date::text AS end
       FROM roles r LEFT JOIN studios s ON s.id = r.studio_id WHERE r.person_id = $1`,
      [person.id],
    )
  ).rows;
  const knownLine = known.length
    ? known.map((r) => `- ${r.title} at ${r.studio ?? r.company ?? "?"} (${r.start ?? "?"} to ${r.end ?? "?"})`).join("\n")
    : "- nothing";
  const prompt =
    `You are researching ${person.name}, a person in the video game industry, for GGMetric, a site that tracks game ` +
    `studios and the people who run them. Use web search. People search their name to learn who they are and what they ` +
    `do now.\n\nAlready on file:\n${knownLine}\n\n` +
    `Find: a short bio, their CURRENT role and employer (most important: check the newest sources, people move), ` +
    `nationality, birth year, and their career in games (studios, titles, dates, notable games they led).\n\n` +
    `Rules: every fact MUST have the URL of a page you found in search that states it. No URL, leave it out (use null). ` +
    `Make sure it's the right person (same name, games industry). Write the bio in your own words: 2-3 factual ` +
    `sentences, third person, no hype words, saying who they are, what they're known for and what they do now. ` +
    `No private details: no family, relationships, address or health. Dates as YYYY-MM-DD (1st of the month or year ` +
    `if that's all a source gives). The JSON must be valid.\n\n` +
    `Return only JSON: {"bio": "...", "bio_url": "...", "nationality": "e.g. Canadian, or null", "nationality_url": "...", ` +
    `"born_year": 1975 or null, "born_url": "...", ` +
    `"current": {"title": "...", "company": "...", "since": "YYYY-MM-DD or null", "url": "..."} or null, ` +
    `"roles": [{"title": "...", "company": "...", "start": "YYYY-MM-DD or null", "end": "YYYY-MM-DD or null", ` +
    `"game": "a game they led in this role, or null", "url": "..."}]}`;
  const { found, urls } = await askClaude<FoundPerson>(prompt, 5);
  const seen = new Set([...urls].map(normUrl));
  const backed = (url: unknown): url is string => typeof url === "string" && seen.has(normUrl(url));
  return savePersonFindings(db, person, found, backed);
}

/**
 * File research findings for a person. `backed` decides which source links count (search hits for the API path,
 * links that load for the Cursor research desk). Both paths use this, so they keep the same rules.
 */
export async function savePersonFindings(
  db: Db,
  person: { id: string; slug: string; name: string },
  found: FoundPerson,
  backed: (url: unknown) => url is string,
): Promise<string> {

  const notes: string[] = [];
  const bio = backed(found.bio_url) ? cleanBio(found.bio, person.name) : null;
  if (bio) {
    const src = await sourceId(db, found.bio_url as string, "", `${person.name}: background`);
    await db.query("UPDATE people SET bio = $2, bio_source_id = $3 WHERE id = $1", [person.id, bio, src]);
    notes.push("bio");
  }
  const nationality =
    backed(found.nationality_url) && typeof found.nationality === "string" && found.nationality.length <= 40
      ? found.nationality.trim()
      : null;
  const born = backed(found.born_url) ? cleanYear(found.born_year) : null;
  await db.query(
    "UPDATE people SET nationality = COALESCE($2, nationality), born_year = COALESCE($3, born_year) WHERE id = $1",
    [person.id, nationality, born],
  );
  if (nationality) notes.push("nationality");
  if (born) notes.push("born");

  const studios = (await db.query<{ id: string; slug: string; name: string }>("SELECT id, slug, name FROM studios")).rows;
  const studioFor = (company: string) => {
    const key = norm(company);
    return (
      studios.find((s) => norm(s.name) === key || s.slug.replace(/-/g, " ") === key) ??
      studios.find((s) => key.length > 5 && (norm(s.name).startsWith(key) || key.startsWith(norm(s.name))))
    );
  };

  const roles = [...(found.roles ?? [])];
  if (found.current?.title && found.current.company && found.current.url) {
    roles.unshift({ title: found.current.title, company: found.current.company, start: found.current.since ?? null, end: null, url: found.current.url });
  }
  let added = 0;
  let updated = 0;
  const done = new Set<string>();
  for (const role of roles.slice(0, 14)) {
    if (!role.title || !role.company || !backed(role.url)) continue;
    const title = role.title.slice(0, 120);
    const company = cleanCompany(role.company);
    if (!company) continue;
    const key = `${norm(company)}|${norm(title)}`;
    if (done.has(key)) continue;
    done.add(key);
    const studio = studioFor(company);
    const start = isDate(role.start) ? role.start : null;
    const end = isDate(role.end) ? role.end : null;
    // Same person, same employer, same title (or one title contains the other): that role is already on file.
    const existing = (
      await db.query<{ id: string; title: string; end_date: string | null; start_date: string | null }>(
        `SELECT r.id, r.title, r.end_date::text, r.start_date::text FROM roles r
         WHERE r.person_id = $1 AND r.game_id IS NULL
           AND (($2::uuid IS NOT NULL AND r.studio_id = $2::uuid) OR ($2::uuid IS NULL AND lower(to_jsonb(r) ->> 'company') = lower($3)))`,
        [person.id, studio?.id ?? null, company],
      )
    ).rows.find((r) => norm(r.title).includes(norm(title)) || norm(title).includes(norm(r.title)));
    const src = await sourceId(db, role.url as string, "", `${person.name}: ${title}, ${company}`);
    if (existing) {
      if ((end && !existing.end_date) || (start && !existing.start_date)) {
        await db.query(
          "UPDATE roles SET end_date = COALESCE(end_date, $2::date), start_date = COALESCE(start_date, $3::date) WHERE id = $1",
          [existing.id, end, start],
        );
        updated += 1;
      }
      continue;
    }
    const inserted = await db.query(
      `INSERT INTO roles (person_id, studio_id, title, start_date, end_date, source_id, company)
       SELECT $1, $2, $3, $4, $5, $6, $7
       WHERE NOT EXISTS (
         SELECT 1 FROM roles r WHERE r.person_id = $1 AND r.game_id IS NULL AND lower(r.title) = lower($3)
           AND (r.studio_id = $2 OR lower(to_jsonb(r) ->> 'company') = lower(coalesce($7, '')))
       )`,
      [person.id, studio?.id ?? null, title, start, end, src, studio ? null : company],
    );
    added += inserted.rowCount ?? 0;
  }
  if (added) notes.push(`${added} roles`);
  if (updated) notes.push(`${updated} dates`);
  // Nothing backed at all: don't mark it researched, so it gets retried after RETRY_DAYS.
  if (notes.length === 0) {
    await db.query("UPDATE people SET research_note = 'nothing sourced' WHERE id = $1", [person.id]);
    return "nothing sourced";
  }
  await db.query("UPDATE people SET researched_at = now(), research_note = $2 WHERE id = $1", [person.id, notes.join(", ")]);
  return notes.join(", ");
}

export type PeopleQueueRow = { slug: string; name: string; known: string };

/** People the research desk should look at next. Does not claim them, so a missed run does not hide the queue. */
export async function listPeopleQueue(db: Db, limit = 12): Promise<PeopleQueueRow[]> {
  for (const sql of ENSURE_PERSON_RESEARCH) await db.query(sql);
  const rows = (
    await db.query<{ id: string; slug: string; name: string }>(
      `SELECT p.id, p.slug, p.name FROM people p
       WHERE (p.researched_at IS NULL OR p.researched_at < now() - ($3 || ' days')::interval)
       ORDER BY (p.researched_at IS NULL) DESC,
         COALESCE(array_position($1::text[], p.slug), 9999),
         EXISTS (SELECT 1 FROM roles r JOIN games g ON g.studio_id = r.studio_id
                 WHERE r.person_id = p.id AND g.phase IN ('announced','in_development','final_year','launch_window')) DESC,
         (SELECT count(*) FROM roles r WHERE r.person_id = p.id) DESC,
         p.name
       LIMIT $2`,
      [SEARCH_PRIORITY, limit, String(REFRESH_DAYS)],
    )
  ).rows;
  const out: PeopleQueueRow[] = [];
  for (const person of rows) {
    const roles = (
      await db.query<{ title: string; studio: string | null; company: string | null; start: string | null; end: string | null }>(
        `SELECT r.title, s.name AS studio, to_jsonb(r) ->> 'company' AS company, r.start_date::text AS start, r.end_date::text AS end
         FROM roles r LEFT JOIN studios s ON s.id = r.studio_id WHERE r.person_id = $1
         ORDER BY r.end_date NULLS FIRST, r.start_date DESC NULLS LAST LIMIT 4`,
        [person.id],
      )
    ).rows;
    const known = roles.length
      ? roles.map((role) => `${role.title} at ${role.studio ?? role.company ?? "unknown"} (${role.start ?? "?"} to ${role.end ?? "now"})`).join("; ")
      : "nothing on file";
    out.push({ slug: person.slug, name: person.name, known });
  }
  return out;
}
