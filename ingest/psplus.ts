import type { QueryResult, QueryResultRow } from "pg";
import { findExisting, titleKey, type KnownGame } from "./dedupe";
import { igdbClient, isMainGame, normalTitle, twitchToken } from "./igdb";
import { decodeXml, slugify } from "./text";

/**
 * PlayStation Plus tracker. Sony has no public catalog feed, so we read the PlayStation Blog's PS Plus posts
 * (the monthly Essential games and the Extra/Premium Game Catalog lineups). We read each lineup out of the post,
 * keep our own history, and mark a game Returning when it shows up again after an earlier lineup (worked out
 * when the page is built, so lineups read out of order still come out right).
 * Each game becomes a GGMetric game (studio and release date from IGDB) so it's called or graded like the rest.
 */

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

const FEED = "https://blog.playstation.com/category/ps-plus/feed/";
const LINEUP = /PlayStation Plus (Monthly Games|Game Catalog)/i;
const MAX_POSTS_PER_RUN = 4;
const MAX_NEW_GAMES = 40;
const SYNC_EVERY_HOURS = 20;
const IMG = "https://images.igdb.com/igdb/image/upload";

export const ENSURE_PSPLUS = [
  // Columns other passes also add; created here too so this sync never waits on them.
  `ALTER TABLE games ADD COLUMN IF NOT EXISTS catalog_added_at timestamptz`,
  `ALTER TABLE studios ADD COLUMN IF NOT EXISTS tracked boolean NOT NULL DEFAULT false`,
  `CREATE TABLE IF NOT EXISTS ps_posts (
    url text PRIMARY KEY,
    title text NOT NULL,
    kind text NOT NULL,
    published date,
    available_from date,
    ok boolean NOT NULL DEFAULT false,
    error text,
    read_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS ps_entries (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    key text NOT NULL,
    title text NOT NULL,
    tier text NOT NULL,
    platforms text[] NOT NULL DEFAULT '{}',
    post_url text NOT NULL,
    available_from date,
    game_id uuid,
    UNIQUE (key, post_url)
  )`,
  `CREATE TABLE IF NOT EXISTS ps_sync (
    id serial PRIMARY KEY,
    ran_at timestamptz NOT NULL DEFAULT now(),
    ok boolean NOT NULL,
    detail jsonb NOT NULL DEFAULT '{}'
  )`,
];

export type PsPlusSummary = {
  ok: boolean;
  skipped?: boolean;
  error?: string;
  posts?: string[];
  entries?: number;
  gamesAdded?: string[];
  gamesLinked?: string[];
};

export type FeedPost = { url: string; title: string; published: string | null; kind: "monthly" | "catalog"; text: string };

/** The PS Plus lineup posts in the blog feed, oldest first. */
export function lineupPosts(xml: string): FeedPost[] {
  const items = xml.split(/<item>/).slice(1);
  const posts: FeedPost[] = [];
  for (const item of items) {
    const pick = (tag: string) => item.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1] ?? "";
    const title = decodeXml(pick("title"));
    const kind = title.match(LINEUP)?.[1]?.toLowerCase().startsWith("monthly") ? "monthly" : title.match(LINEUP) ? "catalog" : null;
    if (!kind) continue;
    const date = Date.parse(decodeXml(pick("pubDate")));
    posts.push({
      url: decodeXml(pick("link")),
      title,
      published: Number.isFinite(date) ? new Date(date).toISOString().slice(0, 10) : null,
      kind,
      text: decodeXml(pick("content:encoded")).slice(0, 16_000),
    });
  }
  return posts.reverse();
}

export type Lineup = {
  available_from: string | null;
  games: { title: string; tier: "Essential" | "Extra" | "Premium"; platforms: string[] }[];
};

/** Keeps only well-formed rows from what Claude returned. */
export function cleanLineup(raw: unknown, kind: FeedPost["kind"]): Lineup {
  const body = (raw ?? {}) as { available_from?: unknown; games?: unknown };
  const date = typeof body.available_from === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.available_from) ? body.available_from : null;
  const games = Array.isArray(body.games) ? body.games : [];
  const seen = new Set<string>();
  const out: Lineup["games"] = [];
  for (const row of games as { title?: unknown; tier?: unknown; platforms?: unknown }[]) {
    const title = typeof row.title === "string" ? row.title.replace(/[™®©]/g, "").replace(/\s+/g, " ").trim() : "";
    if (!title || title.length > 120) continue;
    const tier = kind === "monthly" ? "Essential" : row.tier === "Premium" ? "Premium" : "Extra";
    const key = titleKey(title);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const platforms = Array.isArray(row.platforms) ? row.platforms.filter((p): p is string => typeof p === "string").slice(0, 4) : [];
    out.push({ title, tier, platforms });
  }
  return { available_from: date, games: out };
}

