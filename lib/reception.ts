import {
  bandFromSuccess,
  GRADE_60_FROM,
  LOCK_AFTER_DAYS,
  OLD_LOCK_AFTER_DAYS,
  SUCCESS_WEIGHTS,
  type Band,
} from "./scoring";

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

/**
 * Days before release when our first dated call is saved. The call keeps following the score until launch day, when
 * it locks (a launch-day call); that launch-day number is the one we're graded on.
 */
export const CALL_LEAD_DAYS = 90;
/** Fewest IGDB player ratings before we show them. */
export const MIN_PLAYER_RATINGS = 10;
/** Fewest Steam reviews before the % positive counts toward a grade (shown either way). */
export const MIN_STEAM_REVIEWS = 500;
/** Fewest IGDB player ratings before they count toward a grade. */
export const MIN_GRADE_RATINGS = 50;
/** Fewest critic reviews before a critic average counts toward a grade. */
export const MIN_CRITIC_REVIEWS = 10;

export const BAND_MEANING: Record<Band, string> = {
  Hit: "Loved, sells, keeps players",
  Solid: "Good, does well",
  Mixed: "Divisive or underwhelming",
  Flop: "Misses badly",
};

export function addDaysIso(date: string, days: number): string {
  return new Date(Date.parse(date.slice(0, 10)) + days * DAY)
    .toISOString()
    .slice(0, 10);
}

/**
 * How many days after release a game is graded. Games that reached day 90 before the switch to 60 days
 * (GRADE_60_FROM) kept their 90-day grade; everything else is graded at 60.
 */
export function lockDaysFor(release: string | null): number {
  if (release && addDaysIso(release, OLD_LOCK_AFTER_DAYS) < GRADE_60_FROM) return OLD_LOCK_AFTER_DAYS;
  return LOCK_AFTER_DAYS;
}

/** The day a game's final grade is due. Games between day 60 and 90 at the switch are due on the switch day. */
export function lockDateFor(release: string | null): string | null {
  if (!release) return null;
  const days = lockDaysFor(release);
  const due = addDaysIso(release, days);
  return days === LOCK_AFTER_DAYS && due < GRADE_60_FROM ? GRADE_60_FROM : due;
}

/**
 * The day the final score actually posts. Updates run every third day of the month (the 1st, 4th, 7th, ... 31st,
 * 09:00 UTC), so a game is graded at the first run on or after its 60-day mark: up to two days late, never early.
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
  const released =
    input.phase === "post_launch" ||
    (input.release != null && input.release.slice(0, 10) <= input.today);
  return released ? "landing" : "upcoming";
}

export type ReceptionInput = {
  critic: {
    value: number;
    count?: number | null;
    outlet?: string | null;
  } | null;
  /** Steam % positive and how many reviews it comes from (null count: not known yet). */
  steam: { pct: number; count?: number | null } | null;
  players: { value: number; count: number } | null;
  /** Highest Steam concurrent players seen since launch. */
  steamPeak?: number | null;
  /** The game or its studio is shutting down (servers off, closure, refunds) since launch. */
  ended?: { label: string } | null;
  /** False for console-only games: no Steam player count will ever exist. Default true. */
  onSteam?: boolean;
  /** Copies sold (or players, for free games) as announced by the publisher, with where it's from. */
  sold?: { units: number; label?: string | null } | null;
  /**
   * The Steam peak this studio's earlier games usually reach at launch (the median of their peaks). The player
   * count is judged against it as well as against the flat scale, so a big studio's game is held to a big studio's
   * numbers. Same rule for every studio; null when the studio has no earlier Steam launches on file.
   */
  expectedPeak?: { value: number; games: number } | null;
};

export type EarlyRead = {
  score: number | null;
  /** Null: not enough evidence to call it yet (see `missing`). */
  band: Band | null;
  /** What the early read is built from, in plain words. */
  basis: string;
  critics: number | null;
  players: number | null;
  playersFrom: "Steam" | "IGDB" | null;
  /** What's still needed before we call it, in plain words. */
  missing: string[];
  /** The five Success Score measures and where each stands. */
  measures: Measure[];
  /** Share of the final grade's weight the early read is built on (0-1). */
  coverage: number;
};

export type MeasureState = "in" | "thin" | "later" | "missing";
export type Measure = {
  key:
    | "critic_reception"
    | "owner_reviews"
    | "commercial_performance"
    | "player_retention"
    | "studio_aftermath";
  label: string;
  weight: number;
  /** 0-100 when it counts toward the read. */
  value: number | null;
  /** Where it comes from, or why it isn't in. */
  note: string;
  state: MeasureState;
};

