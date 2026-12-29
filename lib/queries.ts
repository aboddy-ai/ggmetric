import {
  awardField,
  awardHeroIsLive,
  biggestFlop,
  chicagoDate,
  closedPeriodKeys,
  currentPeriods,
  pendingGrades,
  periodBounds,
  safestBet,
  type AwardCategory,
  type FieldEntry,
  type AwardGame,
  type AwardPeriod,
  type AwardWinner,
} from "./awards";
import { ENSURE_INGEST_RUNS } from "@/ingest/record";
import { nextScheduledRun } from "@/ingest/schedule";
import { query } from "./db";
import { applyOpenFlagPoints, openFlagAdditions } from "./flag-scores";
import { displayRelease, formatPrecision, listedCall } from "./format";
import { highlightOutletAllowed } from "./outlets";
import type {
  DecidedAward,
  HeroEvent,
  HeroFacts,
  HeroGame,
  HeroMove,
  HeroStudio,
} from "./hero-slides";
import type { WeightDocument } from "./scoring";

export type SourceView = {
  id: string;
  url: string | null;
  outlet: string | null;
  title: string | null;
  kind: string;
  published_at: string | null;
};

export type StoredWeights = WeightDocument & {
  gap?: {
    summary: string;
    examples: {
      slug: string;
      title: string;
      caseFileFlopRisk: number;
      version1IfPublicSentimentZero: number;
    }[];
  };
};

export type WeightVersion = {
  id: string;
  effective_date: string;
  note: string | null;
  weights: StoredWeights;
};

const eventDateKey = `CASE e.date_precision
  WHEN 'year' THEN (date_trunc('year', e.date::timestamp) + interval '1 year' - interval '1 day')
  ELSE e.date::timestamp
END`;

type SourceRow = SourceView & {
  event_id?: string;
  signal?: string;
  group_key?: string;
};

function sourceView(row: SourceRow): SourceView {
  return {
    id: row.id,
    url: row.url,
    outlet: row.outlet,
    title: row.title,
    kind: row.kind,
    published_at: row.published_at,
  };
}

function dedupe(sources: SourceView[]): SourceView[] {
  const seen = new Set<string>();
  return sources.filter((source) => {
    if (seen.has(source.id)) return false;
    seen.add(source.id);
    return true;
  });
}

export async function listWeightVersions(): Promise<WeightVersion[]> {
  return query<WeightVersion>(
    `SELECT id, effective_date::text, note, weights
     FROM weight_versions
     ORDER BY effective_date DESC, id DESC`,
  );
}

export async function listStudios() {
  return query<{
    slug: string;
    name: string;
    location: string | null;
    founded: string | null;
    owner_name: string | null;
    game_count: number;
    locked_count: number;
    low_sample: boolean | null;
    success_score: number | null;
    latest_news: string | null;
    next_release: string | null;
    last_release: string | null;
  }>(
    `SELECT s.slug, s.name, s.location, s.founded::text,
            p.name AS owner_name,
            -- For the homepage order (lib/studio-order.ts): newest news, then nearest release.
            (SELECT max(e.date)::text FROM events e
             WHERE e.date <= CURRENT_DATE
               AND (e.studio_id = s.id OR e.game_id IN (SELECT id FROM games WHERE studio_id = s.id))) AS latest_news,
            (SELECT min(g.release_date)::text FROM games g
             WHERE g.studio_id = s.id AND NOT g.is_dlc AND g.release_date >= CURRENT_DATE) AS next_release,
            (SELECT max(g.release_date)::text FROM games g
             WHERE g.studio_id = s.id AND NOT g.is_dlc AND g.release_date < CURRENT_DATE) AS last_release,
            (SELECT count(*)::int FROM (SELECT * FROM games WHERE NOT is_dlc) g WHERE g.studio_id = s.id) AS game_count,
            (SELECT count(*)::int FROM (SELECT * FROM games WHERE NOT is_dlc) g WHERE g.studio_id = s.id AND g.phase = 'locked') AS locked_count,
            ss.low_sample,
            ss.success_score::float8 AS success_score
     FROM studios s
     LEFT JOIN publishers p ON p.id = s.current_owner_id
     LEFT JOIN LATERAL (
       SELECT low_sample, success_score
       FROM studio_scores
       WHERE studio_id = s.id
       ORDER BY created_at DESC
       LIMIT 1
     ) ss ON true
     WHERE EXISTS (
       SELECT 1 FROM (SELECT * FROM games WHERE NOT is_dlc) g
       JOIN score_snapshots snap ON snap.game_id = g.id AND snap.is_official_prediction
       WHERE g.studio_id = s.id
     )
     ORDER BY s.founded NULLS LAST, s.name`,
  );
}

export async function listGames() {
  const rows = await query<{
    slug: string;
    title: string;
    release_window: string | null;
    release_date: string | null;
    phase: string;
    platforms: string[];
    studio_slug: string;
    studio_name: string;
    /** Most-viewed trailer, for picking homepage headliners. */
    trailer_views: number | null;
    flop_risk: number | null;
    predicted_band: string | null;
    outcome_band: string | null;
    stored_risk: number | null;
    previous_risk: number | null;
    moved_at: string | null;
    latest_note: string | null;
    scanned_at: string | null;
  }>(
    `SELECT g.slug, g.title, g.release_window, g.release_date::text, g.phase, g.platforms,
            -- When our pipeline last added anything for this game: a score, a metric or an event.
            GREATEST(
              latest.created_at,
              (SELECT max(m.as_of)::timestamptz FROM metrics m WHERE m.game_id = g.id),
              (SELECT max(e.created_at) FROM events e WHERE e.game_id = g.id)
            )::text AS scanned_at,
            s.slug AS studio_slug, s.name AS studio_name,
            (SELECT max(m.value)::float8 FROM metrics m WHERE m.game_id = g.id AND m.metric = 'yt_views') AS trailer_views,
            CASE
              WHEN g.phase = 'locked' OR lock.band IS NOT NULL THEN call.flop_risk
              ELSE COALESCE(latest.flop_risk, call.flop_risk)
            END::float8 AS flop_risk,
            CASE
              WHEN g.phase = 'locked' OR lock.band IS NOT NULL THEN call.band
              ELSE COALESCE(latest.band, call.band)
            END AS predicted_band,
            lock.band AS outcome_band,
            latest.flop_risk::float8 AS stored_risk,
            prev.flop_risk::float8 AS previous_risk,
            latest.created_at::text AS moved_at,
            latest.change_note AS latest_note
     FROM (SELECT * FROM games WHERE NOT is_dlc) g
     JOIN studios s ON s.id = g.studio_id
     LEFT JOIN LATERAL (
       SELECT flop_risk, band FROM score_snapshots
       WHERE game_id = g.id AND is_official_prediction
       ORDER BY created_at DESC
       LIMIT 1
     ) call ON true
     LEFT JOIN LATERAL (
       SELECT flop_risk, band, change_note, created_at FROM score_snapshots
       WHERE game_id = g.id AND flop_risk IS NOT NULL
       ORDER BY created_at DESC
       LIMIT 1
     ) latest ON true
     LEFT JOIN LATERAL (
       SELECT flop_risk, created_at FROM score_snapshots
       WHERE game_id = g.id AND flop_risk IS NOT NULL
       ORDER BY created_at DESC
       OFFSET 1
       LIMIT 1
     ) prev ON true
     LEFT JOIN LATERAL (
       SELECT band FROM score_snapshots
       WHERE game_id = g.id AND kind = 'lock'
       ORDER BY created_at DESC
       LIMIT 1
     ) lock ON true
     WHERE EXISTS (
       SELECT 1 FROM games scored
       JOIN score_snapshots snap ON snap.game_id = scored.id AND snap.is_official_prediction
       WHERE scored.studio_id = s.id
     )
     ORDER BY
       CASE
         WHEN g.phase = 'locked' OR lock.band IS NOT NULL THEN call.flop_risk
         ELSE COALESCE(latest.flop_risk, call.flop_risk)
       END DESC NULLS LAST,
       g.release_date NULLS LAST,
       g.title`,
  );
  const additions = await openFlagAdditions(
    new Date().toISOString().slice(0, 10),
  );
  if (applyOpenFlagPoints(rows, additions)) {
    rows.sort((a, b) => {
      if (a.flop_risk == null && b.flop_risk == null) return 0;
      if (a.flop_risk == null) return 1;
      if (b.flop_risk == null) return -1;
      if (a.flop_risk !== b.flop_risk) return b.flop_risk - a.flop_risk;
      if (a.release_date !== b.release_date) {
        if (a.release_date == null) return 1;
        if (b.release_date == null) return -1;
        return a.release_date < b.release_date ? -1 : 1;
      }
      return a.title.localeCompare(b.title);
    });
  }
  return rows;
}

