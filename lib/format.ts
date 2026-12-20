const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/**
 * Final Flop Score: the points a graded game fell short of a perfect 100. Same direction as Flop Risk (lower is
 * better), so the call and the result read the same way. Stored grades stay as earned points; this is display only.
 */
export const FINAL_SCORE_LABEL = "Final Flop Score";

export function finalFlopScore(successScore: number): number {
  return Math.round((100 - successScore) * 10) / 10;
}

export function formatPrecision(date: string | null, precision: string | null): string {
  if (!date) return "Date not set";
  const [year, month, day] = date.slice(0, 10).split("-").map(Number);
  if (precision === "year") return String(year);
  if (precision === "month") return `${MONTHS[(month ?? 1) - 1]} ${year}`;
  return `${MONTHS[(month ?? 1) - 1]} ${day}, ${year}`;
}

/**
 * What to print on a game card. A real release_date always wins over release_window, so a shipped game never
 * shows "TBA" just because the window field was left stale.
 */
export function displayRelease(
  releaseDate: string | null | undefined,
  releaseWindow: string | null | undefined,
): string | null {
  if (releaseDate) return formatPrecision(releaseDate.slice(0, 10), "day");
  if (releaseWindow) return releaseWindow;
  return null;
}

export function formatChicago(timestamp: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(new Date(timestamp));
}

export function formatLongUtc(timestamp: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(timestamp));
}

export function addMonths(date: string, months: number): string {
  const [year, month, day] = date.slice(0, 10).split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1 + months, day));
  return next.toISOString().slice(0, 10);
}

const BAND_ORDER = ["Hit", "Solid", "Mixed", "Flop"] as const;

/** Positive means the outcome landed further toward Flop than the call. */
export function bandsOff(predicted: string | null, outcome: string | null): number | null {
  if (!predicted || !outcome) return null;
  const called = BAND_ORDER.indexOf(predicted as (typeof BAND_ORDER)[number]);
  const landed = BAND_ORDER.indexOf(outcome as (typeof BAND_ORDER)[number]);
  if (called < 0 || landed < 0) return null;
  return landed - called;
}

export function bandsOffLabel(delta: number): string {
  if (delta === 0) return "Called it";
  const count = Math.abs(delta);
  return delta > 0 ? `Missed by ${count}` : `Better by ${count}`;
}

const SHORT_MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function shortUtcDate(timestamp: string): string {
  const [, month, day] = timestamp.slice(0, 10).split("-").map(Number);
  return `${SHORT_MONTH[(month ?? 1) - 1]} ${day}`;
}

const MOVE_EVENTS: Record<string, [string, string]> = {
  delay: ["a delay", "delays"],
  restart: ["a restart", "restarts"],
  engine: ["an engine switch", "engine switches"],
  layoffs: ["layoffs", "rounds of layoffs"],
  departure: ["a creative lead leaving", "creative leads leaving"],
};

/** One sentence for a card when the latest snapshot moved the stored score. */
export function scoreChangeLine(input: {
  pointDelta: number;
  moved: string;
  changeNote: string | null;
}): string | null {
  if (!Number.isFinite(input.pointDelta) || input.pointDelta === 0 || !input.moved) return null;
  const reason = plainMoveReason(input.changeNote);
  if (!reason) return null;
  const points = Math.abs(input.pointDelta);
  const amount = Number.isInteger(points) ? String(points) : String(points);
  const direction = input.pointDelta > 0 ? "Up" : "Down";
  const line = `${direction} ${amount} on ${shortUtcDate(input.moved)} because ${reason}.`;
  if (/news sweep/i.test(line) || /\d{4}-\d{2}-\d{2}\s+to\s+\d{4}-\d{2}-\d{2}/.test(line)) return null;
  return line;
}

