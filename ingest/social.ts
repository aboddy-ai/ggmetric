import type { QueryResult, QueryResultRow } from "pg";
import type { Article } from "../lib/articles";
import { askForRows } from "./claude-json";

/**
 * Social media manager, the site side. Every hour it turns new moments into X posts in Aaron's voice and queues
 * them; a scheduled Claude in Chrome run on Aaron's computer posts them from his account at a human pace, replies to
 * people who engaged with us, and reports back through /api/social/queue.
 *
 * Moments, most important first: final grades (we called X, it landed Y), new articles, breakouts, launch-week calls,
 * big score moves. Each moment is queued once (`ref`), and a post that sits unposted for 36 hours expires: old news
 * isn't worth posting. No mass follows, ever: follow-backs go on Aaron's engage list instead.
 */

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ) => Promise<QueryResult<T>>;
};

export const ENSURE_SOCIAL = [
  `CREATE TABLE IF NOT EXISTS social_posts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    ref text NOT NULL UNIQUE,
    kind text NOT NULL,
    priority integer NOT NULL DEFAULT 5,
    text text NOT NULL,
    link text,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'posted', 'skipped', 'expired')),
    post_url text,
    note text,
    created_at timestamptz NOT NULL DEFAULT now(),
    posted_at timestamptz
  )`,
  `CREATE TABLE IF NOT EXISTS social_replies (
    thread_url text PRIMARY KEY,
    reply_url text,
    text text,
    replied_at timestamptz NOT NULL DEFAULT now()
  )`,
  // Chime-ins on posts from accounts Aaron follows. Drafted by the browser run, held until Aaron approves.
  `CREATE TABLE IF NOT EXISTS social_chimeins (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_url text NOT NULL UNIQUE,
    author text,
    post_text text,
    reply_text text NOT NULL,
    link text,
    status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'posted', 'skipped', 'expired')),
    reply_url text,
    created_at timestamptz NOT NULL DEFAULT now(),
    posted_at timestamptz
  )`,
];

/** Posts per scheduled browser run, and the gap the run leaves between them. */
export const POSTS_PER_RUN = 3;

export type Moment = {
  ref: string;
  kind: string;
  priority: number;
  facts: string;
  link: string;
};

/** X counts any link as 23 characters. */
export function xLength(text: string, link: string | null): number {
  return text.length + (link ? 24 : 0);
}