export type ScoreMove = {
  slug: string;
  title: string;
  release_window: string | null;
  platforms: string[];
  studio_slug: string;
  studio_name: string;
  flop_risk: number;
  called_band: string | null;
  outcome_band: string | null;
  kind: string;
  point_delta: number;
  change_note: string | null;
};

/** Largest recorded Flop Risk change. Ties break on the call-to-lock band gap, then the current score. */
export async function biggestScoreMove(): Promise<ScoreMove | null> {
  const rows = await query<ScoreMove>(
    `WITH ordered AS (
       SELECT g.slug, g.title, g.release_window, g.platforms,
              s.slug AS studio_slug, s.name AS studio_name,
              snap.flop_risk::float8 AS flop_risk,
              snap.band,
              snap.change_note,
              snap.kind,
              snap.created_at,
              lag(snap.flop_risk::float8) OVER (
                PARTITION BY g.id
                ORDER BY snap.created_at,
                  CASE snap.kind WHEN 'launch' THEN 0 WHEN 'lock' THEN 1 ELSE 2 END
              ) AS previous_risk,
              first_value(snap.band) OVER (
                PARTITION BY g.id
                ORDER BY snap.is_official_prediction DESC, snap.created_at
              ) AS called_band
       FROM score_snapshots snap
       JOIN games g ON g.id = snap.game_id
       JOIN studios s ON s.id = g.studio_id
       WHERE snap.flop_risk IS NOT NULL
     )
     SELECT slug, title, release_window, platforms, studio_slug, studio_name,
            flop_risk, called_band, band AS outcome_band, kind,
            (flop_risk - previous_risk)::float8 AS point_delta,
            change_note
     FROM ordered
     WHERE previous_risk IS NOT NULL
     ORDER BY abs(flop_risk - previous_risk) DESC,
              abs(
                CASE band WHEN 'Hit' THEN 0 WHEN 'Solid' THEN 1 WHEN 'Mixed' THEN 2 WHEN 'Flop' THEN 3 ELSE 0 END
                - CASE called_band WHEN 'Hit' THEN 0 WHEN 'Solid' THEN 1 WHEN 'Mixed' THEN 2 WHEN 'Flop' THEN 3 ELSE 0 END
              ) DESC,
              flop_risk DESC,
              title
     LIMIT 1`,
  );
  return rows[0] ?? null;
}

export async function getGamePage(slug: string) {
  const games = await query<{
    id: string;
    slug: string;
    title: string;
    platforms: string[];
    co_developers: string[];
    genre: string | null;
    dev_start: string | null;
    release_date: string | null;
    release_window: string | null;
    phase: string;
    studio_slug: string;
    studio_name: string;
    studio_location: string | null;
    publisher_name: string | null;
    publisher_slug: string | null;
    is_dlc: boolean;
    parent_slug: string | null;
    parent_title: string | null;
  }>(
    `SELECT g.id, g.slug, g.title, g.platforms, g.co_developers, g.genre,
            g.dev_start::text, g.release_date::text, g.release_window, g.phase, g.is_dlc,
            pg.slug AS parent_slug, pg.title AS parent_title,
            s.slug AS studio_slug, s.name AS studio_name, s.location AS studio_location,
            p.name AS publisher_name, p.slug AS publisher_slug
     FROM games g
     JOIN studios s ON s.id = g.studio_id
     LEFT JOIN publishers p ON p.id = g.publisher_id
     LEFT JOIN games pg ON pg.id = g.parent_game_id
     WHERE g.slug = $1`,
    [slug],
  );
  const game = games[0];
  if (!game) return null;

  const snapshots = await query<{
    id: string;
    created_at: string;
    kind: string;
    flop_risk: number | null;
    success_score: number | null;
    live_risk: number | null;
    band: string | null;
    change_note: string | null;
    is_official_prediction: boolean;
    weight_version_id: string | null;
  }>(
    `SELECT id, created_at::text, kind, flop_risk::float8, success_score::float8,
            live_risk::float8, band, change_note, is_official_prediction, weight_version_id
     FROM score_snapshots
     WHERE game_id = $1
     ORDER BY created_at, kind`,
    [game.id],
  );

  const snapshotIds = snapshots.map((snapshot) => snapshot.id);
  const signals = snapshotIds.length
    ? await query<{
        snapshot_id: string;
        signal: string;
        value: number;
        reason: string | null;
      }>(
        `SELECT snapshot_id, signal, value::float8 AS value, reason
         FROM signal_scores
         WHERE snapshot_id = ANY($1::uuid[])
         ORDER BY signal`,
        [snapshotIds],
      )
    : [];

  const signalSources = snapshotIds.length
    ? await query<SourceRow>(
        `SELECT ss.snapshot_id::text AS group_key, ss.signal, src.id, src.url, src.outlet,
                src.title, src.kind, src.published_at::text
         FROM signal_scores ss
         JOIN LATERAL unnest(ss.source_ids) AS sid ON true
         JOIN sources src ON src.id = sid
         WHERE ss.snapshot_id = ANY($1::uuid[])`,
        [snapshotIds],
      )
    : [];

  const events = await query<{
    id: string;
    type: string;
    date: string | null;
    date_precision: string;
    headline: string;
    summary: string | null;
    status: string;
    impact: number | null;
    game_slug: string | null;
    game_title: string | null;
    studio_slug: string | null;
    studio_name: string | null;
  }>(
    `SELECT e.id, e.type, e.date::text, e.date_precision, e.headline, e.summary, e.status,
            e.impact::float8 AS impact,
            g.slug AS game_slug, g.title AS game_title,
            s.slug AS studio_slug, s.name AS studio_name
     FROM events e
     LEFT JOIN games g ON g.id = e.game_id
     LEFT JOIN studios s ON s.id = e.studio_id
     WHERE e.game_id = $1
        OR (e.studio_id = (SELECT studio_id FROM games WHERE id = $1) AND e.game_id IS NULL)
     ORDER BY ${eventDateKey} DESC NULLS LAST, e.headline`,
    [game.id],
  );

  const eventSources = events.length
    ? await query<SourceRow>(
        `SELECT es.event_id::text AS event_id, src.id, src.url, src.outlet, src.title,
                src.kind, src.published_at::text
         FROM event_sources es
         JOIN sources src ON src.id = es.source_id
         WHERE es.event_id = ANY($1::uuid[])`,
        [events.map((event) => event.id)],
      )
    : [];

  const metrics = await query<{
    id: string;
    metric: string;
    value: number;
    as_of: string | null;
    source_id: string | null;
    outlet: string | null;
    title: string | null;
    url: string | null;
    kind: string | null;
    published_at: string | null;
  }>(
    `SELECT m.id, m.metric, m.value::float8 AS value, m.as_of::text,
            src.id AS source_id, src.outlet, src.title, src.url, src.kind, src.published_at::text
     FROM metrics m
     LEFT JOIN sources src ON src.id = m.source_id
     WHERE m.game_id = $1
     ORDER BY m.metric, m.as_of NULLS LAST`,
    [game.id],
  );

  const roles = await query<{
    title: string;
    start_date: string | null;
    end_date: string | null;
    person_slug: string;
    person_name: string;
  }>(
    `SELECT r.title, r.start_date::text, r.end_date::text, pe.slug AS person_slug, pe.name AS person_name
     FROM roles r
     JOIN people pe ON pe.id = r.person_id
     WHERE r.game_id = $1
     ORDER BY pe.name, r.title`,
    [game.id],
  );

  const rankRows = await query<{
    slug: string;
    risk_rank: number;
    scored_count: number;
  }>(
    `SELECT g.slug,
            RANK() OVER (
              ORDER BY CASE
                WHEN g.phase = 'locked' OR lock.band IS NOT NULL THEN call.flop_risk
                ELSE COALESCE(latest.flop_risk, call.flop_risk)
              END DESC
            )::int AS risk_rank,
            COUNT(*) OVER ()::int AS scored_count
     FROM (SELECT * FROM games WHERE NOT is_dlc) g
     JOIN LATERAL (
       SELECT flop_risk FROM score_snapshots
       WHERE game_id = g.id AND is_official_prediction
       ORDER BY created_at DESC
       LIMIT 1
     ) call ON true
     LEFT JOIN LATERAL (
       SELECT flop_risk FROM score_snapshots
       WHERE game_id = g.id AND flop_risk IS NOT NULL
       ORDER BY created_at DESC
       LIMIT 1
     ) latest ON true
     LEFT JOIN LATERAL (
       SELECT band FROM score_snapshots
       WHERE game_id = g.id AND kind = 'lock'
       ORDER BY created_at DESC
       LIMIT 1
     ) lock ON true`,
  );

  const versions = await listWeightVersions();
  const prediction =
    [...snapshots]
      .reverse()
      .find((snapshot) => snapshot.is_official_prediction) ?? null;
  const lock =
    [...snapshots].reverse().find((snapshot) => snapshot.kind === "lock") ??
    null;
  const latest =
    [...snapshots].reverse().find((snapshot) => snapshot.flop_risk != null) ??
    null;
  const locked = game.phase === "locked" || lock != null;
  const shown = locked ? prediction : (latest ?? prediction);
  const usedVersion =
    versions.find((version) => version.id === shown?.weight_version_id) ?? null;
  const rank = rankRows.find((row) => row.slug === slug) ?? null;

  const sourcesByEvent = new Map<string, SourceView[]>();
  for (const row of eventSources) {
    const list = sourcesByEvent.get(row.event_id ?? "") ?? [];
    list.push(sourceView(row));
    sourcesByEvent.set(row.event_id ?? "", list);
  }

  const sourceGroups = [
    ...signals
      .filter((signal) => !shown || signal.snapshot_id === shown.id)
      .map((signal) => ({
        label: signal.signal,
        sources: dedupe(
          signalSources
            .filter(
              (source) =>
                source.signal === signal.signal &&
                source.group_key === signal.snapshot_id,
            )
            .map(sourceView),
        ),
      })),
    {
      label: "Events",
      sources: dedupe(eventSources.map(sourceView)),
    },
    {
      label: "Metrics",
      sources: dedupe(
        metrics
          .filter((metric) => metric.source_id)
          .map((metric) => ({
            id: metric.source_id as string,
            url: metric.url,
            outlet: metric.outlet,
            title: metric.title,
            kind: metric.kind ?? "news",
            published_at: metric.published_at,
          })),
      ),
    },
  ];

  return {
    game,
    snapshots,
    signals: signals.filter(
      (signal) => !shown || signal.snapshot_id === shown.id,
    ),
    shown,
    events: events.map((event) => ({
      ...event,
      sources: dedupe(sourcesByEvent.get(event.id) ?? []),
    })),
    metrics,
    roles,
    prediction,
    lock,
    usedVersion,
    latestVersion: versions[0] ?? null,
    rank,
    sourceGroups,
  };
}

