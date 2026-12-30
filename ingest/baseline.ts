import type { QueryResult, QueryResultRow } from "pg";
import {
  bandFromFlopRisk,
  CURRENT_WEIGHT_VERSION,
  flopRisk,
  SIGNAL_ORDER,
  VERSION_1_WEIGHTS,
  WEIGHT_VERSIONS,
  type SignalKey,
  type SignalValues,
} from "../lib/scoring";

/**
 * Starting scores for open games that have none (usually games IGDB just added).
 * Claude scores all eight v1 signals using the methodology's own definitions, anchored on the
 * studio's stored track record (its scored games and their signal values) and the confirmed news
 * on file. Every signal gets a one-line reason, stored in signal_scores.reason, so the page shows
 * why. It is stored as the game's official (pre-launch) prediction, noted as AI-drafted; like every
 * official prediction it is never rewritten. News sweeps add later snapshots that move the live score.
 */

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ) => Promise<QueryResult<T>>;
};

/** Cap per run, so one run can't spend much even if IGDB adds a batch of games. */
const MAX_PER_RUN = 6;

export type BaselineSummary = {
  ok: boolean;
  error?: string;
  scored: string[];
  failed: string[];
  skipped: number;
};

type Draft = {
  signals: Record<string, { value: number; reason: string }>;
  summary: string;
};

function methodology(): string {
  const v1 = WEIGHT_VERSIONS.find((version) => version.id === "v1");
  const meta = v1?.weights.signalMeta ?? {};
  return SIGNAL_ORDER.map((key) => {
    const row = (
      meta as Record<string, { name: string; type: string; measures: string }>
    )[key];
    const weight = VERSION_1_WEIGHTS[key] ?? 0;
    return `- ${key} (${row?.name ?? key}, ${row?.type ?? ""}, weight ${weight}): ${row?.measures ?? ""}`;
  }).join("\n");
}

async function draftWithClaude(input: {
  game: {
    title: string;
    release: string;
    platforms: string[];
    genre: string | null;
  };
  studio: string;
  trackRecord: string;
  news: string;
  previous?: string;
}): Promise<Draft> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("ANTHROPIC_API_KEY unset");
  const prompt =
    `You score upcoming video games for GGMetric's Flop Risk. Score each of the eight signals from 0 (no risk) to ` +
    `10 (maximum risk) using ONLY these definitions:\n${methodology()}\n\n` +
    `Game: ${input.game.title} by ${input.studio}. Release: ${input.game.release}. ` +
    `Platforms: ${input.game.platforms.join(", ") || "unknown"}. Genre: ${input.game.genre ?? "unknown"}.\n\n` +
    `Studio track record stored in GGMetric:\n${input.trackRecord}\n\n` +
    `Confirmed news on file for this studio and game:\n${input.news}\n\n` +
    (input.previous
      ? `This is a re-check. The current stored signals are:\n${input.previous}\nKeep a signal where it is unless the ` +
        `news above or what is now publicly known gives a reason to move it, and say what changed in that signal's reason.\n\n`
      : "") +
    `Rules: base studio-level signals (veteran_exodus, dev_turmoil, publisher_interference, team_genre_fit) on the ` +
    `studio's documented history and the news above. For game-level judgment signals, use what is publicly known ` +
    `about this game; where little is known, stay near 5 and say so. Do not invent events, people, or numbers. ` +
    `Each reason is one plain sentence a reader can check.\n\n` +
    `Return only JSON: {"signals": {"<signal>": {"value": number, "reason": string}, ...all eight...}, ` +
    `"summary": "one sentence on the overall call"}`;
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    signal: AbortSignal.timeout(90_000),
    body: JSON.stringify({
      model: process.env.ANTHROPIC_BASELINE_MODEL ?? "claude-sonnet-5-5",
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!response.ok)
    throw new Error(
      `Claude ${response.status}: ${(await response.text()).slice(0, 160)}`,
    );
  const body = (await response.json()) as {
    content?: { type: string; text?: string }[];
  };
  const text = body.content?.find((part) => part.type === "text")?.text ?? "";
  return JSON.parse(
    text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1),
  ) as Draft;
}

export function valuesFromDraft(
  draft: Draft,
): { values: SignalValues; reasons: Record<string, string> } | null {
  const values: SignalValues = {};
  const reasons: Record<string, string> = {};
  for (const key of SIGNAL_ORDER) {
    const row = draft.signals?.[key];
    const value = Number(row?.value);
    if (!row || !Number.isFinite(value)) return null;
    values[key as SignalKey] = Math.min(
      10,
      Math.max(0, Math.round(value * 10) / 10),
    );
    reasons[key] = String(row.reason ?? "").slice(0, 400);
  }
  return { values, reasons };
}