/** House rules for a post before it's queued. Empty = good to go. */
export function postProblems(text: string, link: string | null): string[] {
  const problems: string[] = [];
  if (xLength(text, link) > 280)
    problems.push("over 280 characters with the link");
  if (text.trim().length < 20) problems.push("too short");
  if (/(^|\s)#\w+.*#\w+/.test(text)) problems.push("more than one hashtag");
  if (/@\w+/.test(text))
    problems.push("mentions an account (mentions are sent by hand only)");
  if (/\b(follow (me|us|back)|f4f|follow for follow)\b/i.test(text))
    problems.push("asks for follows");
  if (/https?:\/\//.test(text))
    problems.push("link belongs in the link field, not the text");
  return problems;
}

async function newMoments(
  db: Db,
  origin: string,
  articles: Article[],
): Promise<Moment[]> {
  const moments: Moment[] = [];
  const queued = new Set(
    (
      await db.query<{ ref: string }>(
        "SELECT ref FROM social_posts WHERE created_at > now() - interval '10 days'",
      )
    ).rows.map((r) => r.ref),
  );
  const add = (m: Moment) => {
    if (!queued.has(m.ref)) moments.push(m);
  };

  // Final grades: the receipts.
  for (const row of (
    await db.query<{
      id: string;
      slug: string;
      title: string;
      band: string;
      called: string | null;
      risk: string | null;
    }>(
      `SELECT s.id::text, g.slug, g.title, s.band,
              (SELECT c.band FROM score_snapshots c WHERE c.game_id = g.id AND c.is_official_prediction AND c.created_at::date <= g.release_date
               ORDER BY c.created_at DESC LIMIT 1) AS called,
              (SELECT c.flop_risk::text FROM score_snapshots c WHERE c.game_id = g.id AND c.is_official_prediction AND c.created_at::date <= g.release_date
               ORDER BY c.created_at DESC LIMIT 1) AS risk
       FROM score_snapshots s JOIN games g ON g.id = s.game_id
       WHERE s.kind = 'lock' AND s.created_at > now() - interval '2 days' AND NOT g.is_dlc`,
    )
  ).rows) {
    add({
      ref: `grade:${row.id}`,
      kind: "grade",
      priority: 1,
      link: `${origin}/games/${row.slug}`,
      facts: row.called
        ? `Final grade for ${row.title}: ${row.band}. Before launch we called it ${row.called} (Flop Risk ${row.risk}).`
        : `Final grade for ${row.title}: ${row.band}. We had no call before launch, so it doesn't count toward our record.`,
    });
  }

  // New articles.
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86_400_000)
    .toISOString()
    .slice(0, 10);
  for (const article of articles.filter(
    (a) => a.published === today || a.published === yesterday,
  )) {
    add({
      ref: `article:${article.slug}`,
      kind: "article",
      priority: 1,
      link: `${origin}/articles/${article.slug}`,
      facts: `New article: "${article.title}". ${article.dek} Our verdict: ${article.verdict.label}: ${article.verdict.text}`,
    });
  }

  // Breakouts.
  for (const row of (
    await db.query<{
      id: string;
      slug: string;
      headline: string;
      summary: string | null;
    }>(
      `SELECT e.id::text, g.slug, e.headline, e.summary FROM events e JOIN games g ON g.id = e.game_id
       WHERE e.type = 'breakout' AND e.date >= CURRENT_DATE - 1`,
    )
  ).rows) {
    add({
      ref: `breakout:${row.id}`,
      kind: "breakout",
      priority: 2,
      link: `${origin}/games/${row.slug}`,
      facts: `${row.headline}. ${row.summary ?? ""}`,
    });
  }

  // Calls made before launch (the ones we get graded on).
  for (const row of (
    await db.query<{
      id: string;
      slug: string;
      title: string;
      band: string;
      risk: string;
      release: string | null;
    }>(
      `SELECT s.id::text, g.slug, g.title, s.band, s.flop_risk::text AS risk, g.release_date::text AS release
       FROM score_snapshots s JOIN games g ON g.id = s.game_id
       WHERE s.is_official_prediction AND s.change_note LIKE 'Our call,%' AND s.created_at > now() - interval '2 days'
         AND (g.release_date IS NULL OR s.created_at::date < g.release_date) AND NOT g.is_dlc`,
    )
  ).rows) {
    add({
      ref: `call:${row.id}`,
      kind: "call",
      priority: 2,
      link: `${origin}/games/${row.slug}`,
      facts: `Our official pre-launch call for ${row.title}${row.release ? ` (out ${row.release})` : ""}: ${row.band}, Flop Risk ${row.risk}/100 (lower is safer). This is the number we get graded on.`,
    });
  }

  // Big score moves (5+ points) on games that aren't graded yet.
  for (const row of (
    await db.query<{
      id: string;
      slug: string;
      title: string;
      band: string;
      risk: string;
      previous: string;
      note: string | null;
    }>(
      `WITH ordered AS (
         SELECT s.id, s.game_id, s.flop_risk, s.band, s.change_note, s.created_at,
                lag(s.flop_risk) OVER (PARTITION BY s.game_id ORDER BY s.created_at, s.id) AS previous
         FROM score_snapshots s WHERE s.flop_risk IS NOT NULL
       )
       SELECT o.id::text, g.slug, g.title, o.band, o.flop_risk::text AS risk, o.previous::text, o.change_note AS note
       FROM ordered o JOIN games g ON g.id = o.game_id
       WHERE o.created_at > now() - interval '1 day' AND o.previous IS NOT NULL AND abs(o.flop_risk - o.previous) >= 5
         AND g.phase NOT IN ('locked', 'cancelled') AND NOT g.is_dlc`,
    )
  ).rows) {
    add({
      ref: `move:${row.id}`,
      kind: "move",
      priority: 3,
      link: `${origin}/games/${row.slug}`,
      facts: `${row.title}'s Flop Risk moved from ${Math.round(Number(row.previous))} to ${Math.round(Number(row.risk))} (now ${row.band}). Why: ${(row.note ?? "").slice(0, 300)}`,
    });
  }
  return moments;
}

const VOICE =
  `You write X posts for GGMetric, a site that calls whether video games will flop before they launch and then grades ` +
  `itself in public. The voice is Aaron's (xebosley): a lifelong gamer, direct, confident, a little funny, never corporate. ` +
  `The goal is for people to trust the GGMetric score when deciding whether to buy a game, so every post leads with a ` +
  `concrete number or call and owns the result, wins and misses alike ("We called it. Screenshot this." / "We missed this one.").\n` +
  `Rules: under 230 characters (a link is added after); use only the facts given, never invent numbers, quotes or claims; ` +
  `no links, no @mentions, at most one hashtag; no "follow us"; no emoji spam (one at most); headline-style capitals are not needed.`;

/** Queues posts for new moments. Expires posts that sat unposted for 36 hours. */
export async function runSocialQueue(
  db: Db,
  origin: string,
  articles: Article[],
): Promise<{ queued: number; expired: number; error?: string }> {
  for (const sql of ENSURE_SOCIAL) await db.query(sql);
  const expired =
    (
      await db.query(
        "UPDATE social_posts SET status = 'expired' WHERE status = 'pending' AND created_at < now() - interval '36 hours'",
      )
    ).rowCount ?? 0;
  const moments = (await newMoments(db, origin, articles)).slice(0, 12);
  if (!moments.length) return { queued: 0, expired };
  let queued = 0;
  try {
    const rows =
      (await askForRows<{ i: number; text: string }>({
        prompt: `${VOICE}\n\nWrite one post per moment. Answer with submit_rows (i is the moment number).\n\n${moments.map((m, i) => `${i}. [${m.kind}] ${m.facts}`).join("\n")}`,
        row: {
          type: "object",
          properties: { i: { type: "integer" }, text: { type: "string" } },
          required: ["i", "text"],
        },
      })) ?? [];
    for (const row of rows) {
      const m = moments[row.i];
      const text = typeof row.text === "string" ? row.text.trim() : "";
      if (!m || postProblems(text, m.link).length) continue;
      await db.query(
        `INSERT INTO social_posts (ref, kind, priority, text, link) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (ref) DO NOTHING`,
        [m.ref, m.kind, m.priority, text, m.link],
      );
      queued += 1;
    }
  } catch (error) {
    return {
      queued,
      expired,
      error: error instanceof Error ? error.message : "social queue failed",
    };
  }
  return { queued, expired };
}