export async function getStudioPage(slug: string) {
  const studios = await query<{
    id: string;
    slug: string;
    name: string;
    location: string | null;
    founded: string | null;
    closed: string | null;
    owner_name: string | null;
    owner_slug: string | null;
  }>(
    `SELECT s.id, s.slug, s.name, s.location, s.founded::text, s.closed::text,
            p.name AS owner_name, p.slug AS owner_slug
     FROM studios s
     LEFT JOIN publishers p ON p.id = s.current_owner_id
     WHERE s.slug = $1`,
    [slug],
  );
  const studio = studios[0];
  if (!studio) return null;

  const games = await query<{
    id: string;
    slug: string;
    title: string;
    platforms: string[];
    co_developers: string[];
    dev_start: string | null;
    release_date: string | null;
    release_window: string | null;
    phase: string;
    genre: string | null;
    flop_risk: number | null;
    predicted_band: string | null;
    success_score: number | null;
    outcome_band: string | null;
    prediction_at: string | null;
  }>(
    `SELECT g.id, g.slug, g.title, g.platforms, g.co_developers, g.dev_start::text,
            g.release_date::text, g.release_window, g.phase, g.genre,
            CASE
              WHEN g.phase = 'locked' OR lock.band IS NOT NULL THEN call.flop_risk
              ELSE COALESCE(latest.flop_risk, call.flop_risk)
            END::float8 AS flop_risk,
            CASE
              WHEN g.phase = 'locked' OR lock.band IS NOT NULL THEN call.band
              ELSE COALESCE(latest.band, call.band)
            END AS predicted_band,
            call.success_score::float8 AS success_score,
            call.created_at::text AS prediction_at,
            lock.band AS outcome_band
     FROM (SELECT * FROM games WHERE NOT is_dlc) g
     LEFT JOIN LATERAL (
       SELECT flop_risk, band, success_score, created_at FROM score_snapshots
       WHERE game_id = g.id AND is_official_prediction
       ORDER BY created_at DESC
       LIMIT 1
     ) call ON true
     LEFT JOIN LATERAL (
       SELECT flop_risk, band FROM score_snapshots
       WHERE game_id = g.id AND flop_risk IS NOT NULL
       ORDER BY created_at DESC
       LIMIT 1
     ) latest ON true
     LEFT JOIN LATERAL (
       SELECT band FROM score_snapshots
       WHERE game_id = g.id AND kind = 'lock'
       ORDER BY created_at DESC
       LIMIT 1
     ) lock ON true
     WHERE g.studio_id = $1
     ORDER BY g.release_date NULLS LAST, g.title`,
    [studio.id],
  );

  const baseline = await query<{
    slug: string;
    title: string;
    release_date: string | null;
    release_window: string | null;
    metacritic: number | null;
    phase: string;
  }>(
    `SELECT g.slug, g.title, g.release_date::text AS release_date, g.release_window, g.phase,
            (SELECT m.value::float8 FROM metrics m
             WHERE m.game_id = g.id AND m.metric = 'critic_avg'
             ORDER BY m.as_of NULLS LAST LIMIT 1) AS metacritic
     FROM (SELECT * FROM games WHERE NOT is_dlc) g
     WHERE g.id IN (
       SELECT e.game_id FROM events e
       WHERE e.studio_id = $1 AND e.type = 'baseline' AND e.game_id IS NOT NULL
     )
       AND g.studio_id <> $1
     ORDER BY g.release_date NULLS LAST`,
    [studio.id],
  );

  const eras = await query<{
    name: string;
    start_date: string | null;
    end_date: string | null;
  }>(
    `SELECT name, start_date::text, end_date::text
     FROM eras WHERE studio_id = $1 ORDER BY start_date NULLS LAST`,
    [studio.id],
  );

  const headcount = await query<{
    as_of: string | null;
    value: number | null;
    label: string;
  }>(
    `SELECT as_of::text, value::float8 AS value, label
     FROM studio_headcount WHERE studio_id = $1 ORDER BY as_of NULLS LAST`,
    [studio.id],
  );

  const people = await query<{ name: string }>(
    `SELECT name FROM people ORDER BY name`,
  );

  const roles = await query<{
    title: string;
    start_date: string | null;
    end_date: string | null;
    game_slug: string | null;
    game_title: string | null;
    person_name: string;
    person_slug: string;
  }>(
    `SELECT r.title, r.start_date::text, r.end_date::text,
            g.slug AS game_slug, g.title AS game_title,
            pe.name AS person_name, pe.slug AS person_slug
     FROM roles r
     JOIN people pe ON pe.id = r.person_id
     LEFT JOIN games g ON g.id = r.game_id
     WHERE r.studio_id = $1
     ORDER BY r.start_date NULLS LAST, pe.name`,
    [studio.id],
  );

  const events = await query<{
    id: string;
    type: string;
    date: string | null;
    date_precision: string;
    headline: string;
    summary: string | null;
    status: string;
    impact: number | null;
    game_slug: string | null;
    game_title: string | null;
    studio_slug: string | null;
    studio_name: string | null;
  }>(
    `SELECT e.id, e.type, e.date::text, e.date_precision, e.headline, e.summary, e.status,
            e.impact::float8 AS impact,
            g.slug AS game_slug, g.title AS game_title,
            s.slug AS studio_slug, s.name AS studio_name
     FROM events e
     LEFT JOIN games g ON g.id = e.game_id
     LEFT JOIN studios s ON s.id = e.studio_id
     WHERE e.studio_id = $1
        OR e.game_id IN (SELECT id FROM games WHERE studio_id = $1)
     ORDER BY ${eventDateKey} DESC NULLS LAST, e.headline`,
    [studio.id],
  );

  const eventSources = events.length
    ? await query<SourceRow>(
        `SELECT es.event_id::text AS event_id, src.id, src.url, src.outlet, src.title,
                src.kind, src.published_at::text
         FROM event_sources es
         JOIN sources src ON src.id = es.source_id
         WHERE es.event_id = ANY($1::uuid[])`,
        [events.map((event) => event.id)],
      )
    : [];

  const roleSources = await query<SourceRow>(
    `SELECT src.id, src.url, src.outlet, src.title, src.kind, src.published_at::text
     FROM roles r
     JOIN sources src ON src.id = r.source_id
     WHERE r.studio_id = $1`,
    [studio.id],
  );

  const headcountSources = await query<SourceRow>(
    `SELECT src.id, src.url, src.outlet, src.title, src.kind, src.published_at::text
     FROM studio_headcount h
     JOIN sources src ON src.id = h.source_id
     WHERE h.studio_id = $1`,
    [studio.id],
  );

  const ownershipSources = await query<SourceRow>(
    `SELECT src.id, src.url, src.outlet, src.title, src.kind, src.published_at::text
     FROM studio_ownership o
     JOIN sources src ON src.id = o.source_id
     WHERE o.studio_id = $1`,
    [studio.id],
  );

  const score = await query<{
    created_at: string;
    success_score: number | null;
    studio_flop_risk: number | null;
    low_sample: boolean;
  }>(
    `SELECT created_at::text, success_score::float8, studio_flop_risk::float8, low_sample
     FROM studio_scores WHERE studio_id = $1 ORDER BY created_at DESC LIMIT 1`,
    [studio.id],
  );

  const sourcesByEvent = new Map<string, SourceView[]>();
  for (const row of eventSources) {
    const list = sourcesByEvent.get(row.event_id ?? "") ?? [];
    list.push(sourceView(row));
    sourcesByEvent.set(row.event_id ?? "", list);
  }

  const versions = await listWeightVersions();
  const additions = await openFlagAdditions(
    new Date().toISOString().slice(0, 10),
  );
  applyOpenFlagPoints(games, additions);

  const graded = games.filter((game) => game.outcome_band);
  const solidOrBetter = graded.filter(
    (game) => game.outcome_band === "Hit" || game.outcome_band === "Solid",
  ).length;

  return {
    studio,
    games,
    baseline,
    eras,
    headcount,
    people,
    roles,
    events: events.map((event) => ({
      ...event,
      sources: dedupe(sourcesByEvent.get(event.id) ?? []),
    })),
    score: score[0] ?? null,
    latestVersion: versions[0] ?? null,
    solidOrBetter,
    graded: graded.length,
    pending: games.filter((game) => listedCall(game) === "Open").length,
    sourceGroups: [
      { label: "Events", sources: dedupe(eventSources.map(sourceView)) },
      { label: "Roles", sources: dedupe(roleSources.map(sourceView)) },
      { label: "Headcount", sources: dedupe(headcountSources.map(sourceView)) },
      { label: "Ownership", sources: dedupe(ownershipSources.map(sourceView)) },
    ],
  };
}

