import type { QueryResult, QueryResultRow } from "pg";
import { findExisting, type KnownGame } from "./dedupe";
import { igdbClient, twitchToken } from "./igdb";
import { slugify } from "./text";
import { cleanPersonName } from "../lib/studio-leaders";
import { eventTypeFor } from "./types";

/**
 * Studio dossiers: what the hand-built case files have, built automatically for studios that don't have one yet.
 *
 * Sources, all public and checkable:
 * - Wikidata (CC0): founding date, headquarters, founders, CEOs and studio heads with dates, parent companies with
 *   dates, headcount, and the games the studio developed (with Steam app ids).
 * - IGDB: the studio's developed games with critic ratings and covers.
 * - Wikipedia's lead summary: context only, never copied onto the page.
 *
 * Claude only arranges these facts into eras and timeline events; every event must cite one of the facts it was
 * given, and anything it can't tie to a fact is dropped. Past games are added as the studio's back catalog and are
 * graded by the normal lock step (critic average, Steam owner reviews, aftermath), so the studio gets a real record.
 */

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

export type DossierSummary = {
  ok: boolean;
  error?: string;
  built: string[];
  failed: string[];
  catalogAdded: string[];
};

const UA = "GGMetric/1.0 (https://ggmetric.com; studio dossiers)";
const MAX_STUDIOS_PER_RUN = 1;
const MAX_CATALOG_GAMES = 12;
const IMG = "https://images.igdb.com/igdb/image/upload";

export const ENSURE_DOSSIER = [
  `ALTER TABLE studios ADD COLUMN IF NOT EXISTS dossier_at timestamptz`,
  `ALTER TABLE studios ADD COLUMN IF NOT EXISTS wikidata_id text`,
  `ALTER TABLE studios ADD COLUMN IF NOT EXISTS dossier_tried_at timestamptz`,
  `ALTER TABLE games ADD COLUMN IF NOT EXISTS catalog_added_at timestamptz`,
];

// Wikidata classes that mark a company that makes or publishes games.
const STUDIO_CLASSES = new Set(["Q210167", "Q1137109", "Q4830453", "Q783794", "Q6881511", "Q891723", "Q43229", "Q18388277"]);
const GAME_CLASSES = new Set(["Q210167", "Q1137109"]);

type Claim = {
  mainsnak?: { datavalue?: { value?: unknown } };
  qualifiers?: Record<string, { datavalue?: { value?: unknown } }[]>;
  rank?: string;
};
type Entity = {
  id: string;
  labels?: { en?: { value: string }; mul?: { value: string } };
  claims?: Record<string, Claim[]>;
  sitelinks?: { enwiki?: { title: string } };
};

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" }, signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`${new URL(url).host} ${response.status}`);
  return (await response.json()) as T;
}

/** "+1995-02-01T00:00:00Z" with Wikidata precision (9 year, 10 month, 11 day) → a date and our precision. */
export function wikidataDate(value: unknown): { date: string; precision: "day" | "month" | "year" } | null {
  const time = (value as { time?: string; precision?: number } | undefined)?.time;
  const precision = (value as { precision?: number } | undefined)?.precision ?? 11;
  const match = time?.match(/^\+?(\d{4})-(\d{2})-(\d{2})/);
  if (!match || precision < 9) return null;
  const [, y, m, d] = match;
  if (precision === 9) return { date: `${y}-01-01`, precision: "year" };
  if (precision === 10) return { date: `${y}-${m === "00" ? "01" : m}-01`, precision: "month" };
  return { date: `${y}-${m === "00" ? "01" : m}-${d === "00" ? "01" : d}`, precision: "day" };
}

const ref = (claim: Claim | undefined): string | null =>
  ((claim?.mainsnak?.datavalue?.value as { id?: string } | undefined)?.id ?? null);
const qualifierDate = (claim: Claim, prop: string) => wikidataDate(claim.qualifiers?.[prop]?.[0]?.datavalue?.value);
const live = (claims: Claim[] | undefined) => (claims ?? []).filter((claim) => claim.rank !== "deprecated");

