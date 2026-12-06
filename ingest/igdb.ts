import type { QueryResult, QueryResultRow } from "pg";
import { normalizePlatforms } from "@/lib/platforms";
import { findExisting, type KnownGame } from "./dedupe";
import { slugify } from "./text";

/**
 * IGDB discovery. Runs after the news sweep when TWITCH_CLIENT_ID and TWITCH_CLIENT_SECRET are set
 * (IGDB uses Twitch app credentials). For each tracked studio it:
 * - links the studio to its IGDB company and stores the company logo
 * - links existing games to IGDB and fills in missing covers
 * - adds new, upcoming main games that pass the buzz threshold
 * - records release-date moves on open games as unconfirmed delay events
 */

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

const IGDB = "https://api.igdb.com/v4";
const IMG = "https://images.igdb.com/igdb/image/upload";

/** Tracked studios that may not be in the database yet, with the names IGDB uses. */
export const TRACKED_STUDIO_NAMES: Record<string, string> = {
  bethesda: "Bethesda Game Studios",
  bioware: "BioWare",
  bungie: "Bungie",
  "cd-projekt-red": "CD Projekt RED",
  fromsoftware: "FromSoftware",
  "infinity-ward": "Infinity Ward",
  insomniac: "Insomniac Games",
  "naughty-dog": "Naughty Dog",
  playground: "Playground Games",
  respawn: "Respawn Entertainment",
  rockstar: "Rockstar North",
  "sucker-punch": "Sucker Punch Productions",
  "the-coalition": "The Coalition",
  "ubisoft-quebec": "Ubisoft Quebec",
};

/** IGDB `hypes` = follows before release. A game needs this many, or news mentions, to be added. */
export function minHypes(env = process.env.IGDB_MIN_HYPES): number {
  const parsed = Number(env);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 25;
}
const MIN_NEWS_MENTIONS = 3;
/** A release date has to move at least this far to count as a delay. */
const DELAY_DAYS = 14;

export type IgdbSummary = {
  ok: boolean;
  error?: string;
  studiosLinked: number;
  studiosAdded: string[];
  gamesLinked: number;
  gamesAdded: string[];
  coversFilled: number;
  delays: string[];
  skippedLowBuzz: number;
  datesFilled?: string[];
  mediaLinked?: string[];
  duplicatesSkipped?: string[];
  mediaFilled?: number;
};

export const ENSURE_MEDIA = [
  `ALTER TABLE games ADD COLUMN IF NOT EXISTS screenshots text[]`,
  `ALTER TABLE games ADD COLUMN IF NOT EXISTS videos jsonb`,
  `ALTER TABLE games ADD COLUMN IF NOT EXISTS media_checked_at timestamptz`,
  `ALTER TABLE games ADD COLUMN IF NOT EXISTS igdb_tried_at timestamptz`,
];

/** IGDB types that are a game's own release: main game, DLC, expansion, standalone expansion, remake, remaster, expanded game, port. */
const LINKABLE_TYPES = new Set([0, 1, 2, 4, 8, 9, 10, 11]);
const UNLINKED_PER_RUN = 30;
const RETRY_UNLINKED_DAYS = 30;

const MEDIA_REFRESH_DAYS = 14;
const MAX_SHOTS = 6;
const MAX_VIDEOS = 3;
const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

type IgdbMedia = {
  id: number;
  cover?: { image_id?: string };
  screenshots?: { image_id?: string }[];
  artworks?: { image_id?: string }[];
  videos?: { video_id?: string; name?: string }[];
};

/** Official trailers first (IGDB names them), then other videos, max three. */
export function pickVideos(videos: { video_id?: string; name?: string }[] = []): { id: string; name: string }[] {
  const valid = videos
    .filter((video) => video.video_id && YOUTUBE_ID.test(video.video_id))
    .map((video) => ({ id: video.video_id as string, name: (video.name ?? "Video").slice(0, 80) }));
  const trailers = valid.filter((video) => /trailer|reveal|launch|gameplay/i.test(video.name));
  const rest = valid.filter((video) => !trailers.includes(video));
  const seen = new Set<string>();
  return [...trailers, ...rest].filter((video) => !seen.has(video.id) && seen.add(video.id)).slice(0, MAX_VIDEOS);
}

