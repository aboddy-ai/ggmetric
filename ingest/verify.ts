import { EVENT_TYPES, type Cluster, type EventType } from "./types";

/**
 * Second pass over candidate events before anything is saved.
 * 1. Rule guardrails (always on): drop denials ("isn't delayed"), look-backs ("years ago",
 *    interviews about the past), and features/opinion ("everything we know", rankings).
 * 2. Claude logic check (when ANTHROPIC_API_KEY is set): reads the actual headlines and keeps only
 *    new, factual news of the right type about the right studio or game, correcting the type.
 *    If Claude can't be reached, high-impact events are held as Unconfirmed instead of trusted.
 */

/** Events that can move a Flop Risk and need the most care. */
export const HIGH_IMPACT: ReadonlySet<EventType> = new Set([
  "shutdown",
  "cancellation",
  "revival",
  "layoffs",
  "departure",
  "delay",
  "acquisition",
]);

export type VerifyDrop = {
  headline: string;
  type: string;
  studio: string;
  reason: string;
};
export type VerifySummary = {
  checked: number;
  kept: number;
  retyped: string[];
  dropped: VerifyDrop[];
  claude: "used" | "unavailable" | "error";
  error?: string;
};

const DENIAL =
  /\b(isn'?t|is not|aren'?t|are not|not being|won'?t be|will not be|no plans? to|not|denies|denied|deny|debunks?|shoots? down|false|fake|hoax)\b[^.]{0,30}\b(delay(ed|s)?|cancel(l?ed|s)?|shut(ting)? down|clos(e|ed|ing|ure)|layoffs?|laid off|leav(e|ing)|depart(ed|ing|ure))\b|\b(on track|still on schedule|still coming|not delayed)\b/i;
const LOOKBACK =
  /\b(years? ago|decades? ago|back in (19|20)\d\d|in hindsight|looks? back|looking back|reflects?|reflecting|remembers?|retrospective|history of|anniversary|recalls?|post-?mortem|what went wrong|why .{0,40} (failed|flopped|struggled))\b/i;
const FEATURE =
  /\b(everything we know|what we know|what to expect|explained|tier list|ranked|ranking|best .{0,20} games|worst .{0,20} games|opinion|editorial|hands-on|preview|podcast|quiz|deals?|sale|discount|\d+ things)\b/i;

function headlines(cluster: Cluster): string[] {
  return [
    ...new Set(cluster.sources.map((source) => source.title).filter(Boolean)),
  ].slice(0, 4);
}

export function ruleReason(cluster: Cluster): string | null {
  const text = headlines(cluster).join(" | ");
  if (HIGH_IMPACT.has(cluster.type) && DENIAL.test(text))
    return "denial or 'on track' wording, not the event itself";
  if (HIGH_IMPACT.has(cluster.type) && LOOKBACK.test(text))
    return "looks back at the past, not new news";
  if (
    FEATURE.test(text) &&
    cluster.type !== "reveal" &&
    cluster.type !== "launch"
  )
    return "feature or opinion piece, not a news event";
  return null;
}

type Verdict = {
  i: number;
  keep: boolean;
  type: string | null;
  reason: string;
};

type Candidate = {
  cluster: Cluster;
  studioName: string;
  gameTitle: string | null;
};

/** Items per Claude call. One call for a big backlog ran out of room and returned cut-off JSON. */
export const VERIFY_BATCH = 30;

/** Checks candidates in batches; verdict indexes stay those of the full list. */
async function askClaude(candidates: Candidate[]): Promise<Verdict[] | null> {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  const all: Verdict[] = [];
  for (let start = 0; start < candidates.length; start += VERIFY_BATCH) {
    const part = await askClaudeBatch(
      candidates.slice(start, start + VERIFY_BATCH),
    );
    if (!part) return null;
    for (const verdict of part) all.push({ ...verdict, i: verdict.i + start });
  }
  return all;
}

async function askClaudeBatch(
  candidates: Candidate[],
): Promise<Verdict[] | null> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  const list = candidates
    .map(
      ({ cluster, studioName, gameTitle }, i) =>
        `${i}. proposed type: ${cluster.type}; studio: ${studioName}${gameTitle ? `; game: ${gameTitle}` : ""}\n` +
        headlines(cluster)
          .map((title) => `   - ${title}`)
          .join("\n"),
    )
    .join("\n");
  const prompt =
    `You check news events for a site that tracks video game studios. Each numbered item is a candidate event ` +
    `that keyword matching found, with the headlines it came from. For each, decide if the headlines report NEW, ` +
    `factual news of an event that happened to that studio or game. Reject: denials ("isn't delayed", "on track"), ` +
    `rumors or speculation presented as fact, retrospectives or interviews about the past, opinion, features, ` +
    `previews, deals, and headlines where the studio or game is only mentioned in passing. If it is a real event ` +
    `but the type is wrong, give the right type. Use "cancellation" only when a specific game itself was cancelled ` +
    `(not an event, a pre-order, or a rumor); use "shutdown" when a whole studio closes. ` +
    `Use "revival" only when a game that was cancelled is confirmed back in development (not a rumor or a wish). ` +
    `Allowed types: ${EVENT_TYPES.join(", ")}.\n\n` +
    `Return only a JSON array, one object per item: {"i": number, "keep": boolean, "type": string or null, ` +
    `"reason": short string}. No other text.\n\n${list}`;
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    signal: AbortSignal.timeout(60_000),
    body: JSON.stringify({
      model: process.env.ANTHROPIC_EXTRACTION_MODEL ?? "claude-haiku-5-5",
      max_tokens: 6000,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!response.ok)
    throw new Error(
      `Claude ${response.status}: ${(await response.text()).slice(0, 160)}`,
    );
  const body = (await response.json()) as {
    content?: { type: string; text?: string }[];
    stop_reason?: string;
  };
  const text = body.content?.find((part) => part.type === "text")?.text ?? "";
  const json = text.slice(text.indexOf("["), text.lastIndexOf("]") + 1);
  if (!json)
    throw new Error(
      `Claude returned no JSON array${body.stop_reason === "max_tokens" ? " (ran out of room)" : ""}`,
    );
  return JSON.parse(json) as Verdict[];
}

export async function verifyClusters(
  clusters: Cluster[],
  names: { studios: Map<string, string>; games: Map<string, string> },
): Promise<{ clusters: Cluster[]; summary: VerifySummary }> {
  const summary: VerifySummary = {
    checked: clusters.length,
    kept: 0,
    retyped: [],
    dropped: [],
    claude: "used",
  };
  const survivors: Cluster[] = [];
  for (const cluster of clusters) {
    const reason = ruleReason(cluster);
    if (reason) {
      summary.dropped.push({
        headline: cluster.headline,
        type: cluster.type,
        studio: cluster.studio,
        reason,
      });
      continue;
    }
    survivors.push(cluster);
  }
  if (survivors.length === 0)
    return { clusters: [], summary: { ...summary, kept: 0 } };

  const candidates = survivors.map((cluster) => ({
    cluster,
    studioName: names.studios.get(cluster.studio) ?? cluster.studio,
    gameTitle: cluster.game
      ? (names.games.get(cluster.game) ?? cluster.game)
      : null,
  }));
  let verdicts: Verdict[] | null = null;
  try {
    verdicts = await askClaude(candidates);
    if (!verdicts) summary.claude = "unavailable";
  } catch (error) {
    summary.claude = "error";
    summary.error =
      error instanceof Error ? error.message : "Claude check failed";
  }

  const kept: Cluster[] = [];
  survivors.forEach((cluster, i) => {
    if (!verdicts) {
      // No logic check: never trust a keyword match enough to move a score.
      kept.push(
        HIGH_IMPACT.has(cluster.type)
          ? { ...cluster, status: "unconfirmed" }
          : cluster,
      );
      return;
    }
    const verdict = verdicts.find((row) => row.i === i);
    if (!verdict || !verdict.keep) {
      summary.dropped.push({
        headline: cluster.headline,
        type: cluster.type,
        studio: cluster.studio,
        reason: verdict
          ? `Claude: ${verdict.reason}`
          : "Claude gave no verdict",
      });
      return;
    }
    const type = (EVENT_TYPES as readonly string[]).includes(verdict.type ?? "")
      ? (verdict.type as EventType)
      : cluster.type;
    if ((type === "cancellation" || type === "revival") && !cluster.game) {
      summary.dropped.push({
        headline: cluster.headline,
        type,
        studio: cluster.studio,
        reason: `${type} that names no tracked game`,
      });
      return;
    }
    if (type !== cluster.type)
      summary.retyped.push(
        `${cluster.headline.slice(0, 60)}: ${cluster.type} → ${type}`,
      );
    kept.push({
      ...cluster,
      type,
      game: type === "shutdown" ? null : cluster.game,
    });
  });
  summary.kept = kept.length;
  return { clusters: kept, summary };
}