async function readLineup(post: FeedPost): Promise<Lineup> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("ANTHROPIC_API_KEY unset");
  const prompt =
    `This is a PlayStation Blog post announcing a PlayStation Plus ${post.kind === "monthly" ? "Monthly Games (Essential tier)" : "Game Catalog (Extra and Premium tiers)"} lineup.\n` +
    `Title: ${post.title}\nPublished: ${post.published ?? "unknown"}\n\n${post.text}\n\n` +
    `List every game joining PlayStation Plus in this lineup. Leave out DLC, add-ons, trials, and games mentioned only as leaving or from earlier months. ` +
    `For Game Catalog posts, mark games listed under Premium or "Classics" as tier "Premium", everything else "Extra". ` +
    `available_from is the date the lineup becomes playable (YYYY-MM-DD), from the post. ` +
    `Return only JSON: {"available_from": "YYYY-MM-DD" or null, "games": [{"title": "...", "tier": "Essential|Extra|Premium", "platforms": ["PS5", "PS4"]}]}`;
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    signal: AbortSignal.timeout(60_000),
    body: JSON.stringify({
      model: process.env.ANTHROPIC_EXTRACTION_MODEL ?? "claude-haiku-5-5",
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!response.ok) throw new Error(`Claude ${response.status}`);
  const body = (await response.json()) as { content?: { type: string; text?: string }[] };
  const text = body.content?.find((part) => part.type === "text")?.text ?? "";
  return cleanLineup(JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)), post.kind);
}

type IgdbHit = {
  id: number;
  name: string;
  first_release_date?: number;
  cover?: { image_id?: string };
  game_type?: number | { id: number };
  category?: number;
  involved_companies?: { developer?: boolean; publisher?: boolean; company?: { name?: string } }[];
};

async function ensureStudio(db: Db, name: string, upcoming: boolean): Promise<string> {
  const slug = slugify(name);
  const found = await db.query<{ id: string }>("SELECT id FROM studios WHERE slug = $1 OR lower(name) = lower($2) LIMIT 1", [slug, name]);
  if (found.rows[0]) {
    if (upcoming) await db.query("UPDATE studios SET tracked = true WHERE id = $1", [found.rows[0].id]);
    return found.rows[0].id;
  }
  const made = await db.query<{ id: string }>(
    `INSERT INTO studios (slug, name, tracked) VALUES ($1, $2, $3)
     ON CONFLICT (slug) DO UPDATE SET tracked = studios.tracked OR EXCLUDED.tracked RETURNING id`,
    [slug, name, upcoming],
  );
  return made.rows[0].id;
}