/**
 * Screenshots and official trailers (YouTube ids) from IGDB, for every game GGMetric shows.
 * Games without an IGDB id are matched by exact title first. Media is refreshed every two weeks
 * until the game locks, so new trailers and screenshots appear on their own.
 */
async function fillMedia(client: Db, igdb: ReturnType<typeof igdbClient>, summary: IgdbSummary, unlinkedLimit = UNLINKED_PER_RUN) {
  for (const sql of ENSURE_MEDIA) await client.query(sql);
  summary.mediaLinked = [];
  // Each unlinked game is tried once a month, open games first, so a title IGDB doesn't know can't block the rest.
  const unlinked = (
    await client.query<{ id: string; slug: string; title: string }>(
      `SELECT id, slug, title FROM games
       WHERE igdb_id IS NULL AND (igdb_tried_at IS NULL OR igdb_tried_at < now() - interval '${RETRY_UNLINKED_DAYS} days')
       ORDER BY (phase NOT IN ('locked', 'cancelled')) DESC, release_date DESC NULLS LAST LIMIT ${unlinkedLimit}`,
    )
  ).rows;
  for (const game of unlinked) {
    await client.query("UPDATE games SET igdb_tried_at = now() WHERE id = $1", [game.id]);
    const hits = await igdb<IgdbGame>(
      "games",
      `search ${quote(game.title)}; fields id,name,game_type,category,platforms.abbreviation,platforms.name; limit 10;`,
    );
    const same = hits.filter((row) => normalTitle(row.name) === normalTitle(game.title));
    // Main game first; DLC and expansions (Ghost of Yōtei: Echoes of Sekigahara) match by exact title too.
    const hit = same.find((row) => isMainGame(row)) ?? same.find((row) => LINKABLE_TYPES.has(igdbType(row)));
    if (!hit) continue;
    const taken = await client.query("SELECT 1 FROM games WHERE igdb_id = $1", [hit.id]);
    if (taken.rows.length) continue;
    // Games added from one store's catalog only know that store's platform; merge IGDB's full list once linked.
    const platforms = (hit.platforms ?? []).map((row) => row.abbreviation || row.name || "").filter(Boolean);
    const current = await client.query<{ platforms: string[] }>("SELECT platforms FROM games WHERE id = $1", [game.id]);
    const merged =
      (current.rows[0]?.platforms.length ?? 0) <= 1
        ? normalizePlatforms([...(current.rows[0]?.platforms ?? []), ...platforms])
        : normalizePlatforms(current.rows[0]?.platforms ?? []);
    await client.query("UPDATE games SET igdb_id = $2, platforms = $3 WHERE id = $1", [game.id, hit.id, merged]);
    summary.mediaLinked.push(game.slug);
  }
  const due = (
    await client.query<{ id: string; igdb_id: number }>(
      `SELECT id, igdb_id FROM games
       WHERE igdb_id IS NOT NULL
         AND (media_checked_at IS NULL
              OR (phase NOT IN ('locked', 'cancelled') AND media_checked_at < now() - interval '${MEDIA_REFRESH_DAYS} days'))
       ORDER BY media_checked_at NULLS FIRST LIMIT 40`,
    )
  ).rows;
  if (!due.length) return;
  const media = await igdb<IgdbMedia>(
    "games",
    `fields id,cover.image_id,screenshots.image_id,artworks.image_id,videos.video_id,videos.name; ` +
      `where id = (${due.map((row) => row.igdb_id).join(",")}); limit ${due.length};`,
  );
  const byIgdb = new Map(media.map((row) => [row.id, row]));
  let filled = 0;
  for (const game of due) {
    const row = byIgdb.get(Number(game.igdb_id));
    const images = [...(row?.screenshots ?? []), ...(row?.artworks ?? [])]
      .map((image) => image.image_id)
      .filter((id): id is string => Boolean(id))
      .slice(0, MAX_SHOTS)
      .map((id) => `${IMG}/t_screenshot_big/${id}.jpg`);
    const videos = pickVideos(row?.videos);
    // Keep what we had when IGDB returns nothing this time.
    await client.query(
      `UPDATE games SET
         screenshots = CASE WHEN cardinality($2::text[]) > 0 THEN $2::text[] ELSE screenshots END,
         videos = CASE WHEN jsonb_array_length($3::jsonb) > 0 THEN $3::jsonb ELSE videos END,
         media_checked_at = now(),
         cover_url = COALESCE(cover_url, $4)
       WHERE id = $1`,
      [game.id, images, JSON.stringify(videos), row?.cover?.image_id ? `${IMG}/t_cover_big/${row.cover.image_id}.jpg` : null],
    );
    if (images.length || videos.length) filled += 1;
  }
  summary.mediaFilled = filled;
}

