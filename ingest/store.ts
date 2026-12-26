import type { QueryResult, QueryResultRow } from "pg";
import type { SignalKey, SignalValues } from "../lib/scoring";
import type { JudgmentProposal } from "./credentials";
import { planScore } from "./objective";
import { slugify } from "./text";
import { cleanPersonName } from "../lib/studio-leaders";
import type { Catalog, Cluster } from "./types";
import { eventTypeFor } from "./types";
import { UNRELEASED } from "./cancellations";

/** Events that only happen once per studio or game, so a second report within months is the same story. */
const ONE_TIME_EVENTS: ReadonlySet<string> = new Set(["shutdown", "cancellation", "revival", "acquisition"]);

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ) => Promise<QueryResult<T>>;
};

export function requireSources(cluster: Cluster): void {
  if (cluster.sources.length === 0 || cluster.sources.some((source) => !source.url)) {
    throw new Error("refusing an event with no source URL");
  }
}

type IdMap = Map<string, string>;

export async function loadCatalog(client: Db): Promise<Catalog> {
  const studios = await client.query<{ slug: string; name: string }>("SELECT slug, name FROM studios ORDER BY name");
  const games = await client.query<{ slug: string; title: string; studio: string; phase: string }>(
    `SELECT g.slug, g.title, s.slug AS studio, g.phase
     FROM games g JOIN studios s ON s.id = g.studio_id`,
  );
  const people = await client.query<{ slug: string; name: string }>("SELECT slug, name FROM people");
  return { studios: studios.rows, games: games.rows, people: people.rows };
}

export type OfficialPrediction = { id: string; slug: string; flop_risk: string };

export async function loadOfficialPredictions(client: Db): Promise<OfficialPrediction[]> {
  const rows = await client.query<OfficialPrediction>(
    `SELECT s.id::text, g.slug, s.flop_risk::text
     FROM score_snapshots s JOIN games g ON g.id = s.game_id
     WHERE s.is_official_prediction
     ORDER BY g.slug, s.id`,
  );
  return rows.rows;
}

async function sourceId(client: Db, source: Cluster["sources"][number]): Promise<string> {
  const existing = await client.query<{ id: string }>("SELECT id FROM sources WHERE url = $1 LIMIT 1", [source.url]);
  if (existing.rows[0]) return existing.rows[0].id;
  const inserted = await client.query<{ id: string }>(
    `INSERT INTO sources (url, outlet, title, published_at, fetched_at, kind)
     VALUES ($1, $2, $3, $4, now(), 'news') RETURNING id`,
    [source.url, source.outlet, source.title, source.publishedAt],
  );
  return inserted.rows[0].id;
}

async function personIds(client: Db, names: string[], known: Catalog["people"]): Promise<string[]> {
  const ids: string[] = [];
  for (const rawName of names) {
    const name = cleanPersonName(rawName);
    const slug = slugify(name);
    const already = known.find((person) => person.slug === slug || person.name.toLowerCase() === name.toLowerCase());
    if (already) {
      const row = await client.query<{ id: string }>("SELECT id FROM people WHERE slug = $1", [already.slug]);
      if (row.rows[0]) ids.push(row.rows[0].id);
      continue;
    }
    const row = await client.query<{ id: string }>(
      `INSERT INTO people (slug, name) VALUES ($1, $2)
       ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name RETURNING id`,
      [slug, name],
    );
    ids.push(row.rows[0].id);
    known.push({ slug, name });
  }
  return ids;
}