/** A call needs this much of the grade's weight measured, including one measure that isn't a review. */
export const MIN_COVERAGE = 0.5;

/**
 * How many people are actually playing, from the Steam peak, on the Success Score's 0-100 scale.
 * Reviews say whether players like it; this says whether there are any players.
 */
export function engagementScore(peak: number): number {
  if (peak >= 100_000) return 95;
  if (peak >= 25_000) return 85;
  if (peak >= 5_000) return 70;
  if (peak >= 1_000) return 50;
  if (peak >= 250) return 30;
  return 15;
}

/** The player count against what the studio's earlier games drew: 2x or better is 95, half is 70, a tenth is 30. */
export function expectationScore(peak: number, expected: number): number {
  const ratio = peak / expected;
  if (ratio >= 2) return 95;
  if (ratio >= 1) return 85;
  if (ratio >= 0.5) return 70;
  if (ratio >= 0.25) return 50;
  if (ratio >= 0.1) return 30;
  return 15;
}

/** Players measure: the flat scale, averaged with the studio's own track record when there is one. */
export function playersScore(
  peak: number,
  expected?: { value: number } | null,
): number {
  const flat = engagementScore(peak);
  if (!expected || expected.value <= 0) return flat;
  return Math.round((flat + expectationScore(peak, expected.value)) / 2);
}

/** Publisher-announced copies sold (or players), on the same 0-100 scale as the Steam peak. */
export function salesScore(units: number): number {
  if (units >= 10_000_000) return 95;
  if (units >= 3_000_000) return 85;
  if (units >= 1_000_000) return 70;
  if (units >= 300_000) return 50;
  if (units >= 100_000) return 30;
  return 15;
}

/** Highest early read a game can get from reviews alone (not on Steam, no sales yet): the top of Solid. */
export const REVIEWS_ONLY_CAP = 79;

const BAND_FLOOR: Record<Band, number> = {
  Hit: 80,
  Solid: 60,
  Mixed: 40,
  Flop: 0,
};

/**
 * The early read, measured, never from reviews alone:
 *  - A shutdown since launch (servers off, studio closed) is a Flop, whatever the reviews say.
 *  - Reviews only count from a real sample (500+ Steam reviews, 10+ critics, or 50+ player ratings).
 *  - A Hit needs player numbers too. Reviews from a few hundred players can't call a Hit.
 *  - The read can't sit more than one band above what the player numbers say.
 *  - Player numbers are the Steam peak, or publisher-announced sales when there's no Steam peak.
 *  - Console-only games (never on Steam) with no sales figures yet are read from reviews alone, capped at Solid:
 *    reviews can't call a Hit by themselves.
 * Studio aftermath joins at the final grade, so this can move.
 */