type IgdbGame = {
  id: number;
  name: string;
  slug?: string;
  url?: string;
  first_release_date?: number;
  game_type?: number | { id: number };
  category?: number;
  hypes?: number;
  cover?: { image_id?: string };
  platforms?: { abbreviation?: string; name?: string }[];
  genres?: { name?: string }[];
  involved_companies?: { company?: number; developer?: boolean }[];
  release_dates?: { date?: number; human?: string }[];
  alternative_names?: { name?: string }[];
};

type IgdbCompany = { id: number; name: string; logo?: { image_id?: string } };

/** A studio is added on its own once one of its games has this many IGDB follows. */
export function studioMinHypes(env = process.env.IGDB_STUDIO_MIN_HYPES): number {
  const parsed = Number(env);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 100;
}
const MAX_NEW_STUDIOS_PER_RUN = 2;

export const ENSURE_TRACKED = [
  `ALTER TABLE studios ADD COLUMN IF NOT EXISTS tracked boolean NOT NULL DEFAULT false`,
  // When a studio joined GGMetric. Rows that existed before this column stay null (no fake "new" date).
  `ALTER TABLE studios ADD COLUMN IF NOT EXISTS added_at timestamptz`,
  `ALTER TABLE studios ALTER COLUMN added_at SET DEFAULT now()`,
];

type BuzzGame = {
  id: number;
  name: string;
  hypes?: number;
  game_type?: number | { id: number };
  category?: number;
  first_release_date?: number;
  involved_companies?: { developer?: boolean; company?: { id: number; name: string; logo?: { image_id?: string } } }[];
};

