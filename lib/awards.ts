import { lockDateFor as gradeDueDate } from "./reception";
import { bandsOff, FINAL_SCORE_LABEL, finalFlopScore } from "./format";
import { bandFromFlopRisk, type Band } from "./scoring";

export type AwardCategory = "biggest_flop" | "safest_bet";

export type AwardGame = {
  slug: string;
  title: string;
  studioSlug: string;
  studioName: string;
  releaseDate: string | null;
  launchFlopRisk: number | null;
  outcomeBand: string | null;
  /** The final grade's Success Score (higher is better). Awards rank on it. */
  successScore: number | null;
  /** True when the launch score was not on file by release day. */
  hindsight: boolean;
};

export type AwardWinner = {
  category: AwardCategory;
  slug: string;
  title: string;
  studioSlug: string;
  studioName: string;
  releaseDate: string;
  lockDate: string | null;
  /** Our call, when we made one. Null for games graded without a call (hindsight). */
  launchFlopRisk: number | null;
  calledBand: Band | null;
  outcomeBand: string | null;
  successScore: number;
  /** Final Flop Score shown on the award (100 minus the Success Score, lower is better). */
  finalScore: number;
  miss: number | null;
  callHeld: boolean | null;
  line: string;
  /** True when the winner had no call on file before release. */
  hindsight: boolean;
};

export type AwardPeriod = {
  kind: "season" | "year";
  key: string;
  label: string;
  start: string;
  end: string;
  live: boolean;
};

const CLOSED = new Set(["Hit", "Solid", "Mixed", "Flop"]);

