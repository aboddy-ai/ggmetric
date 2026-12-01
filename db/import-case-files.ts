import { readFileSync } from "node:fs";
import pg from "pg";
import { eventFromStatusNote, isStudioStatusNote } from "./case-events";
import { parseCaseHtml, slugify, type ParsedGame, type ParsedStudio } from "./parse-case-html";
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

const CASE_DIR =
  process.env.CASE_FILE_DIR ??
  "./case-files";

const FILES: { file: string; slug: string; create: boolean }[] = [
  { file: "bethesda.html", slug: "bethesda", create: true },
  { file: "cd-projekt-red.html", slug: "cd-projekt-red", create: true },
  { file: "fromsoftware.html", slug: "fromsoftware", create: true },
  { file: "naughty-dog.html", slug: "naughty-dog", create: true },
  { file: "respawn.html", slug: "respawn", create: true },
  { file: "ubisoft-quebec.html", slug: "ubisoft-quebec", create: true },
  { file: "bioware.html", slug: "bioware", create: false },
  { file: "bungie.html", slug: "bungie", create: false },
  { file: "infinity-ward.html", slug: "infinity-ward", create: false },
  { file: "insomniac.html", slug: "insomniac", create: false },
  { file: "playground.html", slug: "playground", create: false },
  { file: "rockstar.html", slug: "rockstar", create: false },
  { file: "sucker-punch.html", slug: "sucker-punch", create: false },
  { file: "the-coalition.html", slug: "the-coalition", create: false },
  { file: "final-fantasy.html", slug: "square-enix-ff", create: true },
  { file: "firewalk.html", slug: "firewalk", create: true },
  { file: "halo-studios.html", slug: "halo-studios", create: true },
  { file: "kojima-productions.html", slug: "kojima-productions", create: true },
  { file: "sledgehammer.html", slug: "sledgehammer", create: true },
  { file: "ubisoft-montreal.html", slug: "ubisoft-montreal", create: true },
  { file: "avalanche-software.html", slug: "avalanche-software", create: true },
  { file: "crystal-dynamics.html", slug: "crystal-dynamics", create: true },
  { file: "id-software.html", slug: "id-software", create: true },
  { file: "machinegames.html", slug: "machinegames", create: true },
  { file: "monolith.html", slug: "monolith", create: true },
  { file: "obsidian.html", slug: "obsidian", create: true },
  { file: "firaxis.html", slug: "firaxis", create: true },
  { file: "hangar-13.html", slug: "hangar-13", create: true },
  { file: "cloud-chamber.html", slug: "cloud-chamber", create: true },
  { file: "cloud-imperium.html", slug: "cloud-imperium", create: true },
  { file: "ninja-theory.html", slug: "ninja-theory", create: true },
  { file: "bend.html", slug: "bend", create: true },
  { file: "konami.html", slug: "konami", create: true },
  { file: "ea-motive.html", slug: "ea-motive", create: true },
  { file: "gearbox.html", slug: "gearbox", create: true },
  { file: "polyphony.html", slug: "polyphony", create: true },
  { file: "retro.html", slug: "retro", create: true },
  { file: "criterion.html", slug: "criterion", create: true },
  { file: "raven.html", slug: "raven", create: true },
  { file: "krafton.html", slug: "krafton", create: true },
  { file: "atlus.html", slug: "atlus", create: true },
  { file: "ryu-ga-gotoku.html", slug: "ryu-ga-gotoku", create: true },
  { file: "team-ninja.html", slug: "team-ninja", create: true },
  { file: "pearl-abyss.html", slug: "pearl-abyss", create: true },
  { file: "embark.html", slug: "embark", create: true },
];

const CLOSED = new Set(["Hit", "Solid", "Mixed", "Flop"]);

