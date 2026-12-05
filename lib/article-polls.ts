import { query } from "@/lib/db";
import { ARTICLES } from "@/content/articles";

const ENSURE = `CREATE TABLE IF NOT EXISTS article_poll_votes (
  poll text NOT NULL,
  option_index integer NOT NULL,
  votes integer NOT NULL DEFAULT 0,
  PRIMARY KEY (poll, option_index)
)`;

/** The poll's options, or null when it isn't a real poll on a published article. */
export function pollOptions(pollId: string): string[] | null {
  for (const article of ARTICLES) {
    for (const block of article.blocks) {
      if (block.type === "poll" && block.id === pollId) return block.options;
    }
  }
  return null;
}

/** Vote counts per option index for the given polls. Empty when the table doesn't exist yet. */
export async function pollCounts(pollIds: string[]): Promise<Record<string, number[]>> {
  const out: Record<string, number[]> = {};
  for (const id of pollIds) out[id] = (pollOptions(id) ?? []).map(() => 0);
  if (pollIds.length === 0) return out;
  try {
    const rows = await query<{ poll: string; option_index: number; votes: number }>(
      "SELECT poll, option_index, votes FROM article_poll_votes WHERE poll = ANY($1::text[])",
      [pollIds],
    );
    for (const row of rows) {
      const list = out[row.poll];
      if (list && row.option_index >= 0 && row.option_index < list.length) list[row.option_index] = Number(row.votes);
    }
  } catch {
    // Table is created on the first vote.
  }
  return out;
}

export async function castVote(pollId: string, optionIndex: number): Promise<number[] | null> {
  const options = pollOptions(pollId);
  if (!options || !Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex >= options.length) return null;
  await query(ENSURE);
  await query(
    `INSERT INTO article_poll_votes (poll, option_index, votes) VALUES ($1, $2, 1)
     ON CONFLICT (poll, option_index) DO UPDATE SET votes = article_poll_votes.votes + 1`,
    [pollId, optionIndex],
  );
  return (await pollCounts([pollId]))[pollId];
}
