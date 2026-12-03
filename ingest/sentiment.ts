import type { QueryResult, QueryResultRow } from "pg";
import { bandFromFlopRisk, CURRENT_WEIGHT_VERSION, flopRisk, SIGNAL_ORDER, VERSION_1_WEIGHTS, type SignalValues } from "../lib/scoring";
import { twitchToken } from "./igdb";

/**
 * Public Sentiment, measured. For each open game with official trailers on file (YouTube ids from IGDB):
 * - YouTube: views and likes on the trailers, and the top comments.
 * - Claude reads the comments and sorts them: positive or negative about the game, or a culture-war argument that
 *   isn't about the game. Culture-war comments are left out of the score.
 * - Twitch: live viewers for the game right now (context; it only counts once people are actually playing).
 *
 * The result is shrunk toward neutral (social is a grain of salt) and Public Sentiment already carries the lowest
 * weight in the method. A new score entry is written only when the measured value moves the Flop Risk, or on the
 * first measurement, which replaces the starting estimate.
 */

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

export type SentimentSummary = {
  ok: boolean;
  error?: string;
  measured: string[];
  moved: string[];
  skipped: number;
};

const MAX_GAMES_PER_RUN = 15;
const COMMENTS_PER_VIDEO = 30;
/** How much of the measured lean is kept; the rest is pulled back to neutral (5). */
const SHRINK = 0.7;
/** A measured value moves at most this much per run. */
const MAX_STEP = 2;

const ENSURE = `CREATE TABLE IF NOT EXISTS sentiment_readings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id uuid NOT NULL,
  measured_at timestamptz NOT NULL DEFAULT now(),
  value numeric NOT NULL,
  detail jsonb NOT NULL
)`;

type VideoStats = { id: string; views: number; likes: number; comments: number };
type CommentVerdict = { positive: number; negative: number; neutral: number; cultureWar: number; summary: string };

export type SentimentInput = {
  videos: VideoStats[];
  verdict: CommentVerdict | null;
  twitchViewers: number | null;
};

/** 0 (no risk) to 10 (high risk), from trailer reception and on-topic comment tone, shrunk toward 5. */
export function sentimentValue(input: SentimentInput): number | null {
  const views = input.videos.reduce((sum, video) => sum + video.views, 0);
  const likes = input.videos.reduce((sum, video) => sum + video.likes, 0);
  if (views < 1000) return null;
  // Like rate: about 4% is a well-received trailer, 1% or less is a cold one.
  const likeRate = likes / views;
  const fromLikes = Math.min(10, Math.max(0, 5 - (likeRate - 0.03) * 150));
  let raw = fromLikes;
  const v = input.verdict;
  const onTopic = v ? v.positive + v.negative + v.neutral : 0;
  if (v && onTopic >= 10) {
    const net = (v.positive - v.negative) / onTopic;
    const fromComments = Math.min(10, Math.max(0, 5 - net * 5));
    raw = 0.4 * fromLikes + 0.6 * fromComments;
  }
  const shrunk = 5 + (raw - 5) * SHRINK;
  return Math.round(Math.min(10, Math.max(0, shrunk)) * 10) / 10;
}

export function sentimentReason(input: SentimentInput & { value: number }): string {
  const views = input.videos.reduce((sum, video) => sum + video.views, 0);
  const likes = input.videos.reduce((sum, video) => sum + video.likes, 0);
  const parts = [
    `Measured from ${input.videos.length} official ${input.videos.length === 1 ? "trailer" : "trailers"}: ` +
      `${views.toLocaleString("en-US")} views, ${((likes / Math.max(views, 1)) * 100).toFixed(1)}% liked.`,
  ];
  const v = input.verdict;
  if (v) {
    const total = v.positive + v.negative + v.neutral + v.cultureWar;
    if (total > 0) {
      const pct = (n: number) => `${Math.round((n / total) * 100)}%`;
      parts.push(
        `Top comments: ${pct(v.positive)} positive and ${pct(v.negative)} negative about the game; ` +
          `${pct(v.cultureWar)} were culture-war arguments and were left out.`,
      );
    }
  }
  if (input.twitchViewers != null && input.twitchViewers > 0) {
    parts.push(`Twitch: ${input.twitchViewers.toLocaleString("en-US")} watching live.`);
  }
  parts.push("Social reads are pulled toward neutral and carry the lowest weight.");
  return parts.join(" ");
}

async function youtube<T>(path: string, key: string): Promise<T> {
  const response = await fetch(`https://www.googleapis.com/youtube/v3/${path}&key=${encodeURIComponent(key)}`, {
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`YouTube ${response.status}${/commentsDisabled/.test(body) ? " commentsDisabled" : ""}`);
  }
  return (await response.json()) as T;
}

async function videoStats(ids: string[], key: string): Promise<VideoStats[]> {
  if (!ids.length) return [];
  const data = await youtube<{ items?: { id: string; statistics?: Record<string, string> }[] }>(
    `videos?part=statistics&id=${ids.join(",")}`,
    key,
  );
  return (data.items ?? []).map((item) => ({
    id: item.id,
    views: Number(item.statistics?.viewCount ?? 0),
    likes: Number(item.statistics?.likeCount ?? 0),
    comments: Number(item.statistics?.commentCount ?? 0),
  }));
}