export async function writeClusters(
  client: Db,
  clusters: Cluster[],
  catalog: Catalog,
): Promise<{ id: string; cluster: Cluster; inserted: boolean }[]> {
  const studios = await client.query<{ id: string; slug: string }>("SELECT id, slug FROM studios");
  const games = await client.query<{ id: string; slug: string }>("SELECT id, slug FROM games");
  const studioIds: IdMap = new Map(studios.rows.map((row) => [row.slug, row.id]));
  const gameIds: IdMap = new Map(games.rows.map((row) => [row.slug, row.id]));
  const written: { id: string; cluster: Cluster; inserted: boolean }[] = [];

  for (const cluster of clusters) {
    requireSources(cluster);
    const studioId = studioIds.get(cluster.studio);
    if (!studioId) throw new Error(`no studio row for ${cluster.studio}`);
    const gameId = cluster.game ? (gameIds.get(cluster.game) ?? null) : null;
    const people = cluster.namesPeople ? await personIds(client, cluster.people, catalog.people) : [];
    const sourceIds: string[] = [];
    for (const source of cluster.sources) sourceIds.push(await sourceId(client, source));

    const existing = await client.query<{ id: string }>(
      `SELECT id FROM events
       WHERE studio_id = $1 AND type = $2 AND headline = $3 AND date = $4
         AND game_id IS NOT DISTINCT FROM $5
       LIMIT 1`,
      [studioId, cluster.type, cluster.headline, cluster.date, gameId],
    );
    let eventId = existing.rows[0]?.id;
    // Late coverage of a one-time event (a closure, a cancellation) joins the event we already have instead of
    // making a second, later-dated highlight.
    if (!eventId && ONE_TIME_EVENTS.has(cluster.type)) {
      const earlier = await client.query<{ id: string }>(
        `SELECT id FROM events
         WHERE studio_id = $1 AND type = $2 AND game_id IS NOT DISTINCT FROM $3
           AND date BETWEEN $4::date - 180 AND $4::date
         ORDER BY date ASC LIMIT 1`,
        [studioId, cluster.type, gameId, cluster.date],
      );
      eventId = earlier.rows[0]?.id;
    }
    let inserted = false;
    if (!eventId) {
      const created = await client.query<{ id: string }>(
        `INSERT INTO events (
           type, game_id, studio_id, person_ids, date, date_precision, headline, summary,
           status, confidence, impact
         ) VALUES ($1, $2, $3, $4, $5, 'day', $6, NULL, $7, $8, NULL) RETURNING id`,
        [eventTypeFor(cluster.type, cluster.headline), gameId, studioId, people, cluster.date, cluster.headline, cluster.status, cluster.confidence],
      );
      eventId = created.rows[0].id;
      inserted = true;
    }
    for (const id of sourceIds) {
      await client.query(
        `INSERT INTO event_sources (event_id, source_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [eventId, id],
      );
    }
    const linked = await client.query<{ n: string }>(
      "SELECT count(*)::text AS n FROM event_sources WHERE event_id = $1",
      [eventId],
    );
    if (Number(linked.rows[0].n) < 1) throw new Error("event landed without a source");
    written.push({ id: eventId, cluster, inserted });
  }
  return written;
}

type SignalRow = {
  signal: SignalKey;
  value: number;
  reason: string | null;
  source_ids: string[];
};

export type SweepSnapshot = {
  game: string;
  flopRisk: number;
  previous: number | null;
  moved: boolean;
  written: boolean;
  bigMove: boolean;
  blocked: string | null;
};

export async function writeSweepSnapshots(input: {
  client: Db;
  clusters: Cluster[];
  studios: string[];
  since: string;
  until: string;
  proposal: JudgmentProposal | null;
  proposalStudio: string | null;
  proposalGame: string | null;
}): Promise<SweepSnapshot[]> {
  const games = await input.client.query<{ id: string; slug: string; phase: string; studio: string }>(
    `SELECT g.id, g.slug, g.phase, s.slug AS studio
     FROM games g JOIN studios s ON s.id = g.studio_id
     WHERE s.slug = ANY($1::text[]) AND g.phase <> 'locked'`,
    [input.studios],
  );
  const results: SweepSnapshot[] = [];

  for (const game of games.rows) {
    if (game.phase === "locked") {
      results.push({
        game: game.slug,
        flopRisk: 0,
        previous: null,
        moved: false,
        written: false,
        bigMove: false,
        blocked: "Locked launch-day Flop Risk is not rewritten.",
      });
      continue;
    }
    const baseline = await input.client.query<{ id: string; flop_risk: string; weight_version_id: string }>(
      `SELECT id, flop_risk::text, weight_version_id
       FROM score_snapshots
       WHERE game_id = $1
         AND (change_note IS NULL OR change_note NOT LIKE $2)
         AND EXISTS (SELECT 1 FROM signal_scores WHERE snapshot_id = score_snapshots.id)
       ORDER BY created_at DESC
       LIMIT 1`,
      [game.id, `News sweep ${input.since} to ${input.until}.%`],
    );
    const row = baseline.rows[0];
    if (!row || row.flop_risk === null) {
      results.push({
        game: game.slug,
        flopRisk: 0,
        previous: null,
        moved: false,
        written: false,
        bigMove: false,
        blocked: "No scored baseline. Score not moved.",
      });
      continue;
    }
    const signals = await input.client.query<{
      signal: SignalKey;
      value: string;
      reason: string | null;
      source_ids: string[];
    }>(
      `SELECT signal, value::text, reason, source_ids FROM signal_scores WHERE snapshot_id = $1`,
      [row.id],
    );
    const previous: SignalValues = {};
    const priorRows = new Map<SignalKey, SignalRow>();
    for (const signal of signals.rows) {
      previous[signal.signal] = Number(signal.value);
      priorRows.set(signal.signal, {
        signal: signal.signal,
        value: Number(signal.value),
        reason: signal.reason,
        source_ids: signal.source_ids ?? [],
      });
    }
    const roster = await input.client.query<{ n: string }>(
      `SELECT count(DISTINCT person_id)::text AS n FROM roles
       WHERE game_id = $1 AND title ~* '(director|lead|head|writer)'`,
      [game.id],
    );
    const proposalApplies =
      input.proposal !== null &&
      (input.proposalGame === game.slug || (input.proposalGame === null && input.proposalStudio === game.studio));
    const plan = planScore({
      previous,
      previousRisk: Number(row.flop_risk),
      events: input.clusters.filter((event) => event.studio === game.studio),
      gameSlug: game.slug,
      phase: game.phase,
      roster: Number(roster.rows[0]?.n ?? 0),
      proposal: proposalApplies ? input.proposal : null,
      since: input.since,
      until: input.until,
    });
    if (!plan) {
      results.push({
        game: game.slug,
        flopRisk: Number(row.flop_risk),
        previous: Number(row.flop_risk),
        moved: false,
        written: false,
        bigMove: false,
        blocked: "Locked launch-day Flop Risk is not rewritten.",
      });
      continue;
    }
    if (!plan.moved) {
      const named = input.clusters.some(
        (event) => event.studio === game.studio && event.namesPeople && event.status !== "confirmed",
      );
      results.push({
        game: game.slug,
        flopRisk: plan.flopRisk,
        previous: Number(row.flop_risk),
        moved: false,
        written: false,
        bigMove: false,
        blocked: named
          ? "Named-person claim stayed Unconfirmed, so the score did not move."
          : "No confirmed signal moved this game.",
      });
      continue;
    }
    const existing = await input.client.query<{ id: string; flop_risk: string }>(
      `SELECT id, flop_risk::text FROM score_snapshots
       WHERE game_id = $1 AND change_note LIKE $2
       ORDER BY created_at DESC LIMIT 1`,
      [game.id, `News sweep ${input.since} to ${input.until}.%`],
    );
    const sameRisk = existing.rows[0] && Number(existing.rows[0].flop_risk) === plan.flopRisk;
    if (sameRisk) {
      results.push({
        game: game.slug,
        flopRisk: plan.flopRisk,
        previous: Number(row.flop_risk),
        moved: true,
        written: false,
        bigMove: plan.bigMove,
        blocked: "This window already wrote that Flop Risk.",
      });
      continue;
    }
    const snapshot = await input.client.query<{ id: string }>(
      `INSERT INTO score_snapshots (
         game_id, kind, flop_risk, success_score, live_risk, band, change_note,
         is_official_prediction, weight_version_id
       ) VALUES ($1, $2, $3, NULL, NULL, $4, $5, false, $6) RETURNING id`,
      [game.id, plan.kind, plan.flopRisk, plan.band, plan.changeNote, plan.versionId],
    );
    for (const [signal, prior] of priorRows) {
      const next = plan.values[signal];
      if (next === undefined) continue;
      if (signal === "public_sentiment" && previous.public_sentiment === undefined) continue;
      const changed = next !== prior.value;
      await input.client.query(
        `INSERT INTO signal_scores (snapshot_id, signal, value, reason, source_ids)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          snapshot.rows[0].id,
          signal,
          next,
          changed
            ? signal === "public_sentiment"
              ? `Carried the measured value ${prior.value}. This sweep does not replace it.`
              : `News sweep. Previous value ${prior.value}.`
            : prior.reason,
          prior.source_ids,
        ],
      );
    }
    results.push({
      game: game.slug,
      flopRisk: plan.flopRisk,
      previous: Number(row.flop_risk),
      moved: true,
      written: true,
      bigMove: plan.bigMove,
      blocked: plan.bigMove ? "Big Move. Published with the flag. Launch-day call was not rewritten." : null,
    });
  }
  return results;
}