export type GameRow = {
  id: string;
  slug: string;
  title: string;
  release_date: string | null;
  release_window: string | null;
  platforms: string[];
  genre: string | null;
  studio_id: string;
  studio_name: string;
};

export type ScoreDraft = {
  values: SignalValues;
  reasons: Record<string, string>;
  risk: number;
  band: string;
  summary: string;
  basis: string;
};

/** Drafts a score for one game from its studio's record and the news on file. Writes nothing. */
export async function draftGameScore(
  db: Db,
  game: GameRow,
  previous: { values: Record<string, number>; lastScored: string } | null,
): Promise<ScoreDraft> {
  // Track record: latest scored snapshot of each of the studio's other games.
  const history = (
    await db.query<{
      title: string;
      release: string | null;
      flop_risk: string | null;
      band: string | null;
    }>(
      `SELECT DISTINCT ON (g.id) g.title, g.release_date::text AS release, snap.flop_risk::text, snap.band
       FROM games g JOIN score_snapshots snap ON snap.game_id = g.id
       WHERE g.studio_id = $1 AND g.id <> $2 AND snap.flop_risk IS NOT NULL
       ORDER BY g.id, snap.created_at DESC`,
      [game.studio_id, game.id],
    )
  ).rows;
  const averages = (
    await db.query<{ signal: string; avg: string }>(
      `SELECT sig.signal, round(avg(sig.value), 1)::text AS avg
       FROM signal_scores sig
       JOIN (
         SELECT DISTINCT ON (snap.game_id) snap.id
         FROM score_snapshots snap JOIN games g ON g.id = snap.game_id
         WHERE g.studio_id = $1 AND EXISTS (SELECT 1 FROM signal_scores s2 WHERE s2.snapshot_id = snap.id)
         ORDER BY snap.game_id, snap.created_at DESC
       ) latest ON latest.id = sig.snapshot_id
       GROUP BY sig.signal`,
      [game.studio_id],
    )
  ).rows;
  const news = (
    await db.query<{ date: string | null; type: string; headline: string }>(
      `SELECT e.date::text, e.type, e.headline FROM events e
       WHERE (e.studio_id = $1 OR e.game_id = $2) AND e.status = 'confirmed'
       ORDER BY e.date DESC NULLS LAST LIMIT 15`,
      [game.studio_id, game.id],
    )
  ).rows;

  const trackRecord = history.length
    ? `${history.length} scored games. Average stored signals: ${averages.map((row) => `${row.signal} ${row.avg}`).join(", ")}.\n` +
      history
        .slice(0, 12)
        .map(
          (row) =>
            `- ${row.title} (${row.release ?? "TBA"}): Flop Risk ${row.flop_risk}, ${row.band ?? ""}`,
        )
        .join("\n")
    : "None stored yet. Use the studio's publicly documented history.";
  const newsText = news.length
    ? news
        .map((row) => `- ${row.date ?? ""} ${row.type}: ${row.headline}`)
        .join("\n")
    : "None on file.";

  const draft = await draftWithClaude({
    game: {
      title: game.title,
      release: game.release_date ?? game.release_window ?? "TBA",
      platforms: game.platforms ?? [],
      genre: game.genre,
    },
    studio: game.studio_name,
    trackRecord,
    news: newsText,
    previous: previous
      ? SIGNAL_ORDER.map(
          (key) => `- ${key}: ${previous.values[key] ?? "unknown"}`,
        ).join("\n") + `\n(last scored ${previous.lastScored.slice(0, 10)})`
      : undefined,
  });
  const parsed = valuesFromDraft(draft);
  if (!parsed) throw new Error("draft missing a signal");
  const risk = flopRisk(parsed.values, VERSION_1_WEIGHTS);
  if (risk === null) throw new Error("score could not be computed");
  const band = bandFromFlopRisk(risk);
  const basis = history.length
    ? `${game.studio_name}'s ${history.length} scored ${history.length === 1 ? "game" : "games"}`
    : `${game.studio_name}'s public history`;
  return {
    values: parsed.values,
    reasons: parsed.reasons,
    risk,
    band,
    summary: String(draft.summary ?? ""),
    basis,
  };
}

