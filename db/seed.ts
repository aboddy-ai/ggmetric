import { readFileSync } from "node:fs";
import pg from "pg";
import {
  CASE_GAMES,
  ERAS,
  gameFileSummary,
  HEADCOUNT,
  OWNERSHIP,
  PEOPLE,
  PUBLISHERS,
  ROLES,
  SOURCES,
  STUDIO_EVENTS,
  STUDIOS,
} from "./case-data";
import { EXPECTED_CASE_FILE_FLOP_RISK } from "../lib/expected-flop-risk";
import {
  bandFromFlopRisk,
  CASE_FILE_WEIGHTS,
  caseFileWeightsFor,
  flopRisk,
  isLowSample,
  SIGNAL_ORDER,
  VERSION_1_WEIGHTS,
  WEIGHT_VERSIONS,
  type SignalKey,
  type WeightDocument,
} from "../lib/scoring";

function loadEnv() {
  if (process.env.DATABASE_URL) return;
  let text: string;
  try {
    text = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
  }
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const match = trimmed.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match) process.env[match[1]] = match[2].replace(/\r$/, "");
  }
}

loadEnv();

const { Client } = pg;

type IdMap = Map<string, string>;

async function main() {
  const client = new Client({
    connectionString:
      process.env.DATABASE_URL ?? "postgresql://ggmetric:ggmetric@127.0.0.1:54329/ggmetric",
  });
  await client.connect();
  try {
    await client.query("BEGIN");
    const sources = await insertSources(client);
    const publishers = await insertPublishers(client);
    const studios = await insertStudios(client, publishers);
    await insertOwnership(client, studios, publishers, sources);
    const people = await insertPeople(client);
    const games = await insertGames(client, studios, publishers);
    await insertEras(client, studios);
    await insertRoles(client, people, studios, games, sources);
    await insertHeadcount(client, studios, sources);
    await insertWeights(client, games);
    await insertEvents(client, studios, games, people, sources);
    await insertMetrics(client, games, sources);
    await insertSnapshots(client, games, sources);
    await insertStudioScores(client, studios);
    await client.query("COMMIT");
    await verify(client);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

async function insertSources(client: pg.Client): Promise<IdMap> {
  const ids: IdMap = new Map();
  for (const source of SOURCES) {
    const { rows } = await client.query<{ id: string }>(
      `INSERT INTO sources (url, outlet, title, published_at, fetched_at, kind)
       VALUES ($1, $2, $3, $4, now(), $5) RETURNING id`,
      [source.url, source.outlet, source.title, source.published_at, source.kind],
    );
    ids.set(source.key, rows[0].id);
  }
  return ids;
}

async function insertPublishers(client: pg.Client): Promise<IdMap> {
  const ids: IdMap = new Map();
  for (const publisher of PUBLISHERS) {
    const { rows } = await client.query<{ id: string }>(
      `INSERT INTO publishers (slug, name) VALUES ($1, $2) RETURNING id`,
      [publisher.slug, publisher.name],
    );
    ids.set(publisher.slug, rows[0].id);
  }
  return ids;
}

async function insertStudios(client: pg.Client, publishers: IdMap): Promise<IdMap> {
  const ids: IdMap = new Map();
  for (const studio of STUDIOS) {
    const { rows } = await client.query<{ id: string }>(
      `INSERT INTO studios (slug, name, location, founded, closed, current_owner_id)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [
        studio.slug,
        studio.name,
        studio.location,
        studio.founded,
        studio.slug === "bioware" ? "2026-10-21" : null,
        studio.owner ? publishers.get(studio.owner) : null,
      ],
    );
    ids.set(studio.slug, rows[0].id);
  }
  return ids;
}

async function insertOwnership(
  client: pg.Client,
  studios: IdMap,
  publishers: IdMap,
  sources: IdMap,
) {
  for (const row of OWNERSHIP) {
    await client.query(
      `INSERT INTO studio_ownership (studio_id, publisher_id, start_date, end_date, source_id)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        studios.get(row.studio),
        publishers.get(row.publisher),
        row.start,
        row.end,
        sources.get(row.source),
      ],
    );
  }
}

async function insertPeople(client: pg.Client): Promise<IdMap> {
  const ids: IdMap = new Map();
  for (const person of PEOPLE) {
    const { rows } = await client.query<{ id: string }>(
      `INSERT INTO people (slug, name) VALUES ($1, $2) RETURNING id`,
      [person.slug, person.name],
    );
    ids.set(person.slug, rows[0].id);
  }
  return ids;
}

async function insertGames(
  client: pg.Client,
  studios: IdMap,
  publishers: IdMap,
): Promise<IdMap> {
  const ids: IdMap = new Map();
  for (const game of CASE_GAMES) {
    const { rows } = await client.query<{ id: string }>(
      `INSERT INTO games (
         slug, title, studio_id, publisher_id, co_developers, platforms, genre,
         dev_start, release_date, release_window, phase
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`,
      [
        game.slug,
        game.title,
        studios.get(game.studio),
        game.publisher ? publishers.get(game.publisher) : null,
        game.coDevelopers,
        game.platforms,
        game.genre,
        game.devStart,
        game.releaseDate,
        game.releaseWindow,
        game.phase,
      ],
    );
    ids.set(game.slug, rows[0].id);
  }
  return ids;
}

async function insertEras(client: pg.Client, studios: IdMap) {
  for (const era of ERAS) {
    await client.query(
      `INSERT INTO eras (studio_id, name, start_date, end_date) VALUES ($1, $2, $3, $4)`,
      [studios.get(era.studio), era.name, era.start, era.end],
    );
  }
}

async function insertRoles(
  client: pg.Client,
  people: IdMap,
  studios: IdMap,
  games: IdMap,
  sources: IdMap,
) {
  for (const role of ROLES) {
    await client.query(
      `INSERT INTO roles (person_id, studio_id, game_id, title, start_date, end_date, source_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        people.get(role.person),
        studios.get(role.studio),
        role.game ? games.get(role.game) : null,
        role.title,
        role.start,
        role.end,
        sources.get(role.source),
      ],
    );
  }
}

async function insertHeadcount(client: pg.Client, studios: IdMap, sources: IdMap) {
  for (const row of HEADCOUNT) {
    await client.query(
      `INSERT INTO studio_headcount (studio_id, as_of, value, label, source_id)
       VALUES ($1, $2, $3, $4, $5)`,
      [studios.get(row.studio), row.asOf, row.value, row.label, sources.get(row.source)],
    );
  }
}

async function insertWeights(client: pg.Client, games: IdMap): Promise<IdMap> {
  const ids: IdMap = new Map();
  for (const version of WEIGHT_VERSIONS) {
    const weights: WeightDocument & {
      gap?: {
        summary: string;
        examples: {
          slug: string;
          title: string;
          caseFileFlopRisk: number;
          version1IfPublicSentimentZero: number;
        }[];
      };
    } = structuredClone(version.weights);
    if (version.id === "v1") {
      weights.gap = {
        summary:
          "Version 1 was not applied to these games. Public Sentiment has no case-file value, and the formula returns no score when a weighted signal is missing. The figures below are what version 1 would publish if that missing signal were forced to 0. They are not the scores on the game pages.",
        examples: CASE_GAMES.filter((game) => game.signals && game.signals.public_sentiment == null).map((game) => ({
          slug: game.slug,
          title: game.title,
          caseFileFlopRisk: flopRisk(game.signals!, CASE_FILE_WEIGHTS) ?? 0,
          version1IfPublicSentimentZero:
            flopRisk({ ...game.signals, public_sentiment: 0 }, VERSION_1_WEIGHTS) ?? 0,
        })),
      };
    }
    await client.query(
      `INSERT INTO weight_versions (id, effective_date, weights, note) VALUES ($1, $2, $3::jsonb, $4)`,
      [version.id, version.effectiveDate, JSON.stringify(weights), version.note],
    );
    ids.set(version.id, version.id);
  }
  void games;
  void SIGNAL_ORDER;
  return ids;
}

async function insertEvent(
  client: pg.Client,
  row: {
    type: string;
    studioId: string | null;
    gameId: string | null;
    personIds: string[];
    date: string;
    precision: string;
    headline: string;
    summary: string | null;
    sourceIds: string[];
  },
) {
  const { rows } = await client.query<{ id: string }>(
    `INSERT INTO events (
       type, game_id, studio_id, person_ids, date, date_precision, headline, summary, status
     ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'confirmed') RETURNING id`,
    [
      row.type,
      row.gameId,
      row.studioId,
      row.personIds,
      row.date,
      row.precision,
      row.headline,
      row.summary,
    ],
  );
  for (const sourceId of row.sourceIds) {
    await client.query(
      `INSERT INTO event_sources (event_id, source_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [rows[0].id, sourceId],
    );
  }
}

async function insertEvents(
  client: pg.Client,
  studios: IdMap,
  games: IdMap,
  people: IdMap,
  sources: IdMap,
) {
  for (const event of STUDIO_EVENTS) {
    await insertEvent(client, {
      type: event.type,
      studioId: studios.get(event.studio) ?? null,
      gameId: event.game ? (games.get(event.game) ?? null) : null,
      personIds: event.people.map((slug) => people.get(slug)!),
      date: event.date,
      precision: event.precision,
      headline: event.headline,
      summary: event.summary,
      sourceIds: event.sources.map((key) => sources.get(key)!),
    });
  }

  for (const game of CASE_GAMES) {
    if (!game.releaseDate) continue;
    const sourceIds = [sources.get(game.caseFile)!];
    for (const key of game.sourceKeys ?? []) sourceIds.push(sources.get(key)!);
    if (game.slug === "dragon-age-the-veilguard") sourceIds.push(sources.get("ea-2025-01")!);
    if (!game.signals) {
      await insertEvent(client, {
        type: "baseline",
        studioId: studios.get("the-coalition") ?? null,
        gameId: games.get(game.slug) ?? null,
        personIds: game.namedPeople.map((slug) => people.get(slug)!),
        date: game.releaseDate,
        precision: game.releasePrecision,
        headline: `Epic-era baseline: ${game.title}`,
        summary: gameFileSummary(game),
        sourceIds: [sources.get("case-coalition")!, sources.get("vandal")!],
      });
      continue;
    }
    await insertEvent(client, {
      type: "launch",
      studioId: studios.get(game.studio) ?? null,
      gameId: games.get(game.slug) ?? null,
      personIds: game.namedPeople.map((slug) => people.get(slug)!),
      date: game.releaseDate,
      precision: game.releasePrecision,
      headline: `${game.title} releases`,
      summary: gameFileSummary(game),
      sourceIds,
    });
    if (game.metacritic != null) {
      await insertEvent(client, {
        type: "review",
        studioId: studios.get(game.studio) ?? null,
        gameId: games.get(game.slug) ?? null,
        personIds: [],
        date: game.releaseDate,
        precision: game.releasePrecision,
        headline: `Metacritic ${game.metacritic}`,
        summary: game.metacriticNote,
        sourceIds: [sources.get(game.caseFile)!, sources.get(game.criticSource)!],
      });
    }
  }
}

async function insertMetrics(client: pg.Client, games: IdMap, sources: IdMap) {
  for (const game of CASE_GAMES) {
    const gameId = games.get(game.slug);
    if (game.metacritic != null) {
      await client.query(
        `INSERT INTO metrics (game_id, metric, value, as_of, source_id)
         VALUES ($1, 'critic_avg', $2, $3, $4)`,
        [gameId, game.metacritic, game.releaseDate, sources.get(game.criticSource)],
      );
    }
    if (game.unitsSold != null) {
      await client.query(
        `INSERT INTO metrics (game_id, metric, value, as_of, source_id)
         VALUES ($1, 'units_sold', $2, $3, $4)`,
        [gameId, game.unitsSold, game.releaseDate, sources.get(game.unitsSource ?? "gwo")],
      );
    }
    for (const peak of game.steamPeaks) {
      const asOf = peak.asOf !== undefined
        ? peak.asOf
        : peak.label.startsWith("E-Day beta")
          ? null
          : game.releaseDate;
      await client.query(
        `INSERT INTO metrics (game_id, metric, value, as_of, source_id)
         VALUES ($1, 'steam_peak', $2, $3, $4)`,
        [gameId, peak.value, asOf, sources.get(game.steamSource ?? "steamdb")],
      );
    }
    if (game.ownerReview) {
      await client.query(
        `INSERT INTO metrics (game_id, metric, value, as_of, source_id)
         VALUES ($1, 'owner_review_pct', $2, $3, $4)`,
        [gameId, game.ownerReview.value, game.releaseDate, sources.get(game.caseFile)],
      );
    }
  }
}

async function insertSnapshots(client: pg.Client, games: IdMap, sources: IdMap) {
  const enteredAt = "2026-10-22T00:00:00.000Z";
  for (const game of CASE_GAMES) {
    if (!game.signals) continue;
    const { weights, versionId } = caseFileWeightsFor(game.signals);
    const risk = flopRisk(game.signals, weights);
    const expected = EXPECTED_CASE_FILE_FLOP_RISK[game.slug];
    if (risk !== expected) {
      throw new Error(`${game.slug} scored ${risk}, case file lock is ${expected}`);
    }
    const band = bandFromFlopRisk(risk!);
    const why = game.why.join(" ");
    const sourceId = sources.get(game.caseFile)!;
    const { rows } = await client.query<{ id: string }>(
      `INSERT INTO score_snapshots (
         game_id, created_at, kind, flop_risk, success_score, live_risk, band,
         change_note, is_official_prediction, weight_version_id
       ) VALUES ($1, $2, 'launch', $3, NULL, NULL, $4, $5, true, $6)
       RETURNING id`,
      [
        games.get(game.slug),
        enteredAt,
        risk,
        band,
        `Official prediction. Weight version ${versionId}. ${why}`,
        versionId,
      ],
    );
    for (const signal of Object.keys(game.signals) as SignalKey[]) {
      const value = game.signals[signal];
      if (value === undefined) continue;
      await client.query(
        `INSERT INTO signal_scores (snapshot_id, signal, value, reason, source_ids)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          rows[0].id,
          signal,
          value,
          "Hand-entered from the case file. The case file did not split this number into its own reason.",
          [sourceId],
        ],
      );
    }
    if (game.outcome && game.outcome !== "Pending") {
      await client.query(
        `INSERT INTO score_snapshots (
           game_id, created_at, kind, flop_risk, success_score, live_risk, band,
           change_note, is_official_prediction, weight_version_id
         ) VALUES ($1, $2, 'lock', $3, NULL, NULL, $4, $5, false, $6)`,
        [
          games.get(game.slug),
          "2026-10-22T00:00:01.000Z",
          risk,
          game.outcome,
          `Case-file outcome: ${game.outcome}. Entered with the launch snapshot on October 22, 2026. Success Score components were not in the case file, so Success Score and Live Risk are blank. Flop Risk is unchanged from the official prediction.`,
          versionId,
        ],
      );
    }
  }
}

async function insertStudioScores(client: pg.Client, studios: IdMap) {
  for (const studio of STUDIOS) {
    const locked = CASE_GAMES.filter(
      (game) => game.studio === studio.slug && game.phase === "locked",
    ).length;
    await client.query(
      `INSERT INTO studio_scores (studio_id, created_at, success_score, studio_flop_risk, low_sample)
       VALUES ($1, $2, NULL, NULL, $3)`,
      [studios.get(studio.slug), "2026-10-22T00:00:00.000Z", isLowSample(locked)],
    );
  }
}

async function verify(client: pg.Client) {
  const { rows } = await client.query<{ slug: string; flop_risk: string }>(
    `SELECT g.slug, s.flop_risk::float8 AS flop_risk
     FROM score_snapshots s
     JOIN games g ON g.id = s.game_id
     WHERE s.is_official_prediction`,
  );
  if (rows.length !== Object.keys(EXPECTED_CASE_FILE_FLOP_RISK).length) {
    throw new Error(`expected ${Object.keys(EXPECTED_CASE_FILE_FLOP_RISK).length} predictions, found ${rows.length}`);
  }
  for (const row of rows) {
    if (Number(row.flop_risk) !== EXPECTED_CASE_FILE_FLOP_RISK[row.slug]) {
      throw new Error(`stored ${row.slug} as ${row.flop_risk}`);
    }
  }
  const sample = rows[0];
  const id = (
    await client.query<{ id: string }>(
      `SELECT s.id FROM score_snapshots s JOIN games g ON g.id = s.game_id
       WHERE g.slug = $1 AND s.is_official_prediction`,
      [sample.slug],
    )
  ).rows[0].id;
  try {
    await client.query(`UPDATE score_snapshots SET change_note = change_note WHERE id = $1`, [id]);
    throw new Error("score_snapshots accepted an update");
  } catch (error) {
    if (!String(error).includes("append-only")) throw error;
  }
  console.log(`Seeded ${rows.length} official predictions. Snapshots are append-only.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