async function findStudioEntity(name: string): Promise<Entity | null> {
  const search = await getJson<{ search?: { id: string }[] }>(
    `https://www.wikidata.org/w/api.php?action=wbsearchentities&format=json&language=en&type=item&limit=7&search=${encodeURIComponent(name)}`,
  );
  const ids = (search.search ?? []).map((row) => row.id);
  if (!ids.length) return null;
  const data = await getJson<{ entities?: Record<string, Entity> }>(
    `https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&languages=en&props=labels|claims|sitelinks&ids=${ids.join("|")}`,
  );
  const entities = ids.map((id) => data.entities?.[id]).filter((entity): entity is Entity => Boolean(entity));
  const classes = (entity: Entity) => live(entity.claims?.P31).map(ref).filter(Boolean) as string[];
  return (
    entities.find((entity) => classes(entity).some((id) => GAME_CLASSES.has(id))) ??
    entities.find((entity) => classes(entity).some((id) => STUDIO_CLASSES.has(id))) ??
    null
  );
}

async function labels(ids: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  for (let i = 0; i < ids.length; i += 50) {
    const chunk = ids.slice(i, i + 50);
    const data = await getJson<{ entities?: Record<string, Entity> }>(
      `https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&languages=en|mul&props=labels&ids=${chunk.join("|")}`,
    );
    for (const id of chunk) {
      const label = data.entities?.[id]?.labels?.en?.value ?? data.entities?.[id]?.labels?.mul?.value;
      if (label) out.set(id, label);
    }
  }
  return out;
}

type WikiGame = { title: string; released: string | null; steamAppId: number | null };

async function developedGames(qid: string): Promise<WikiGame[]> {
  const sparql = `SELECT ?game ?gameLabel (MIN(?date) AS ?released) (SAMPLE(?steam) AS ?steamId) WHERE {
    ?game wdt:P178 wd:${qid} ; wdt:P31 wd:Q7889 .
    OPTIONAL { ?game wdt:P577 ?date }
    OPTIONAL { ?game wdt:P1733 ?steam }
    SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". }
  } GROUP BY ?game ?gameLabel LIMIT 200`;
  const data = await getJson<{
    results?: { bindings?: { gameLabel?: { value: string }; released?: { value: string }; steamId?: { value: string } }[] };
  }>(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(sparql)}`);
  return (data.results?.bindings ?? [])
    .map((row) => ({
      title: row.gameLabel?.value ?? "",
      released: row.released?.value?.slice(0, 10) ?? null,
      steamAppId: row.steamId?.value && /^\d+$/.test(row.steamId.value) ? Number(row.steamId.value) : null,
    }))
    .filter((game) => game.title && !/^Q\d+$/.test(game.title));
}

type IgdbDeveloped = {
  id: number;
  name: string;
  first_release_date?: number;
  aggregated_rating?: number;
  aggregated_rating_count?: number;
  game_type?: number | { id: number };
  category?: number;
  cover?: { image_id?: string };
  platforms?: { abbreviation?: string; name?: string }[];
  genres?: { name?: string }[];
  alternative_names?: { name?: string }[];
};

async function igdbGames(companyId: number | null): Promise<{ games: IgdbDeveloped[]; description: string | null; url: string | null }> {
  const clientId = process.env.TWITCH_CLIENT_ID;
  const secret = process.env.TWITCH_CLIENT_SECRET;
  if (!companyId || !clientId || !secret) return { games: [], description: null, url: null };
  const igdb = igdbClient(clientId, await twitchToken(clientId, secret));
  const company = (
    await igdb<{ description?: string; url?: string }>("companies", `fields description,url; where id = ${companyId};`)
  )[0];
  const games = await igdb<IgdbDeveloped>(
    "games",
    `fields id,name,first_release_date,aggregated_rating,aggregated_rating_count,game_type,category,cover.image_id,` +
      `platforms.abbreviation,genres.name,alternative_names.name; ` +
      `where involved_companies.company = ${companyId} & involved_companies.developer = true & first_release_date != null; ` +
      `sort aggregated_rating_count desc; limit 100;`,
  );
  return { games, description: company?.description ?? null, url: company?.url ?? null };
}

async function wikipediaSummary(title: string | undefined): Promise<{ text: string; url: string } | null> {
  if (!title) return null;
  try {
    const data = await getJson<{ extract?: string; content_urls?: { desktop?: { page?: string } } }>(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}`,
    );
    return data.extract ? { text: data.extract.slice(0, 2500), url: data.content_urls?.desktop?.page ?? "" } : null;
  } catch {
    return null;
  }
}

type Fact = { id: string; text: string; source: "wikidata" | "igdb" | "wikipedia" };
type Draft = {
  eras?: { name?: string; start?: string; end?: string | null }[];
  events?: { date?: string; precision?: string; type?: string; headline?: string; fact?: string }[];
};