function plainMoveReason(changeNote: string | null): string | null {
  const note = (changeNote ?? "").replace(/^Official prediction\.\s*/, "").trim();
  if (!note) return null;
  if (/^Case-file refresh\b/i.test(note)) return "the case file was refreshed";

  const events = note.match(/Game events in the sweep:\s*([^.]+)\./i);
  if (events) {
    const reasons = events[1]
      .split(",")
      .map((part) => {
        const match = part.trim().match(/^(\d+)\s+([a-z][\w-]*)/i);
        if (!match) return null;
        const count = Number(match[1]);
        const labels = MOVE_EVENTS[match[2].toLowerCase()];
        if (!labels || count < 1) return null;
        return count === 1 ? labels[0] : `${count} ${labels[1]}`;
      })
      .filter((reason): reason is string => Boolean(reason));
    if (reasons.length === 1) return `of ${reasons[0]}`;
    if (reasons.length > 1) return `of ${reasons.slice(0, -1).join(", ")} and ${reasons.at(-1)}`;
  }

  const sentence = note
    .split(/(?<=[.!])\s/)
    .map((part) => part.trim())
    .find((part) => readableMoveSentence(part));
  if (!sentence) return null;
  const clause = sentence.replace(/[.!]$/, "");
  return clause.charAt(0).toLowerCase() + clause.slice(1);
}

function readableMoveSentence(sentence: string): boolean {
  if (sentence.length < 12 || sentence.length > 90) return false;
  if (/news sweep/i.test(sentence)) return false;
  if (/\d{4}-\d{2}-\d{2}\s+to\s+\d{4}-\d{2}-\d{2}/.test(sentence)) return false;
  if (/^(Weight version|Flop Risk|Dev Turmoil|Game events|No matched|Not a Big Move|Big Move)\b/i.test(sentence)) {
    return false;
  }
  return true;
}

/** One sentence for a recorded Flop Risk change. Point moves use the snapshot note. */
export function scoreMoveReason(input: {
  pointDelta: number;
  called: string | null;
  landed: string | null;
  changeNote: string | null;
}): string {
  if (input.pointDelta !== 0) {
    const note = (input.changeNote ?? "")
      .replace(/^Official prediction\. Weight version [^.]+\.\s*/, "")
      .trim();
    const sentence = note.split(/(?<=[.!])\s/)[0];
    if (sentence) return sentence;
  }
  if (input.called && input.landed && input.called !== input.landed) {
    return `Flop Risk is unchanged from the official prediction. Called ${input.called}, locked ${input.landed}.`;
  }
  return "Flop Risk is unchanged from the official prediction.";
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function gameAnswer(input: {
  asOf: string;
  title: string;
  band: string | null;
  flopRisk: number | null;
  outcome: string | null;
  lockLabel: string | null;
  /** For games we keep for a studio's record but never scored. */
  context?: {
    studio: string | null;
    year: string | null;
    genre: string | null;
    platforms: string[];
    criticAvg: number | null;
    steamPositive: number | null;
  };
}): string {
  if (input.flopRisk == null || !input.band) return unscoredGameAnswer(input.title, input.context);
  const base = `As of ${input.asOf}, GGMetric rates ${input.title} a ${input.band}, with a Flop Risk of ${input.flopRisk} out of 100, where lower is safer.`;
  if (input.outcome && input.outcome !== "Pending") {
    return `${base} The case file's locked outcome is ${input.outcome}.`;
  }
  if (input.lockLabel) return `${base} The outcome locks ${input.lockLabel}.`;
  return base;
}

/** Search snippet for a game page: the locked grade when we have one, else our call. */
export function gameMetaDescription(input: {
  title: string;
  studio: string | null;
  year: string | null;
  genre: string | null;
  closed: boolean;
  outcome: string | null;
  released: boolean;
  band: string | null;
  flopRisk: number | null;
}): string {
  const genre = input.genre
    ? input.genre.replace(/\s*\([^)]*\)/g, "").trim().toLowerCase()
    : null;
  const what = [input.year, genre].filter(Boolean).join(" ");
  const from = input.studio ? ` from ${input.studio}` : "";
  const about = what
    ? `${input.title} is a ${what} game${from}.`
    : input.studio
      ? `${input.title} is a game from ${input.studio}.`
      : "";
  if (input.closed && input.outcome && input.outcome !== "Pending") {
    return [`Did ${input.title} flop? We graded it ${input.outcome}.`, about]
      .filter(Boolean)
      .join(" ");
  }
  if (input.released) {
    const call =
      input.band != null
        ? `Did ${input.title} flop? Reviews so far vs. our ${input.band} call.`
        : `Did ${input.title} flop? Reviews so far.`;
    return [call, about].filter(Boolean).join(" ");
  }
  if (input.band != null && input.flopRisk != null) {
    return [
      `Is ${input.title} going to be good? We rate it ${input.band}, Flop Risk ${Math.round(input.flopRisk)}/100.`,
      about,
    ]
      .filter(Boolean)
      .join(" ");
  }
  return about || `${input.title} on GGMetric.`;
}

