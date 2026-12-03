import { isBigMove } from "../lib/guardrails";
import {
  bandFromFlopRisk,
  capSignalUpdate,
  caseFileWeightsFor,
  CURRENT_WEIGHT_VERSION,
  clampSignal,
  flopRisk,
  JUDGMENT_SIGNALS,
  type SignalValues,
} from "../lib/scoring";
import type { JudgmentProposal } from "./credentials";
import type { Cluster } from "./types";

/**
 * Objective deltas are added to the stored baseline, not invented as a new 0–10.
 * Delay +1 Dev Turmoil, restart +2, engine switch +1, confirmed layoff +1.
 * A confirmed creative-lead departure adds 10 / tracked leads to Veteran Exodus, kept to one decimal.
 * An acquisition is an ownership change and adds 0 to Publisher Interference.
 * Judgment moves are capped at 2. Public Sentiment is never filled in.
 * A value the case file already scored is carried forward and not replaced.
 */
export function applySignals(input: {
  previous: SignalValues;
  events: Cluster[];
  gameSlug: string | null;
  phase: string;
  roster: number;
  proposal: JudgmentProposal | null;
}): { values: SignalValues; notes: string[] } {
  const storedSentiment = input.previous.public_sentiment;
  const values: SignalValues = { ...input.previous };
  if (storedSentiment === undefined) delete values.public_sentiment;
  const notes: string[] = [];
  if (input.phase === "locked" || !input.gameSlug) {
    notes.push("Locked games are not re-scored.");
    return { values, notes };
  }

  const applicable = input.events.filter(
    (event) => event.game === input.gameSlug && event.status === "confirmed" && !event.leak,
  );
  let turmoil = 0;
  let departures = 0;
  for (const event of applicable) {
    if (event.namesPeople && event.status !== "confirmed") continue;
    if (event.type === "delay") turmoil += 1;
    if (event.type === "restart") turmoil += 2;
    if (event.type === "engine") turmoil += 1;
    if (event.type === "layoffs") turmoil += 1;
    if (event.type === "departure" && event.leadDeparture) departures += 1;
  }

  const previousTurmoil = values.dev_turmoil ?? 0;
  if (turmoil > 0) {
    values.dev_turmoil = clampSignal(previousTurmoil + turmoil);
    notes.push(
      `Dev Turmoil moved from ${previousTurmoil} to ${values.dev_turmoil} by formula (delay +1, restart +2, engine switch +1, confirmed layoff +1).`,
    );
  } else {
    notes.push("Dev Turmoil stayed at the stored baseline. No confirmed delay, restart, engine switch, or layoff applied.");
  }

  const previousExodus = values.veteran_exodus ?? 0;
  if (departures > 0) {
    const step = 10 / Math.max(input.roster, 1);
    values.veteran_exodus = clampSignal(Math.round((previousExodus + step * departures) * 10) / 10);
    notes.push(
      `Veteran Exodus moved from ${previousExodus} to ${values.veteran_exodus}: ${departures} confirmed creative-lead departure(s), 10 / ${Math.max(input.roster, 1)} tracked leads.`,
    );
  } else {
    notes.push("Veteran Exodus stayed at the stored baseline. No confirmed creative-lead departure applied.");
  }

  notes.push("Publisher Interference is unchanged. Ownership alone adds nothing, and no mandate flip was confirmed.");

  for (const signal of JUDGMENT_SIGNALS) {
    const proposed = input.proposal?.[signal as keyof JudgmentProposal];
    const previous = values[signal];
    if (proposed === undefined || previous === undefined) {
      notes.push(`${signal} stayed at the stored value. No judgment proposal was applied.`);
      continue;
    }
    const next = capSignalUpdate(signal, previous, proposed, 2);
    values[signal] = next;
    notes.push(`${signal} proposal ${proposed} was capped at 2 points, from ${previous} to ${next}.`);
  }

  if (storedSentiment === undefined) {
    notes.push("Public Sentiment stays unscored. The case file has no value, and this sweep does not fill one in.");
  } else {
    values.public_sentiment = storedSentiment;
    notes.push(
      `Public Sentiment stayed at ${storedSentiment}. This sweep does not replace a measured value.`,
    );
  }
  return { values, notes };
}

export function planScore(input: {
  previous: SignalValues;
  previousRisk: number;
  events: Cluster[];
  gameSlug: string;
  phase: string;
  roster: number;
  proposal: JudgmentProposal | null;
  since: string;
  until: string;
}): {
  flopRisk: number;
  band: string;
  values: SignalValues;
  changeNote: string;
  bigMove: boolean;
  moved: boolean;
  kind: "trigger" | "scheduled";
  versionId: string;
} | null {
  if (input.phase === "locked") return null;
  const { values, notes } = applySignals(input);
  if (input.previous.public_sentiment === undefined && values.public_sentiment !== undefined) {
    throw new Error("Public Sentiment must stay unscored when the case file has no value");
  }
  const picked = caseFileWeightsFor(values);
  const weights = picked.weights;
  // News-driven updates are filed under the current version (same weights as v1, 90-day lock).
  const versionId = picked.versionId === "v1" ? CURRENT_WEIGHT_VERSION : picked.versionId;
  const risk = flopRisk(values, weights);
  if (risk === null) throw new Error("stored weights could not score the sweep");
  const bigMove = isBigMove(input.previousRisk, risk);
  const moved = risk !== input.previousRisk;
  const counts = countTypes(input.events.filter((event) => event.game === input.gameSlug));
  const changeNote = [
    `News sweep ${input.since} to ${input.until}.`,
    `Weight version ${versionId}. Flop Risk ${moved ? `moved from ${input.previousRisk} to ${risk}` : `remains ${risk}`}.`,
    ...notes,
    bigMove ? "Big Move." : "Not a Big Move.",
    counts ? `Game events in the sweep: ${counts}.` : "No matched game events in the sweep.",
  ].join(" ");
  return {
    flopRisk: risk,
    band: bandFromFlopRisk(risk),
    values,
    changeNote,
    bigMove,
    moved,
    kind: moved ? "trigger" : "scheduled",
    versionId,
  };
}

function countTypes(events: Cluster[]): string {
  const counts = new Map<string, number>();
  for (const event of events) counts.set(event.type, (counts.get(event.type) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([type, count]) => `${count} ${type}`)
    .join(", ");
}
