import { bandFromSuccess, LOCK_AFTER_DAYS, SUCCESS_WEIGHTS, type Band } from "./scoring";

/**
 * One story for every game page, in three stages:
 *  - upcoming: our call (and the crowd's) before launch
 *  - landing:  out now; an early read from reviews sits next to our call until the grade locks
 *  - final:    graded; the result sits next to the call
 * Every result is a band word (Hit, Solid, Mixed, Flop) so the call and the result read the same way.
 */
export type Stage = "upcoming" | "landing" | "final" | "cancelled";

const DAY = 86_400_000;
const BAND_ORDER: Band[] = ["Hit", "Solid", "Mixed", "Flop"];

/** Days before release when our call is made and dated. */
export const CALL_LEAD_DAYS = 90;
/** Fewest IGDB player ratings before we show them. */
export const MIN_PLAYER_RATINGS = 10;

export const BAND_MEANING: Record<Band, string> = {
  Hit: "Loved, sells, keeps players",
  Solid: "Good, does well",
  Mixed: "Divisive or underwhelming",
  Flop: "Misses badly",
};

export function addDaysIso(date: string, days: number): string {
  return new Date(Date.parse(date.slice(0, 10)) + days * DAY).toISOString().slice(0, 10);
}

export function lockDateFor(release: string | null): string | null {
  return release ? addDaysIso(release, LOCK_AFTER_DAYS) : null;
}

/**
 * The day the final score actually posts. Updates run every third day of the month (the 1st, 4th, 7th, ... 31st,
 * 09:00 UTC), so a game is graded at the first run on or after its 90-day mark: up to two days late, never early.
 */
export function gradeRunDate(release: string | null): string | null {
  const due = lockDateFor(release);
  if (!due) return null;
  let day = due;
  while ((Number(day.slice(8, 10)) - 1) % 3 !== 0) day = addDaysIso(day, 1);
  return day;
}

export function callDateFor(release: string | null): string | null {
  return release ? addDaysIso(release, -CALL_LEAD_DAYS) : null;
}

export function stageFor(input: {
  phase: string;
  release: string | null;
  today: string;
  locked: boolean;
}): Stage {
  if (input.phase === "cancelled") return "cancelled";
  if (input.locked || input.phase === "locked") return "final";
  const released = input.phase === "post_launch" || (input.release != null && input.release.slice(0, 10) <= input.today);
  return released ? "landing" : "upcoming";
}

export type ReceptionInput = {
  critic: { value: number; count?: number | null; outlet?: string | null } | null;
  steam: { pct: number } | null;
  players: { value: number; count: number } | null;
};

export type EarlyRead = {
  score: number;
  band: Band;
  /** What the early read is built from, in plain words. */
  basis: string;
  critics: number | null;
  players: number | null;
  playersFrom: "Steam" | "IGDB" | null;
};

/**
 * The early read: the Success Score's reception parts only (critics and players), re-weighted.
 * Sales and studio aftermath join at the final grade, so this can move.
 */
export function earlyRead(input: ReceptionInput): EarlyRead | null {
  const critics = input.critic ? Math.min(100, Math.max(0, input.critic.value)) : null;
  let players: number | null = null;
  let playersFrom: EarlyRead["playersFrom"] = null;
  if (input.steam) {
    players = input.steam.pct;
    playersFrom = "Steam";
  } else if (input.players && input.players.count >= MIN_PLAYER_RATINGS) {
    players = Math.round(input.players.value);
    playersFrom = "IGDB";
  }
  if (critics == null && players == null) return null;
  const wc = critics == null ? 0 : SUCCESS_WEIGHTS.critic_reception;
  const wp = players == null ? 0 : SUCCESS_WEIGHTS.owner_reviews;
  const score = Math.round(((critics ?? 0) * wc + (players ?? 0) * wp) / (wc + wp));
  const basis =
    critics != null && players != null ? "critic and player reviews" : critics != null ? "critic reviews only" : "player reviews only";
  return { score, band: bandFromSuccess(score), basis, critics, players, playersFrom };
}