/** Unfiltered /highlights used to dump every confirmed event into one HTML document (~13 MB). */
export const HIGHLIGHTS_FEED_LIMIT = 80;
export const HIGHLIGHTS_FILTERED_LIMIT = 250;

export async function listHighlights(filters: {
  type?: string;
  game?: string;
  studio?: string;
  impact?: string;
  sort?: string;
  limit?: number;
}) {
  const type = filters.type && filters.type !== "all" ? filters.type : null;
  const game = filters.game && filters.game !== "all" ? filters.game : null;
  const studio =
    filters.studio && filters.studio !== "all" ? filters.studio : null;
  const impact =
    filters.impact === "scored" || filters.impact === "unscored"
      ? filters.impact
      : null;
  const sort = filters.sort === "impact" ? "impact" : "date";
  const filtered = Boolean(type || game || studio || impact);
  const limit = Math.min(
    Math.max(1, filters.limit ?? (filtered ? HIGHLIGHTS_FILTERED_LIMIT : HIGHLIGHTS_FEED_LIMIT)),
    HIGHLIGHTS_FILTERED_LIMIT,
  );
  const order =
    sort === "impact"
      ? `e.impact DESC NULLS LAST, ${eventDateKey} DESC NULLS LAST, e.headline`
      : `${eventDateKey} DESC NULLS LAST, e.headline`;

  const events = await query<{
    id: string;
    type: string;
    date: string | null;
    date_precision: string;
    headline: string;
    summary: string | null;
    status: string;
    impact: number | null;
    game_slug: string | null;
    game_title: string | null;
    event_studio_slug: string | null;
    event_studio_name: string | null;
    game_studio_slug: string | null;
    game_studio_name: string | null;
    game_cancelled: boolean;
  }>(
    `SELECT e.id, e.type, e.date::text, e.date_precision, e.headline, e.summary, e.status,
            e.impact::float8 AS impact,
            g.slug AS game_slug, g.title AS game_title,
            es.slug AS event_studio_slug, es.name AS event_studio_name,
            gs.slug AS game_studio_slug, gs.name AS game_studio_name,
            COALESCE(g.phase = 'cancelled', false) AS game_cancelled
     FROM events e
     LEFT JOIN games g ON g.id = e.game_id
     LEFT JOIN studios es ON es.id = e.studio_id
     LEFT JOIN studios gs ON gs.id = g.studio_id
     WHERE ($1::text IS NULL OR e.type = $1)
       AND NOT (e.type = 'launch' AND e.date > CURRENT_DATE)
       AND ($2::text IS NULL OR g.slug = $2)
       AND (
         $3::text IS NULL
         OR (e.game_id IS NULL AND es.slug = $3)
         OR gs.slug = $3
       )
       AND ($4::text IS NULL OR ($4 = 'scored' AND e.impact IS NOT NULL) OR ($4 = 'unscored' AND e.impact IS NULL))
     ORDER BY ${order}
     LIMIT $5`,
    [type, game, studio, impact, limit],
  );

  const sources = events.length
    ? await query<SourceRow>(
        `SELECT es.event_id::text AS event_id, src.id, src.url, src.outlet, src.title,
                src.kind, src.published_at::text
         FROM event_sources es
         JOIN sources src ON src.id = es.source_id
         WHERE es.event_id = ANY($1::uuid[])`,
        [events.map((event) => event.id)],
      )
    : [];
  const byEvent = new Map<string, SourceView[]>();
  for (const row of sources) {
    const list = byEvent.get(row.event_id ?? "") ?? [];
    list.push(sourceView(row));
    byEvent.set(row.event_id ?? "", list);
  }

  const types = await query<{ type: string }>(
    `SELECT DISTINCT type FROM events ORDER BY type`,
  );
  const games = await query<{ slug: string; title: string }>(
    `SELECT slug, title FROM games ORDER BY title`,
  );
  const studios = await query<{ slug: string; name: string }>(
    `SELECT slug, name FROM studios ORDER BY name`,
  );

  return {
    events: events
      .filter((event) => highlightOutletAllowed(event.headline))
      .map((event) => ({
        ...event,
        sources: dedupe(byEvent.get(event.id) ?? []),
      })),
    types: types.map((row) => row.type),
    games,
    studios,
    filters: {
      type: type ?? "all",
      game: game ?? "all",
      studio: studio ?? "all",
      impact: impact ?? "all",
      sort,
    },
  };
}

export async function getMethodology() {
  const versions = await listWeightVersions();
  const corrections = await query<{
    id: string;
    created_at: string;
    entity: string | null;
    what_changed: string | null;
    reason: string | null;
    link: string | null;
  }>(
    `SELECT id, created_at::date::text AS created_at, entity, what_changed, reason, link
     FROM corrections ORDER BY created_at DESC`,
  );
  return { versions, corrections, current: versions[0] ?? null };
}

export type DataHealthRun = {
  finished_at: string;
  window_since: string;
  window_until: string;
  feeds_returned: number;
  headlines_read: number;
  events_kept: number;
  events_unconfirmed: number;
  scores_moved: number;
  corrections: number;
};

