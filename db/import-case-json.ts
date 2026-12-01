/**
 * Seed studios, games, events, and scores from the JSON case-file pack.
 * data/*.json is the source. Rendered HTML is not.
 *
 * A news-ingest correction newer than its case file is left in place when
 * the case-file Flop Risk disagrees. Those rows are not deleted.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import pg from "pg";
import { eventFromStatusNote, isStudioStatusNote } from "./case-events";
import { parseCaseJson, slugify, type ParsedGame, type ParsedStudio } from "./parse-case-html";
import {
  bandFromFlopRisk,
  caseFileWeightsFor,
  flopRisk,
  isLowSample,
  type SignalKey,
  type SignalValues,
} from "../lib/scoring";

function loadEnv() {
  if (process.env.DATABASE_URL) return;
  const text = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const match = trimmed.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match) process.env[match[1]] = match[2].replace(/\r$/, "");
  }
}

loadEnv();

const PACK_DIR =
  process.env.CASE_JSON_DIR ??
  "/tmp/case-pack/data";

/** JSON slug → studio slug already on the site. */
const SITE_SLUG: Record<string, string> = {
  "playground-games": "playground",
};

const LEAVE = new Set(["bioware", "the-coalition"]);
const CLOSED = new Set(["Hit", "Solid", "Mixed", "Flop"]);

type CorrectionRow = {
  game_slug: string;
  risk: number;
  created_at: Date;
  what_changed: string | null;
  reason: string | null;
};