export function chicagoDate(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function monthEnd(year: number, month: number): string {
  const day = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function quarterOf(date: string): { year: number; quarter: number; key: string } {
  const year = Number(date.slice(0, 4));
  const month = Number(date.slice(5, 7));
  const quarter = Math.ceil(month / 3);
  return { year, quarter, key: `${year}-Q${quarter}` };
}

export function periodBounds(kind: "season" | "year", key: string): { start: string; end: string; label: string } {
  if (kind === "year") {
    const year = Number(key);
    return { start: `${year}-01-01`, end: `${year}-12-31`, label: String(year) };
  }
  const match = key.match(/^(\d{4})-Q([1-4])$/);
  if (!match) throw new Error(`Bad season key ${key}`);
  const year = Number(match[1]);
  const quarter = Number(match[2]);
  const startMonth = (quarter - 1) * 3 + 1;
  return {
    start: `${year}-${pad(startMonth)}-01`,
    end: monthEnd(year, startMonth + 2),
    label: `Q${quarter} ${year}`,
  };
}

export function currentPeriods(today: string): { season: AwardPeriod; year: AwardPeriod } {
  const quarter = quarterOf(today);
  const seasonBounds = periodBounds("season", quarter.key);
  const yearBounds = periodBounds("year", String(quarter.year));
  return {
    season: { kind: "season", key: quarter.key, ...seasonBounds, live: true },
    year: { kind: "year", key: String(quarter.year), ...yearBounds, live: true },
  };
}

/**
 * Awards start when GGMetric launched: Q4 2026 and the year 2026. Nothing before them is awarded or archived.
 * The current quarter and year come from today's date, so a new quarter or year opens on its own and the one
 * that just ended moves to the archive.
 */
export const AWARDS_START = { year: 2026, quarter: 4 } as const;

export function closedPeriodKeys(today: string): { kind: "season" | "year"; key: string }[] {
  const current = quarterOf(today);
  const keys: { kind: "season" | "year"; key: string }[] = [];
  for (let year = AWARDS_START.year; year <= current.year; year += 1) {
    keys.push({ kind: "year", key: String(year) });
    const first = year === AWARDS_START.year ? AWARDS_START.quarter : 1;
    for (let quarter = first; quarter <= 4; quarter += 1) keys.push({ kind: "season", key: `${year}-Q${quarter}` });
  }
  return keys.filter((period) => {
    const bounds = periodBounds(period.kind, period.key);
    return bounds.end < today;
  });
}

function inPeriod(date: string, start: string, end: string, asOf: string): boolean {
  return date >= start && date <= end && date <= asOf;
}

function calledBand(risk: number): Band {
  return bandFromFlopRisk(risk);
}

/** Games get their final score 60 days after release (90 for games graded before Dec 23, 2026). */
function lockDateFor(game: AwardGame): string | null {
  if (!game.releaseDate || !game.outcomeBand || !CLOSED.has(game.outcomeBand)) return null;
  return gradeDueDate(game.releaseDate);
}

/** What each award is called on the site. The stored keys stay biggest_flop and safest_bet. */
export function awardName(category: AwardCategory): string {
  return category === "biggest_flop" ? "Worst Game" : "Best Game";
}

function fullYear(start: string, end: string): boolean {
  return start.endsWith("-01-01") && end.endsWith("-12-31") && start.slice(0, 4) === end.slice(0, 4);
}

/**
 * Award rules (Dec 22, 2026): the best and worst graded games of each quarter and year, ranked by final score.
 * A year counts games released that year whose final grade also landed by Dec 31. A quarter counts games
 * whose final grade landed in it (a 60-day grade rarely fits release and grade in one quarter).
 * Games graded without a call before release can win and are marked Hindsight. Open games never win.
 */
function decidedInPeriod(game: AwardGame, start: string, end: string, asOf: string): string | null {
  const lockDate = lockDateFor(game);
  if (!lockDate || !game.releaseDate || game.successScore == null) return null;
  if (!inPeriod(lockDate, start, end, asOf)) return null;
  if (fullYear(start, end) && !inPeriod(game.releaseDate, start, end, asOf)) return null;
  return lockDate;
}

export function lockedSetIsHindsight(games: AwardGame[], start: string, end: string, asOf: string): boolean {
  const locked = games.filter((game) => {
    const lockDate = lockDateFor(game);
    return lockDate != null && inPeriod(lockDate, start, end, asOf);
  });
  return locked.length > 0 && locked.every((game) => game.hindsight);
}

/**
 * When an award gets the homepage hero. A quarter's Best and Worst Game run on the quarter's last day. A year's run
 * from January 1 through January 7 of the next year.
 */
export function awardHeroIsLive(kind: "season" | "year", ended: string, today: string): boolean {
  if (kind === "season") return today === ended;
  return ended < today && today <= addDays(ended, 7);
}

function addDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.slice(0, 10).split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function awardChangeSentence(change: {
  category: AwardCategory;
  when: string;
  previous: { title: string | null } | null;
  title: string | null;
}): string {
  const name = awardName(change.category);
  const next = change.title ?? "no qualifier";
  if (!change.previous) return `${change.when}. ${name} is ${next}.`;
  const previous = change.previous.title ?? "no qualifier";
  return `${change.when}. ${name} changed from ${previous} to ${next}.`;
}

function toWinner(category: AwardCategory, game: AwardGame, lockDate: string): AwardWinner {
  const called = game.launchFlopRisk == null || game.hindsight ? null : calledBand(game.launchFlopRisk);
  const finalScore = finalFlopScore(game.successScore!);
  const miss = called ? bandsOff(called, game.outcomeBand) : null;
  const call = called
    ? ` We called it ${called}${miss === 0 ? " and the call held" : ""}.`
    : game.launchFlopRisk != null
      ? ` Scored ${calledBand(game.launchFlopRisk)} in hindsight, after launch.`
      : " Graded from its case file; we had no call before launch.";
  return {
    category,
    slug: game.slug,
    title: game.title,
    studioSlug: game.studioSlug,
    studioName: game.studioName,
    releaseDate: game.releaseDate!,
    lockDate,
    launchFlopRisk: game.launchFlopRisk,
    calledBand: called,
    outcomeBand: game.outcomeBand,
    successScore: game.successScore!,
    finalScore,
    miss,
    callHeld: miss == null ? null : miss === 0,
    hindsight: called == null,
    line: `Finished ${game.outcomeBand}, ${FINAL_SCORE_LABEL} ${finalScore}.${call}`,
  };
}

function ranked(games: AwardGame[], start: string, end: string, asOf: string) {
  return games
    .map((game) => ({ game, lockDate: decidedInPeriod(game, start, end, asOf) }))
    .filter((row): row is { game: AwardGame; lockDate: string } => row.lockDate != null);
}

/** Worst Game (stored as biggest_flop): the lowest final score among games graded in the period. */
export function biggestFlop(games: AwardGame[], start: string, end: string, asOf: string): AwardWinner | null {
  const rows = ranked(games, start, end, asOf).sort(
    (a, b) =>
      a.game.successScore! - b.game.successScore! ||
      a.lockDate.localeCompare(b.lockDate) ||
      a.game.title.localeCompare(b.game.title),
  );
  return rows[0] ? toWinner("biggest_flop", rows[0].game, rows[0].lockDate) : null;
}

/** Best Game (stored as safest_bet): the highest final score among games graded in the period. */
export function safestBet(games: AwardGame[], start: string, end: string, asOf: string): AwardWinner | null {
  const rows = ranked(games, start, end, asOf).sort(
    (a, b) =>
      b.game.successScore! - a.game.successScore! ||
      a.lockDate.localeCompare(b.lockDate) ||
      a.game.title.localeCompare(b.game.title),
  );
  return rows[0] ? toWinner("safest_bet", rows[0].game, rows[0].lockDate) : null;
}

/** What an empty award says. Picked by period, so it stays the same on every visit. */
export function emptyAwardLine(kind: "flop" | "safe", periodKey: string): string {
  const flop = [
    "No game has been graded in this period yet. Games get their final grade 60 days after release.",
    "Nothing graded here yet. The worst game is picked once a final grade lands.",
    "No final grades in this period yet, so there's no worst game to name.",
  ];
  const safe = [
    "No game has been graded in this period yet. Games get their final grade 60 days after release.",
    "Nothing graded here yet. The best game is picked once a final grade lands.",
    "No final grades in this period yet, so there's no best game to name.",
  ];
  const list = kind === "flop" ? flop : safe;
  const hash = [...periodKey].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return list[hash % list.length];
}

/** One line per winner for the awards page: "Mixed · 42.7 · scored after launch". */
export function awardShortLine(winner: Pick<AwardWinner, "outcomeBand" | "finalScore" | "calledBand" | "miss" | "launchFlopRisk" | "hindsight">): string {
  const call = winner.calledBand
    ? winner.miss === 0
      ? `called ${winner.calledBand}, call held`
      : `called ${winner.calledBand}`
    : winner.launchFlopRisk != null
      ? "scored after launch"
      : "no call before launch";
  return `${winner.outcomeBand ?? "Graded"} · ${winner.finalScore} · ${call}`;
}

export type FieldEntry = {
  slug: string;
  title: string;
  finalScore: number;
  band: string | null;
  hindsight: boolean;
};

/** Every game graded in the period, best first (lowest Final Flop Score first). */
export function awardField(games: AwardGame[], start: string, end: string, asOf: string): FieldEntry[] {
  return ranked(games, start, end, asOf)
    .sort(
      (a, b) =>
        b.game.successScore! - a.game.successScore! ||
        a.lockDate.localeCompare(b.lockDate) ||
        a.game.title.localeCompare(b.game.title),
    )
    .map(({ game }) => ({
      slug: game.slug,
      title: game.title,
      finalScore: finalFlopScore(game.successScore!),
      band: game.outcomeBand,
      hindsight: game.hindsight || game.launchFlopRisk == null,
    }));
}

/** Games not graded yet whose final grade is due before the period closes (so they could still win). */
export function pendingGrades(games: AwardGame[], start: string, end: string, asOf: string): { slug: string; title: string; due: string }[] {
  return games
    .filter((game) => game.releaseDate && !(game.outcomeBand && CLOSED.has(game.outcomeBand)))
    .map((game) => ({ game, due: gradeDueDate(game.releaseDate) }))
    .filter((row): row is { game: AwardGame; due: string } => row.due != null)
    .filter(({ game, due }) => due > asOf && due <= end && (!fullYear(start, end) || (game.releaseDate! >= start && game.releaseDate! <= end)))
    .sort((a, b) => a.due.localeCompare(b.due) || a.game.title.localeCompare(b.game.title))
    .map(({ game, due }) => ({ slug: game.slug, title: game.title, due }));
}

/**
 * How the race moved, one line per award: the holders in order, without empty spells ("no qualifier", which came
 * from rule changes, not the race) and without repeats.
 */
export function raceHistory(changes: { category: AwardCategory; title: string | null; at: string }[], category: AwardCategory): { holders: string[]; since: string | null } {
  const holders: string[] = [];
  let since: string | null = null;
  for (const change of changes.filter((row) => row.category === category)) {
    if (!change.title) continue;
    if (holders.at(-1) === change.title) continue;
    holders.push(change.title);
    since = change.at;
  }
  return { holders, since };
}