export async function markConfirmedClosures(client: Db, clusters: Cluster[]): Promise<void> {
  for (const cluster of clusters) {
    if (cluster.status !== "confirmed") continue;
    if (cluster.type === "cancellation" && cluster.game) {
      // Confirmed cancellation news: the game stops, its score history stays.
      await client.query(
        `UPDATE games SET phase = 'cancelled', cancel_reason = 'news' WHERE slug = $1 AND phase = ANY($2::text[])`,
        [cluster.game, UNRELEASED],
      );
      continue;
    }
    if (cluster.type === "revival" && cluster.game) {
      // Confirmed revival: the game is back in development. The lifecycle pass sets the exact phase from its date.
      await client.query(
        `UPDATE games SET phase = 'in_development', cancel_reason = NULL WHERE slug = $1 AND phase = 'cancelled'`,
        [cluster.game],
      );
      continue;
    }
    if (cluster.type !== "shutdown") continue;
    await client.query(
      `UPDATE studios SET closed = $1 WHERE slug = $2 AND closed IS NULL`,
      [cluster.date, cluster.studio],
    );
  }
}

export async function assertSweepIntegrity(
  client: Db,
  eventIds: string[],
  officialBefore: OfficialPrediction[],
): Promise<{ unsourced: number }> {
  const unsourced = eventIds.length
    ? await client.query<{ n: string }>(
        `SELECT count(*)::text AS n FROM events e
         WHERE e.id = ANY($1::uuid[])
           AND NOT EXISTS (SELECT 1 FROM event_sources es WHERE es.event_id = e.id)`,
        [eventIds],
      )
    : { rows: [{ n: "0" }] };
  const blank = eventIds.length
    ? await client.query<{ n: string }>(
        `SELECT count(*)::text AS n FROM events e
         WHERE e.id = ANY($1::uuid[])
           AND NOT EXISTS (
             SELECT 1 FROM event_sources es
             JOIN sources src ON src.id = es.source_id
             WHERE es.event_id = e.id AND src.url IS NOT NULL
           )`,
        [eventIds],
      )
    : { rows: [{ n: "0" }] };
  const invented = await client.query<{ n: string }>(
    `SELECT count(*)::text AS n
     FROM signal_scores sig
     JOIN score_snapshots snap ON snap.id = sig.snapshot_id
     WHERE sig.signal = 'public_sentiment'
       AND snap.weight_version_id = 'case-file-draft'
       AND snap.change_note LIKE 'News sweep%'`,
  );
  const officialAfter = await loadOfficialPredictions(client);
  if (Number(unsourced.rows[0].n) !== 0) throw new Error("unsourced events are present");
  if (Number(blank.rows[0].n) !== 0) throw new Error("a news source was stored without a URL");
  if (Number(invented.rows[0].n) !== 0) throw new Error("Public Sentiment was invented for a case-file game");
  if (officialAfter.length !== officialBefore.length) {
    throw new Error("official prediction count changed");
  }
  for (let i = 0; i < officialBefore.length; i += 1) {
    const before = officialBefore[i];
    const after = officialAfter[i];
    if (before.id !== after.id || before.slug !== after.slug || before.flop_risk !== after.flop_risk) {
      throw new Error(`official prediction for ${before.slug} was rewritten`);
    }
  }
  return { unsourced: 0 };
}