const EVENT_TYPES = new Set(["founding", "acquisition", "departure", "layoffs", "rename", "restructure", "shutdown", "launch", "controversy"]);

async function arrangeWithClaude(studio: string, facts: Fact[]): Promise<Draft> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("ANTHROPIC_API_KEY unset");
  const prompt =
    `You are building the history section of GGMetric's page for the game studio ${studio}. ` +
    `Use ONLY the numbered facts below. Do not add anything you know from elsewhere.\n\n` +
    facts.map((fact) => `[${fact.id}] ${fact.text}`).join("\n") +
    `\n\nReturn JSON with:\n` +
    `- "eras": 2 to 6 consecutive periods of the studio's history, each {"name", "start", "end"} with dates as ` +
    `YYYY-MM-DD (end null for the current era). Name eras by what changed (an owner, a leader, a flagship series), ` +
    `in headline case, at most 5 words. Era boundaries must be dates that appear in the facts.\n` +
    `- "events": the key moments, each {"date": "YYYY-MM-DD", "precision": "day"|"month"|"year", "type": one of ` +
    `founding, acquisition, departure, layoffs, rename, restructure, shutdown, launch, "headline": one plain ` +
    `sentence, "fact": the id of the fact that states it}. Include the founding, every ownership change, every ` +
    `leadership change, and the launches of the studio's most important games. At most 20 events.\n` +
    `Return only the JSON object.`;
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    signal: AbortSignal.timeout(90_000),
    body: JSON.stringify({
      model: process.env.ANTHROPIC_BASELINE_MODEL ?? "claude-sonnet-5-5",
      max_tokens: 3000,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!response.ok) throw new Error(`Claude ${response.status}: ${(await response.text()).slice(0, 160)}`);
  const body = (await response.json()) as { content?: { type: string; text?: string }[] };
  const text = body.content?.find((part) => part.type === "text")?.text ?? "";
  return JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)) as Draft;
}

const isDate = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

async function source(db: Db, url: string, outlet: string, title: string): Promise<string> {
  const found = await db.query<{ id: string }>("SELECT id FROM sources WHERE url = $1 LIMIT 1", [url]);
  if (found.rows[0]) return found.rows[0].id;
  const made = await db.query<{ id: string }>(
    `INSERT INTO sources (url, outlet, title, published_at, fetched_at, kind) VALUES ($1, $2, $3, now(), now(), 'api') RETURNING id`,
    [url, outlet, title],
  );
  return made.rows[0].id;
}

async function personId(db: Db, rawName: string): Promise<string> {
  // "Marcus Smith (creative director)" is Marcus Smith: a role in brackets made duplicate people (Dec 24, 2026).
  const name = cleanPersonName(rawName);
  const slug = slugify(name);
  const found = await db.query<{ id: string }>("SELECT id FROM people WHERE slug = $1", [slug]);
  if (found.rows[0]) return found.rows[0].id;
  const made = await db.query<{ id: string }>(
    "INSERT INTO people (slug, name) VALUES ($1, $2) ON CONFLICT (slug) DO UPDATE SET slug = EXCLUDED.slug RETURNING id",
    [slug, name],
  );
  return made.rows[0].id;
}

async function publisherId(db: Db, name: string): Promise<string> {
  const slug = slugify(name);
  const found = await db.query<{ id: string }>("SELECT id FROM publishers WHERE slug = $1", [slug]);
  if (found.rows[0]) return found.rows[0].id;
  const made = await db.query<{ id: string }>("INSERT INTO publishers (slug, name) VALUES ($1, $2) RETURNING id", [slug, name]);
  return made.rows[0].id;
}

const isMain = (game: IgdbDeveloped) => {
  const type = typeof game.game_type === "object" ? game.game_type?.id : game.game_type;
  const value = type ?? game.category;
  return value === undefined || value === 0;
};

