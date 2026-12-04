import type { QueryResult, QueryResultRow } from "pg";
import { findExisting, type KnownGame } from "./dedupe";
import { slugify } from "./text";

/**
 * Game Pass names some games with store labels ("Schedule I (Game Preview)", "Football Manager 27 Console").
 * Strip them so we match the real game and IGDB, and never create a page named after a store listing.
 */
export function gameTitle(title: string): string {
  let clean = title.replace(/[™®©]/g, "").trim();
  for (let pass = 0; pass < 2; pass++) {
    clean = clean
      .replace(/\s*[([](game preview|early access|preview|xbox series x\|s|xbox one|xbox|windows|pc)[)\]]\s*$/i, "")
      .replace(/\s*[-–—:]\s*(game preview|early access)\s*$/i, "")
      .replace(/\s+(console edition|console|xbox edition|windows edition|for xbox|for windows|xbox series x\|s)\s*$/i, "")
      .trim();
  }
  return clean || title.trim();
}

/**
 * Xbox Game Pass tracker. Once a day (driven by the hourly job) we read Microsoft's public Game Pass lists
 * (the same ones the Xbox app shows) and keep our own history of what came, left, and came back:
 * - "Coming to Game Pass", "Leaving soon", and the full console and PC catalogs.
 * - A game that leaves and later shows up again is marked Returning.
 * Games coming to the service, and games newly added, become real GGMetric games (with their studio) so they are
 * called before launch or graded on reception like everything else.
 */

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

export const GP_LISTS = {
  console: "f6f1f99f-9b49-4ccd-b3bf-4d9767a77f5e",
  pc: "fdd9e2a7-0fee-49f6-ad69-4354098401ff",
  soon: "095bda36-f5cd-43f2-9ee1-0a72f371fb96",
  leaving: "393f05bf-e596-4ef6-9487-6d4fa0eab987",
  recent: "f13cf6b4-57e6-4459-89df-6aec18cf0538",
} as const;

const MAX_NEW_GAMES = 60;
const SYNC_EVERY_HOURS = 20;

export const ENSURE_GAMEPASS = [
  // Columns other passes also add; created here too so this sync never waits on them.
  `ALTER TABLE games ADD COLUMN IF NOT EXISTS catalog_added_at timestamptz`,
  `ALTER TABLE studios ADD COLUMN IF NOT EXISTS tracked boolean NOT NULL DEFAULT false`,
  `CREATE TABLE IF NOT EXISTS gp_titles (
    store_id text PRIMARY KEY,
    title text NOT NULL,
    developer text,
    publisher text,
    release_date date,
    category text,
    poster_url text,
    game_id uuid,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS gp_state (
    store_id text PRIMARY KEY,
    in_catalog boolean NOT NULL DEFAULT false,
    coming boolean NOT NULL DEFAULT false,
    leaving boolean NOT NULL DEFAULT false,
    platforms text[] NOT NULL DEFAULT '{}',
    since date,
    coming_since date,
    leaving_since date,
    last_seen date
  )`,
  `CREATE TABLE IF NOT EXISTS gp_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id text NOT NULL,
    kind text NOT NULL CHECK (kind IN ('announced', 'added', 'returned', 'leaving', 'left')),
    on_date date NOT NULL,
    UNIQUE (store_id, kind, on_date)
  )`,
  `CREATE TABLE IF NOT EXISTS gp_sync (
    id serial PRIMARY KEY,
    ran_at timestamptz NOT NULL DEFAULT now(),
    ok boolean NOT NULL,
    detail jsonb NOT NULL DEFAULT '{}'
  )`,
];

export type GamePassSummary = {
  ok: boolean;
  skipped?: boolean;
  error?: string;
  bootstrap?: boolean;
  catalog?: number;
  coming?: number;
  leaving?: number;
  events?: string[];
  gamesAdded?: string[];
  gamesLinked?: string[];
};

type StoreProduct = {
  ProductId: string;
  LocalizedProperties?: { ProductTitle?: string; DeveloperName?: string; PublisherName?: string; Images?: { ImagePurpose?: string; Uri?: string }[] }[];
  MarketProperties?: { OriginalReleaseDate?: string }[];
  Properties?: { Category?: string };
};

export type StoreTitle = {
  storeId: string;
  title: string;
  developer: string | null;
  publisher: string | null;
  releaseDate: string | null;
  category: string | null;
  poster: string | null;
};