/** Positive: landed better than called. Negative: landed worse. */
export function bandShift(called: string | null, landed: string | null): number | null {
  const c = BAND_ORDER.indexOf(called as Band);
  const l = BAND_ORDER.indexOf(landed as Band);
  if (c < 0 || l < 0) return null;
  return c - l;
}

/** "Right on", "One band better than we called", "Two bands worse than we called". */
export function shiftLabel(called: string | null, landed: string | null, who = "we"): string | null {
  const shift = bandShift(called, landed);
  if (shift == null) return null;
  if (shift === 0) return "Right on";
  const n = Math.abs(shift);
  const count = n === 1 ? "One band" : n === 2 ? "Two bands" : "Three bands";
  return `${count} ${shift > 0 ? "better" : "worse"} than ${who} called`;
}

/** Critic score and player score far apart, like Metacritic's 99 vs 6.0. */
export function splitNote(critics: number | null, players: number | null): string | null {
  if (critics == null || players == null) return null;
  const gap = critics - players;
  if (Math.abs(gap) < 15) return null;
  return gap > 0
    ? `Critics like it a lot more than players do (${Math.round(critics)} vs ${Math.round(players)}).`
    : `Players like it a lot more than critics do (${Math.round(players)} vs ${Math.round(critics)}).`;
}

/** Plain one-paragraph answer at the top of every game page. */
export function stageAnswer(input: {
  title: string;
  stage: Stage;
  call: { band: string | null; flopRisk: number | null; dateLabel: string | null } | null;
  current: { band: string | null; flopRisk: number | null } | null;
  read: EarlyRead | null;
  outcome: string | null;
  releaseLabel: string | null;
  /** Landing: the date the grade locks. Upcoming: the date our call is made. */
  keyDate: string | null;
}): string {
  const t = input.title;
  const call = input.call?.band
    ? `${input.call.dateLabel ? `On ${input.call.dateLabel} we` : "We"} called it ${articleBand(input.call.band)} (Flop Risk ${input.call.flopRisk}, where lower is safer)`
    : null;
  if (input.stage === "final") {
    const verdict = shiftLabel(input.call?.band ?? null, input.outcome);
    return `${t} is graded: ${articleBand(input.outcome ?? "")}. ${call ? `${call}. ` : "We had no call on file before launch. "}${verdict ? `${verdict}.` : ""}`.trim();
  }
  if (input.stage === "landing") {
    const out = input.releaseLabel ? `${t} came out ${input.releaseLabel}.` : `${t} is out.`;
    const read = input.read
      ? ` So far it's landing as ${articleBand(input.read.band)}, from ${input.read.basis}.`
      : " Reviews aren't in yet.";
    return `${out}${call ? ` ${call}.` : " We didn't make a call before launch."}${read}${input.keyDate ? ` We grade it for good on ${input.keyDate}.` : ""}`;
  }
  if (input.stage === "upcoming") {
    if (!input.current?.band) return `${t} isn't scored yet.`;
    const now = `We currently rate ${t} ${articleBand(input.current.band)}, with a Flop Risk of ${input.current.flopRisk} out of 100 (lower is safer).`;
    if (call && input.call?.band === input.current.band && input.call?.flopRisk === input.current.flopRisk) {
      return `${call}. That's the call we're graded on.`;
    }
    if (call) return `${now} ${call}, and that's the call we're graded on.`;
    return input.keyDate
      ? `${now} We lock in our call on ${input.keyDate}, ${CALL_LEAD_DAYS} days before launch.`
      : `${now} We lock in a dated call ${CALL_LEAD_DAYS} days before launch.`;
  }
  return `${t} is cancelled.`;
}

function articleBand(band: string): string {
  return band ? `a ${band}` : "unscored";
}