export function earlyRead(input: ReceptionInput): EarlyRead | null {
  const criticOk =
    input.critic != null &&
    (input.critic.count == null || input.critic.count >= MIN_CRITIC_REVIEWS);
  const critics = input.critic
    ? Math.min(100, Math.max(0, input.critic.value))
    : null;
  let players: number | null = null;
  let playersFrom: EarlyRead["playersFrom"] = null;
  let playersOk = false;
  let playersNote = "No player reviews yet";
  if (input.steam) {
    players = input.steam.pct;
    playersFrom = "Steam";
    playersOk = (input.steam.count ?? 0) >= MIN_STEAM_REVIEWS;
    playersNote =
      input.steam.count == null
        ? "Steam reviews, % positive"
        : `Steam, ${input.steam.count.toLocaleString("en-US")} reviews${playersOk ? "" : ` (need ${MIN_STEAM_REVIEWS})`}`;
  } else if (input.players && input.players.count >= MIN_PLAYER_RATINGS) {
    players = Math.round(input.players.value);
    playersFrom = "IGDB";
    playersOk = input.players.count >= MIN_GRADE_RATINGS;
    playersNote = `IGDB, ${input.players.count} player ratings${playersOk ? "" : ` (need ${MIN_GRADE_RATINGS})`}`;
  }
  const peak = input.steamPeak ?? null;
  const sold = input.sold && input.sold.units > 0 ? input.sold : null;
  const onSteam = input.onSteam !== false;
  if (
    !input.ended &&
    critics == null &&
    players == null &&
    peak == null &&
    !sold
  )
    return null;

  const W = SUCCESS_WEIGHTS;
  const measures: Measure[] = [
    {
      key: "critic_reception",
      label: "Critics",
      weight: W.critic_reception,
      value: criticOk ? critics : null,
      note: input.critic
        ? `${input.critic.outlet ?? "Critic average"}${input.critic.count != null ? `, ${input.critic.count} reviews` : ""}${criticOk ? "" : ` (need ${MIN_CRITIC_REVIEWS})`}`
        : "No critic score yet",
      state: criticOk ? "in" : input.critic ? "thin" : "missing",
    },
    {
      key: "owner_reviews",
      label: "Player reviews",
      weight: W.owner_reviews,
      value: playersOk ? players : null,
      note: playersNote,
      state: playersOk ? "in" : players != null ? "thin" : "missing",
    },
    {
      key: "commercial_performance",
      label: "Sales",
      weight: W.commercial_performance,
      value: sold ? salesScore(sold.units) : null,
      note: sold
        ? `${sold.units.toLocaleString("en-US")} sold${sold.label ? ` (${sold.label})` : ""}`
        : "No sales figures yet; checked again at the final grade",
      state: sold ? "in" : "later",
    },
    {
      key: "player_retention",
      label: "Players",
      weight: W.player_retention,
      value: peak != null ? playersScore(peak, input.expectedPeak) : null,
      note:
        peak != null
          ? `Steam peak ${peak.toLocaleString("en-US")} at once${
              input.expectedPeak
                ? `; the studio's earlier games usually hit about ${input.expectedPeak.value.toLocaleString("en-US")}`
                : ""
            }`
          : onSteam
            ? "No player count yet"
            : "Not on Steam; console player counts aren't public",
      state: peak != null ? "in" : "missing",
    },
    {
      key: "studio_aftermath",
      label: "Studio aftermath",
      weight: W.studio_aftermath,
      value: input.ended ? 0 : null,
      note: input.ended
        ? input.ended.label
        : "What happens to the studio counts at the final grade",
      state: input.ended ? "in" : "later",
    },
  ];
  const coverage =
    Math.round(
      measures
        .filter((m) => m.state === "in")
        .reduce((sum, m) => sum + m.weight, 0) * 100,
    ) / 100;

  if (input.ended) {
    return {
      score: 10,
      band: "Flop",
      basis: input.ended.label,
      critics,
      players,
      playersFrom,
      missing: [],
      measures,
      coverage,
    };
  }

  const missing: string[] = [];
  const reviewsOk = criticOk || playersOk;
  const reach = peak != null || sold != null;
  if (!reviewsOk) {
    if (input.steam && !playersOk) {
      missing.push(
        input.steam.count == null
          ? `${MIN_STEAM_REVIEWS}+ Steam reviews`
          : `${MIN_STEAM_REVIEWS}+ Steam reviews (${input.steam.count.toLocaleString("en-US")} so far)`,
      );
    } else {
      missing.push("enough reviews");
    }
  }
  const wc = criticOk ? W.critic_reception : 0;
  const wp = playersOk ? W.owner_reviews : 0;
  const reception = reviewsOk
    ? ((criticOk ? critics! : 0) * wc + (playersOk ? players! : 0) * wp) /
      (wc + wp)
    : 0;
  const reviewWords =
    criticOk && playersOk
      ? "critic and player reviews"
      : criticOk
        ? "critic reviews"
        : "player reviews";

  // Console-only, no sales figures yet: reviews alone, never above Solid.
  if (reviewsOk && !reach && !onSteam) {
    const full = Math.round(reception);
    const score = Math.min(full, REVIEWS_ONLY_CAP);
    return {
      score,
      band: bandFromSuccess(score),
      basis: `${reviewWords} (not on Steam, so it can't go above Solid until sales numbers are in)`,
      critics,
      players,
      playersFrom,
      missing: ["sales numbers"],
      measures,
      coverage,
    };
  }

  if (!reach) missing.push(onSteam ? "player numbers" : "sales numbers");
  // A call needs half the grade's weight measured, and at least one measure that isn't a review.
  if (!reviewsOk || !reach || coverage < MIN_COVERAGE) {
    if (reviewsOk && reach && coverage < MIN_COVERAGE)
      missing.push(
        `more of the grade measured (${Math.round(coverage * 100)}% so far, need ${MIN_COVERAGE * 100}%)`,
      );
    return {
      score: null,
      band: null,
      basis: "not enough data yet",
      critics,
      players,
      playersFrom,
      missing,
      measures,
      coverage,
    };
  }

  const engagement = Math.max(
    peak != null ? playersScore(peak, input.expectedPeak) : 0,
    sold ? salesScore(sold.units) : 0,
  );
  const ceiling =
    BAND_ORDER[
      Math.max(0, BAND_ORDER.indexOf(bandFromSuccess(engagement)) - 1)
    ];
  const blended = Math.round(reception * 0.6 + engagement * 0.4);
  const capAt =
    ceiling === "Hit"
      ? 100
      : BAND_FLOOR[BAND_ORDER[BAND_ORDER.indexOf(ceiling) - 1]] - 1;
  const score = Math.min(blended, capAt);
  const capped = score < blended;
  const reachWords = [
    peak != null ? `a Steam peak of ${peak.toLocaleString("en-US")}` : null,
    sold ? `${sold.units.toLocaleString("en-US")} sold` : null,
  ]
    .filter(Boolean)
    .join(" and ");
  return {
    score,
    band: bandFromSuccess(score),
    basis: `${reviewWords} and ${reachWords}${capped ? `, held down by the ${peak != null ? "player count" : "sales"}` : ""}`,
    critics,
    players,
    playersFrom,
    missing,
    measures,
    coverage,
  };
}