/** Store data for one product. Microsoft uses 9998-12-30 for "no date yet". */
export function storeTitle(product: StoreProduct): StoreTitle | null {
  const local = product.LocalizedProperties?.[0];
  if (!local?.ProductTitle) return null;
  const raw = product.MarketProperties?.[0]?.OriginalReleaseDate?.slice(0, 10) ?? null;
  const releaseDate = raw && !raw.startsWith("9998") && !raw.startsWith("1753") ? raw : null;
  const image =
    local.Images?.find((row) => row.ImagePurpose === "Poster") ??
    local.Images?.find((row) => row.ImagePurpose === "BoxArt") ??
    local.Images?.find((row) => row.ImagePurpose === "TitledHeroArt") ??
    local.Images?.find((row) => row.ImagePurpose !== "Logo" && row.ImagePurpose !== "Screenshot") ??
    local.Images?.[0];
  const uri = image?.Uri ?? null;
  return {
    storeId: product.ProductId,
    title: local.ProductTitle.replace(/[™®©]/g, "").replace(/\s+/g, " ").trim(),
    developer: local.DeveloperName?.trim() || null,
    publisher: local.PublisherName?.trim() || null,
    releaseDate,
    category: product.Properties?.Category ?? null,
    poster: uri ? `${uri.startsWith("//") ? "https:" : ""}${uri}?w=600` : null,
  };
}

export type ListSnapshot = { console: string[]; pc: string[]; soon: string[]; leaving: string[]; recent: string[] };
export type PriorState = { in_catalog: boolean; coming: boolean; leaving: boolean; leftBefore: boolean };
export type StateChange = {
  storeId: string;
  inCatalog: boolean;
  coming: boolean;
  leaving: boolean;
  platforms: string[];
  events: ("announced" | "added" | "returned" | "leaving" | "left")[];
};

/**
 * What changed since the last look. On the very first look nothing is "added": the whole catalog is the
 * starting point, so we don't announce 600 games as new.
 */
export function diffLists(lists: ListSnapshot, prior: Map<string, PriorState>, bootstrap: boolean): StateChange[] {
  const consoleSet = new Set(lists.console);
  const pcSet = new Set(lists.pc);
  const soon = new Set(lists.soon);
  const leaving = new Set(lists.leaving);
  const ids = new Set([...consoleSet, ...pcSet, ...soon, ...leaving, ...prior.keys()]);
  const changes: StateChange[] = [];
  for (const id of ids) {
    const before = prior.get(id);
    const inCatalog = consoleSet.has(id) || pcSet.has(id);
    const coming = soon.has(id) && !inCatalog;
    const isLeaving = leaving.has(id) && inCatalog;
    const events: StateChange["events"] = [];
    if (!bootstrap) {
      if (inCatalog && !before?.in_catalog) events.push(before?.leftBefore || (before && !before.in_catalog && !before.coming) ? "returned" : "added");
      if (!inCatalog && before?.in_catalog) events.push("left");
      if (isLeaving && !before?.leaving) events.push("leaving");
    }
    if (coming && !before?.coming) events.push("announced");
    if (!before && !inCatalog && !coming && !isLeaving) continue;
    const platforms = [consoleSet.has(id) ? "Console" : null, pcSet.has(id) ? "PC" : null].filter((row): row is string => !!row);
    changes.push({ storeId: id, inCatalog, coming, leaving: isLeaving, platforms, events });
  }
  return changes;
}