export async function runPsPlusSync(db: Db, today: string, options: { force?: boolean } = {}): Promise<PsPlusSummary> {
  for (const sql of ENSURE_PSPLUS) await db.query(sql);
  if (!options.force) {
    const last = await db.query<{ n: string }>(
      `SELECT count(*)::text AS n FROM ps_sync WHERE ok AND ran_at > now() - interval '${SYNC_EVERY_HOURS} hours'`,
    );
    if (Number(last.rows[0]?.n ?? 0) > 0) return { ok: true, skipped: true };
  }
  const summary: PsPlusSummary = { ok: true, posts: [], entries: 0, gamesAdded: [], gamesLinked: [] };
  try {
    const response = await fetch(FEED, { signal: AbortSignal.timeout(20_000), headers: { "User-Agent": "GGMetric/1.0 (+https://ggmetric.com)" } });
    if (!response.ok) throw new Error(`PlayStation Blog feed ${response.status}`);
    const posts = lineupPosts(await response.text());
    const done = new Set(
      (await db.query<{ url: string }>("SELECT url FROM ps_posts WHERE ok")).rows.map((row) => row.url),
    );
    // Newest first, so this month's lineup shows up on the first run; older months fill in on later days.
    for (const post of posts.filter((row) => !done.has(row.url)).reverse().slice(0, MAX_POSTS_PER_RUN)) {
      try {
        const lineup = await readLineup(post);
        const from = lineup.available_from ?? post.published;
        for (const game of lineup.games) {
          const key = titleKey(game.title);
          await db.query(
            `INSERT INTO ps_entries (key, title, tier, platforms, post_url, available_from)
             VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (key, post_url) DO NOTHING`,
            [key, game.title, game.tier, game.platforms, post.url, from],
          );
          summary.entries! += 1;
        }
        await db.query(
          `INSERT INTO ps_posts (url, title, kind, published, available_from, ok) VALUES ($1, $2, $3, $4, $5, true)
           ON CONFLICT (url) DO UPDATE SET ok = true, error = NULL, available_from = EXCLUDED.available_from, read_at = now()`,
          [post.url, post.title, post.kind, post.published, from],
        );
        summary.posts!.push(`${post.title.slice(0, 60)} (${lineup.games.length})`);
      } catch (error) {
        const message = error instanceof Error ? error.message : "read failed";
        await db.query(
          `INSERT INTO ps_posts (url, title, kind, published, ok, error) VALUES ($1, $2, $3, $4, false, $5)
           ON CONFLICT (url) DO UPDATE SET error = EXCLUDED.error, read_at = now()`,
          [post.url, post.title, post.kind, post.published, message],
        );
      }
    }

    // Link entries to GGMetric games; add the ones we don't track yet, with studio and date from IGDB.
    const unlinked = (
      await db.query<{ key: string; title: string; available_from: string | null }>(
        `SELECT DISTINCT ON (key) key, title, available_from::text FROM ps_entries WHERE game_id IS NULL ORDER BY key, available_from DESC`,
      )
    ).rows;
    if (unlinked.length) {
      const known = (await db.query<KnownGame>("SELECT id, slug, title, igdb_id, release_date::text FROM games")).rows;
      const clientId = process.env.TWITCH_CLIENT_ID;
      const secret = process.env.TWITCH_CLIENT_SECRET;
      const igdb = clientId && secret ? igdbClient(clientId, await twitchToken(clientId, secret)) : null;
      let created = 0;
      for (const row of unlinked) {
        let gameId: string | null = null;
        const same = findExisting(known, { id: -1, name: row.title });
        if (same) {
          gameId = same.id;
          summary.gamesLinked!.push(same.slug);
        } else if (igdb && created < MAX_NEW_GAMES) {
          const hits = await igdb<IgdbHit>(
            "games",
            `search "${row.title.replace(/["\\]/g, "")}"; fields id,name,first_release_date,cover.image_id,game_type,category,` +
              `involved_companies.developer,involved_companies.publisher,involved_companies.company.name; limit 10;`,
          ).catch(() => []);
          const hit = hits.find((game) => isMainGame(game as never) && normalTitle(game.name) === normalTitle(row.title));
          const byId = hit ? known.find((game) => game.igdb_id === hit.id) : null;
          if (byId) {
            gameId = byId.id;
          } else if (hit) {
            const maker =
              hit.involved_companies?.find((company) => company.developer)?.company?.name ??
              hit.involved_companies?.find((company) => company.publisher)?.company?.name;
            if (maker) {
              const released = hit.first_release_date ? new Date(hit.first_release_date * 1000).toISOString().slice(0, 10) : null;
              const upcoming = !released || released > today;
              const studioId = await ensureStudio(db, maker, upcoming);
              const base = slugify(hit.name.replace(/[™®©]/g, ""));
              const taken = await db.query("SELECT 1 FROM games WHERE slug = $1", [base]);
              const slug = taken.rows.length ? `${base}-${released?.slice(0, 4) ?? hit.id}` : base;
              const made = await db.query<{ id: string }>(
                `INSERT INTO games (slug, title, studio_id, platforms, igdb_id, release_date, release_window, phase, cover_url, catalog_added_at)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) ON CONFLICT (slug) DO NOTHING RETURNING id`,
                [
                  slug,
                  hit.name.replace(/[™®©]/g, "").trim(),
                  studioId,
                  ["PS5"],
                  hit.id,
                  released,
                  released ? null : "TBA",
                  upcoming ? "announced" : "post_launch",
                  hit.cover?.image_id ? `${IMG}/t_cover_big/${hit.cover.image_id}.jpg` : null,
                  upcoming ? null : new Date().toISOString(),
                ],
              );
              if (made.rows[0]) {
                gameId = made.rows[0].id;
                known.push({ id: gameId, slug, title: hit.name, igdb_id: hit.id, release_date: released });
                summary.gamesAdded!.push(slug);
                created += 1;
              }
            }
          }
        }
        if (gameId) await db.query("UPDATE ps_entries SET game_id = $2 WHERE key = $1", [row.key, gameId]);
      }
    }

    await db.query("INSERT INTO ps_sync (ok, detail) VALUES (true, $1)", [JSON.stringify(summary)]);
    await db.query("DELETE FROM ps_sync WHERE ran_at < now() - interval '120 days'");
    return summary;
  } catch (error) {
    const message = error instanceof Error ? error.message : "PS Plus sync failed";
    await db.query("INSERT INTO ps_sync (ok, detail) VALUES (false, $1)", [JSON.stringify({ error: message })]).catch(() => undefined);
    return { ok: false, error: message };
  }
}
