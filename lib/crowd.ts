import { query } from "./db";
import { bandShift, gradeRunDate } from "./reception";
import type { Band } from "./scoring";

/**
 * Your Call: readers pick Hit, Solid, Mixed or Flop for a game. Voting stays open until the final grade posts, and the crowd
 * and each reader are graded against the same result we are. No accounts: a random id in a cookie is the voter,
 * and a salted hash of the network address caps how many voter ids one network can add to one game.
 */
export const BANDS: Band[] = ["Hit", "Solid", "Mixed", "Flop"];
export const VOTER_COOKIE = "gg_voter";
/** Different voter ids one network can add to one game. Phone carriers share addresses, so this is generous. */
export const MAX_VOTERS_PER_NETWORK = 20;
/** Fewest votes before the crowd's call is shown or graded. */
export const MIN_CROWD = 5;

const ENSURE = `CREATE TABLE IF NOT EXISTS crowd_votes (
  game_id uuid NOT NULL REFERENCES games (id),
  voter text NOT NULL,
  pick text NOT NULL CHECK (pick IN ('Hit', 'Solid', 'Mixed', 'Flop')),
  net text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (game_id, voter)
)`;

let ensured = false;
export async function ensureCrowd() {
  if (ensured) return;
  await query(ENSURE);
  await query(
    "CREATE INDEX IF NOT EXISTS crowd_votes_net ON crowd_votes (game_id, net)",
  );
  ensured = true;
}

export type Tally = {
  counts: Record<Band, number>;
  total: number;
  crowdBand: Band | null;
};

/** The crowd's call is the band with the most votes; a tie goes to the more hopeful band. */
export function crowdBand(
  counts: Record<Band, number>,
  total: number,
): Band | null {
  if (total < MIN_CROWD) return null;
  let best: Band | null = null;
  for (const band of BANDS)
    if (best == null || counts[band] > counts[best]) best = band;
  return best;
}

export function emptyCounts(): Record<Band, number> {
  return { Hit: 0, Solid: 0, Mixed: 0, Flop: 0 };
}

export type VoteGame = {
  id: string;
  slug: string;
  title: string;
  phase: string;
  release_date: string | null;
  outcome: string | null;
  call_band: string | null;
};

export async function voteGame(slug: string): Promise<VoteGame | null> {
  const rows = await query<VoteGame>(
    `SELECT g.id, g.slug, g.title, g.phase, g.release_date::text,
            (SELECT band FROM score_snapshots WHERE game_id = g.id AND kind = 'lock' ORDER BY created_at DESC LIMIT 1) AS outcome,
            (SELECT band FROM score_snapshots WHERE game_id = g.id AND is_official_prediction
               AND (g.release_date IS NULL OR created_at < g.release_date + 1)
             ORDER BY created_at DESC LIMIT 1) AS call_band
     FROM games g WHERE g.slug = $1`,
    [slug],
  );
  return rows[0] ?? null;
}

/** Open until the final grade posts: closed once the game is graded, locked or cancelled. */
export function votingOpen(
  game: Pick<VoteGame, "phase" | "release_date"> & { outcome?: string | null },
  today: string,
): boolean {
  if (game.outcome || ["locked", "cancelled"].includes(game.phase))
    return false;
  const grade = gradeRunDate(
    game.release_date ? game.release_date.slice(0, 10) : null,
  );
  return grade == null || today < grade;
}

export async function tally(gameId: string): Promise<Tally> {
  const rows = await query<{ pick: Band; n: number }>(
    "SELECT pick, count(*)::int AS n FROM crowd_votes WHERE game_id = $1 GROUP BY pick",
    [gameId],
  );
  const counts = emptyCounts();
  for (const row of rows) counts[row.pick] = row.n;
  const total = rows.reduce((sum, row) => sum + row.n, 0);
  return { counts, total, crowdBand: crowdBand(counts, total) };
}

export async function myPick(
  gameId: string,
  voter: string | null,
): Promise<Band | null> {
  if (!voter) return null;
  const rows = await query<{ pick: Band }>(
    "SELECT pick FROM crowd_votes WHERE game_id = $1 AND voter = $2",
    [gameId, voter],
  );
  return rows[0]?.pick ?? null;
}

export type CastResult = { ok: true } | { ok: false; reason: string };

export async function castVote(input: {
  gameId: string;
  voter: string;
  net: string;
  pick: Band;
}): Promise<CastResult> {
  const existing = await query<{ pick: string }>(
    "SELECT pick FROM crowd_votes WHERE game_id = $1 AND voter = $2",
    [input.gameId, input.voter],
  );
  if (existing[0]) {
    await query(
      "UPDATE crowd_votes SET pick = $3, updated_at = now() WHERE game_id = $1 AND voter = $2",
      [input.gameId, input.voter, input.pick],
    );
    return { ok: true };
  }
  const fromNet = await query<{ n: number }>(
    "SELECT count(*)::int AS n FROM crowd_votes WHERE game_id = $1 AND net = $2",
    [input.gameId, input.net],
  );
  if ((fromNet[0]?.n ?? 0) >= MAX_VOTERS_PER_NETWORK) {
    return {
      ok: false,
      reason: "Too many votes from this network for this game.",
    };
  }
  await query(
    "INSERT INTO crowd_votes (game_id, voter, pick, net) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING",
    [input.gameId, input.voter, input.pick, input.net],
  );
  return { ok: true };
}