/** Stores a drafted score as a snapshot with its eight signals. */
export async function insertScoreSnapshot(
  db: Db,
  gameId: string,
  draft: Pick<ScoreDraft, "values" | "reasons" | "risk" | "band">,
  note: string,
  official: boolean,
): Promise<void> {
  const snapshot = await db.query<{ id: string }>(
    `INSERT INTO score_snapshots (game_id, kind, flop_risk, band, change_note, is_official_prediction, weight_version_id)
     VALUES ($1, 'scheduled', $2, $3, $4, $5, $6) RETURNING id`,
    [gameId, draft.risk, draft.band, note, official, CURRENT_WEIGHT_VERSION],
  );
  for (const key of SIGNAL_ORDER) {
    await db.query(
      `INSERT INTO signal_scores (snapshot_id, signal, value, reason) VALUES ($1, $2, $3, $4)`,
      [snapshot.rows[0].id, key, draft.values[key], String(draft.reasons[key])],
    );
  }
}

/** Scores one game. With `previous`, it is a re-check: a new, non-official snapshot that can move the live score. */
async function scoreGame(
  db: Db,
  game: GameRow,
  previous: { values: Record<string, number>; lastScored: string } | null,
): Promise<string> {
  const { values, reasons, risk, band, summary, basis } = await draftGameScore(
    db,
    game,
    previous,
  );
  const note = previous
    ? `Scheduled re-check by GGMetric with the ${CURRENT_WEIGHT_VERSION} methodology from ${basis} and the news on file. ` +
      `The official prediction is unchanged. ${summary.slice(0, 300)}`
    : `Starting score, set by GGMetric with the ${CURRENT_WEIGHT_VERSION} methodology from ${basis} and the news on file. ` +
      `News sweeps move it from here. ${summary.slice(0, 300)}`;
  await insertScoreSnapshot(
    db,
    game.id,
    { values, reasons, risk, band },
    note,
    previous == null,
  );
  return `${risk} ${band}`;
}

export async function runBaselinePass(
  db: Db,
  input: { studios: string[]; limit?: number },
): Promise<BaselineSummary> {
  const cap = input.limit ?? MAX_PER_RUN;
  const summary: BaselineSummary = {
    ok: true,
    scored: [],
    failed: [],
    skipped: 0,
  };
  if (!process.env.ANTHROPIC_API_KEY)
    return { ...summary, ok: false, error: "ANTHROPIC_API_KEY unset" };

  const games = (
    await db.query<{
      id: string;
      slug: string;
      title: string;
      release_date: string | null;
      release_window: string | null;
      platforms: string[];
      genre: string | null;
      studio_id: string;
      studio_name: string;
    }>(
      `SELECT g.id, g.slug, g.title, g.release_date::text, g.release_window, g.platforms, g.genre,
              s.id AS studio_id, s.name AS studio_name
       FROM (SELECT * FROM games WHERE NOT is_dlc) g JOIN studios s ON s.id = g.studio_id
       WHERE s.slug = ANY($1::text[]) AND g.phase NOT IN ('locked', 'cancelled', 'post_launch')
         AND (g.release_date IS NULL OR g.release_date > CURRENT_DATE)
         AND NOT EXISTS (
           SELECT 1 FROM score_snapshots snap JOIN signal_scores sig ON sig.snapshot_id = snap.id
           WHERE snap.game_id = g.id
         )
       ORDER BY g.release_date NULLS LAST, g.title`,
      [input.studios],
    )
  ).rows;
  summary.skipped = Math.max(0, games.length - cap);

  for (const game of games.slice(0, cap)) {
    try {
      const scored = await scoreGame(db, game, null);
      summary.scored.push(`${game.slug}: ${scored}`);
    } catch (error) {
      summary.failed.push(
        `${game.slug}: ${error instanceof Error ? error.message : "failed"}`,
      );
    }
  }
  return summary;
}

/** Re-check cadence: every 90 days, or every 30 days once release is within 120 days. */
const RECHECK_DAYS = 90;
const RECHECK_DAYS_NEAR_RELEASE = 30;
const MAX_RECHECKS_PER_RUN = 3;

/**
 * AI starting scores are re-checked on a schedule so a quiet game does not sit on its first draft.
 * Only games whose official prediction was AI-drafted; case-file games are left to the news sweeps.
 */