export async function getDataHealth() {
  await query(ENSURE_INGEST_RUNS);
  const [counts] = await query<{
    studios_tracked: number;
    studios_closed: number;
    scored: number;
    not_scored: number;
    open_games: number;
    locked_games: number;
    hit: number;
    solid: number;
    mixed: number;
    flop: number;
  }>(
    `WITH scored AS (
       SELECT g.studio_id,
              g.phase,
              EXISTS (
                SELECT 1 FROM score_snapshots snap
                WHERE snap.game_id = g.id
                  AND snap.is_official_prediction
                  AND snap.flop_risk IS NOT NULL
              ) AS has_call,
              (
                SELECT snap.band FROM score_snapshots snap
                WHERE snap.game_id = g.id AND snap.kind = 'lock'
                ORDER BY snap.created_at DESC
                LIMIT 1
              ) AS outcome
       FROM (SELECT * FROM games WHERE NOT is_dlc) g
     )
     SELECT
       (SELECT count(*)::int FROM studios s
         WHERE EXISTS (
           SELECT 1 FROM scored sc WHERE sc.studio_id = s.id AND sc.has_call
         )) AS studios_tracked,
       (SELECT count(*)::int FROM studios s
         WHERE s.closed IS NOT NULL
           AND EXISTS (
             SELECT 1 FROM scored sc WHERE sc.studio_id = s.id AND sc.has_call
           )) AS studios_closed,
       count(*) FILTER (WHERE has_call)::int AS scored,
       count(*) FILTER (WHERE NOT has_call)::int AS not_scored,
       count(*) FILTER (WHERE has_call AND outcome IS NULL AND phase <> 'locked')::int AS open_games,
       count(*) FILTER (WHERE outcome IN ('Hit', 'Solid', 'Mixed', 'Flop'))::int AS locked_games,
       count(*) FILTER (WHERE outcome = 'Hit')::int AS hit,
       count(*) FILTER (WHERE outcome = 'Solid')::int AS solid,
       count(*) FILTER (WHERE outcome = 'Mixed')::int AS mixed,
       count(*) FILTER (WHERE outcome = 'Flop')::int AS flop
     FROM scored`,
  );
  const runs = await query<DataHealthRun>(
    `SELECT finished_at::text, window_since::text, window_until::text,
            feeds_returned, headlines_read, events_kept, events_unconfirmed,
            scores_moved, corrections
     FROM ingest_runs
     ORDER BY finished_at DESC
     LIMIT 1`,
  );
  // The adaptive cadence (ingest/cadence.ts) records the next expected pass; fall back to the old 3-day beat.
  const cadence = await query<{ next_run_at: string; mode: string | null }>(
    "SELECT next_run_at::text, mode FROM ingest_cadence WHERE id = 1",
  ).catch(() => []);
  const nextRun = cadence[0]
    ? new Date(cadence[0].next_run_at)
    : nextScheduledRun();
  const mode = cadence[0]?.mode === "daily" ? "daily" : "quiet";
  return {
    ...counts,
    run: runs[0] ?? null,
    nextRunAt: nextRun.toISOString(),
    cadenceMode: mode as "daily" | "quiet",
  };
}

export async function loadHeroFacts(): Promise<HeroFacts> {
  const [studios, games, moves, events, decidedAwards] = await Promise.all([
    query<{
      slug: string;
      name: string;
      added: string;
      graded: number;
      solid_or_better: number;
    }>(
      `SELECT s.slug, s.name,
              COALESCE(MIN(ss.created_at), s.added_at)::date::text AS added,
              count(lock.band)::int AS graded,
              count(lock.band) FILTER (WHERE lock.band IN ('Hit', 'Solid'))::int AS solid_or_better
       FROM studios s
       LEFT JOIN studio_scores ss ON ss.studio_id = s.id
       LEFT JOIN games g ON g.studio_id = s.id
       LEFT JOIN LATERAL (
         SELECT band FROM score_snapshots
         WHERE game_id = g.id AND kind = 'lock'
         ORDER BY created_at DESC
         LIMIT 1
       ) lock ON true
       WHERE EXISTS (
         SELECT 1 FROM games scored
         JOIN score_snapshots snap ON snap.game_id = scored.id AND snap.is_official_prediction
         WHERE scored.studio_id = s.id
       )
       GROUP BY s.slug, s.name, s.added_at
       HAVING COALESCE(MIN(ss.created_at), s.added_at) IS NOT NULL`,
    ),
    query<{
      slug: string;
      title: string;
      studio_slug: string;
      studio_name: string;
      release_date: string | null;
      release_window: string | null;
      platforms: string[];
      phase: string;
      locked: boolean;
      flop_risk: number | null;
      launch_flop_risk: number | null;
      called_band: string | null;
      outcome_band: string | null;
      success_score: number | null;
      graded_at: string | null;
      called_pre_launch: boolean;
    }>(
      `SELECT g.slug, g.title,
              s.slug AS studio_slug, s.name AS studio_name,
              g.release_date::text AS release_date, g.release_window, g.platforms, g.phase,
              (g.phase = 'locked' OR lock.band IS NOT NULL) AS locked,
              pred.flop_risk::float8 AS flop_risk,
              launch.flop_risk::float8 AS launch_flop_risk,
              pred.band AS called_band,
              lock.band AS outcome_band,
              lock.success_score::float8 AS success_score,
              lock.created_at::date::text AS graded_at,
              (g.release_date IS NOT NULL AND EXISTS (
                SELECT 1 FROM score_snapshots early
                WHERE early.game_id = g.id AND early.is_official_prediction
                  AND early.flop_risk IS NOT NULL AND early.created_at < g.release_date
              )) AS called_pre_launch
       FROM (SELECT * FROM games WHERE NOT is_dlc) g
       JOIN studios s ON s.id = g.studio_id
       LEFT JOIN LATERAL (
         SELECT flop_risk, band FROM score_snapshots
         WHERE game_id = g.id AND is_official_prediction
         ORDER BY created_at DESC
         LIMIT 1
       ) pred ON true
       LEFT JOIN LATERAL (
         -- Our call: the last official prediction by launch day (the launch-day call locks it).
         SELECT flop_risk FROM score_snapshots
         WHERE game_id = g.id AND is_official_prediction AND flop_risk IS NOT NULL
           AND (g.release_date IS NULL OR created_at >= g.release_date - 90)
         ORDER BY (g.release_date IS NULL OR created_at < g.release_date + 1 OR (kind = 'launch' AND created_at < g.release_date + 15)) DESC, created_at DESC
         LIMIT 1
       ) launch ON true
       LEFT JOIN LATERAL (
         SELECT band, success_score, created_at FROM score_snapshots
         WHERE game_id = g.id AND kind = 'lock'
         ORDER BY created_at DESC
         LIMIT 1
       ) lock ON true`,
    ),
    query<{
      slug: string;
      date: string;
      point_delta: number;
      change_note: string | null;
      called_band: string | null;
      outcome_band: string | null;
      flop_risk: number;
    }>(
      `WITH ordered AS (
         SELECT g.slug,
                snap.created_at::date::text AS date,
                snap.flop_risk::float8 AS flop_risk,
                snap.change_note,
                snap.band,
                lag(snap.flop_risk::float8) OVER (
                  PARTITION BY g.id
                  ORDER BY snap.created_at,
                    CASE snap.kind WHEN 'launch' THEN 0 WHEN 'lock' THEN 1 ELSE 2 END
                ) AS previous_risk,
                first_value(snap.band) OVER (
                  PARTITION BY g.id
                  ORDER BY snap.is_official_prediction DESC, snap.created_at
                ) AS called_band
         FROM score_snapshots snap
         JOIN games g ON g.id = snap.game_id
         WHERE snap.flop_risk IS NOT NULL
       )
       SELECT slug, date,
              (flop_risk - previous_risk)::float8 AS point_delta,
              change_note,
              called_band,
              band AS outcome_band,
              flop_risk
       FROM ordered
       WHERE previous_risk IS NOT NULL`,
    ),
    query<{
      id: string;
      type: string;
      status: string;
      date: string | null;
      date_precision: string;
      headline: string;
      summary: string | null;
      game_slug: string | null;
      game_title: string | null;
      studio_slug: string | null;
      studio_name: string | null;
      release_date: string | null;
      release_window: string | null;
      platforms: string[] | null;
    }>(
      `SELECT e.id::text, e.type, e.status, e.date::text, e.date_precision, e.headline, e.summary,
              g.slug AS game_slug, g.title AS game_title,
              s.slug AS studio_slug, s.name AS studio_name,
              g.release_date::text AS release_date, g.release_window,
              COALESCE(g.platforms, '{}') AS platforms
       FROM events e
       LEFT JOIN games g ON g.id = e.game_id
       LEFT JOIN studios s ON s.id = COALESCE(e.studio_id, g.studio_id)
       WHERE s.id IS NULL OR EXISTS (
         SELECT 1 FROM games scored
         JOIN score_snapshots snap ON snap.game_id = scored.id AND snap.is_official_prediction
         WHERE scored.studio_id = s.id
       )`,
    ),
    recentDecidedAwards(),
  ]);

  return {
    decidedAwards,
    studios: studios.map((studio) => ({
      slug: studio.slug,
      name: studio.name,
      added: studio.added,
      graded: studio.graded,
      solidOrBetter: studio.solid_or_better,
    })),
    games: games.map((game) => ({
      slug: game.slug,
      title: game.title,
      studioSlug: game.studio_slug,
      studioName: game.studio_name,
      releaseDate: game.release_date,
      releaseWindow: game.release_date
        ? formatPrecision(game.release_date.slice(0, 10), "day")
        : game.release_window,
      platforms: game.platforms ?? [],
      cancelled: game.phase === "cancelled",
      locked: game.locked,
      flopRisk: game.flop_risk,
      launchFlopRisk: game.launch_flop_risk,
      calledBand: game.called_band,
      outcomeBand: game.outcome_band,
      successScore: game.success_score,
      gradedAt: game.graded_at,
      calledPreLaunch: game.called_pre_launch,
    })),
    moves: moves.map((move) => ({
      slug: move.slug,
      date: move.date,
      pointDelta: move.point_delta,
      changeNote: move.change_note,
      calledBand: move.called_band,
      outcomeBand: move.outcome_band,
      flopRisk: move.flop_risk,
    })),
    events: events.map((event) => ({
      id: event.id,
      type: event.type,
      status: event.status,
      date: event.date,
      datePrecision: event.date_precision,
      headline: event.headline,
      summary: event.summary,
      gameSlug: event.game_slug,
      gameTitle: event.game_title,
      studioSlug: event.studio_slug,
      studioName: event.studio_name,
      releaseDate: event.release_date,
      releaseWindow: displayRelease(event.release_date, event.release_window),
      platforms: event.platforms ?? [],
    })),
  };
}

