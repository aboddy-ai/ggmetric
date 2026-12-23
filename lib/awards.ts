import { bandsOff, bandsOffLabel } from "./format";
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
  launchFlopRisk: number;
  calledBand: Band;
  outcomeBand: string | null;
  miss: number | null;
  callHeld: boolean | null;
  line: string;
  /** True when every outcome that locked in the period is hindsight. */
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

/** Games lock and get their final score 90 days after release (methodology v1.1). */
const LOCK_DAYS = 90;

function lockDateFor(game: AwardGame): string | null {
  if (!game.releaseDate || !game.outcomeBand || !CLOSED.has(game.outcomeBand)) return null;
  return addDays(game.releaseDate, LOCK_DAYS);
}

/**
 * Award rules (grading update, Dec 22 2026): a game qualifies for the period its final score (the lock, 90 days
 * after release) lands in, and only when our call was on file before release. Hindsight games scored from case
 * files after launch never win, and open games never win. The old rule also needed the release inside the same
 * period, which a 90-day grade almost never allows for a quarter.
 */
function decidedInPeriod(game: AwardGame, start: string, end: string, asOf: string): string | null {
  if (game.hindsight) return null;
  const lockDate = lockDateFor(game);
  if (!lockDate || !game.releaseDate || game.launchFlopRisk == null) return null;
  if (!inPeriod(lockDate, start, end, asOf)) return null;
  return lockDate;
}

const SEVERITY: Record<string, number> = { Flop: 2, Mixed: 1 };

export function lockedSetIsHindsight(games: AwardGame[], start: string, end: string, asOf: string): boolean {
  const locked = games.filter((game) => {
    const lockDate = lockDateFor(game);
    return lockDate != null && inPeriod(lockDate, start, end, asOf);
  });
  return locked.length > 0 && locked.every((game) => game.hindsight);
}

/** A decided award stays in the rare hero rotation for 14 days after the period ends. */
export function awardHeroIsLive(ended: string, today: string): boolean {
  return ended < today && ended >= addDays(today, -14);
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
  const name = change.category === "biggest_flop" ? "Biggest Flop" : "Safest Bet";
  const next = change.title ?? "no qualifier";
  if (!change.previous) return `${change.when}. ${name} is ${next}.`;
  const previous = change.previous.title ?? "no qualifier";
  return `${change.when}. ${name} changed from ${previous} to ${next}.`;
}

/** Biggest Flop: a closed game that finished Mixed or Flop. Worst finish first, then the biggest miss on its call. */
export function biggestFlop(games: AwardGame[], start: string, end: string, asOf: string): AwardWinner | null {
  const hindsight = lockedSetIsHindsight(games, start, end, asOf);
  const ranked = games
    .map((game) => {
      const lockDate = decidedInPeriod(game, start, end, asOf);
      if (!lockDate || !game.outcomeBand || !(game.outcomeBand in SEVERITY)) return null;
      const called = calledBand(game.launchFlopRisk!);
      const miss = bandsOff(called, game.outcomeBand) ?? 0;
      return { game, lockDate, called, miss };
    })
    .filter((row): row is NonNullable<typeof row> => row != null)
    .sort(
      (a, b) =>
        SEVERITY[b.game.outcomeBand!] - SEVERITY[a.game.outcomeBand!] ||
        b.miss - a.miss ||
        a.game.launchFlopRisk! - b.game.launchFlopRisk! ||
        a.lockDate.localeCompare(b.lockDate) ||
        a.game.title.localeCompare(b.game.title),
    );
  const winner = ranked[0];
  if (!winner) return null;
  return {
    category: "biggest_flop",
    slug: winner.game.slug,
    title: winner.game.title,
    studioSlug: winner.game.studioSlug,
    studioName: winner.game.studioName,
    releaseDate: winner.game.releaseDate!,
    lockDate: winner.lockDate,
    launchFlopRisk: winner.game.launchFlopRisk!,
    calledBand: winner.called,
    outcomeBand: winner.game.outcomeBand,
    miss: winner.miss,
    callHeld: winner.miss === 0,
    hindsight,
    line:
      winner.miss === 0
        ? `Called ${winner.called}, finished ${winner.game.outcomeBand}. The call held.`
        : `Called ${winner.called}, finished ${winner.game.outcomeBand}. ${bandsOffLabel(winner.miss)}.`,
  };
}

/** Safest Bet: a closed game that finished Hit or Solid, with the lowest launch-day Flop Risk. */
export function safestBet(games: AwardGame[], start: string, end: string, asOf: string): AwardWinner | null {
  const ranked = games
    .map((game) => ({ game, lockDate: decidedInPeriod(game, start, end, asOf) }))
    .filter((row) => row.lockDate != null && (row.game.outcomeBand === "Hit" || row.game.outcomeBand === "Solid"))
    .sort(
      (a, b) =>
        a.game.launchFlopRisk! - b.game.launchFlopRisk! ||
        a.game.releaseDate!.localeCompare(b.game.releaseDate!) ||
        a.game.title.localeCompare(b.game.title),
    );
  const pick = ranked[0];
  if (!pick) return null;
  const { game } = pick;
  const called = calledBand(game.launchFlopRisk!);
  const callHeld = called === game.outcomeBand;
  return {
    category: "safest_bet",
    slug: game.slug,
    title: game.title,
    studioSlug: game.studioSlug,
    studioName: game.studioName,
    releaseDate: game.releaseDate!,
    lockDate: pick.lockDate,
    launchFlopRisk: game.launchFlopRisk!,
    calledBand: called,
    outcomeBand: game.outcomeBand,
    miss: bandsOff(called, game.outcomeBand),
    callHeld,
    hindsight: game.hindsight,
    line: `Called ${called}, finished ${game.outcomeBand}.${callHeld ? " The call held." : ""}`,
  };
}

/** What an empty award says. Picked by period, so it stays the same on every visit. */
export function emptyAwardLine(kind: "flop" | "safe", periodKey: string): string {
  const flop = [
    "No flop to hand out. Either nobody shipped a game, or nobody shipped a bad one.",
    "Nothing qualified. The studios either played it safe or didn't play at all.",
    "No flop this time. Check back when someone finally drops the ball.",
  ];
  const safe = [
    "No safe bet to hand out. Either nobody shipped a game, or nobody shipped a good one.",
    "Nothing qualified. Every finished game was a gamble that didn't pay.",
    "No safe bet this time. The safe money stayed in its wallet.",
  ];
  const list = kind === "flop" ? flop : safe;
  const hash = [...periodKey].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return list[hash % list.length];
}