/** Positive: landed better than called. Negative: landed worse. */
export function bandShift(
  called: string | null,
  landed: string | null,
): number | null {
  const c = BAND_ORDER.indexOf(called as Band);
  const l = BAND_ORDER.indexOf(landed as Band);
  if (c < 0 || l < 0) return null;
  return c - l;
}

/** "Right on", "One band better than we called", "Two bands worse than we called". */
export function shiftLabel(
  called: string | null,
  landed: string | null,
  who = "we",
): string | null {
  const shift = bandShift(called, landed);
  if (shift == null) return null;
  if (shift === 0) return "Right on";
  const n = Math.abs(shift);
  const count = n === 1 ? "One band" : n === 2 ? "Two bands" : "Three bands";
  if (who === "hindsight") return `${count} ${shift > 0 ? "better" : "worse"} than our hindsight score`;
  return `${count} ${shift > 0 ? "better" : "worse"} than ${who} called`;
}

/** Critic score and player score far apart, like Metacritic's 99 vs 6.0. */
export function splitNote(
  critics: number | null,
  players: number | null,
): string | null {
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
  call: {
    band: string | null;
    flopRisk: number | null;
    dateLabel: string | null;
    /** Saved after release: a hindsight score, not a call. */
    hindsight?: boolean;
  } | null;
  current: { band: string | null; flopRisk: number | null } | null;
  read: EarlyRead | null;
  outcome: string | null;
  releaseLabel: string | null;
  /** Landing: the date the grade locks. Upcoming: the date our call is made. */
  keyDate: string | null;
}): string {
  const t = input.title;
  const call = input.call?.band
    ? input.call.hindsight
      ? `We had no call before launch; scored in hindsight${input.call.dateLabel ? ` on ${input.call.dateLabel}` : ""}, it rates ${articleBand(input.call.band)} (Flop Risk ${input.call.flopRisk}, where lower is safer)`
      : `${input.call.dateLabel ? `On ${input.call.dateLabel} we` : "We"} called it ${articleBand(input.call.band)} (Flop Risk ${input.call.flopRisk}, where lower is safer)`
    : null;
  if (input.stage === "final") {
    const verdict = shiftLabel(input.call?.band ?? null, input.outcome, input.call?.hindsight ? "hindsight" : "we");
    return `${t} is graded: ${articleBand(input.outcome ?? "")}. ${call ? `${call}. ` : "We had no call on file before launch. "}${verdict ? `${verdict}.` : ""}`.trim();
  }
  if (input.stage === "landing") {
    const out = input.releaseLabel
      ? `${t} came out ${input.releaseLabel}.`
      : `${t} is out.`;
    const read = input.read?.band
      ? ` So far it's landing as ${articleBand(input.read.band)}, from ${input.read.basis}.`
      : input.read?.missing.length
        ? ` Too early to call: we need ${input.read.missing.join(" and ")} before we grade it.`
        : " No reviews or player numbers are in yet.";
    return `${out}${call ? ` ${call}.` : " We didn't make a call before launch."}${read}${input.keyDate ? ` We grade it for good on ${input.keyDate}.` : ""}`;
  }
  if (input.stage === "upcoming") {
    // Before launch there is one number: our call is the current score, and it moves with confirmed news.
    if (!input.current?.band) return `${t} isn't scored yet.`;
    return `Our call: ${t} is ${articleBand(input.current.band)}, with a Flop Risk of ${input.current.flopRisk} out of 100 (lower is safer). It moves with confirmed news until launch day, then it locks and that's the number we're graded on.`;
  }
  return `${t} is cancelled.`;
}

function articleBand(band: string): string {
  return band ? `a ${band}` : "unscored";
}