export async function runBaselineRecheck(
  db: Db,
  input: { studios: string[] },
): Promise<BaselineSummary> {
  const summary: BaselineSummary = {
    ok: true,
    scored: [],
    failed: [],
    skipped: 0,
  };
  if (!process.env.ANTHROPIC_API_KEY)
    return { ...summary, ok: false, error: "ANTHROPIC_API_KEY unset" };
  const due = (
    await db.query<GameRow & { last_id: string; last_scored: string }>(
      `SELECT g.id, g.slug, g.title, g.release_date::text, g.release_window, g.platforms, g.genre,
              s.id AS studio_id, s.name AS studio_name, latest.id AS last_id, latest.created_at::text AS last_scored
       FROM (SELECT * FROM games WHERE NOT is_dlc) g
       JOIN studios s ON s.id = g.studio_id
       JOIN LATERAL (
         SELECT snap.id, snap.created_at FROM score_snapshots snap
         WHERE snap.game_id = g.id AND EXISTS (SELECT 1 FROM signal_scores sig WHERE sig.snapshot_id = snap.id)
         ORDER BY snap.created_at DESC LIMIT 1
       ) latest ON true
       WHERE s.slug = ANY($1::text[])
         AND g.phase IN ('announced', 'in_development', 'final_year', 'launch_window')
         AND EXISTS (
           SELECT 1 FROM score_snapshots o WHERE o.game_id = g.id AND o.is_official_prediction
             AND (o.change_note LIKE 'Provisional baseline, AI-drafted%' OR o.change_note LIKE 'Starting score, set by GGMetric%')
         )
         AND (
           latest.created_at < now() - interval '${RECHECK_DAYS} days'
           OR (g.release_date IS NOT NULL AND g.release_date <= CURRENT_DATE + 120
               AND latest.created_at < now() - interval '${RECHECK_DAYS_NEAR_RELEASE} days')
         )
       ORDER BY latest.created_at`,
      [input.studios],
    )
  ).rows;
  summary.skipped = Math.max(0, due.length - MAX_RECHECKS_PER_RUN);
  for (const game of due.slice(0, MAX_RECHECKS_PER_RUN)) {
    try {
      const values = Object.fromEntries(
        (
          await db.query<{ signal: string; value: string }>(
            "SELECT signal, value::text FROM signal_scores WHERE snapshot_id = $1",
            [game.last_id],
          )
        ).rows.map((row) => [row.signal, Number(row.value)]),
      );
      const scored = await scoreGame(db, game, {
        values,
        lastScored: game.last_scored,
      });
      summary.scored.push(`${game.slug}: ${scored}`);
    } catch (error) {
      summary.failed.push(
        `${game.slug}: ${error instanceof Error ? error.message : "failed"}`,
      );
    }
  }
  return summary;
}

const MAX_HINDSIGHT_PER_RUN = 3;

/**
 * Games that shipped with no score on file never entered the starting-score pass, which only looks at unreleased
 * titles. Score them after launch as a Hindsight Score, the same kind of snapshot as a hand call.
 */
export async function runHindsightPass(
  db: Db,
  input: { studios?: string[]; limit?: number } = {},
): Promise<BaselineSummary> {
  const cap = input.limit ?? MAX_HINDSIGHT_PER_RUN;
  const summary: BaselineSummary = {
    ok: true,
    scored: [],
    failed: [],
    skipped: 0,
  };
  if (!process.env.ANTHROPIC_API_KEY)
    return { ...summary, ok: false, error: "ANTHROPIC_API_KEY unset" };

  const games = (
    await db.query<GameRow>(
      `SELECT g.id, g.slug, g.title, g.release_date::text, g.release_window, g.platforms, g.genre,
              s.id AS studio_id, s.name AS studio_name
       FROM (SELECT * FROM games WHERE NOT is_dlc) g
       JOIN studios s ON s.id = g.studio_id
       WHERE g.phase IN ('post_launch', 'locked')
         AND g.release_date IS NOT NULL
         AND g.release_date <= CURRENT_DATE
         AND g.slug NOT LIKE '%-demo'
         AND ($1::text[] IS NULL OR s.slug = ANY($1::text[]))
         AND NOT EXISTS (SELECT 1 FROM score_snapshots snap WHERE snap.game_id = g.id)
       ORDER BY g.release_date DESC, g.title`,
      [input.studios ?? null],
    )
  ).rows;
  summary.skipped = Math.max(0, games.length - cap);

  for (const game of games.slice(0, cap)) {
    try {
      const draft = await draftGameScore(db, game, null);
      await insertScoreSnapshot(
        db,
        game.id,
        draft,
        `Hindsight Score, set by GGMetric after launch with the ${CURRENT_WEIGHT_VERSION} methodology from ${draft.basis} and the news on file. ` +
          `The game had no score on file before release, so this is not a pre-launch call. ${draft.summary.slice(0, 300)}`,
        true,
      );
      summary.scored.push(`${game.slug}: ${draft.risk} ${draft.band}`);
    } catch (error) {
      summary.failed.push(
        `${game.slug}: ${error instanceof Error ? error.message : "failed"}`,
      );
    }
  }
  return summary;
}