async function topComments(id: string, key: string): Promise<string[]> {
  try {
    const data = await youtube<{ items?: { snippet?: { topLevelComment?: { snippet?: { textDisplay?: string } } } }[] }>(
      `commentThreads?part=snippet&order=relevance&textFormat=plainText&maxResults=${COMMENTS_PER_VIDEO}&videoId=${id}`,
      key,
    );
    return (data.items ?? [])
      .map((item) => item.snippet?.topLevelComment?.snippet?.textDisplay ?? "")
      .map((text) => text.replace(/\s+/g, " ").trim().slice(0, 300))
      .filter((text) => text.length > 3);
  } catch {
    return []; // Comments turned off on this trailer.
  }
}

async function judgeComments(title: string, comments: string[]): Promise<CommentVerdict | null> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || comments.length < 5) return null;
  const prompt =
    `These are top YouTube comments on official trailers for the video game ${title}. Sort each comment into ` +
    `exactly one group:\n- positive: excited or approving about the game itself\n- negative: critical of the game ` +
    `itself (gameplay, graphics, story, price, the studio's track record)\n- neutral: questions, jokes, off-topic, ` +
    `or unclear\n- culture_war: arguments about politics, identity, "woke"/"anti-woke", or the audience, rather ` +
    `than the game\n\nComments:\n${comments.map((text, i) => `${i + 1}. ${text}`).join("\n")}\n\n` +
    `Return only JSON: {"positive": n, "negative": n, "neutral": n, "culture_war": n, "summary": "one plain ` +
    `sentence on how people feel about the game, not the politics"}`;
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    signal: AbortSignal.timeout(60_000),
    body: JSON.stringify({
      model: process.env.ANTHROPIC_EXTRACTION_MODEL ?? "claude-haiku-5-5",
      max_tokens: 400,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!response.ok) throw new Error(`Claude ${response.status}`);
  const body = (await response.json()) as { content?: { type: string; text?: string }[] };
  const text = body.content?.find((part) => part.type === "text")?.text ?? "";
  const parsed = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)) as Record<string, unknown>;
  const n = (value: unknown) => Math.max(0, Math.round(Number(value) || 0));
  return {
    positive: n(parsed.positive),
    negative: n(parsed.negative),
    neutral: n(parsed.neutral),
    cultureWar: n(parsed.culture_war),
    summary: String(parsed.summary ?? "").slice(0, 300),
  };
}

type Twitch = { viewers: (igdbId: number) => Promise<number | null> };

