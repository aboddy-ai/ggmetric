import type { QueryResult, QueryResultRow } from "pg";
import { siteOrigin } from "../lib/search";

type Db = {
  query: <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<QueryResult<T>>;
};

const ENSURE = `CREATE TABLE IF NOT EXISTS discord_posts (
  snapshot_id uuid PRIMARY KEY,
  posted_at timestamptz NOT NULL DEFAULT now()
)`;

type Row = {
  id: string;
  slug: string;
  title: string;
  kind: string;
  flop_risk: string | null;
  band: string | null;
  success_score: string | null;
  previous: string | null;
  change_note: string | null;
  day: string;
  nth: number;
};

/** One line per score entry, the way it reads in a channel. */
export function discordLine(row: Row, origin: string): string {
  const key = row.nth === 1 ? row.day : `${row.day}-${row.nth}`;
  const link = `${origin}/games/${row.slug}/snapshots/${key}`;
  const risk = row.flop_risk == null ? null : Math.round(Number(row.flop_risk));
  const prev = row.previous == null ? null : Math.round(Number(row.previous));
  let what: string;
  if (row.kind === "lock") what = `closed as **${row.band ?? "graded"}**${row.success_score ? ` (Success Score ${Number(row.success_score).toFixed(1)})` : ""}`;
  else if (row.kind === "launch") what = `launch-day call: Flop Risk **${risk}** (${row.band})`;
  else if (row.change_note?.startsWith("Our call,")) what = `our call is locked in: **${row.band}**, Flop Risk ${risk}`;
  else if (prev == null) what = `starting Flop Risk **${risk}** (${row.band})`;
  else what = `Flop Risk ${prev} → **${risk}** (${row.band})`;
  const why = row.change_note ? ` — ${row.change_note.replace(/\s+/g, " ").slice(0, 180)}` : "";
  return `**${row.title}**: ${what}${why}\n<${link}>`;
}

/**
 * Posts new score entries to a Discord channel through a webhook (DISCORD_WEBHOOK_URL). Calls, moves of 3+ points,
 * launch-day calls, and locks are posted; each entry is posted once. Without the webhook set, this does nothing.
 */
export async function postToDiscord(db: Db): Promise<number> {
  const webhook = process.env.DISCORD_WEBHOOK_URL;
  if (!webhook) return 0;
  await db.query(ENSURE);
  const rows = (
    await db.query<Row>(
      `WITH ordered AS (
         SELECT s.id, g.slug, g.title, s.kind, s.flop_risk::text, s.band, s.success_score::text, s.change_note, s.created_at,
                to_char(s.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day,
                row_number() OVER (PARTITION BY g.id, (s.created_at AT TIME ZONE 'UTC')::date ORDER BY s.created_at, s.id)::int AS nth,
                (lag(s.flop_risk) OVER (PARTITION BY g.id ORDER BY s.created_at, s.id))::text AS previous
         FROM score_snapshots s JOIN games g ON g.id = s.game_id
       )
       SELECT o.id, o.slug, o.title, o.kind, o.flop_risk, o.band, o.success_score, o.previous, o.change_note, o.day, o.nth
       FROM ordered o
       WHERE o.created_at > now() - interval '7 days'
         AND NOT EXISTS (SELECT 1 FROM discord_posts p WHERE p.snapshot_id = o.id)
         AND (o.kind IN ('lock', 'launch') OR o.previous IS NULL OR abs(o.flop_risk::numeric - o.previous::numeric) >= 3)
       ORDER BY o.created_at
       LIMIT 20`,
    )
  ).rows;
  if (!rows.length) return 0;
  const origin = siteOrigin();
  const lines = rows.map((row) => discordLine(row, origin));
  // Discord caps a message at 2,000 characters.
  const messages: string[] = [];
  for (const line of lines) {
    const last = messages.at(-1);
    if (last && last.length + line.length + 2 <= 1900) messages[messages.length - 1] = `${last}\n\n${line}`;
    else messages.push(line);
  }
  for (const content of messages) {
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username: "GGMetric", content, allowed_mentions: { parse: [] } }),
    });
    if (!response.ok) throw new Error(`Discord ${response.status}`);
  }
  for (const row of rows) {
    await db.query("INSERT INTO discord_posts (snapshot_id) VALUES ($1) ON CONFLICT DO NOTHING", [row.id]);
  }
  return rows.length;
}