export type StoredAward = {
  period: AwardPeriod;
  biggestFlop: AwardWinner | null;
  safestBet: AwardWinner | null;
};

export type AwardChangeRow = {
  periodKind: "season" | "year";
  periodKey: string;
  category: AwardCategory;
  at: string;
  slug: string | null;
  title: string | null;
};

export type AwardStanding = {
  /** Every game graded in the period, best first. */
  field: FieldEntry[];
  /** Games whose final grade is still due before the period closes. */
  pending: { slug: string; title: string; due: string }[];
};

export type AwardBoard = {
  today: string;
  season: StoredAward & { changes: AwardChangeRow[]; standing: AwardStanding };
  year: StoredAward & { changes: AwardChangeRow[]; standing: AwardStanding };
  archive: StoredAward[];
  cancelledSlugs: string[];
};

type AwardRow = {
  slug: string;
  title: string;
  studio_slug: string;
  studio_name: string;
  release_date: string | null;
  release_window: string | null;
  platforms: string[];
  phase: string;
  launch_flop_risk: number | null;
  launch_recorded: string | null;
  outcome_band: string | null;
  success_score: number | null;
};

function asWinner(payload: unknown): AwardWinner | null {
  if (!payload || typeof payload !== "object" || !("slug" in payload))
    return null;
  const winner = payload as AwardWinner;
  return winner.slug ? winner : null;
}

function awardTitle(payload: unknown): string | null {
  return asWinner(payload)?.title ?? null;
}

async function ensureAwardTables(): Promise<void> {
  await query(
    `CREATE TABLE IF NOT EXISTS award_snapshots (
       id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
       period_kind text NOT NULL CHECK (period_kind IN ('season', 'year')),
       period_key text NOT NULL,
       category text NOT NULL CHECK (category IN ('biggest_flop', 'safest_bet')),
       payload jsonb NOT NULL,
       created_at timestamptz NOT NULL DEFAULT now(),
       UNIQUE (period_kind, period_key, category)
     )`,
  );
  await query(
    `CREATE TABLE IF NOT EXISTS award_changes (
       id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
       period_kind text NOT NULL CHECK (period_kind IN ('season', 'year')),
       period_key text NOT NULL,
       category text NOT NULL CHECK (category IN ('biggest_flop', 'safest_bet')),
       slug text,
       payload jsonb NOT NULL,
       created_at timestamptz NOT NULL DEFAULT now()
     )`,
  );
  await query(
    `CREATE INDEX IF NOT EXISTS award_changes_period_idx ON award_changes (period_kind, period_key, category, created_at)`,
  );
}

async function loadAwardGames(): Promise<{
  games: AwardGame[];
  rows: AwardRow[];
}> {
  const rows = await query<AwardRow>(
    `SELECT g.slug, g.title, s.slug AS studio_slug, s.name AS studio_name,
            g.release_date::text AS release_date, g.release_window, COALESCE(g.platforms, '{}') AS platforms, g.phase,
            launch.flop_risk::float8 AS launch_flop_risk,
            launch.created_at::date::text AS launch_recorded,
            lock.band AS outcome_band,
            lock.success_score::float8 AS success_score
     FROM (SELECT * FROM games WHERE NOT is_dlc) g
     JOIN studios s ON s.id = g.studio_id
     -- Graded games without a call can win too (marked Hindsight), so the call is optional.
     LEFT JOIN LATERAL (
       SELECT flop_risk, created_at FROM score_snapshots
       WHERE game_id = g.id AND is_official_prediction AND flop_risk IS NOT NULL
         -- Our call: the last official prediction by launch day (the launch-day call locks it).
         AND (g.release_date IS NULL OR created_at >= g.release_date - 90)
       ORDER BY (g.release_date IS NULL OR created_at < g.release_date + 1 OR (kind = 'launch' AND created_at < g.release_date + 15)) DESC, created_at DESC
       LIMIT 1
     ) launch ON true
     LEFT JOIN LATERAL (
       SELECT band, success_score FROM score_snapshots
       WHERE game_id = g.id AND kind = 'lock'
       ORDER BY created_at DESC
       LIMIT 1
     ) lock ON true
     WHERE g.phase <> 'cancelled' OR lock.band IS NOT NULL`,
  );
  const games: AwardGame[] = rows.map((row) => ({
    slug: row.slug,
    title: row.title,
    studioSlug: row.studio_slug,
    studioName: row.studio_name,
    releaseDate: row.release_date,
    launchFlopRisk: row.launch_flop_risk,
    outcomeBand: row.outcome_band,
    successScore: row.success_score,
    hindsight:
      !row.release_date ||
      !row.launch_recorded ||
      row.launch_recorded > row.release_date,
  }));
  return { games, rows };
}

async function freezeClosedAwards(
  games: AwardGame[],
  today: string,
): Promise<void> {
  const frozen = closedPeriodKeys(today).flatMap((period) => {
    const bounds = periodBounds(period.kind, period.key);
    return [
      {
        period_kind: period.kind,
        period_key: period.key,
        category: "biggest_flop",
        payload: biggestFlop(games, bounds.start, bounds.end, bounds.end),
      },
      {
        period_kind: period.kind,
        period_key: period.key,
        category: "safest_bet",
        payload: safestBet(games, bounds.start, bounds.end, bounds.end),
      },
    ];
  });
  if (!frozen.length) return;
  await query(
    `INSERT INTO award_snapshots (period_kind, period_key, category, payload)
     SELECT period_kind, period_key, category, payload
     FROM jsonb_to_recordset($1::jsonb) AS row(
       period_kind text, period_key text, category text, payload jsonb
     )
     ON CONFLICT (period_kind, period_key, category) DO NOTHING`,
    [
      JSON.stringify(
        frozen.map((row) => ({
          ...row,
          payload: row.payload ?? { empty: true },
        })),
      ),
    ],
  );
}