/** A back-catalog game: what it is and how it landed, in plain words. Never "database" talk. */
export function unscoredGameAnswer(
  title: string,
  context?: {
    studio: string | null;
    year: string | null;
    genre: string | null;
    platforms: string[];
    criticAvg: number | null;
    steamPositive: number | null;
  },
): string {
  const c = context;
  const genre = c?.genre ? c.genre.replace(/\s*\([^)]*\)/g, "").trim().toLowerCase() : null;
  const what = [c?.year, genre].filter(Boolean).join(" ");
  const on = c?.platforms.length ? ` on ${c.platforms.slice(0, 2).join(" and ")}` : "";
  const intro = c?.studio
    ? `${title} is ${what ? `a ${what} game` : "a game"} from ${c.studio}${on}.`
    : `${title} is ${what ? `a ${what} game` : "a game"}${on}.`;
  const landed: string[] = [];
  if (c?.criticAvg != null) landed.push(`critics gave it ${Math.round(c.criticAvg)}`);
  if (c?.steamPositive != null) landed.push(`Steam players ${Math.round(c.steamPositive)}% positive`);
  const how = landed.length ? ` ${landed.join(", ").replace(/^c/, "C")}.` : "";
  const why = c?.studio
    ? ` It counts toward ${c.studio}${c.studio.endsWith("s") ? "'" : "'s"} track record, which GGMetric uses to predict the studio's next games.`
    : " GGMetric keeps it as part of the studio's track record.";
  return `${intro}${how}${why}`;
}

const LAUNCHED_PHASES = new Set(["locked", "post_launch"]);

/** A launch-day call is a score stored once the game has shipped, not a pre-release read. */
export function isLaunchDayCall(input: {
  official: boolean;
  snapshotAt: string;
  releaseDate: string | null;
  phase: string | null;
  today: string;
}): boolean {
  if (!input.official) return false;
  const today = input.today.slice(0, 10);
  const release = input.releaseDate?.slice(0, 10) ?? null;
  const launched = (input.phase != null && LAUNCHED_PHASES.has(input.phase)) || (release != null && release <= today);
  if (!launched) return false;
  if (release && input.snapshotAt.slice(0, 10) < release) return false;
  return true;
}

/** The history row's kind. A pre-release score is not a launch. */
export function snapshotKindLabel(kind: string, launchCall: boolean): string {
  if (kind === "launch" && !launchCall) return "Score";
  return kind;
}

const CLOSED_CALLS = new Set(["Hit", "Solid", "Mixed", "Flop"]);

/** The word printed on a studio game tile. Open means a Flop Risk with no locked result. */
export function listedCall(game: {
  outcome_band: string | null;
  flop_risk: number | null;
}): "Hit" | "Solid" | "Mixed" | "Flop" | "Open" | "Unscored" {
  if (game.outcome_band && CLOSED_CALLS.has(game.outcome_band)) {
    return game.outcome_band as "Hit" | "Solid" | "Mixed" | "Flop";
  }
  return game.flop_risk == null ? "Unscored" : "Open";
}

export function studioAnswer(input: {
  asOf: string;
  name: string;
  solidOrBetter: number;
  graded: number;
  pending: number;
}): string {
  const record =
    input.graded === 0
      ? "No graded games are on file."
      : `${input.solidOrBetter} of ${input.graded} graded games were Hit or Solid in the case file.`;
  const pending =
    input.pending === 0
      ? ""
      : input.pending === 1
        ? " 1 game is still open."
        : ` ${input.pending} games are still open.`;
  return `As of ${input.asOf}, GGMetric has no Studio Success Score for ${input.name}. The case files did not include the Success Score components that formula needs. ${record}${pending}`;
}
