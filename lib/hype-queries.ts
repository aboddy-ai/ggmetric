import { query } from "./db";
import { type HypeCandidate, type HypeKind, type HypeTally, openKinds, hypeStage } from "./hype-check";

/** How many hyped games Hype Check covers, ranked by trailer views. */
export const HYPE_LIMIT = 25;

const ENSURE = [
  `CREATE TABLE IF NOT EXISTS hype_answers (
    kind text NOT NULL CHECK (kind IN ('price', 'delay', 'broken')),
    game_id uuid NOT NULL REFERENCES games (id),
    voter text NOT NULL,
    answer text NOT NULL,
    net text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (kind, game_id, voter)
  )`,
  "CREATE INDEX IF NOT EXISTS hype_answers_net ON hype_answers (kind, game_id, net)",
  // What gamers are already saying elsewhere, written by research. Shown beside our numbers, never mixed into votes.
  `CREATE TABLE IF NOT EXISTS hype_notes (
    game_id uuid PRIMARY KEY REFERENCES games (id),
    mood text NOT NULL,
    sources jsonb NOT NULL DEFAULT '[]'::jsonb,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  // Arcade initials for the Hype Check leaderboard. The voter id is the same random cookie id as answers.
  `CREATE TABLE IF NOT EXISTS hype_players (
    voter text PRIMARY KEY,
    initials text NOT NULL CHECK (initials ~ '^[A-Z0-9]{3}$'),
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
];

/**
 * The tables above exist in production (created Dec 30, 2026). Running three DDL statements on every cold Worker made
 * each answer wait on extra round trips (and DDL can queue behind a long job's lock on games), so requests no longer
 * run them. Run HYPE_SCHEMA by hand if the schema ever needs recreating.
 */
export const HYPE_SCHEMA = ENSURE;
export async function ensureHype() {}

export type HypeGame = {
  id: string;
  slug: string;
  title: string;
  studio: string;
  studio_slug: string;
  platforms: string[];
  release_date: string | null;
  phase: string;
  band: string | null;
  flop_risk: number | null;
  outcome: string | null;
  trailer_views: number | null;
  twitch_peak: number | null;
  delays: number;
  mood: string | null;
  mood_sources: { title: string; url: string }[] | null;
};

export async function hypeGame(slug: string): Promise<HypeGame | null> {
  await ensureHype();
  const rows = await query<HypeGame>(
    `SELECT g.id, g.slug, g.title, s.name AS studio, s.slug AS studio_slug, coalesce(g.platforms, '{}') AS platforms,
            g.release_date::text, g.phase,
            coalesce(latest.band, call.band) AS band,
            round(coalesce(latest.flop_risk, call.flop_risk))::int AS flop_risk,
            lock.band AS outcome,
            (SELECT max(value)::float8 FROM metrics m WHERE m.game_id = g.id AND m.metric = 'yt_views') AS trailer_views,
            (SELECT max(value)::float8 FROM metrics m WHERE m.game_id = g.id AND m.metric = 'twitch_viewers') AS twitch_peak,
            (SELECT count(*)::int FROM events e WHERE e.game_id = g.id AND e.type = 'delay' AND e.status = 'confirmed') AS delays,
            n.mood, n.sources AS mood_sources
     FROM games g
     JOIN studios s ON s.id = g.studio_id
     LEFT JOIN LATERAL (SELECT band, flop_risk FROM score_snapshots WHERE game_id = g.id AND is_official_prediction
       AND (g.release_date IS NULL OR created_at < g.release_date + 1) ORDER BY created_at DESC LIMIT 1) call ON true
     LEFT JOIN LATERAL (SELECT band, flop_risk FROM score_snapshots WHERE game_id = g.id AND flop_risk IS NOT NULL
       AND (g.release_date IS NULL OR created_at < g.release_date + 1) ORDER BY created_at DESC LIMIT 1) latest ON true
     LEFT JOIN LATERAL (SELECT band FROM score_snapshots WHERE game_id = g.id AND kind = 'lock' ORDER BY created_at DESC LIMIT 1) lock ON true
     LEFT JOIN hype_notes n ON n.game_id = g.id
     WHERE g.slug = $1 AND g.phase <> 'cancelled' AND NOT coalesce(g.is_dlc, false)`,
    [slug],
  );
  return rows[0] ?? null;
}

/** The hyped games: upcoming (or out under 60 days), not cancelled, ranked by their biggest trailer's views. */
export async function hypeGames(today: string, limit = HYPE_LIMIT): Promise<{ slug: string; title: string; release_date: string | null; outcome: string | null }[]> {
  await ensureHype();
  return query<{ slug: string; title: string; release_date: string | null; outcome: string | null }>(
    `SELECT g.slug, g.title, g.release_date::text,
            (SELECT band FROM score_snapshots WHERE game_id = g.id AND kind = 'lock' ORDER BY created_at DESC LIMIT 1) AS outcome
     FROM games g
     JOIN LATERAL (SELECT max(value) AS views FROM metrics m WHERE m.game_id = g.id AND m.metric = 'yt_views') v ON v.views IS NOT NULL
     WHERE g.phase NOT IN ('cancelled', 'locked') AND NOT coalesce(g.is_dlc, false)
       AND (g.release_date IS NULL OR g.release_date >= $1::date - 60)
       AND (g.cover_url IS NOT NULL OR EXISTS (SELECT 1 FROM score_snapshots ss WHERE ss.game_id = g.id))
     ORDER BY v.views DESC LIMIT $2`,
    [today, limit],
  );
}

export async function hypeCandidates(today: string): Promise<HypeCandidate[]> {
  const games = await hypeGames(today);
  return games.map((g) => ({
    slug: g.slug,
    kinds: openKinds(hypeStage({ releaseDate: g.release_date, graded: g.outcome != null }, today)),
  }));
}

export async function tallyHype(kind: Exclude<HypeKind, "good">, gameId: string): Promise<HypeTally> {
  await ensureHype();
  const rows = await query<{ answer: string; n: number }>(
    "SELECT answer, count(*)::int AS n FROM hype_answers WHERE kind = $1 AND game_id = $2 GROUP BY answer",
    [kind, gameId],
  );
  const counts: Record<string, number> = {};
  for (const row of rows) counts[row.answer] = row.n;
  return { counts, total: rows.reduce((sum, row) => sum + row.n, 0) };
}

export async function myHypeAnswer(kind: Exclude<HypeKind, "good">, gameId: string, voter: string | null): Promise<string | null> {
  if (!voter) return null;
  const rows = await query<{ answer: string }>(
    "SELECT answer FROM hype_answers WHERE kind = $1 AND game_id = $2 AND voter = $3",
    [kind, gameId, voter],
  );
  return rows[0]?.answer ?? null;
}

/** Same cap as Your Call: one network can add at most this many voter ids to one question. */
const MAX_PER_NETWORK = 20;

export async function castHype(input: {
  kind: Exclude<HypeKind, "good">;
  gameId: string;
  voter: string;
  net: string;
  answer: string;
}): Promise<{ ok: true } | { ok: false; reason: string }> {
  await ensureHype();
  const updated = await query(
    "UPDATE hype_answers SET answer = $4, updated_at = now() WHERE kind = $1 AND game_id = $2 AND voter = $3 RETURNING 1",
    [input.kind, input.gameId, input.voter, input.answer],
  );
  if (updated.length) return { ok: true };
  const fromNet = await query<{ n: number }>(
    "SELECT count(*)::int AS n FROM hype_answers WHERE kind = $1 AND game_id = $2 AND net = $3",
    [input.kind, input.gameId, input.net],
  );
  if ((fromNet[0]?.n ?? 0) >= MAX_PER_NETWORK) return { ok: false, reason: "Too many answers from this network for this question." };
  await query(
    "INSERT INTO hype_answers (kind, game_id, voter, answer, net) VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING",
    [input.kind, input.gameId, input.voter, input.answer, input.net],
  );
  return { ok: true };
}


/** Every Hype Check question this voter has answered, as question slugs ("Will it be good?" lives in crowd_votes). */
export async function myHypeAnswered(voter: string | null): Promise<string[]> {
  if (!voter) return [];
  const rows = await query<{ slug: string; kind: string }>(
    `SELECT g.slug, a.kind FROM hype_answers a JOIN games g ON g.id = a.game_id WHERE a.voter = $1
     UNION ALL
     SELECT g.slug, 'good' AS kind FROM crowd_votes c JOIN games g ON g.id = c.game_id WHERE c.voter = $1`,
    [voter],
  );
  return rows.map((r) =>
    r.kind === "good"
      ? `will-${r.slug}-be-good`
      : r.kind === "price"
        ? `is-${r.slug}-worth-full-price`
        : r.kind === "delay"
          ? `will-${r.slug}-get-delayed`
          : `will-${r.slug}-launch-broken`,
  );
}

export type HypeBoardRow = { initials: string; answered: number; me: boolean };
export type HypeBoard = { top: HypeBoardRow[]; me: { initials: string | null; answered: number; rank: number | null } };

const COUNTS = `WITH counts AS (
  SELECT voter, count(*)::int AS n FROM (
    SELECT voter FROM hype_answers UNION ALL SELECT voter FROM crowd_votes
  ) x GROUP BY voter
), ranked AS (
  SELECT p.voter, p.initials, c.n, p.updated_at,
         rank() OVER (ORDER BY c.n DESC, p.updated_at ASC)::int AS rank
  FROM hype_players p JOIN counts c USING (voter)
)`;

/** The anonymous arcade board: top 10 by questions answered, plus where you sit. */
export async function hypeBoard(voter: string | null): Promise<HypeBoard> {
  const top = await query<{ initials: string; n: number; voter: string }>(
    `${COUNTS} SELECT initials, n, voter FROM ranked ORDER BY rank LIMIT 10`,
  );
  let me: HypeBoard["me"] = { initials: null, answered: 0, rank: null };
  if (voter) {
    const [mine] = await query<{ initials: string | null; n: number; rank: number | null }>(
      `${COUNTS} SELECT (SELECT initials FROM hype_players WHERE voter = $1) AS initials,
              coalesce((SELECT n FROM counts WHERE voter = $1), 0) AS n,
              (SELECT rank FROM ranked WHERE voter = $1) AS rank`,
      [voter],
    );
    if (mine) me = { initials: mine.initials, answered: mine.n, rank: mine.rank };
  }
  return { top: top.map((r) => ({ initials: r.initials, answered: r.n, me: r.voter === voter })), me };
}

export async function setHypeInitials(voter: string, initials: string): Promise<void> {
  await query(
    `INSERT INTO hype_players (voter, initials) VALUES ($1, $2)
     ON CONFLICT (voter) DO UPDATE SET initials = EXCLUDED.initials, updated_at = now()`,
    [voter, initials],
  );
}