export type VoterRecord = {
  graded: number;
  right: number;
  picks: { slug: string; title: string; pick: Band; outcome: string | null }[];
};

/** One reader's picks, newest first, with the result where the game is graded. */
export async function voterRecord(voter: string): Promise<VoterRecord> {
  const rows = await query<{
    slug: string;
    title: string;
    pick: Band;
    outcome: string | null;
  }>(
    `SELECT g.slug, g.title, v.pick,
            (SELECT band FROM score_snapshots WHERE game_id = g.id AND kind = 'lock' ORDER BY created_at DESC LIMIT 1) AS outcome
     FROM crowd_votes v JOIN games g ON g.id = v.game_id
     WHERE v.voter = $1 ORDER BY v.updated_at DESC LIMIT 100`,
    [voter],
  );
  const graded = rows.filter((row) => BANDS.includes(row.outcome as Band));
  return {
    graded: graded.length,
    right: graded.filter((row) => bandShift(row.pick, row.outcome) === 0)
      .length,
    picks: rows,
  };
}

export type CrowdLedgerRow = {
  slug: string;
  title: string;
  votes: number;
  crowd: Band | null;
  call: string | null;
  outcome: string;
};

/** Graded games with enough votes, for Us vs. the Crowd. */
export async function crowdLedger(): Promise<CrowdLedgerRow[]> {
  await ensureCrowd();
  const rows = await query<{
    slug: string;
    title: string;
    call: string | null;
    outcome: string;
    pick: Band;
    n: number;
  }>(
    `WITH graded AS (
       SELECT g.id, g.slug, g.title, g.release_date,
              (SELECT band FROM score_snapshots WHERE game_id = g.id AND kind = 'lock' ORDER BY created_at DESC LIMIT 1) AS outcome,
              (SELECT band FROM score_snapshots WHERE game_id = g.id AND is_official_prediction
                 AND (g.release_date IS NULL OR created_at < g.release_date + 1)
               ORDER BY created_at DESC LIMIT 1) AS call
       FROM (SELECT * FROM games WHERE NOT is_dlc) g WHERE EXISTS (SELECT 1 FROM crowd_votes v WHERE v.game_id = g.id)
     )
     SELECT gr.slug, gr.title, gr.call, gr.outcome, v.pick, count(*)::int AS n
     FROM graded gr JOIN crowd_votes v ON v.game_id = gr.id
     WHERE gr.outcome IN ('Hit', 'Solid', 'Mixed', 'Flop')
     GROUP BY gr.slug, gr.title, gr.call, gr.outcome, v.pick`,
  );
  const bySlug = new Map<
    string,
    CrowdLedgerRow & { counts: Record<Band, number> }
  >();
  for (const row of rows) {
    const entry = bySlug.get(row.slug) ?? {
      slug: row.slug,
      title: row.title,
      votes: 0,
      crowd: null,
      call: row.call,
      outcome: row.outcome,
      counts: emptyCounts(),
    };
    entry.counts[row.pick] += row.n;
    entry.votes += row.n;
    bySlug.set(row.slug, entry);
  }
  return [...bySlug.values()]
    .map(({ counts, ...entry }) => ({
      ...entry,
      crowd: crowdBand(counts, entry.votes),
    }))
    .filter((entry) => entry.crowd != null)
    .sort((a, b) => a.title.localeCompare(b.title));
}

/** Open games (voting still on) with at least MIN_CROWD votes and a clear crowd pick. */
export async function openCrowdSplits(): Promise<
  { slug: string; votes: number; crowd: Band }[]
> {
  await ensureCrowd();
  const rows = await query<{ slug: string; pick: Band; n: number }>(
    `SELECT g.slug, v.pick, count(*)::int AS n
     FROM crowd_votes v JOIN games g ON g.id = v.game_id
     WHERE g.phase NOT IN ('locked', 'cancelled', 'post_launch')
       AND (g.release_date IS NULL OR g.release_date > now()::date)
     GROUP BY g.slug, v.pick`,
  );
  const bySlug = new Map<string, Record<Band, number>>();
  for (const row of rows) {
    const counts = bySlug.get(row.slug) ?? emptyCounts();
    counts[row.pick] += row.n;
    bySlug.set(row.slug, counts);
  }
  return [...bySlug.entries()].flatMap(([slug, counts]) => {
    const votes = BANDS.reduce((sum, band) => sum + counts[band], 0);
    const crowd = crowdBand(counts, votes);
    return crowd ? [{ slug, votes, crowd }] : [];
  });
}