async function list(id: string): Promise<string[]> {
  const response = await fetch(`https://catalog.gamepass.com/sigls/v2?id=${id}&language=en-us&market=US`, {
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`Game Pass list ${response.status}`);
  const rows = (await response.json()) as { id?: string }[];
  return rows.map((row) => row.id).filter((value): value is string => typeof value === "string");
}

async function products(ids: string[]): Promise<StoreTitle[]> {
  const out: StoreTitle[] = [];
  for (let i = 0; i < ids.length; i += 20) {
    const batch = ids.slice(i, i + 20);
    const response = await fetch(
      `https://displaycatalog.mp.microsoft.com/v7.0/products?bigIds=${batch.join(",")}&market=US&languages=en-us`,
      { signal: AbortSignal.timeout(20_000) },
    );
    if (!response.ok) throw new Error(`Microsoft Store ${response.status}`);
    const body = (await response.json()) as { Products?: StoreProduct[] };
    for (const product of body.Products ?? []) {
      const title = storeTitle(product);
      if (title) out.push(title);
    }
  }
  return out;
}

async function ensureStudio(db: Db, name: string, upcoming: boolean): Promise<string> {
  const slug = slugify(name);
  const found = await db.query<{ id: string }>("SELECT id FROM studios WHERE slug = $1 OR lower(name) = lower($2) LIMIT 1", [slug, name]);
  if (found.rows[0]) {
    if (upcoming) await db.query("UPDATE studios SET tracked = true WHERE id = $1", [found.rows[0].id]);
    return found.rows[0].id;
  }
  // A studio with a game coming is tracked (its game gets a call before launch); catalog-only studios are not.
  const made = await db.query<{ id: string }>(
    `INSERT INTO studios (slug, name, tracked) VALUES ($1, $2, $3)
     ON CONFLICT (slug) DO UPDATE SET tracked = studios.tracked OR EXCLUDED.tracked RETURNING id`,
    [slug, name, upcoming],
  );
  return made.rows[0].id;
}

export async function runGamePassSync(db: Db, today: string, options: { force?: boolean } = {}): Promise<GamePassSummary> {
  for (const sql of ENSURE_GAMEPASS) await db.query(sql);
  if (!options.force) {
    const last = await db.query<{ n: string }>(
      `SELECT count(*)::text AS n FROM gp_sync WHERE ok AND ran_at > now() - interval '${SYNC_EVERY_HOURS} hours'`,
    );
    if (Number(last.rows[0]?.n ?? 0) > 0) return { ok: true, skipped: true };
  }
  const summary: GamePassSummary = { ok: true, events: [], gamesAdded: [], gamesLinked: [] };
  try {
    const lists: ListSnapshot = {
      console: await list(GP_LISTS.console),
      pc: await list(GP_LISTS.pc),
      soon: await list(GP_LISTS.soon),
      leaving: await list(GP_LISTS.leaving),
      recent: await list(GP_LISTS.recent),
    };
    if (lists.console.length < 100) throw new Error(`Game Pass catalog looks wrong (${lists.console.length} console games)`);
    const priorRows = (
      await db.query<{ store_id: string; in_catalog: boolean; coming: boolean; leaving: boolean; left_before: boolean }>(
        `SELECT s.store_id, s.in_catalog, s.coming, s.leaving,
                EXISTS (SELECT 1 FROM gp_events e WHERE e.store_id = s.store_id AND e.kind = 'left') AS left_before
         FROM gp_state s`,
      )
    ).rows;
    const bootstrap = priorRows.length === 0;
    const prior = new Map(
      priorRows.map((row) => [row.store_id, { in_catalog: row.in_catalog, coming: row.coming, leaving: row.leaving, leftBefore: row.left_before }]),
    );
    const changes = diffLists(lists, prior, bootstrap);
    if (bootstrap) {
      // First look: the "Recently added" list is the only history we have, so those count as added this month.
      const recent = new Set(lists.recent);
      for (const change of changes) if (recent.has(change.storeId) && change.inCatalog) change.events.push("added");
    }
    // One statement for the whole catalog (the first look writes 800+ rows).
    await db.query(
      `INSERT INTO gp_state (store_id, in_catalog, coming, leaving, platforms, since, coming_since, leaving_since, last_seen)
       SELECT u.id, u.in_catalog, u.coming, u.leaving, COALESCE(string_to_array(NULLIF(u.platforms, ''), ','), '{}'),
              u.since, u.coming_since, u.leaving_since, u.last_seen
       FROM unnest($1::text[], $2::boolean[], $3::boolean[], $4::boolean[], $5::text[], $6::date[], $7::date[], $8::date[], $9::date[])
         AS u(id, in_catalog, coming, leaving, platforms, since, coming_since, leaving_since, last_seen)
       ON CONFLICT (store_id) DO UPDATE SET
         in_catalog = EXCLUDED.in_catalog, coming = EXCLUDED.coming, leaving = EXCLUDED.leaving,
         platforms = CASE WHEN EXCLUDED.in_catalog THEN EXCLUDED.platforms ELSE gp_state.platforms END,
         since = CASE WHEN EXCLUDED.in_catalog AND NOT gp_state.in_catalog THEN EXCLUDED.since ELSE gp_state.since END,
         coming_since = CASE WHEN EXCLUDED.coming AND NOT gp_state.coming THEN EXCLUDED.coming_since ELSE gp_state.coming_since END,
         leaving_since = CASE WHEN EXCLUDED.leaving AND NOT gp_state.leaving THEN EXCLUDED.leaving_since
                              WHEN NOT EXCLUDED.leaving THEN NULL ELSE gp_state.leaving_since END,
         last_seen = CASE WHEN EXCLUDED.in_catalog OR EXCLUDED.coming THEN EXCLUDED.last_seen ELSE gp_state.last_seen END`,
      [
        changes.map((change) => change.storeId),
        changes.map((change) => change.inCatalog),
        changes.map((change) => change.coming),
        changes.map((change) => change.leaving),
        changes.map((change) => change.platforms.join(",")),
        changes.map((change) => (change.inCatalog && (!bootstrap || change.events.includes("added")) ? today : null)),
        changes.map((change) => (change.coming ? today : null)),
        changes.map((change) => (change.leaving ? today : null)),
        changes.map((change) => (change.inCatalog || change.coming ? today : null)),
      ],
    );
    for (const change of changes) {
      for (const kind of change.events) {
        await db.query(`INSERT INTO gp_events (store_id, kind, on_date) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`, [
          change.storeId,
          kind,
          today,
        ]);
        summary.events!.push(`${kind}: ${change.storeId}`);
      }
    }

    // Store details for everything the page shows: coming, leaving, recently added, and anything that just moved.
    const moved = changes.filter((change) => change.events.length && (change.inCatalog || change.coming)).map((change) => change.storeId);
    const wanted = [...new Set([...lists.soon, ...lists.leaving, ...lists.recent, ...moved])];
    const stale = (
      await db.query<{ store_id: string }>(
        `SELECT store_id FROM gp_titles WHERE store_id = ANY($1::text[]) AND updated_at > now() - interval '7 days' AND poster_url IS NOT NULL`,
        [wanted],
      )
    ).rows.map((row) => row.store_id);
    const fetchIds = wanted.filter((id) => !stale.includes(id));
    const details = fetchIds.length ? await products(fetchIds) : [];
    for (const row of details) {
      await db.query(
        `INSERT INTO gp_titles (store_id, title, developer, publisher, release_date, category, poster_url, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, now())
         ON CONFLICT (store_id) DO UPDATE SET title = EXCLUDED.title, developer = EXCLUDED.developer,
           publisher = EXCLUDED.publisher, release_date = EXCLUDED.release_date, category = EXCLUDED.category,
           poster_url = EXCLUDED.poster_url, updated_at = now()`,
        [row.storeId, row.title, row.developer, row.publisher, row.releaseDate, row.category, row.poster],
      );
    }

    // Link each shown title to a GGMetric game, adding the game (and its studio) when we don't track it yet.
    const unlinked = (
      await db.query<{ store_id: string; title: string; developer: string | null; publisher: string | null; release_date: string | null; poster_url: string | null; category: string | null }>(
        `SELECT store_id, title, developer, publisher, release_date::text, poster_url, category FROM gp_titles
         WHERE game_id IS NULL AND store_id = ANY($1::text[])`,
        [wanted],
      )
    ).rows;
    const known = (await db.query<KnownGame>("SELECT id, slug, title, igdb_id, release_date::text FROM games")).rows;
    let created = 0;
    for (const row of unlinked) {
      const year = row.release_date ? Date.parse(`${row.release_date}T00:00:00Z`) / 1000 : undefined;
      const name = gameTitle(row.title);
      const same = findExisting(known, { id: -1, name, first_release_date: year });
      if (same) {
        await db.query("UPDATE gp_titles SET game_id = $2 WHERE store_id = $1", [row.store_id, same.id]);
        summary.gamesLinked!.push(same.slug);
        continue;
      }
      if (created >= MAX_NEW_GAMES) continue;
      const maker = row.developer || row.publisher;
      if (!maker) continue;
      const upcoming = !row.release_date || row.release_date > today;
      const studioId = await ensureStudio(db, maker, upcoming);
      const base = slugify(name);
      const taken = await db.query("SELECT 1 FROM games WHERE slug = $1", [base]);
      const slug = taken.rows.length ? `${base}-${row.release_date?.slice(0, 4) ?? row.store_id.toLowerCase()}` : base;
      const made = await db.query<{ id: string }>(
        `INSERT INTO games (slug, title, studio_id, platforms, genre, release_date, release_window, phase, cover_url, catalog_added_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) ON CONFLICT (slug) DO NOTHING RETURNING id`,
        [
          slug,
          name,
          studioId,
          ["Xbox"],
          row.category,
          row.release_date,
          row.release_date ? null : "TBA",
          upcoming ? "announced" : "post_launch",
          row.poster_url,
          upcoming ? null : new Date().toISOString(),
        ],
      );
      if (!made.rows[0]) continue;
      await db.query("UPDATE gp_titles SET game_id = $2 WHERE store_id = $1", [row.store_id, made.rows[0].id]);
      known.push({ id: made.rows[0].id, slug, title: row.title, igdb_id: null, release_date: row.release_date });
      summary.gamesAdded!.push(slug);
      created += 1;
    }

    Object.assign(summary, {
      bootstrap,
      catalog: new Set([...lists.console, ...lists.pc]).size,
      coming: lists.soon.length,
      leaving: lists.leaving.length,
    });
    await db.query("INSERT INTO gp_sync (ok, detail) VALUES (true, $1)", [JSON.stringify(summary)]);
    await db.query("DELETE FROM gp_sync WHERE ran_at < now() - interval '120 days'");
    return summary;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Game Pass sync failed";
    await db.query("INSERT INTO gp_sync (ok, detail) VALUES (false, $1)", [JSON.stringify({ error: message })]).catch(() => undefined);
    return { ok: false, error: message };
  }
}