async function buildOne(
  db: Db,
  studio: { id: string; slug: string; name: string; igdb_id: number | null; founded: string | null; location: string | null; current_owner_id: string | null },
  today: string,
  summary: DossierSummary,
) {
  const entity = await findStudioEntity(studio.name);
  if (!entity) throw new Error("no Wikidata match");
  const claims = entity.claims ?? {};
  const refs = new Set<string>();
  for (const prop of ["P159", "P17", "P112", "P169", "P1037", "P749", "P127"]) {
    for (const claim of live(claims[prop])) {
      const id = ref(claim);
      if (id) refs.add(id);
    }
  }
  const names = await labels([...refs]);
  const wikidataUrl = `https://www.wikidata.org/wiki/${entity.id}`;
  const wdSource = await source(db, wikidataUrl, "Wikidata", `${studio.name} on Wikidata`);
  const facts: Fact[] = [];
  const add = (text: string, from: Fact["source"]) => {
    const id = `F${facts.length + 1}`;
    facts.push({ id, text, source: from });
    return id;
  };

  // Founding, location, closure.
  const inception = wikidataDate(live(claims.P571)[0]?.mainsnak?.datavalue?.value);
  if (inception) add(`${studio.name} was founded on ${inception.date} (precision: ${inception.precision}).`, "wikidata");
  const dissolved = wikidataDate(live(claims.P576)[0]?.mainsnak?.datavalue?.value);
  if (dissolved) add(`${studio.name} was dissolved on ${dissolved.date}.`, "wikidata");
  const hq = names.get(ref(live(claims.P159)[0]) ?? "") ?? null;
  const country = names.get(ref(live(claims.P17)[0]) ?? "") ?? null;
  const location = [hq, country].filter(Boolean).join(", ") || null;
  if (location) add(`${studio.name} is based in ${location}.`, "wikidata");
  await db.query(
    `UPDATE studios SET founded = COALESCE(founded, $2::date), location = COALESCE(location, $3), wikidata_id = $4 WHERE id = $1`,
    [studio.id, inception?.date ?? null, location, entity.id],
  );

  // People: founders, CEOs, studio heads.
  for (const [prop, title] of [
    ["P112", "Co-founder"],
    ["P169", "CEO"],
    ["P1037", "Studio head"],
  ] as const) {
    for (const claim of live(claims[prop])) {
      const name = names.get(ref(claim) ?? "");
      if (!name) continue;
      const start = prop === "P112" ? inception : qualifierDate(claim, "P580");
      const end = qualifierDate(claim, "P582");
      add(
        `${name}: ${title} of ${studio.name}${start ? ` from ${start.date}` : ""}${end ? ` until ${end.date}` : ""}.`,
        "wikidata",
      );
      const person = await personId(db, name);
      const exists = await db.query("SELECT 1 FROM roles WHERE person_id = $1 AND studio_id = $2 AND title = $3", [person, studio.id, title]);
      if (!exists.rows.length) {
        await db.query(
          `INSERT INTO roles (person_id, studio_id, title, start_date, end_date, source_id) VALUES ($1, $2, $3, $4, $5, $6)`,
          [person, studio.id, title, start?.date ?? null, end?.date ?? null, wdSource],
        );
      }
    }
  }

  // Owners over time.
  const owners: { name: string; start: string | null; end: string | null }[] = [];
  for (const prop of ["P749", "P127"]) {
    for (const claim of live(claims[prop])) {
      const name = names.get(ref(claim) ?? "");
      if (!name || owners.some((owner) => owner.name === name)) continue;
      owners.push({ name, start: qualifierDate(claim, "P580")?.date ?? null, end: qualifierDate(claim, "P582")?.date ?? null });
    }
  }
  for (const owner of owners) {
    add(`${owner.name} owned ${studio.name}${owner.start ? ` from ${owner.start}` : ""}${owner.end ? ` until ${owner.end}` : ""}.`, "wikidata");
    const publisher = await publisherId(db, owner.name);
    const exists = await db.query("SELECT 1 FROM studio_ownership WHERE studio_id = $1 AND publisher_id = $2", [studio.id, publisher]);
    if (!exists.rows.length) {
      await db.query(
        `INSERT INTO studio_ownership (studio_id, publisher_id, start_date, end_date, source_id) VALUES ($1, $2, $3, $4, $5)`,
        [studio.id, publisher, owner.start, owner.end, wdSource],
      );
    }
  }
  const currentOwner = owners.filter((owner) => !owner.end).sort((a, b) => (b.start ?? "").localeCompare(a.start ?? ""))[0];
  if (currentOwner && !studio.current_owner_id) {
    await db.query("UPDATE studios SET current_owner_id = $2 WHERE id = $1", [studio.id, await publisherId(db, currentOwner.name)]);
  }

  // Headcount.
  for (const claim of live(claims.P1128)) {
    const amount = Number((claim.mainsnak?.datavalue?.value as { amount?: string } | undefined)?.amount);
    const asOf = qualifierDate(claim, "P585");
    if (!Number.isFinite(amount) || amount <= 0) continue;
    add(`${studio.name} had ${amount} employees${asOf ? ` as of ${asOf.date}` : ""}.`, "wikidata");
    const exists = await db.query("SELECT 1 FROM studio_headcount WHERE studio_id = $1 AND as_of IS NOT DISTINCT FROM $2::date", [studio.id, asOf?.date ?? null]);
    if (!exists.rows.length) {
      await db.query(
        `INSERT INTO studio_headcount (studio_id, as_of, value, label, source_id) VALUES ($1, $2, $3, $4, $5)`,
        [studio.id, asOf?.date ?? null, amount, `${amount.toLocaleString("en-US")} employees`, wdSource],
      );
    }
  }

  // Games: Wikidata's list (with Steam ids) and IGDB's (with critic ratings and covers).
  const [wikiGames, igdb, wiki] = await Promise.all([
    developedGames(entity.id).catch(() => [] as WikiGame[]),
    igdbGames(studio.igdb_id).catch(() => ({ games: [] as IgdbDeveloped[], description: null, url: null })),
    wikipediaSummary(entity.sitelinks?.enwiki?.title),
  ]);
  if (wiki) add(`Wikipedia summary: ${wiki.text}`, "wikipedia");
  if (igdb.description) add(`IGDB description: ${igdb.description.slice(0, 1200)}`, "igdb");
  const igdbSource = igdb.url ? await source(db, igdb.url, "IGDB", `${studio.name} on IGDB`) : null;
  const wikiSource = wiki?.url ? await source(db, wiki.url, "Wikipedia", `${studio.name} on Wikipedia`) : null;

  const known = (await db.query<KnownGame>("SELECT id, slug, title, igdb_id, release_date::text FROM games")).rows;
  const lockBefore = new Date(Date.parse(today) - 90 * 86_400_000).toISOString().slice(0, 10);
  // Notable past main games: IGDB order (most critic reviews first), with Wikidata's Steam id when it has the game.
  const steamByKey = new Map(wikiGames.map((game) => [slugify(game.title), game.steamAppId]));
  const past = igdb.games
    .filter(isMain)
    .filter((game) => game.first_release_date && new Date(game.first_release_date * 1000).toISOString().slice(0, 10) <= lockBefore)
    .slice(0, 40);
  for (const game of past) {
    const released = new Date((game.first_release_date as number) * 1000).toISOString().slice(0, 10);
    add(`${studio.name} developed ${game.name}, released ${released}.`, "igdb");
  }
  for (const game of wikiGames.filter((row) => row.released && row.released <= lockBefore).slice(0, 40)) {
    if (!past.some((row) => slugify(row.name) === slugify(game.title))) add(`${studio.name} developed ${game.title}, released ${game.released}.`, "wikidata");
  }

  let added = 0;
  for (const game of past) {
    if (added >= MAX_CATALOG_GAMES) break;
    if ((game.aggregated_rating_count ?? 0) < 3 && added >= 4) continue;
    if (findExisting(known, game)) continue;
    const released = new Date((game.first_release_date as number) * 1000).toISOString().slice(0, 10);
    const base = slugify(game.name);
    const taken = await db.query("SELECT 1 FROM games WHERE slug = $1", [base]);
    const slug = taken.rows.length ? `${base}-${released.slice(0, 4)}` : base;
    const made = await db.query<{ id: string }>(
      `INSERT INTO games (slug, title, studio_id, platforms, genre, igdb_id, release_date, phase, cover_url, steam_app_id, catalog_added_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'post_launch', $8, $9, now()) ON CONFLICT (slug) DO NOTHING RETURNING id`,
      [
        slug,
        game.name,
        studio.id,
        (game.platforms ?? []).map((row) => row.abbreviation || row.name || "").filter(Boolean),
        game.genres?.[0]?.name ?? null,
        game.id,
        released,
        game.cover?.image_id ? `${IMG}/t_cover_big/${game.cover.image_id}.jpg` : null,
        steamByKey.get(base) ?? null,
      ],
    );
    const id = made.rows[0]?.id;
    if (!id) continue;
    known.push({ id, slug, title: game.name, igdb_id: game.id, release_date: released });
    if (game.aggregated_rating != null && (game.aggregated_rating_count ?? 0) >= 3 && igdbSource) {
      await db.query(
        `INSERT INTO metrics (game_id, metric, value, as_of, source_id) VALUES ($1, 'critic_avg', $2, $3, $4)`,
        [id, Math.round(game.aggregated_rating * 10) / 10, today, igdbSource],
      );
    }
    summary.catalogAdded.push(slug);
    added += 1;
  }

  // Eras and timeline events, arranged by Claude from the facts above only.
  if (facts.length >= 3) {
    const draft = await arrangeWithClaude(studio.name, facts);
    const byId = new Map(facts.map((fact) => [fact.id, fact]));
    const hasEras = await db.query("SELECT 1 FROM eras WHERE studio_id = $1 LIMIT 1", [studio.id]);
    if (!hasEras.rows.length) {
      for (const era of (draft.eras ?? []).slice(0, 6)) {
        if (!era.name || !isDate(era.start)) continue;
        await db.query(`INSERT INTO eras (studio_id, name, start_date, end_date) VALUES ($1, $2, $3, $4)`, [
          studio.id,
          era.name.slice(0, 60),
          era.start,
          isDate(era.end) ? era.end : null,
        ]);
      }
    }
    for (const event of (draft.events ?? []).slice(0, 20)) {
      const fact = byId.get(event.fact ?? "");
      if (!fact || !isDate(event.date) || !event.headline || !EVENT_TYPES.has(event.type ?? "")) continue;
      const headline = event.headline.slice(0, 300);
      const dupe = await db.query("SELECT 1 FROM events WHERE studio_id = $1 AND headline = $2", [studio.id, headline]);
      if (dupe.rows.length) continue;
      const precision = event.precision === "year" || event.precision === "month" ? event.precision : "day";
      const made = await db.query<{ id: string }>(
        `INSERT INTO events (type, studio_id, date, date_precision, headline, status) VALUES ($1, $2, $3, $4, $5, 'confirmed') RETURNING id`,
        [eventTypeFor(event.type, headline), studio.id, event.date, precision, headline],
      );
      const src = fact.source === "wikipedia" ? wikiSource : fact.source === "igdb" ? igdbSource : wdSource;
      if (src) await db.query("INSERT INTO event_sources (event_id, source_id) VALUES ($1, $2) ON CONFLICT DO NOTHING", [made.rows[0].id, src]);
    }
  }
}