export async function twitchToken(clientId: string, secret: string): Promise<string> {
  const params = new URLSearchParams({ client_id: clientId, client_secret: secret, grant_type: "client_credentials" });
  const response = await fetch(`https://id.twitch.tv/oauth2/token?${params}`, { method: "POST" });
  if (!response.ok) throw new Error(`Twitch token ${response.status}`);
  const body = (await response.json()) as { access_token?: string };
  if (!body.access_token) throw new Error("Twitch token missing");
  return body.access_token;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function igdbClient(clientId: string, token: string) {
  return async function igdb<T>(endpoint: string, body: string): Promise<T[]> {
    // IGDB allows 4 requests per second.
    await sleep(300);
    const response = await fetch(`${IGDB}/${endpoint}`, {
      method: "POST",
      headers: { "Client-ID": clientId, Authorization: `Bearer ${token}`, Accept: "application/json" },
      body,
    });
    if (!response.ok) throw new Error(`IGDB ${endpoint} ${response.status}: ${(await response.text()).slice(0, 160)}`);
    return (await response.json()) as T[];
  };
}

function quote(value: string): string {
  return `"${value.replace(/["\\]/g, "")}"`;
}

function igdbType(game: IgdbGame): number {
  const type = typeof game.game_type === "object" ? game.game_type?.id : game.game_type;
  return type ?? game.category ?? 0;
}

/** Main game only. IGDB moved from `category` to `game_type`; 0 is a main game in both. */
export function isMainGame(game: IgdbGame): boolean {
  return igdbType(game) === 0;
}

export function normalTitle(title: string): string {
  return slugify(title).replace(/-/g, "");
}

function isoDay(seconds: number | undefined): string | null {
  return seconds ? new Date(seconds * 1000).toISOString().slice(0, 10) : null;
}

/** A precise day only when IGDB's human date names one (e.g. "Feb 23, 2027", not "2027" or "Q1 2027"). */
export function releaseFields(game: IgdbGame): { release_date: string | null; release_window: string | null } {
  const day = isoDay(game.first_release_date);
  const human = game.release_dates?.find((row) => row.date === game.first_release_date)?.human ?? null;
  if (day && human && /\b\d{1,2},\s*\d{4}\b/.test(human)) return { release_date: day, release_window: null };
  if (human) return { release_date: null, release_window: human };
  return { release_date: day, release_window: day ? null : "TBA" };
}

function countMentions(title: string, headlines: string[]): number {
  const needle = title.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  if (needle.length < 4) return 0;
  return headlines.filter((headline) =>
    headline.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").includes(needle),
  ).length;
}

export async function runIgdbPass(
  client: Db,
  input: { studios: string[]; headlines: string[]; today: string; unlinkedLimit?: number },
): Promise<IgdbSummary> {
  const summary: IgdbSummary = {
    ok: true,
    studiosLinked: 0,
    studiosAdded: [],
    gamesLinked: 0,
    gamesAdded: [],
    coversFilled: 0,
    delays: [],
    skippedLowBuzz: 0,
  };
  const clientId = process.env.TWITCH_CLIENT_ID;
  const secret = process.env.TWITCH_CLIENT_SECRET;
  if (!clientId || !secret) return { ...summary, ok: false, error: "TWITCH_CLIENT_ID / TWITCH_CLIENT_SECRET unset" };

  const igdb = igdbClient(clientId, await twitchToken(clientId, secret));
  const threshold = minHypes();
  const now = Math.floor(Date.now() / 1000);

  // 0. New studios with buzz: the developer of a heavily followed upcoming or just-released main game.
  //    They join the tracked list (studios.tracked) and are processed below in this same run.
  for (const sql of ENSURE_TRACKED) await client.query(sql);
  const buzzing = await igdb<BuzzGame>(
    "games",
    `fields id,name,hypes,game_type,first_release_date,involved_companies.developer,` +
      `involved_companies.company.id,involved_companies.company.name,involved_companies.company.logo.image_id; ` +
      `where hypes >= ${studioMinHypes()} & (first_release_date >= ${now - 90 * 86400} | first_release_date = null); ` +
      `sort hypes desc; limit 50;`,
  );
  for (const game of buzzing) {
    if (summary.studiosAdded.length >= MAX_NEW_STUDIOS_PER_RUN) break;
    if (!isMainGame(game as IgdbGame)) continue;
    const developers = (game.involved_companies ?? []).filter((row) => row.developer && row.company?.id);
    // Co-developed games are skipped: the score needs one accountable studio.
    if (developers.length !== 1) continue;
    const company = developers[0].company!;
    const known = await client.query("SELECT 1 FROM studios WHERE igdb_id = $1 OR lower(name) = lower($2)", [
      company.id,
      company.name,
    ]);
    if (known.rows.length) continue;
    const slug = slugify(company.name);
    const logo = company.logo?.image_id ? `${IMG}/t_logo_med/${company.logo.image_id}.png` : null;
    await client.query(
      `INSERT INTO studios (slug, name, igdb_id, logo_url, tracked) VALUES ($1, $2, $3, $4, true)
       ON CONFLICT (slug) DO UPDATE SET tracked = true, igdb_id = COALESCE(studios.igdb_id, EXCLUDED.igdb_id)`,
      [slug, company.name, company.id, logo],
    );
    summary.studiosAdded.push(`${slug} (for ${game.name}, ${game.hypes} follows)`);
    if (!input.studios.includes(slug)) input.studios.push(slug);
  }

  for (const slug of input.studios) {
    const name = TRACKED_STUDIO_NAMES[slug];
    let studio = (
      await client.query<{ id: string; name: string; igdb_id: number | null }>(
        "SELECT id, name, igdb_id FROM studios WHERE slug = $1",
        [slug],
      )
    ).rows[0];

    // 1. Link the studio to its IGDB company (and add it if it is tracked but missing).
    let companyId = studio?.igdb_id ?? null;
    if (!companyId) {
      const lookup = name ?? studio?.name;
      if (!lookup) continue;
      const companies = await igdb<IgdbCompany>(
        "companies",
        `fields id,name,logo.image_id; where name ~ ${quote(lookup)}; limit 5;`,
      );
      const company = companies[0];
      if (!company) continue;
      companyId = company.id;
      const logo = company.logo?.image_id ? `${IMG}/t_logo_med/${company.logo.image_id}.png` : null;
      if (studio) {
        await client.query("UPDATE studios SET igdb_id = $2, logo_url = COALESCE(logo_url, $3) WHERE id = $1", [
          studio.id,
          companyId,
          logo,
        ]);
        summary.studiosLinked += 1;
      } else {
        const created = await client.query<{ id: string; name: string; igdb_id: number }>(
          `INSERT INTO studios (slug, name, igdb_id, logo_url) VALUES ($1, $2, $3, $4)
           ON CONFLICT (slug) DO UPDATE SET igdb_id = EXCLUDED.igdb_id RETURNING id, name, igdb_id`,
          [slug, company.name, companyId, logo],
        );
        studio = created.rows[0];
        summary.studiosAdded.push(slug);
      }
    }
    if (!studio) continue;

    // 2. Upcoming main games this studio develops.
    const games = await igdb<IgdbGame>(
      "games",
      `fields id,name,slug,url,first_release_date,game_type,hypes,cover.image_id,platforms.abbreviation,` +
        `genres.name,involved_companies.company,involved_companies.developer,release_dates.date,release_dates.human,` +
        `alternative_names.name; ` +
        `where involved_companies.company = ${companyId} & (first_release_date >= ${now - 90 * 86400} | first_release_date = null); ` +
        `sort hypes desc; limit 50;`,
    );

    const existing = (
      await client.query<{
        id: string;
        slug: string;
        title: string;
        igdb_id: number | null;
        cover_url: string | null;
        release_date: string | null;
        phase: string;
      }>(
        "SELECT id, slug, title, igdb_id, cover_url, release_date::text, phase FROM games WHERE studio_id = $1",
        [studio.id],
      )
    ).rows;

    for (const game of games) {
      if (!isMainGame(game)) continue;
      const developer = game.involved_companies?.some((row) => row.company === companyId && row.developer);
      if (!developer) continue;
      const cover = game.cover?.image_id ? `${IMG}/t_cover_big/${game.cover.image_id}.jpg` : null;
      const release = releaseFields(game);
      const match =
        existing.find((row) => row.igdb_id === game.id) ??
        existing.find((row) => normalTitle(row.title) === normalTitle(game.name));

      if (match) {
        if (match.igdb_id !== game.id || (!match.cover_url && cover)) {
          await client.query("UPDATE games SET igdb_id = $2, cover_url = COALESCE(cover_url, $3) WHERE id = $1", [
            match.id,
            game.id,
            cover,
          ]);
          if (match.igdb_id !== game.id) summary.gamesLinked += 1;
          if (!match.cover_url && cover) summary.coversFilled += 1;
        }
        // A window became an exact day (e.g. "2027" → "Feb 23, 2027"): store it.
        if (!match.release_date && release.release_date && match.phase !== "locked") {
          await client.query("UPDATE games SET release_date = $2, release_window = $3 WHERE id = $1", [
            match.id,
            release.release_date,
            release.release_window,
          ]);
          (summary.datesFilled ??= []).push(`${match.slug}: ${release.release_date}`);
          continue;
        }
        // Release date moved later by two weeks or more: record it, update the date.
        if (
          match.phase !== "locked" &&
          match.release_date &&
          release.release_date &&
          release.release_date > match.release_date &&
          (Date.parse(release.release_date) - Date.parse(match.release_date)) / 86_400_000 >= DELAY_DAYS
        ) {
          await recordDelay(client, {
            gameId: match.id,
            studioId: studio.id,
            title: match.title,
            from: match.release_date,
            to: release.release_date,
            igdbUrl: game.url ?? `https://www.igdb.com/games/${game.slug ?? game.id}`,
            today: input.today,
          });
          summary.delays.push(`${match.slug}: ${match.release_date} → ${release.release_date}`);
        }
        continue;
      }

      // 3. Already tracked under another studio or a different spelling? Then it's not new.
      const known = (
        await client.query<KnownGame>("SELECT id, slug, title, igdb_id, release_date::text FROM games")
      ).rows;
      const same = findExisting(known, game);
      if (same) {
        (summary.duplicatesSkipped ??= []).push(`${game.name} = ${same.slug}`);
        if (same.igdb_id == null) {
          await client.query("UPDATE games SET igdb_id = $2 WHERE id = $1 AND igdb_id IS NULL", [same.id, game.id]);
        }
        continue;
      }
      // 4. New game: add it only if it has buzz.
      const buzz = (game.hypes ?? 0) >= threshold || countMentions(game.name, input.headlines) >= MIN_NEWS_MENTIONS;
      if (!buzz) {
        summary.skippedLowBuzz += 1;
        continue;
      }
      const slugBase = slugify(game.name);
      // The slug is free unless an older, different game (a remake's original) has it: then add the year.
      const taken = await client.query("SELECT 1 FROM games WHERE slug = $1", [slugBase]);
      const year = release.release_date?.slice(0, 4) ?? (game.first_release_date ? isoDay(game.first_release_date)?.slice(0, 4) : null);
      const gameSlug = taken.rows.length ? `${slugBase}-${year ?? game.id}` : slugBase;
      const platforms = normalizePlatforms((game.platforms ?? []).map((row) => row.abbreviation || row.name || "").filter(Boolean));
      await client.query(
        `INSERT INTO games (slug, title, studio_id, platforms, genre, igdb_id, release_date, release_window, phase, cover_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'announced', $9)`,
        [
          gameSlug,
          game.name,
          studio.id,
          platforms,
          game.genres?.[0]?.name ?? null,
          game.id,
          release.release_date,
          release.release_window,
          cover,
        ],
      );
      summary.gamesAdded.push(gameSlug);
    }
  }
  await fillMedia(client, igdb, summary, input.unlinkedLimit);
  return summary;
}

async function recordDelay(
  client: Db,
  input: { gameId: string; studioId: string; title: string; from: string; to: string; igdbUrl: string; today: string },
) {
  const headline = `${input.title} release date moved from ${input.from} to ${input.to}`;
  const exists = await client.query("SELECT 1 FROM events WHERE game_id = $1 AND headline = $2", [input.gameId, headline]);
  if (exists.rows.length === 0) {
    const source = await client.query<{ id: string }>(
      `INSERT INTO sources (url, outlet, title, published_at, fetched_at, kind)
       VALUES ($1, 'IGDB', $2, now(), now(), 'api') RETURNING id`,
      [input.igdbUrl, headline],
    );
    const event = await client.query<{ id: string }>(
      `INSERT INTO events (type, game_id, studio_id, date, date_precision, headline, status, confidence)
       VALUES ('delay', $1, $2, $3, 'day', $4, 'unconfirmed', 0.6) RETURNING id`,
      [input.gameId, input.studioId, input.today, headline],
    );
    await client.query("INSERT INTO event_sources (event_id, source_id) VALUES ($1, $2) ON CONFLICT DO NOTHING", [
      event.rows[0].id,
      source.rows[0].id,
    ]);
  }
  await client.query("UPDATE games SET release_date = $2 WHERE id = $1", [input.gameId, input.to]);
}