function normTitle(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function publisherIdentity(name: string | null): { slug: string; name: string } | null {
  if (!name?.trim()) return null;
  const short = name.trim().split("(")[0].split("/")[0].split(";")[0].trim();
  if (/^microsoft\b/i.test(short)) return { slug: "microsoft", name: "Microsoft" };
  if (/electronic arts|^ea\b/i.test(short)) return { slug: "ea", name: "EA" };
  if (/sony/i.test(short)) return { slug: "sony-interactive-entertainment", name: "Sony Interactive Entertainment" };
  if (/take-two|rockstar games/i.test(short)) return { slug: "take-two-interactive", name: "Take-Two Interactive" };
  if (/ubisoft/i.test(short)) return { slug: "ubisoft", name: "Ubisoft" };
  if (/kadokawa/i.test(short)) return { slug: "kadokawa", name: "Kadokawa" };
  if (/cd projekt/i.test(short)) return { slug: "cd-projekt", name: "CD Projekt" };
  return { slug: slugify(short).slice(0, 60) || "publisher", name: short };
}

function eventType(text: string): string {
  const value = text.toLowerCase();
  if (/laid off|layoffs|layoff/.test(value)) return "layoffs";
  if (/acquir/.test(value)) return "acquisition";
  if (/\bsale\b|sold to|divest/.test(value)) return "sale";
  if (/shut down|shutdown|closure|servers shut/.test(value)) return "shutdown";
  if (/delay/.test(value) && !/not going to be delayed|will not be delayed|won't be delayed|no further delay/.test(value)) return "delay";
  if (/resign|depart|leaves|left the/.test(value)) return "departure";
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

const GTA_VI_PUBLIC_REACTION =
  "People are calling the game woke because it does not let the player kill protesters or gay characters at the club.";

async function ensureGtaPublicReaction(client: pg.Client, studioId: string, gameId: string) {
  const existing = await client.query<{ id: string }>(
    "SELECT id FROM events WHERE game_id = $1 AND headline = $2",
    [gameId, GTA_VI_PUBLIC_REACTION],
  );
  if (existing.rows[0]) return;
  const source = await client.query<{ id: string }>(
    `INSERT INTO sources (url, outlet, title, fetched_at, kind)
     VALUES (NULL, 'Aaron', $1, now(), 'news') RETURNING id`,
    [GTA_VI_PUBLIC_REACTION],
  );
  const event = await client.query<{ id: string }>(
    `INSERT INTO events (type, game_id, studio_id, date, date_precision, headline, summary, status)
     VALUES ('note', $1, $2, '2026-11-19', 'day', $3, NULL, 'confirmed')
     RETURNING id`,
    [gameId, studioId, GTA_VI_PUBLIC_REACTION],
  );
  await client.query("INSERT INTO event_sources (event_id, source_id) VALUES ($1, $2)", [
    event.rows[0].id,
    source.rows[0].id,
  ]);
}

function postLaunchFacts(game: ParsedGame): string | null {
  const sales = game.sales?.trim();
  const parts = [game.after, sales && sales !== "—" && sales !== "-" ? sales : null].filter(
    (part): part is string => Boolean(part),
  );
  return parts.length ? parts.join(" ") : null;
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
  sourceId: string,
) {
  for (const [signal, value] of Object.entries(values) as [SignalKey, number | undefined][]) {
    if (value == null) continue;
    await client.query(
      `INSERT INTO signal_scores (snapshot_id, signal, value, reason, source_ids)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        snapshotId,
        signal,
        value,
        "Hand-entered from the case file. The case file did not split this number into its own reason.",
        [sourceId],
      ],
    );
  }
}

async function main() {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  const today = new Date().toISOString().slice(0, 10);
  const enteredAt = new Date();
  const lockAt = new Date(enteredAt.getTime() + 1000);
  const report: {
    slug: string;
    action: "created" | "refreshed";
    unchanged: string[];
    changed: { title: string; from: number | null; to: number }[];
    added: { slug: string; title: string; risk: number; outcome: string | null }[];
  }[] = [];

  try {
    await client.query("BEGIN");
    const taken = new Set(
      (await client.query<{ slug: string }>("SELECT slug FROM games")).rows.map((row) => row.slug),
    );

    const only = new Set(
      (process.env.CASE_ONLY ?? "")
        .split(",")
        .map((slug) => slug.trim())
        .filter(Boolean),
    );
    const files = only.size ? FILES.filter((entry) => only.has(entry.slug)) : FILES;
    for (const entry of files) {
      const parsed: ParsedStudio = parseCaseHtml(`${CASE_DIR}/${entry.file}`, entry.slug);
      const studioRow = await client.query<{ id: string }>("SELECT id FROM studios WHERE slug = $1", [entry.slug]);
      let studioId = studioRow.rows[0]?.id ?? null;
      if (studioId && process.env.CASE_SKIP_PRESENT === "1") {
        console.log(`present\t${entry.slug}\t${parsed.name}`);
        continue;
      }
      const created = !studioId;
      if (!studioId && !entry.create) throw new Error(`Refresh studio ${entry.slug} is not in the database`);
      const ownerId = await ensurePublisher(client, parsed.owner);
      if (!studioId) {
        const inserted = await client.query<{ id: string }>(
          `INSERT INTO studios (slug, name, location, founded, current_owner_id)
           VALUES ($1, $2, $3, $4, $5) RETURNING id`,
          [
            entry.slug,
            parsed.name,
            parsed.location,
            parsed.foundedYear ? `${parsed.foundedYear}-01-01` : null,
            ownerId,
          ],
        );
        studioId = inserted.rows[0].id;
      } else if (parsed.headline || parsed.location || parsed.foundedYear) {
        await client.query(
          `UPDATE studios
             SET name = $2,
                 location = $3,
                 founded = COALESCE($4, founded),
                 current_owner_id = COALESCE(current_owner_id, $5)
           WHERE id = $1`,
          [
            studioId,
            parsed.name,
            parsed.location,
            parsed.foundedYear ? `${parsed.foundedYear}-01-01` : null,
            ownerId,
          ],
        );
      }
      const profileSource = await client.query<{ id: string }>(
        `INSERT INTO sources (url, outlet, title, fetched_at, kind)
         VALUES ($1, 'Case file', $2, now(), 'news') RETURNING id`,
        [null, `${parsed.name} case file`],
      );
      const profileSourceId = profileSource.rows[0].id;
      if (parsed.owner && ownerId) {
        const ownership = await client.query("SELECT 1 FROM studio_ownership WHERE studio_id = $1 LIMIT 1", [studioId]);
        if (!ownership.rows[0]) {
          await client.query(
            `INSERT INTO studio_ownership (studio_id, publisher_id, start_date, source_id)
             VALUES ($1, $2, $3, $4)`,
            [studioId, ownerId, parsed.foundedYear ? `${parsed.foundedYear}-01-01` : null, profileSourceId],
          );
        }
      }
      const knownEvents = new Set(
        (await client.query<{ headline: string }>("SELECT headline FROM events WHERE studio_id = $1", [studioId])).rows.map(
          (row) => row.headline,
        ),
      );
      const headcount = await client.query("SELECT 1 FROM studio_headcount WHERE studio_id = $1 LIMIT 1", [studioId]);
      if (!headcount.rows[0]) {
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
              profileSourceId,
            ],
          );
        }
      }

      const existingGames = await client.query<{ id: string; slug: string; title: string }>(
        "SELECT id, slug, title FROM games WHERE studio_id = $1",
        [studioId],
      );
      const byTitle = new Map(existingGames.rows.map((row) => [normTitle(row.title), row]));
      const studioReport = {
        slug: entry.slug,
        action: created ? "created" as const : "refreshed" as const,
        unchanged: [] as string[],
        changed: [] as { title: string; from: number | null; to: number }[],
        added: [] as { slug: string; title: string; risk: number; outcome: string | null }[],
      };

      let lockedCount = 0;
      for (const game of parsed.games) {
        const scored = scoreGame(game);
        if (game.outcome && CLOSED.has(game.outcome)) lockedCount += 1;
        const found = byTitle.get(normTitle(game.title));
        if (found) {
          const current = await client.query<{ flop_risk: string | null }>(
            `SELECT flop_risk::float8 AS flop_risk FROM score_snapshots
             WHERE game_id = $1 AND is_official_prediction
             ORDER BY created_at DESC LIMIT 1`,
            [found.id],
          );
          const previous = current.rows[0]?.flop_risk == null ? null : Number(current.rows[0].flop_risk);
          if (previous === scored.risk) {
            studioReport.unchanged.push(game.title);
            await client.query("UPDATE games SET phase = $2 WHERE id = $1 AND phase IS DISTINCT FROM $2", [
              found.id,
              phaseFor(game, today),
            ]);
            if (game.metacritic != null) {
              const metric = await client.query(
                "SELECT 1 FROM metrics WHERE game_id = $1 AND metric = 'critic_avg' AND value = $2 LIMIT 1",
                [found.id, game.metacritic],
              );
              if (!metric.rows[0]) {
                await client.query(
                  `INSERT INTO metrics (game_id, metric, value, as_of, source_id) VALUES ($1, 'critic_avg', $2, $3, $4)`,
                  [found.id, game.metacritic, game.releaseDate, profileSourceId],
                );
              }
            }
            const facts = postLaunchFacts(game);
            if (facts) {
              await client.query(
                `UPDATE events
                   SET summary = CASE
                     WHEN summary IS NULL OR btrim(summary) = '' THEN $3
                     WHEN strpos(summary, $3) > 0 THEN summary
                     ELSE summary || ' ' || $3
                   END
                 WHERE game_id = $1 AND type = 'launch' AND headline = $2`,
                [found.id, `${game.title} releases`, facts],
              );
            }
            continue;
          }
          const source = await client.query<{ id: string }>(
            `INSERT INTO sources (url, outlet, title, fetched_at, kind)
             VALUES (NULL, 'Case file', $1, now(), 'news') RETURNING id`,
            [`${parsed.name} case file refresh`],
          );
          const note = `Case-file refresh. Weight version ${scored.versionId}. ${game.why.join(" ")}`.trim();
          const snapshot = await client.query<{ id: string }>(
            `INSERT INTO score_snapshots (
               game_id, created_at, kind, flop_risk, success_score, live_risk, band,
               change_note, is_official_prediction, weight_version_id
             ) VALUES ($1, $2, 'correction', $3, NULL, NULL, $4, $5, true, $6)
             RETURNING id`,
            [found.id, enteredAt.toISOString(), scored.risk, scored.band, note, scored.versionId],
          );
          await insertSignals(client, snapshot.rows[0].id, scored.values, source.rows[0].id);
          studioReport.changed.push({ title: game.title, from: previous, to: scored.risk });
          continue;
        }

        if (!entry.create && !created) {
          studioReport.added.push({ slug: "", title: game.title, risk: scored.risk, outcome: game.outcome });
        }
        let slug = slugify(game.title) || game.id || "game";
        if (taken.has(slug)) slug = `${slug}-${entry.slug}`.slice(0, 90);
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
        const source = await client.query<{ id: string }>(
          `INSERT INTO sources (url, outlet, title, fetched_at, kind)
           VALUES (NULL, 'Case file', $1, now(), 'news') RETURNING id`,
          [`${parsed.name} case file`],
        );
        const sourceId = source.rows[0].id;
        const why = game.why.join(" ");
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
        await insertSignals(client, launch.rows[0].id, scored.values, sourceId);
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
          await client.query(
            `INSERT INTO events (type, game_id, studio_id, date, date_precision, headline, summary, status)
             VALUES ('launch', $1, $2, $3, $4, $5, $6, 'confirmed')`,
            [
              gameId,
              studioId,
              game.releaseDate,
              game.releasePrecision,
              `${game.title} releases`,
              [why, postLaunchFacts(game)].filter(Boolean).join(" ") || null,
            ],
          );
        }
        if (game.metacritic != null) {
          await client.query(
            `INSERT INTO metrics (game_id, metric, value, as_of, source_id) VALUES ($1, 'critic_avg', $2, $3, $4)`,
            [gameId, game.metacritic, game.releaseDate, sourceId],
          );
        }
        if (game.units != null) {
          await client.query(
            `INSERT INTO metrics (game_id, metric, value, as_of, source_id) VALUES ($1, 'units_sold', $2, $3, $4)`,
            [gameId, game.units, game.releaseDate, sourceId],
          );
        }
        for (const lead of game.leads) {
          const personId = await ensurePerson(client, lead.name);
          await client.query(
            `INSERT INTO roles (person_id, studio_id, game_id, title, source_id) VALUES ($1, $2, $3, $4, $5)`,
            [personId, studioId, gameId, lead.title, sourceId],
          );
        }
        const added = studioReport.added.find((row) => row.title === game.title && row.slug === "");
        if (added) added.slug = slug;
        else studioReport.added.push({ slug, title: game.title, risk: scored.risk, outcome: game.outcome });
      }

      const gta = parsed.games.find((game) => game.title === "Grand Theft Auto VI");
      const gtaId = gta
        ? (
            await client.query<{ id: string }>("SELECT id FROM games WHERE studio_id = $1 AND title = $2", [
              studioId,
              gta.title,
            ])
          ).rows[0]?.id ?? null
        : null;
      const gtaFacts = gta ? postLaunchFacts(gta) : null;
      for (const event of parsed.events) {
        if (isStudioStatusNote(event.text, parsed.studioNow)) continue;
        const filed = eventFromStatusNote({
          text: event.text,
          date: `${event.year}-01-01`,
          type: eventType(event.text),
        });
        if (!filed) continue;
        const headline = filed.text.length > 180 ? `${filed.text.slice(0, 177).trimEnd()}...` : filed.text;
        if (knownEvents.has(headline)) continue;
        const reviews = /99 metacritic/i.test(filed.text);
        const aboutGta = gtaId != null && (reviews || /\bgta vi\b|grand theft auto vi/i.test(filed.text));
        const summary = reviews && gtaFacts ? gtaFacts : filed.text;
        await client.query(
          `INSERT INTO events (type, game_id, studio_id, date, date_precision, headline, summary, status)
           VALUES ($1, $2, $3, $4, 'year', $5, $6, 'confirmed')`,
          [filed.type, aboutGta ? gtaId : null, studioId, filed.date, headline, summary],
        );
        knownEvents.add(headline);
      }
      if (gtaId) await ensureGtaPublicReaction(client, studioId, gtaId);
      for (const cited of parsed.sources) {
        const have = await client.query("SELECT 1 FROM sources WHERE title = $1 LIMIT 1", [cited.title]);
        if (have.rows[0]) continue;
        await client.query(
          `INSERT INTO sources (url, outlet, title, fetched_at, kind) VALUES ($1, 'Case file', $2, now(), 'news')`,
          [cited.url, cited.title],
        );
      }
      const scoredStudio = await client.query("SELECT 1 FROM studio_scores WHERE studio_id = $1", [studioId]);
      if (!scoredStudio.rows[0]) {
        await client.query(
          `INSERT INTO studio_scores (studio_id, created_at, success_score, studio_flop_risk, low_sample)
           VALUES ($1, $2, NULL, NULL, $3)`,
          [studioId, enteredAt.toISOString(), isLowSample(lockedCount)],
        );
      }
      report.push(studioReport);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }

  for (const studio of report) {
    console.log(
      `${studio.action}\t${studio.slug}\tadded ${studio.added.length}\tchanged ${studio.changed.length}\tunchanged ${studio.unchanged.length}`,
    );
    for (const game of studio.added) console.log(`  + ${game.risk}\t${game.outcome}\t${game.slug}\t${game.title}`);
    for (const game of studio.changed) console.log(`  ~ ${game.from} -> ${game.to}\t${game.title}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