function normTitle(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function tokens(value: string): string[] {
  return normTitle(value)
    .split(" ")
    .filter((word) => word.length > 2);
}

function similarText(left: string, right: string): boolean {
  const a = tokens(left);
  const b = new Set(tokens(right));
  if (!a.length || !b.size) return false;
  const overlap = a.filter((word) => b.has(word)).length;
  return overlap / Math.min(a.length, b.size) >= 0.6;
}

function publisherIdentity(name: string | null): { slug: string; name: string } | null {
  if (!name?.trim()) return null;
  const raw = name.trim();
  if (/^independent\b/i.test(raw)) return { slug: "independent", name: "Independent" };
  if (/^microsoft\b/i.test(raw)) return { slug: "microsoft", name: "Microsoft" };
  if (/electronic arts|^ea\b/i.test(raw)) return { slug: "ea", name: "EA" };
  if (/^sony\b/i.test(raw)) return { slug: "sony-interactive-entertainment", name: "Sony Interactive Entertainment" };
  if (/take-two|rockstar games/i.test(raw)) return { slug: "take-two-interactive", name: "Take-Two Interactive" };
  if (/^ubisoft\b/i.test(raw)) return { slug: "ubisoft", name: "Ubisoft" };
  if (/^kadokawa\b/i.test(raw)) return { slug: "kadokawa", name: "Kadokawa" };
  if (/^cd projekt\b/i.test(raw)) return { slug: "cd-projekt", name: "CD Projekt" };
  if (/^warner\b/i.test(raw)) return { slug: "warner-bros-games", name: "Warner Bros. Games" };
  if (/^activision\b/i.test(raw)) return { slug: "activision", name: "Activision" };
  if (/^tencent\b/i.test(raw)) return { slug: "tencent", name: "Tencent" };
  const short = raw.split("(")[0].split("/")[0].split(";")[0].trim();
  return { slug: slugify(short).slice(0, 60) || "publisher", name: short };
}

function eventType(text: string): string {
  const value = text.toLowerCase();
  if (/laid off|layoffs|layoff/.test(value)) return "layoffs";
  if (/acquir/.test(value)) return "acquisition";
  if (/\bsale\b|sold to|divest/.test(value)) return "sale";
  if (/shut down|shutdown|closure|servers shut|closed/.test(value)) return "shutdown";
  if (/delay/.test(value)) return "delay";
  if (/resign|depart|leaves|left the/.test(value)) return "departure";
  if (/reveal|announce|unveiled|showcase|direct|game fest/.test(value)) return "news";
  return "note";
}

function phaseFor(game: ParsedGame, today: string): "announced" | "in_development" | "post_launch" | "locked" {
  if (!game.releaseDate) return "announced";
  if (game.releaseDate > today) return "in_development";
  if (game.outcome && CLOSED.has(game.outcome)) return "locked";
  return "post_launch";
}

function scoreGame(game: ParsedGame) {
  const values = game.signals as SignalValues;
  const { weights, versionId } = caseFileWeightsFor(values);
  const risk = flopRisk(values, weights);
  if (risk == null) throw new Error(`${game.title} is missing a weighted signal`);
  return { risk, versionId, band: bandFromFlopRisk(risk), values };
}

function displayedRisk(row: { phase: string; outcome: string | null; official: number | null; latest: number | null }): number | null {
  if (row.phase === "locked" || row.outcome) return row.official;
  return row.latest ?? row.official;
}

async function ensurePublisher(client: pg.Client, name: string | null): Promise<string | null> {
  const identity = publisherIdentity(name);
  if (!identity) return null;
  const existing = await client.query<{ id: string }>("SELECT id FROM publishers WHERE slug = $1", [identity.slug]);
  if (existing.rows[0]) return existing.rows[0].id;
  const inserted = await client.query<{ id: string }>(
    "INSERT INTO publishers (slug, name) VALUES ($1, $2) RETURNING id",
    [identity.slug, identity.name],
  );
  return inserted.rows[0].id;
}

async function ensurePerson(client: pg.Client, name: string): Promise<string> {
  const slug = slugify(name).slice(0, 70) || "lead";
  const existing = await client.query<{ id: string }>("SELECT id FROM people WHERE slug = $1", [slug]);
  if (existing.rows[0]) return existing.rows[0].id;
  const inserted = await client.query<{ id: string }>(
    "INSERT INTO people (slug, name) VALUES ($1, $2) RETURNING id",
    [slug, name],
  );
  return inserted.rows[0].id;
}

async function insertSignals(
  client: pg.Client,
  snapshotId: string,
  values: SignalValues,
  sourceIds: string[],
  why: string,
) {
  const reason = why || "Hand-entered from the case file. The case file did not split this number into its own reason.";
  for (const [signal, value] of Object.entries(values) as [SignalKey, number | undefined][]) {
    if (value == null) continue;
    await client.query(
      `INSERT INTO signal_scores (snapshot_id, signal, value, reason, source_ids)
       VALUES ($1, $2, $3, $4, $5)`,
      [snapshotId, signal, value, reason, sourceIds],
    );
  }
}

async function insertCitedSources(
  client: pg.Client,
  cited: { title: string; url: string | null }[],
): Promise<string[]> {
  const ids: string[] = [];
  for (const source of cited) {
    if (source.url) {
      const existing = await client.query<{ id: string }>("SELECT id FROM sources WHERE url = $1 LIMIT 1", [source.url]);
      if (existing.rows[0]) {
        ids.push(existing.rows[0].id);
        continue;
      }
    }
    const inserted = await client.query<{ id: string }>(
      `INSERT INTO sources (url, outlet, title, fetched_at, kind)
       VALUES ($1, 'Case file', $2, now(), 'news') RETURNING id`,
      [source.url, source.title || source.url || "Case file"],
    );
    ids.push(inserted.rows[0].id);
  }
  return ids;
}

async function main() {
  const dry = process.argv.includes("--dry-run");
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  const today = new Date().toISOString().slice(0, 10);
  const enteredAt = new Date();
  const lockAt = new Date(enteredAt.getTime() + 1000);

  const files = readdirSync(PACK_DIR)
    .filter((name) => name.endsWith(".json"))
    .sort();

  const report: {
    slug: string;
    name: string;
    action: "created" | "updated";
    added: { slug: string; title: string; risk: number; outcome: string | null }[];
    changed: { title: string; slug: string; from: number | null; to: number }[];
    unchanged: string[];
    eventsAdded: number;
    kept: { title: string; slug: string; caseRisk: number; keptRisk: number; reason: string }[];
  }[] = [];

  try {
    await client.query("BEGIN");
    const taken = new Set(
      (await client.query<{ slug: string }>("SELECT slug FROM games")).rows.map((row) => row.slug),
    );
    const corrections = await client.query<{
      game_slug: string;
      risk: string;
      created_at: Date;
      what_changed: string | null;
      reason: string | null;
    }>(
      `SELECT g.slug AS game_slug, s.flop_risk::float8::text AS risk, c.created_at,
              c.what_changed, c.reason
       FROM corrections c
       JOIN score_snapshots s ON s.id = c.snapshot_id
       JOIN games g ON g.id = s.game_id
       ORDER BY c.created_at DESC`,
    );
    const correctionByGame = new Map<string, CorrectionRow>();
    for (const row of corrections.rows) {
      if (correctionByGame.has(row.game_slug)) continue;
      correctionByGame.set(row.game_slug, {
        game_slug: row.game_slug,
        risk: Number(row.risk),
        created_at: new Date(row.created_at),
        what_changed: row.what_changed,
        reason: row.reason,
      });
    }

    const before = await client.query<{ slug: string }>("SELECT slug FROM studios");
    const beforeSlugs = new Set(before.rows.map((row) => row.slug));

    for (const file of files) {
      const raw = JSON.parse(readFileSync(`${PACK_DIR}/${file}`, "utf8")) as Record<string, unknown>;
      const parsed: ParsedStudio = parseCaseJson(raw);
      const siteSlug = SITE_SLUG[parsed.slug] ?? parsed.slug;
      if (LEAVE.has(siteSlug)) continue;
      if (process.argv.includes("--create-only") && beforeSlugs.has(siteSlug)) {
        console.log(`present\t${siteSlug}\t${parsed.name}`);
        continue;
      }
      const fileTime = statSync(`${PACK_DIR}/${file}`).mtime;
      const studioRow = await client.query<{ id: string }>("SELECT id FROM studios WHERE slug = $1", [siteSlug]);
      let studioId = studioRow.rows[0]?.id ?? null;
      const created = !studioId;
      if (!studioId) {
        const ownerId = await ensurePublisher(client, parsed.owner);
        const inserted = await client.query<{ id: string }>(
          `INSERT INTO studios (slug, name, location, founded, current_owner_id)
           VALUES ($1, $2, $3, $4, $5) RETURNING id`,
          [
            siteSlug,
            parsed.name,
            parsed.location,
            parsed.foundedYear ? `${parsed.foundedYear}-01-01` : null,
            ownerId,
          ],
        );
        studioId = inserted.rows[0].id;
      }

      const sourceIds = await insertCitedSources(client, parsed.sources);
      const studioSource = await client.query<{ id: string }>(
        `INSERT INTO sources (url, outlet, title, fetched_at, kind)
         VALUES (NULL, 'Case file', $1, now(), 'news') RETURNING id`,
        [`${parsed.name} case file`],
      );
      const sourceId = studioSource.rows[0].id;
      if (created && parsed.owner) {
        const ownerId = await ensurePublisher(client, parsed.owner);
        if (ownerId) {
          await client.query(
            `INSERT INTO studio_ownership (studio_id, publisher_id, start_date, source_id)
             VALUES ($1, $2, $3, $4)`,
            [studioId, ownerId, parsed.foundedYear ? `${parsed.foundedYear}-01-01` : null, sourceId],
          );
        }
      }
      if (created) {
        for (const row of parsed.headcount) {
          const numeric = Number(String(row.label).replace(/[^0-9.]/g, ""));
          await client.query(
            `INSERT INTO studio_headcount (studio_id, as_of, value, label, source_id)
             VALUES ($1, $2, $3, $4, $5)`,
            [
              studioId,
              row.year ? `${row.year}-01-01` : null,
              Number.isFinite(numeric) && numeric > 0 ? numeric : null,
              row.label,
              sourceId,
            ],
          );
        }
      }

      const existingEvents = await client.query<{ year: string | null; headline: string; summary: string | null }>(
        `SELECT EXTRACT(YEAR FROM date)::text AS year, headline, summary
         FROM events WHERE studio_id = $1`,
        [studioId],
      );
      let eventsAdded = 0;
      for (const event of parsed.events) {
        const already = existingEvents.rows.some((row) => {
          if (row.year != null && Number(row.year) !== event.year) return false;
          const haystack = `${row.headline} ${row.summary ?? ""}`;
          return similarText(haystack, event.text) || normTitle(row.headline) === normTitle(event.text);
        });
        if (already || isStudioStatusNote(event.text, parsed.studioNow)) continue;
        const filed = eventFromStatusNote({
          text: event.text,
          date: `${event.year}-01-01`,
          type: eventType(event.text),
        });
        if (!filed) continue;
        const headline = filed.text.length > 180 ? `${filed.text.slice(0, 177).trimEnd()}...` : filed.text;
        const inserted = await client.query<{ id: string }>(
          `INSERT INTO events (type, studio_id, date, date_precision, headline, summary, status)
           VALUES ($1, $2, $3, 'year', $4, $5, 'confirmed') RETURNING id`,
          [filed.type, studioId, filed.date, headline, filed.text],
        );
        if (sourceIds[0]) {
          await client.query(
            `INSERT INTO event_sources (event_id, source_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
            [inserted.rows[0].id, sourceIds[0]],
          );
        }
        existingEvents.rows.push({ year: String(event.year), headline, summary: filed.text });
        eventsAdded += 1;
      }
      const statusEvent = eventFromStatusNote({ text: parsed.studioNow });
      if (statusEvent) {
        const headline = statusEvent.text.length > 180 ? `${statusEvent.text.slice(0, 177).trimEnd()}...` : statusEvent.text;
        await client.query(
          `INSERT INTO events (type, studio_id, date, date_precision, headline, summary, status)
           VALUES ($1, $2, $3, 'day', $4, $5, 'confirmed')`,
          [statusEvent.type, studioId, statusEvent.date, headline, statusEvent.text],
        );
        eventsAdded += 1;
      }

      const existingGames = await client.query<{
        id: string;
        slug: string;
        title: string;
        phase: string;
        release_date: string | null;
        official: string | null;
        latest: string | null;
        outcome: string | null;
      }>(
        `SELECT g.id, g.slug, g.title, g.phase, g.release_date::text,
                (SELECT flop_risk::float8::text FROM score_snapshots
                  WHERE game_id = g.id AND is_official_prediction
                  ORDER BY created_at DESC LIMIT 1) AS official,
                (SELECT flop_risk::float8::text FROM score_snapshots
                  WHERE game_id = g.id AND flop_risk IS NOT NULL
                  ORDER BY created_at DESC LIMIT 1) AS latest,
                (SELECT band FROM score_snapshots
                  WHERE game_id = g.id AND kind = 'lock'
                  ORDER BY created_at DESC LIMIT 1) AS outcome
         FROM games g WHERE g.studio_id = $1`,
        [studioId],
      );
      const byTitle = new Map(existingGames.rows.map((row) => [normTitle(row.title), row]));
      const studioReport = {
        slug: siteSlug,
        name: parsed.name,
        action: created ? "created" as const : "updated" as const,
        added: [] as { slug: string; title: string; risk: number; outcome: string | null }[],
        changed: [] as { title: string; slug: string; from: number | null; to: number }[],
        unchanged: [] as string[],
        eventsAdded,
        kept: [] as { title: string; slug: string; caseRisk: number; keptRisk: number; reason: string }[],
      };

      let lockedCount = 0;
      for (const game of parsed.games) {
        if (!game.title) throw new Error(`${siteSlug} has a game with no title`);
        const scored = scoreGame(game);
        if (game.outcome && CLOSED.has(game.outcome)) lockedCount += 1;
        const found = byTitle.get(normTitle(game.title));
        const why = game.why.join(" ");
        if (found) {
          const phase = phaseFor(game, today);
          await client.query(
            `UPDATE games
             SET release_date = COALESCE($2::date, release_date),
                 release_window = COALESCE($3, release_window),
                 platforms = CASE WHEN cardinality($4::text[]) > 0 THEN $4::text[] ELSE platforms END,
                 phase = $5,
                 dev_start = COALESCE($6::date, dev_start),
                 publisher_id = COALESCE($7, publisher_id),
                 co_developers = CASE WHEN cardinality($8::text[]) > 0 THEN $8::text[] ELSE co_developers END
             WHERE id = $1`,
            [
              found.id,
              game.releaseDate,
              game.releaseWindow,
              game.platforms,
              phase,
              game.startYear ? `${game.startYear}-01-01` : null,
              await ensurePublisher(client, game.publisher),
              game.coDevelopers,
            ],
          );
          const current = displayedRisk({
            phase: found.phase,
            outcome: found.outcome,
            official: found.official == null ? null : Number(found.official),
            latest: found.latest == null ? null : Number(found.latest),
          });
          const correction = correctionByGame.get(found.slug);
          if (correction && correction.created_at > fileTime && correction.risk !== scored.risk) {
            studioReport.kept.push({
              title: game.title,
              slug: found.slug,
              caseRisk: scored.risk,
              keptRisk: correction.risk,
              reason: correction.reason ?? correction.what_changed ?? "News-ingest correction",
            });
            continue;
          }
          if (correction && correction.risk === scored.risk) {
            studioReport.kept.push({
              title: game.title,
              slug: found.slug,
              caseRisk: scored.risk,
              keptRisk: correction.risk,
              reason: `Agrees with the case file. ${correction.reason ?? correction.what_changed ?? "News-ingest correction"}`,
            });
          }
          if (current === scored.risk) {
            studioReport.unchanged.push(game.title);
            if (game.outcome && CLOSED.has(game.outcome) && found.outcome !== game.outcome) {
              await client.query(
                `INSERT INTO score_snapshots (
                   game_id, created_at, kind, flop_risk, success_score, live_risk, band,
                   change_note, is_official_prediction, weight_version_id
                 ) VALUES ($1, $2, 'lock', $3, NULL, NULL, $4, $5, false, $6)`,
                [
                  found.id,
                  lockAt.toISOString(),
                  scored.risk,
                  game.outcome,
                  `Case-file outcome: ${game.outcome}. Flop Risk is the launch-day call. Success Score components were not in the case file.`,
                  scored.versionId,
                ],
              );
            }
            continue;
          }
          const note = `Case-file refresh. Weight version ${scored.versionId}. ${why}`.trim();
          const snapshot = await client.query<{ id: string }>(
            `INSERT INTO score_snapshots (
               game_id, created_at, kind, flop_risk, success_score, live_risk, band,
               change_note, is_official_prediction, weight_version_id
             ) VALUES ($1, $2, 'correction', $3, NULL, NULL, $4, $5, true, $6)
             RETURNING id`,
            [found.id, enteredAt.toISOString(), scored.risk, scored.band, note, scored.versionId],
          );
          const gameSourceIds = await insertCitedSources(client, game.sources);
          await insertSignals(client, snapshot.rows[0].id, scored.values, gameSourceIds.length ? gameSourceIds : [sourceId], why);
          studioReport.changed.push({ title: game.title, slug: found.slug, from: current, to: scored.risk });
          continue;
        }

        let slug = slugify(game.title) || game.id || "game";
        if (taken.has(slug) && game.releaseDate) slug = `${slug}-${game.releaseDate.slice(0, 4)}`.slice(0, 90);
        if (taken.has(slug)) slug = `${slug}-${siteSlug}`.slice(0, 90);
        while (taken.has(slug)) slug = `${slug}-2`.slice(0, 90);
        taken.add(slug);
        const publisherId = await ensurePublisher(client, game.publisher);
        const insertedGame = await client.query<{ id: string }>(
          `INSERT INTO games (
             slug, title, studio_id, publisher_id, co_developers, platforms,
             dev_start, release_date, release_window, phase
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
          [
            slug,
            game.title,
            studioId,
            publisherId,
            game.coDevelopers,
            game.platforms,
            game.startYear ? `${game.startYear}-01-01` : null,
            game.releaseDate,
            game.releaseWindow,
            phaseFor(game, today),
          ],
        );
        const gameId = insertedGame.rows[0].id;
        const gameSourceIds = await insertCitedSources(client, game.sources);
        const signalSources = gameSourceIds.length ? gameSourceIds : [sourceId];
        const launch = await client.query<{ id: string }>(
          `INSERT INTO score_snapshots (
             game_id, created_at, kind, flop_risk, success_score, live_risk, band,
             change_note, is_official_prediction, weight_version_id
           ) VALUES ($1, $2, 'launch', $3, NULL, NULL, $4, $5, true, $6)
           RETURNING id`,
          [
            gameId,
            enteredAt.toISOString(),
            scored.risk,
            scored.band,
            `Official prediction. Weight version ${scored.versionId}. ${why}`.trim(),
            scored.versionId,
          ],
        );
        await insertSignals(client, launch.rows[0].id, scored.values, signalSources, why);
        if (game.outcome && CLOSED.has(game.outcome)) {
          await client.query(
            `INSERT INTO score_snapshots (
               game_id, created_at, kind, flop_risk, success_score, live_risk, band,
               change_note, is_official_prediction, weight_version_id
             ) VALUES ($1, $2, 'lock', $3, NULL, NULL, $4, $5, false, $6)`,
            [
              gameId,
              lockAt.toISOString(),
              scored.risk,
              game.outcome,
              `Case-file outcome: ${game.outcome}. Flop Risk is the launch-day call. Success Score components were not in the case file.`,
              scored.versionId,
            ],
          );
        }
        if (game.releaseDate) {
          const launchEvent = await client.query<{ id: string }>(
            `INSERT INTO events (type, game_id, studio_id, date, date_precision, headline, summary, status)
             VALUES ('launch', $1, $2, $3, $4, $5, $6, 'confirmed') RETURNING id`,
            [
              gameId,
              studioId,
              game.releaseDate,
              game.releasePrecision,
              `${game.title} releases`,
              why || null,
            ],
          );
          if (signalSources[0]) {
            await client.query(
              `INSERT INTO event_sources (event_id, source_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
              [launchEvent.rows[0].id, signalSources[0]],
            );
          }
        }
        if (game.metacritic != null) {
          await client.query(
            `INSERT INTO metrics (game_id, metric, value, as_of, source_id)
             SELECT $1, 'critic_avg', $2, $3, $4
             WHERE NOT EXISTS (
               SELECT 1 FROM metrics WHERE game_id = $1 AND metric = 'critic_avg'
             )`,
            [gameId, game.metacritic, game.releaseDate, signalSources[0]],
          );
        }
        if (game.units != null) {
          await client.query(
            `INSERT INTO metrics (game_id, metric, value, as_of, source_id)
             SELECT $1, 'units_sold', $2, $3, $4
             WHERE NOT EXISTS (
               SELECT 1 FROM metrics WHERE game_id = $1 AND metric = 'units_sold'
             )`,
            [gameId, game.units, game.releaseDate, signalSources[0]],
          );
        }
        for (const lead of game.leads) {
          const personId = await ensurePerson(client, lead.name);
          await client.query(
            `INSERT INTO roles (person_id, studio_id, game_id, title, source_id)
             SELECT $1, $2, $3, $4, $5
             WHERE NOT EXISTS (
               SELECT 1 FROM roles WHERE person_id = $1 AND game_id = $3 AND title = $4
             )`,
            [personId, studioId, gameId, lead.title, signalSources[0]],
          );
        }
        studioReport.added.push({ slug, title: game.title, risk: scored.risk, outcome: game.outcome });
      }

      if (created) {
        await client.query(
          `INSERT INTO studio_scores (studio_id, created_at, success_score, studio_flop_risk, low_sample)
           VALUES ($1, $2, NULL, NULL, $3)`,
          [studioId, enteredAt.toISOString(), isLowSample(lockedCount)],
        );
      }
      report.push(studioReport);
    }

    if (dry) await client.query("ROLLBACK");
    else await client.query("COMMIT");

    const after = dry ? beforeSlugs : new Set((await client.query<{ slug: string }>("SELECT slug FROM studios")).rows.map((row) => row.slug));
    console.log(dry ? "DRY RUN rolled back" : "COMMITTED");
    console.log(`studios before ${beforeSlugs.size} after ${after.size}`);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }

  for (const studio of report) {
    console.log(
      `${studio.action}\t${studio.slug}\t${studio.name}\tadded ${studio.added.length}\tchanged ${studio.changed.length}\tunchanged ${studio.unchanged.length}\tevents ${studio.eventsAdded}\tkept ${studio.kept.length}`,
    );
    for (const game of studio.added) console.log(`  + ${game.risk}\t${game.outcome}\t${game.slug}\t${game.title}`);
    for (const game of studio.changed) console.log(`  ~ ${game.from} -> ${game.to}\t${game.slug}\t${game.title}`);
    for (const game of studio.kept) {
      console.log(`  KEEP ${game.keptRisk} (case file ${game.caseRisk})\t${game.slug}\t${game.title}\t${game.reason}`);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