async function recordOpenChange(
  period: AwardPeriod,
  category: AwardCategory,
  winner: AwardWinner | null,
): Promise<void> {
  await query(
    `INSERT INTO award_changes (period_kind, period_key, category, slug, payload)
     SELECT $1, $2, $3, $4, $5::jsonb
     WHERE NOT EXISTS (
       SELECT 1 FROM (
         SELECT slug FROM award_changes
         WHERE period_kind = $1 AND period_key = $2 AND category = $3
         ORDER BY created_at DESC, id DESC
         LIMIT 1
       ) latest
       WHERE latest.slug IS NOT DISTINCT FROM $4
     )`,
    [
      period.kind,
      period.key,
      category,
      winner?.slug ?? null,
      JSON.stringify(winner ?? { empty: true }),
    ],
  );
}

function withHindsight(
  winner: AwardWinner | null,
  games: AwardGame[],
  period: AwardPeriod,
  asOf: string,
): AwardWinner | null {
  // Hindsight is the winner's own (no call before release) since the Dec 22, 2026 awards rules.
  void games;
  void period;
  void asOf;
  return winner;
}

export async function recentDecidedAwards(): Promise<DecidedAward[]> {
  await ensureAwardTables();
  const today = chicagoDate(new Date());
  const { games, rows } = await loadAwardGames();
  await freezeClosedAwards(games, today);
  const bySlug = new Map(rows.map((row) => [row.slug, row]));
  // Closed years run Jan 1-7 (frozen winners). The current quarter runs on its last day with its standings then.
  const live = closedPeriodKeys(today)
    .map((period) => {
      const bounds = periodBounds(period.kind, period.key);
      return { ...period, ...bounds, live: false as const };
    })
    .filter(
      (period) =>
        period.kind === "year" && awardHeroIsLive("year", period.end, today),
    );
  const quarter = currentPeriods(today).season;
  const lastDay = awardHeroIsLive("season", quarter.end, today);
  if (!live.length && !lastDay) return [];
  const stored = await query<{
    period_kind: "season" | "year";
    period_key: string;
    category: AwardCategory;
    payload: unknown;
  }>(
    `SELECT period_kind, period_key, category, payload
     FROM award_snapshots
     WHERE period_key = ANY($1::text[])`,
    [live.map((period) => period.key)],
  );
  const slides: DecidedAward[] = [];
  const add = (
    period: { kind: "season" | "year"; end: string; label: string },
    category: AwardCategory,
    winner: AwardWinner | null,
  ) => {
    if (!winner) return;
    const game = bySlug.get(winner.slug);
    slides.push({
      kind: period.kind,
      ended: period.end,
      label: period.label,
      category,
      hindsight: winner.hindsight,
      line: winner.line,
      game: {
        slug: winner.slug,
        title: winner.title,
        studioSlug: winner.studioSlug,
        studioName: winner.studioName,
        releaseDate: winner.releaseDate,
        releaseWindow: displayRelease(
          game?.release_date ?? winner.releaseDate,
          game?.release_window ?? null,
        ),
        platforms: game?.platforms ?? [],
        cancelled: game?.phase === "cancelled",
        locked: true,
        flopRisk: winner.launchFlopRisk,
        launchFlopRisk: winner.launchFlopRisk,
        calledBand: winner.calledBand,
        outcomeBand: winner.outcomeBand,
        successScore: winner.successScore ?? null,
      },
    });
  };
  for (const period of live) {
    for (const category of ["biggest_flop", "safest_bet"] as const) {
      const row = stored.find(
        (item) =>
          item.period_kind === period.kind &&
          item.period_key === period.key &&
          item.category === category,
      );
      add(
        period,
        category,
        withHindsight(asWinner(row?.payload), games, period, period.end),
      );
    }
  }
  if (lastDay) {
    add(
      quarter,
      "biggest_flop",
      biggestFlop(games, quarter.start, quarter.end, today),
    );
    add(
      quarter,
      "safest_bet",
      safestBet(games, quarter.start, quarter.end, today),
    );
  }
  return slides;
}

export async function loadAwards(): Promise<AwardBoard> {
  await ensureAwardTables();
  const today = chicagoDate(new Date());
  const { games, rows } = await loadAwardGames();
  await freezeClosedAwards(games, today);
  const current = currentPeriods(today);
  const seasonFlop = biggestFlop(
    games,
    current.season.start,
    current.season.end,
    today,
  );
  const seasonSafe = safestBet(
    games,
    current.season.start,
    current.season.end,
    today,
  );
  const yearFlop = biggestFlop(
    games,
    current.year.start,
    current.year.end,
    today,
  );
  const yearSafe = safestBet(
    games,
    current.year.start,
    current.year.end,
    today,
  );
  await recordOpenChange(current.season, "biggest_flop", seasonFlop);
  await recordOpenChange(current.season, "safest_bet", seasonSafe);
  await recordOpenChange(current.year, "biggest_flop", yearFlop);
  await recordOpenChange(current.year, "safest_bet", yearSafe);
  const changes = await query<{
    period_kind: "season" | "year";
    period_key: string;
    category: AwardCategory;
    slug: string | null;
    payload: unknown;
    created_at: string;
  }>(
    `SELECT period_kind, period_key, category, slug, payload, created_at::text
     FROM award_changes
     WHERE (period_kind = 'season' AND period_key = $1)
        OR (period_kind = 'year' AND period_key = $2)
     ORDER BY created_at ASC, id ASC`,
    [current.season.key, current.year.key],
  );
  const stored = await query<{
    period_kind: "season" | "year";
    period_key: string;
    category: AwardCategory;
    payload: unknown;
  }>(`SELECT period_kind, period_key, category, payload FROM award_snapshots`);
  const closed = closedPeriodKeys(today).map((period) => {
    const bounds = periodBounds(period.kind, period.key);
    const awardPeriod: AwardPeriod = {
      kind: period.kind,
      key: period.key,
      ...bounds,
      live: false,
    };
    const flop = withHindsight(
      asWinner(
        stored.find(
          (row) =>
            row.period_kind === period.kind &&
            row.period_key === period.key &&
            row.category === "biggest_flop",
        )?.payload,
      ),
      games,
      awardPeriod,
      bounds.end,
    );
    const safe = asWinner(
      stored.find(
        (row) =>
          row.period_kind === period.kind &&
          row.period_key === period.key &&
          row.category === "safest_bet",
      )?.payload,
    );
    return { period: awardPeriod, biggestFlop: flop, safestBet: safe };
  });
  const log = changes.map((row) => ({
    periodKind: row.period_kind,
    periodKey: row.period_key,
    category: row.category,
    at: row.created_at,
    slug: row.slug,
    title: awardTitle(row.payload),
  }));
  return {
    today,
    season: {
      period: current.season,
      biggestFlop: seasonFlop,
      safestBet: seasonSafe,
      changes: log.filter((row) => row.periodKind === "season"),
      standing: {
        field: awardField(
          games,
          current.season.start,
          current.season.end,
          today,
        ),
        pending: pendingGrades(
          games,
          current.season.start,
          current.season.end,
          today,
        ),
      },
    },
    year: {
      period: current.year,
      biggestFlop: yearFlop,
      safestBet: yearSafe,
      changes: log.filter((row) => row.periodKind === "year"),
      standing: {
        field: awardField(games, current.year.start, current.year.end, today),
        pending: pendingGrades(
          games,
          current.year.start,
          current.year.end,
          today,
        ),
      },
    },
    archive: closed.sort(
      (a, b) =>
        b.period.end.localeCompare(a.period.end) ||
        a.period.kind.localeCompare(b.period.kind),
    ),
    cancelledSlugs: rows
      .filter((row) => row.phase === "cancelled")
      .map((row) => row.slug),
  };
}

export type CancellationReason = {
  headline: string;
  date: string | null;
  href: string;
};