async function twitchClient(): Promise<Twitch | null> {
  const clientId = process.env.TWITCH_CLIENT_ID;
  const secret = process.env.TWITCH_CLIENT_SECRET;
  if (!clientId || !secret) return null;
  const token = await twitchToken(clientId, secret);
  const helix = async <T>(path: string): Promise<T> => {
    const response = await fetch(`https://api.twitch.tv/helix/${path}`, {
      headers: { "Client-Id": clientId, Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`Twitch ${response.status}`);
    return (await response.json()) as T;
  };
  return {
    viewers: async (igdbId: number) => {
      try {
        const games = await helix<{ data?: { id: string }[] }>(`games?igdb_id=${igdbId}`);
        const gameId = games.data?.[0]?.id;
        if (!gameId) return null;
        const streams = await helix<{ data?: { viewer_count: number }[] }>(`streams?game_id=${gameId}&first=100`);
        return (streams.data ?? []).reduce((sum, stream) => sum + (stream.viewer_count ?? 0), 0);
      } catch {
        return null;
      }
    },
  };
}

async function source(db: Db, url: string, title: string): Promise<string> {
  const found = await db.query<{ id: string }>("SELECT id FROM sources WHERE url = $1 LIMIT 1", [url]);
  if (found.rows[0]) return found.rows[0].id;
  const made = await db.query<{ id: string }>(
    `INSERT INTO sources (url, outlet, title, published_at, fetched_at, kind) VALUES ($1, 'YouTube', $2, now(), now(), 'social') RETURNING id`,
    [url, title],
  );
  return made.rows[0].id;
}

export async function runSentimentPass(db: Db, today: string): Promise<SentimentSummary> {
  const summary: SentimentSummary = { ok: true, measured: [], moved: [], skipped: 0 };
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return { ...summary, ok: false, error: "YOUTUBE_API_KEY unset" };
  try {
    await db.query(ENSURE);
    const games = (
      await db.query<{ id: string; slug: string; title: string; igdb_id: number | null; videos: { id: string; name: string }[] }>(
        `SELECT g.id, g.slug, g.title, g.igdb_id, g.videos FROM games g
         WHERE g.phase IN ('announced', 'in_development', 'final_year', 'launch_window')
           AND g.videos IS NOT NULL AND jsonb_array_length(g.videos) > 0
         ORDER BY (SELECT max(measured_at) FROM sentiment_readings r WHERE r.game_id = g.id) NULLS FIRST
         LIMIT ${MAX_GAMES_PER_RUN}`,
      )
    ).rows;
    const twitch = await twitchClient().catch(() => null);
    for (const game of games) {
      // Latest scored entry with all eight signals; case-file games without Public Sentiment are left alone.
      const latest = (
        await db.query<{ id: string; flop_risk: string }>(
          `SELECT id, flop_risk::text FROM score_snapshots WHERE game_id = $1 AND flop_risk IS NOT NULL ORDER BY created_at DESC LIMIT 1`,
          [game.id],
        )
      ).rows[0];
      if (!latest) {
        summary.skipped += 1;
        continue;
      }
      const signals = (
        await db.query<{ signal: string; value: string; reason: string | null; source_ids: string[] }>(
          `SELECT signal, value::text, reason, source_ids FROM signal_scores WHERE snapshot_id = $1`,
          [latest.id],
        )
      ).rows;
      const bySignal = new Map(signals.map((row) => [row.signal, row]));
      if (!SIGNAL_ORDER.every((signal) => bySignal.has(signal))) {
        summary.skipped += 1;
        continue;
      }
      const ids = game.videos.map((video) => video.id).filter((id) => /^[A-Za-z0-9_-]{11}$/.test(id)).slice(0, 3);
      const videos = await videoStats(ids, key);
      const comments = (await Promise.all(videos.slice(0, 2).map((video) => topComments(video.id, key)))).flat();
      const verdict = await judgeComments(game.title, comments).catch(() => null);
      const viewers = twitch && game.igdb_id ? await twitch.viewers(game.igdb_id) : null;
      const input = { videos, verdict, twitchViewers: viewers };
      const measured = sentimentValue(input);
      if (measured == null) {
        summary.skipped += 1;
        continue;
      }
      await db.query(`INSERT INTO sentiment_readings (game_id, value, detail) VALUES ($1, $2, $3)`, [
        game.id,
        measured,
        JSON.stringify({ videos, verdict, twitchViewers: viewers }),
      ]);
      const views = videos.reduce((sum, video) => sum + video.views, 0);
      await db.query(`INSERT INTO metrics (game_id, metric, value, as_of) VALUES ($1, 'yt_views', $2, $3)`, [game.id, views, today]);
      if (viewers != null) {
        await db.query(`INSERT INTO metrics (game_id, metric, value, as_of) VALUES ($1, 'twitch_viewers', $2, $3)`, [game.id, viewers, today]);
      }
      summary.measured.push(`${game.slug}: ${measured}`);

      const previous = Number(bySignal.get("public_sentiment")!.value);
      const firstMeasure = !/^Measured from/.test(bySignal.get("public_sentiment")!.reason ?? "");
      const next = Math.round(Math.min(previous + MAX_STEP, Math.max(previous - MAX_STEP, measured)) * 10) / 10;
      const values: SignalValues = {};
      for (const signal of SIGNAL_ORDER) values[signal] = Number(bySignal.get(signal)!.value);
      values.public_sentiment = next;
      const risk = flopRisk(values, VERSION_1_WEIGHTS);
      if (risk == null) continue;
      const moved = Math.round(risk) !== Math.round(Number(latest.flop_risk));
      if (!firstMeasure && !moved) continue;

      const band = bandFromFlopRisk(risk);
      const reason = sentimentReason({ ...input, value: next }) + (verdict?.summary ? ` ${verdict.summary}` : "");
      const sourceIds = await Promise.all(ids.map((id) => source(db, `https://www.youtube.com/watch?v=${id}`, `${game.title} trailer`)));
      const note =
        `Public Sentiment measured: ${previous} → ${next}. ` +
        `${firstMeasure ? "First measurement, replacing our starting estimate. " : ""}Flop Risk ${Math.round(Number(latest.flop_risk))} → ${Math.round(risk)}.`;
      const snapshot = await db.query<{ id: string }>(
        `INSERT INTO score_snapshots (game_id, kind, flop_risk, band, change_note, is_official_prediction, weight_version_id)
         VALUES ($1, 'scheduled', $2, $3, $4, false, $5) RETURNING id`,
        [game.id, risk, band, note, CURRENT_WEIGHT_VERSION],
      );
      for (const signal of SIGNAL_ORDER) {
        const row = bySignal.get(signal)!;
        const isSentiment = signal === "public_sentiment";
        await db.query(
          `INSERT INTO signal_scores (snapshot_id, signal, value, reason, source_ids) VALUES ($1, $2, $3, $4, $5)`,
          [snapshot.rows[0].id, signal, isSentiment ? next : row.value, isSentiment ? reason.slice(0, 1000) : row.reason, isSentiment ? sourceIds : row.source_ids],
        );
      }
      summary.moved.push(`${game.slug}: ${Math.round(Number(latest.flop_risk))} → ${Math.round(risk)}`);
    }
  } catch (error) {
    return { ...summary, ok: false, error: error instanceof Error ? error.message : "sentiment pass failed" };
  }
  return summary;
}