/**
 * Builds one studio dossier per run for tracked studios without one (no eras on file). Hand-built case files
 * always have eras, so they are never touched.
 */
export async function runDossierPass(db: Db, today: string, limit = MAX_STUDIOS_PER_RUN): Promise<DossierSummary> {
  const summary: DossierSummary = { ok: true, built: [], failed: [], catalogAdded: [] };
  try {
    for (const sql of ENSURE_DOSSIER) await db.query(sql);
    const studios = (
      await db.query<{
        id: string;
        slug: string;
        name: string;
        igdb_id: number | null;
        founded: string | null;
        location: string | null;
        current_owner_id: string | null;
      }>(
        `SELECT s.id, s.slug, s.name, s.igdb_id, s.founded::text, s.location, s.current_owner_id FROM studios s
         WHERE s.dossier_at IS NULL AND s.closed IS NULL
           AND (s.dossier_tried_at IS NULL OR s.dossier_tried_at < now() - interval '7 days')
           AND NOT EXISTS (SELECT 1 FROM eras e WHERE e.studio_id = s.id)
           AND EXISTS (SELECT 1 FROM games g WHERE g.studio_id = s.id AND g.phase <> 'locked')
         ORDER BY
           -- Studios with a game people are looking at now first, then the biggest catalogs.
           EXISTS (SELECT 1 FROM games g WHERE g.studio_id = s.id AND g.phase IN ('launch_window', 'post_launch', 'final_year')) DESC,
           (SELECT count(*) FROM games g WHERE g.studio_id = s.id) DESC,
           s.added_at DESC NULLS LAST
         LIMIT ${limit}`,
      )
    ).rows;
    for (const studio of studios) {
      try {
        await buildOne(db, studio, today, summary);
        summary.built.push(studio.slug);
        await db.query("UPDATE studios SET dossier_at = now() WHERE id = $1", [studio.id]);
      } catch (error) {
        const message = error instanceof Error ? error.message : "failed";
        summary.failed.push(`${studio.slug}: ${message}`);
        // No Wikidata entry is final; anything else (a source was down) is retried in a week.
        await db.query(
          message === "no Wikidata match"
            ? "UPDATE studios SET dossier_at = now() WHERE id = $1"
            : "UPDATE studios SET dossier_tried_at = now() WHERE id = $1",
          [studio.id],
        );
      }
    }
  } catch (error) {
    return { ...summary, ok: false, error: error instanceof Error ? error.message : "dossier pass failed" };
  }
  return summary;
}