/** The highlight that explains a cancellation: the game's own cancellation news, else its studio's closure. */
export async function getCancellationReason(
  gameSlug: string,
): Promise<CancellationReason | null> {
  const rows = await query<{
    id: string;
    headline: string;
    date: string | null;
    on_game: boolean;
    studio_slug: string;
  }>(
    `SELECT e.id, e.headline, e.date::text, (e.game_id IS NOT NULL) AS on_game, s.slug AS studio_slug
     FROM games g
     JOIN studios s ON s.id = g.studio_id
     JOIN events e ON (
       (e.game_id = g.id AND (e.type IN ('cancellation', 'shutdown') OR e.headline ~* 'cancel'))
       OR (e.game_id IS NULL AND e.studio_id = s.id AND e.type = 'shutdown')
     )
     WHERE g.slug = $1
     ORDER BY (e.game_id IS NOT NULL) DESC, (e.type = 'cancellation') DESC, (e.status = 'confirmed') DESC, e.date DESC NULLS LAST
     LIMIT 1`,
    [gameSlug],
  );
  const row = rows[0];
  if (!row) return null;
  const href = row.on_game
    ? `/games/${gameSlug}#e-${row.id}`
    : `/highlights?studio=${encodeURIComponent(row.studio_slug)}&type=shutdown#e-${row.id}`;
  return { headline: row.headline, date: row.date, href };
}

export type SuccessComponentRow = {
  component: string;
  value: number;
  basis: "measured" | "judged";
  reason: string | null;
};

/** The Success Score parts stored when a game locked (empty for case-file locks graded by hand). */
export async function getSuccessBreakdown(
  lockSnapshotId: string,
): Promise<SuccessComponentRow[]> {
  try {
    return await query<SuccessComponentRow>(
      `SELECT component, value::float8 AS value, basis, reason FROM success_components WHERE snapshot_id = $1`,
      [lockSnapshotId],
    );
  } catch {
    // The table is created by the first lifecycle run.
    return [];
  }
}

/** Official trailers IGDB lists for a game (YouTube ids). Empty until the first IGDB media run. */
export async function getGameVideos(
  gameSlug: string,
): Promise<{ id: string; name: string }[]> {
  try {
    const rows = await query<{ videos: { id: string; name: string }[] | null }>(
      "SELECT videos FROM games WHERE slug = $1",
      [gameSlug],
    );
    const videos = rows[0]?.videos ?? [];
    return Array.isArray(videos)
      ? videos.filter((video) => /^[A-Za-z0-9_-]{11}$/.test(video?.id ?? ""))
      : [];
  } catch {
    return [];
  }
}

/** Score entries and confirmed events per day for the last 90 days, plus counts the data page shows as tiles. */
export async function getDataActivity(): Promise<{
  days: { date: string; scores: number; events: number }[];
  cancelled: number;
  headlines: number;
}> {
  const days = await query<{ date: string; scores: number; events: number }>(
    `WITH d AS (SELECT generate_series(current_date - 89, current_date, interval '1 day')::date AS day)
     SELECT d.day::text AS date,
            (SELECT count(*)::int FROM score_snapshots s WHERE (s.created_at AT TIME ZONE 'UTC')::date = d.day) AS scores,
            (SELECT count(*)::int FROM events e WHERE e.status = 'confirmed' AND e.date = d.day) AS events
     FROM d ORDER BY d.day`,
  );
  const [extra] = await query<{ cancelled: number; headlines: number }>(
    `SELECT (SELECT count(*)::int FROM games WHERE phase = 'cancelled') AS cancelled,
            (SELECT count(*)::int FROM relay_items) AS headlines`,
  ).catch(() => [{ cancelled: 0, headlines: 0 }]);
  return { days, ...extra };
}

export type GameTriviaFacts = {
  founded: string | null;
  location: string | null;
  graded: { Hit: number; Solid: number; Mixed: number; Flop: number };
  last: { title: string; band: string; year: string | null } | null;
  gamePass: boolean;
  psPlus: { tier: string; month: string | null } | null;
};

/** Studio record and subscription facts for a game's FAQ. Subscription tables may not exist yet. */
export async function getGameTrivia(gameId: string): Promise<GameTriviaFacts> {
  const studio = (
    await query<{ founded: string | null; location: string | null }>(
      `SELECT s.founded::text, s.location FROM games g JOIN studios s ON s.id = g.studio_id WHERE g.id = $1`,
      [gameId],
    )
  )[0];
  const graded = await query<{
    title: string;
    release_date: string | null;
    band: string;
  }>(
    `SELECT o.title, o.release_date::text, lock.band
     FROM games o
     JOIN LATERAL (
       SELECT band FROM score_snapshots WHERE game_id = o.id AND kind = 'lock' AND band IN ('Hit', 'Solid', 'Mixed', 'Flop')
       ORDER BY created_at DESC LIMIT 1
     ) lock ON true
     WHERE o.studio_id = (SELECT studio_id FROM games WHERE id = $1) AND o.id <> $1
     ORDER BY o.release_date DESC NULLS LAST`,
    [gameId],
  );
  const counts = { Hit: 0, Solid: 0, Mixed: 0, Flop: 0 };
  for (const row of graded) counts[row.band as keyof typeof counts] += 1;
  const gamePass = await query<{ n: number }>(
    "SELECT count(*)::int AS n FROM gp_titles WHERE game_id = $1",
    [gameId],
  )
    .then((rows) => (rows[0]?.n ?? 0) > 0)
    .catch(() => false);
  const psPlus = await query<{ tier: string; available_from: string | null }>(
    "SELECT tier, available_from::text FROM ps_entries WHERE game_id = $1 ORDER BY available_from DESC NULLS LAST LIMIT 1",
    [gameId],
  )
    .then((rows) =>
      rows[0] ? { tier: rows[0].tier, month: rows[0].available_from } : null,
    )
    .catch(() => null);
  return {
    founded: studio?.founded ?? null,
    location: studio?.location ?? null,
    graded: counts,
    last: graded[0]
      ? {
          title: graded[0].title,
          band: graded[0].band,
          year: graded[0].release_date?.slice(0, 4) ?? null,
        }
      : null,
    gamePass,
    psPlus,
  };
}

export type Expansion = {
  slug: string;
  title: string;
  release_date: string | null;
  overview: string | null;
  critic: number | null;
  critic_outlet: string | null;
  steam_pct: number | null;
  steam_count: number | null;
};

/** DLC and expansions of a game, newest first, with their latest critic average and Steam reviews. Never graded. */
export async function listExpansions(gameId: string): Promise<Expansion[]> {
  const latest = (metric: string, column: string) =>
    `(SELECT m.${column} FROM metrics m LEFT JOIN sources src ON src.id = m.source_id
      WHERE m.game_id = d.id AND m.metric = '${metric}' ORDER BY m.as_of DESC NULLS LAST LIMIT 1)`;
  return query<Expansion>(
    `SELECT d.slug, d.title, d.release_date::text, d.dlc_overview AS overview,
            ${latest("critic_avg", "value")}::float8 AS critic,
            (SELECT src.outlet FROM metrics m LEFT JOIN sources src ON src.id = m.source_id
             WHERE m.game_id = d.id AND m.metric = 'critic_avg' ORDER BY m.as_of DESC NULLS LAST LIMIT 1) AS critic_outlet,
            ${latest("owner_review_pct", "value")}::float8 AS steam_pct,
            ${latest("owner_review_count", "value")}::float8 AS steam_count
     FROM games d
     WHERE d.parent_game_id = $1 AND d.is_dlc
     ORDER BY d.release_date DESC NULLS LAST, d.title`,
    [gameId],
  );
}

/**
 * What this studio's earlier games usually drew on Steam: the median of their highest concurrent players, from games
 * released before this one. Null when the studio has no earlier Steam launch on file.
 */
export async function studioExpectedPeak(
  gameId: string,
): Promise<{ value: number; games: number } | null> {
  const rows = await query<{ value: number; games: number }>(
    `WITH me AS (SELECT studio_id, release_date FROM games WHERE id = $1),
     peaks AS (
       SELECT g.id, max(m.value)::float AS peak
       FROM games g JOIN metrics m ON m.game_id = g.id AND m.metric = 'steam_peak', me
       WHERE g.studio_id = me.studio_id AND g.id <> $1 AND NOT g.is_dlc
         AND g.release_date IS NOT NULL AND (me.release_date IS NULL OR g.release_date < me.release_date)
       GROUP BY g.id
     )
     SELECT (percentile_cont(0.5) WITHIN GROUP (ORDER BY peak))::float AS value, count(*)::int AS games FROM peaks`,
    [gameId],
  );
  const row = rows[0];
  return row && row.games > 0 && row.value > 0
    ? { value: Math.round(row.value), games: row.games }
    : null;
}
