import { HERO_HIDDEN_GAMES } from "@/content/hero-hidden";
import { awardHeroIsLive } from "./awards";
import { heroSales, liveSales, saleId, type StoreSale } from "./store-sales";
import {
  bandsOff,
  bandsOffLabel,
  FINAL_SCORE_LABEL,
  finalFlopScore,
  formatPrecision,
  scoreMoveReason,
} from "./format";
import { gradeRunDate } from "./reception";
import { bandFromFlopRisk } from "./scoring";

const CLOSED = new Set(["Hit", "Solid", "Mixed", "Flop"]);

export type HeroStudio = {
  slug: string;
  name: string;
  added: string;
  graded: number;
  solidOrBetter: number;
};

export type HeroGame = {
  slug: string;
  title: string;
  studioSlug: string;
  studioName: string;
  releaseDate: string | null;
  releaseWindow: string | null;
  platforms: string[];
  cancelled: boolean;
  locked: boolean;
  flopRisk: number | null;
  launchFlopRisk: number | null;
  calledBand: string | null;
  outcomeBand: string | null;
  successScore: number | null;
  /** Day the final score posted (the lock), when graded. */
  gradedAt?: string | null;
  /**
   * We had an official Flop Risk on file before release. Without it there's no call to grade:
   * back-catalog games locked for studio history never get Grade Day, Called It or Biggest Flop.
   */
  calledPreLaunch?: boolean;
};

/** An open game where readers' Your Call disagrees with ours. */
export type HeroCrowdSplit = { slug: string; votes: number; crowd: string };

export type HeroMove = {
  slug: string;
  /** Day the score moved. Moves older than a month don't make the hero. */
  date?: string | null;
  pointDelta: number;
  changeNote: string | null;
  calledBand: string | null;
  outcomeBand: string | null;
  flopRisk: number;
};

export type HeroEvent = {
  id: string;
  type: string;
  status: string;
  date: string | null;
  datePrecision: string;
  headline: string;
  summary: string | null;
  gameSlug: string | null;
  gameTitle: string | null;
  studioSlug: string | null;
  studioName: string | null;
  releaseDate: string | null;
  releaseWindow: string | null;
  platforms: string[];
};

export type HeroFacts = {
  studios: HeroStudio[];
  games: HeroGame[];
  moves: HeroMove[];
  events: HeroEvent[];
  decidedAwards?: DecidedAward[];
};

export type DecidedAward = {
  /** Quarter ("season") or year: decides the hero window (quarters on their last day, years Jan 1–7). */
  kind: "season" | "year";
  ended: string;
  label: string;
  category: "biggest_flop" | "safest_bet";
  hindsight: boolean;
  game: HeroGame;
  line: string;
};

export type HeroMark = { slug: string; name: string };

/** One game in a multi-game slide (a service's month, the calendar). */
export type HeroLineupItem = {
  slug: string | null;
  title: string;
  poster: string | null;
  flopRisk: number | null;
  band: string | null;
  /** Short label under the title: "Day One", "Dec 9". */
  tag: string | null;
  /** Where the card goes, when not the game's page (an Epic giveaway goes to Epic). */
  href?: string | null;
};

/** Epic's free games for the hero: free now first, then what's next. */
export type HeroEpic = {
  items: HeroLineupItem[];
  nextDrop: string | null;
  mystery: boolean;
  freeNow: number;
};

/** A service's games for the current month, already ranked best first. */
export type HeroServiceMonth = {
  service: "Game Pass" | "PS Plus";
  month: string;
  total: number;
  dayOne: string[];
  items: HeroLineupItem[];
};

export type HeroSlide = {
  id: string;
  type:
    | "now-tracked"
    | "major-event"
    | "new-release"
    | "biggest-move"
    | "biggest-open-risk"
    | "biggest-flop"
    | "new-announcement"
    | "safest-open-bet"
    | "called-it"
    | "award-flop"
    | "award-safe"
    | "service-month"
    | "coming-up"
    | "countdown"
    | "holiday-gift"
    | "grade-day"
    | "crowd-split"
    | "epic-free"
    | "store-sale"
    | "store-sales";
  subject: string;
  kicker: string;
  title: string;
  href: string | null;
  studioSlug: string | null;
  studioName: string | null;
  nameList: string | null;
  platforms: string[];
  releaseWindow: string | null;
  stat: string;
  statLabel: string;
  statBand: string | null;
  secondary: string | null;
  secondaryLabel: string | null;
  secondaryColor: string | null;
  line: string;
  cta: string | null;
  artSlug: string | null;
  artTitle: string | null;
  artCancelled: boolean;
  marks: HeroMark[];
  /** Multi-game slides: the games shown in place of one cover. */
  lineup: HeroLineupItem[];
  /** Festive or celebration styling for seasonal and event slides. */
  theme?:
    | "christmas"
    | "celebration"
    | "epic"
    | "gamepass"
    | "psplus"
    | "steam"
    | "playstation"
    | "xbox"
    | "nintendo";
  /** The button leaves GGMetric (a store's own sale page). */
  external?: boolean;
  /** A short line under the button, e.g. where the link goes. */
  ctaNote?: string | null;
  /** A second, in-site link under the button (a store sale's deals article). */
  extraLink?: { href: string; label: string } | null;
  /** The all-stores sale slide: one column per live store sale. */
  sales?: HeroSalePanel[];
};

/** One store's column on the all-stores sale slide. */
export type HeroSalePanel = {
  store: StoreSale["store"];
  storeName: string;
  saleName: string;
  /** "Ends Jan 3", "Ends today", "Into January". */
  ends: string;
  /** The store's sale page, through our /go/sale redirect. */
  href: string;
  /** Our What We'd Buy article for this sale. */
  article: string | null;
  /** Candidate picks, best first; the page keeps the first one with box art that no other column shows. */
  picks: HeroLineupItem[];
};

const RARE_CAP = 2;
const SLIDE_CAP = 6;
/** Graded games (called it, biggest flop) stay on the hero for about a year after release. */
const GRADED_FRESH_DAYS = 400;
const MOVE_FRESH_DAYS = 30;
const COUNTDOWN_DAYS = 90;
const COMING_UP_DAYS = 45;
const LINEUP_SIZE = 4;

/** The order is already shuffled, so the hero opens on the first slide. */
export function heroStartIndex(
  slides: Pick<HeroSlide, "href" | "type">[],
): number {
  void slides;
  return 0;
}

/** Small seeded generator so a seed gives the same order (tests, and server and client agreeing). */
function seeded(seed: number): () => number {
  let state = Math.floor(Math.abs(seed)) % 2147483647 || 1;
  // Warm up so small or nearby seeds (1, 2, 3; consecutive timestamps) don't start out alike.
  for (let i = 0; i < 8; i += 1) state = (state * 48271) % 2147483647;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

export function shuffle<T>(items: T[], seed: number): T[] {
  const random = seeded(seed);
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function daysBetween(from: string, to: string): number {
  return Math.round(
    (Date.parse(`${to.slice(0, 10)}T00:00:00Z`) -
      Date.parse(`${from.slice(0, 10)}T00:00:00Z`)) /
      86_400_000,
  );
}

const MONTH_NAMES = [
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
const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function monthName(yearMonth: string): string {
  return MONTH_NAMES[Number(yearMonth.slice(5, 7)) - 1] ?? yearMonth;
}

function shortDate(iso: string): string {
  return `${MONTH_SHORT[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}`;
}

function addDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.slice(0, 10).split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function inWindow(date: string | null, today: string, days: number): boolean {
  if (!date) return false;
  const day = date.slice(0, 10);
  return day >= addDays(today, -days) && day <= today;
}

function eventText(event: HeroEvent): string {
  return `${event.headline} ${event.summary ?? ""}`.toLowerCase();
}

/** Confirmed, day-dated events that belong on the hero. */
export function isMajorEvent(event: HeroEvent): boolean {
  if (event.status !== "confirmed") return false;
  if (event.datePrecision !== "day") return false;
  const text = eventText(event);
  if (event.type === "departure")
    return /\bdirector\b|\bcreative lead\b/.test(text);
  if (
    event.type === "layoffs" ||
    event.type === "delay" ||
    event.type === "acquisition" ||
    event.type === "sale"
  ) {
    return true;
  }
  if (event.type === "restart") return true;
  if (
    event.type === "shutdown" ||
    event.type === "closure" ||
    event.type === "cancellation"
  )
    return true;
  if (event.type === "revival") return true;
  if (/\bscrapped\b/.test(text) && /\b(version|build|restart)\b/.test(text))
    return true;
  if (
    /live[- ]service pivot|pivot(?:ing|ed)? (?:to|toward) (?:a )?live[- ]service/.test(
      text,
    )
  )
    return true;
  return false;
}

function majorLabel(event: HeroEvent): string {
  const text = eventText(event);
  if (event.type === "departure") return "Director leaves";
  if (event.type === "layoffs") return "Layoffs";
  if (event.type === "delay") return "Delay";
  if (event.type === "acquisition") return "Acquisition";
  if (event.type === "sale") return "Sale";
  if (event.type === "cancellation") return "Cancelled";
  if (event.type === "revival") return "Revived";
  if (event.type === "shutdown" || event.type === "closure") return "Closure";
  if (event.type === "restart" || /\bscrapped\b/.test(text)) return "Restart";
  return "Live-service pivot";
}

function firstSentence(text: string | null): string | null {
  const trimmed = (text ?? "").trim();
  if (!trimmed) return null;
  const sentence = trimmed.split(/(?<=[.!])\s/)[0];
  return sentence || null;
}

function signed(delta: number): string {
  if (delta > 0) return `+${delta}`;
  if (delta < 0) return `−${Math.abs(delta)}`;
  return "0";
}

function trackRecord(solid: number, graded: number): string {
  if (graded === 0) return "No graded games are on file.";
  const verb = graded === 1 ? "graded game was" : "graded games were";
  return `${solid} of ${graded} ${verb} Hit or Solid.`;
}

/** The button on each hero slide: says what you'll find, not "view card". */
export function heroCta(
  type: HeroSlide["type"],
  opts: { scoreRose?: boolean; studioOnly?: boolean } = {},
): string {
  if (opts.studioOnly)
    return type === "now-tracked"
      ? "Meet the Studio"
      : "See the Studio's Record";
  switch (type) {
    case "new-release":
      return "See How It's Landing";
    case "biggest-move":
      return "See What Moved It";
    case "biggest-open-risk":
      return "See the Red Flags";
    case "biggest-flop":
    case "award-flop":
      return "See Where It Went Wrong";
    case "new-announcement":
      return "Make Your Call";
    case "safest-open-bet":
      return "Why We Trust It";
    case "called-it":
      return "See the Receipts";
    case "award-safe":
      return "See Why It Won";
    case "major-event":
      return opts.scoreRose ? "See the Damage" : "What It Means for the Score";
    case "countdown":
      return "Make Your Call Before Launch";
    case "coming-up":
      return "Open the Calendar";
    default:
      return "See the Full Story";
  }
}

function gameSlide(
  type: HeroSlide["type"],
  game: HeroGame,
  fields: Pick<
    HeroSlide,
    | "kicker"
    | "stat"
    | "statLabel"
    | "secondary"
    | "secondaryLabel"
    | "secondaryColor"
    | "line"
  >,
): HeroSlide {
  return {
    id: `${type}:${game.slug}`,
    type,
    subject: game.title,
    kicker: fields.kicker,
    title: game.title,
    href: `/games/${game.slug}`,
    studioSlug: game.studioSlug,
    studioName: game.studioName,
    nameList: null,
    platforms: game.platforms,
    releaseWindow: game.releaseWindow,
    stat: fields.stat,
    statLabel: fields.statLabel,
    statBand:
      fields.statLabel === "Flop Risk"
        ? (game.calledBand ?? game.outcomeBand)
        : null,
    secondary: fields.secondary,
    secondaryLabel: fields.secondaryLabel,
    secondaryColor: fields.secondaryColor,
    line: fields.line,
    cta: heroCta(type),
    artSlug: game.slug,
    artTitle: game.title,
    artCancelled: game.cancelled,
    marks: [],
    lineup: [],
  };
}

function bandGap(called: string | null, outcome: string | null): number {
  const gap = bandsOff(called, outcome);
  return gap == null ? 0 : Math.abs(gap);
}

function compareTitle(a: string, b: string): number {
  return a.localeCompare(b);
}

/** Names shown on a multi-studio slide. The rest stay in `marks` and link out. */
const NAME_PREVIEW = 3;
/** Studio cards on a multi-studio slide (same grid as the lineup slides). */
const STUDIO_CARDS = 4;
/** Below this many graded games, "Hit or Solid" isn't a number worth a headline. */
const TRACK_RECORD_MIN = 3;

/** The game that represents a studio on the hero: its next release, else its latest. */
export function headlineGame(
  games: HeroGame[],
  studioSlug: string,
  today: string,
): HeroGame | null {
  const own = games.filter(
    (game) => game.studioSlug === studioSlug && !game.cancelled,
  );
  const upcoming = own
    .filter(
      (game) => !game.locked && (!game.releaseDate || game.releaseDate > today),
    )
    .sort((a, b) =>
      (a.releaseDate ?? "9999").localeCompare(b.releaseDate ?? "9999"),
    );
  if (upcoming[0]) return upcoming[0];
  const out = own
    .filter((game) => game.releaseDate)
    .sort((a, b) => b.releaseDate!.localeCompare(a.releaseDate!));
  return out[0] ?? own[0] ?? null;
}

/**
 * "Now tracked": one slide for the studios added in the last week.
 * One studio: a spotlight on its headline game's art. Several: a card per studio (cover, name, game).
 * The Hit-or-Solid stat only shows once there are enough graded games to mean something.
 */
function nowTrackedSlides(
  studios: HeroStudio[],
  games: HeroGame[],
  today: string,
): { slide: HeroSlide; date: string }[] {
  const recent = studios.filter((studio) => inWindow(studio.added, today, 7));
  if (recent.length === 0) return [];
  const ordered = recent.slice().sort((a, b) => compareTitle(a.name, b.name));
  const days = [
    ...new Set(ordered.map((studio) => studio.added.slice(0, 10))),
  ].sort();
  const newest = days[days.length - 1];
  const added =
    days.length === 1
      ? `Added ${formatPrecision(newest, "day")}`
      : "Added this week";
  const solid = ordered.reduce((sum, studio) => sum + studio.solidOrBetter, 0);
  const graded = ordered.reduce((sum, studio) => sum + studio.graded, 0);
  const slugs = new Set(ordered.map((studio) => studio.slug));
  const tracked = games.filter(
    (game) => game.studioSlug && slugs.has(game.studioSlug) && !game.cancelled,
  ).length;
  const showRecord = graded >= TRACK_RECORD_MIN;
  const stat = showRecord
    ? `${solid}/${graded}`
    : tracked > 0
      ? String(tracked)
      : "";
  const statLabel = showRecord
    ? "Hit or Solid"
    : tracked > 0
      ? tracked === 1
        ? "Game tracked"
        : "Games tracked"
      : "";
  const picks = new Map(
    ordered.map((studio) => [
      studio.slug,
      headlineGame(games, studio.slug, today),
    ]),
  );
  const single = ordered.length === 1 ? ordered[0] : null;

  if (single) {
    const pick = picks.get(single.slug) ?? null;
    const upcoming =
      pick && !pick.locked && (!pick.releaseDate || pick.releaseDate > today);
    const detail = showRecord
      ? trackRecord(solid, graded)
      : pick
        ? upcoming
          ? `Next up: ${pick.title}${pick.releaseWindow ? ` (${pick.releaseWindow})` : ""}.`
          : `Latest: ${pick.title}.`
        : trackRecord(solid, graded);
    const slide: HeroSlide = {
      id: `now-tracked:${single.slug}`,
      type: "now-tracked",
      subject: single.name,
      kicker: "Now tracked",
      title: single.name,
      href: `/studios/${single.slug}`,
      studioSlug: single.slug,
      studioName: single.name,
      nameList: null,
      platforms: [],
      releaseWindow: null,
      stat,
      statLabel,
      statBand: null,
      secondary: null,
      secondaryLabel: null,
      secondaryColor: null,
      line: `${added}. ${detail}`,
      cta: heroCta("now-tracked", { studioOnly: true }),
      artSlug: pick?.slug ?? null,
      artTitle: pick?.title ?? null,
      artCancelled: false,
      marks: [{ slug: single.slug, name: single.name }],
      lineup: [],
    };
    return [{ slide, date: newest }];
  }

  // Studios with a game to show lead the cards.
  const carded = ordered
    .filter((studio) => picks.get(studio.slug))
    .concat(ordered.filter((studio) => !picks.get(studio.slug)));
  const lineup: HeroLineupItem[] = carded
    .filter((studio) => picks.get(studio.slug))
    .slice(0, STUDIO_CARDS)
    .map((studio) => {
      const pick = picks.get(studio.slug)!;
      return {
        slug: pick.slug,
        title: studio.name,
        poster: null,
        flopRisk: null,
        band: null,
        tag: pick.title,
        href: `/studios/${studio.slug}`,
      };
    });
  const slide: HeroSlide = {
    id: `now-tracked:${newest}`,
    type: "now-tracked",
    subject: ordered.map((studio) => studio.name).join(", "),
    kicker: "Now tracked",
    title: `${ordered.length} studios`,
    href: null,
    studioSlug: null,
    studioName: null,
    nameList: carded
      .slice(0, NAME_PREVIEW)
      .map((studio) => studio.name)
      .join(", "),
    platforms: [],
    releaseWindow: null,
    stat,
    statLabel,
    statBand: null,
    secondary: null,
    secondaryLabel: null,
    secondaryColor: null,
    line: `${added}. ${showRecord ? trackRecord(solid, graded) : tracked > 0 ? `${tracked} ${tracked === 1 ? "game" : "games"} tracked between them.` : trackRecord(solid, graded)}`,
    cta: null,
    artSlug: null,
    artTitle: null,
    artCancelled: false,
    marks: carded.map((studio) => ({ slug: studio.slug, name: studio.name })),
    lineup,
  };
  return [{ slide, date: newest }];
}

function majorEventSlides(
  events: HeroEvent[],
  moves: HeroMove[],
  today: string,
  cancelled: Set<string>,
): { slide: HeroSlide; date: string }[] {
  const moveByGame = new Map<string, HeroMove>();
  for (const move of moves) {
    if (move.pointDelta === 0) continue;
    const current = moveByGame.get(move.slug);
    if (!current || Math.abs(move.pointDelta) > Math.abs(current.pointDelta))
      moveByGame.set(move.slug, move);
  }
  return events
    .filter((event) => isMajorEvent(event) && inWindow(event.date, today, 7))
    .sort(
      (a, b) =>
        (b.date ?? "").localeCompare(a.date ?? "") ||
        compareTitle(a.headline, b.headline),
    )
    .map((event) => {
      const move = event.gameSlug ? moveByGame.get(event.gameSlug) : undefined;
      const delta = move && move.pointDelta !== 0 ? move.pointDelta : null;
      const subject = event.gameTitle ?? event.studioName ?? event.headline;
      const detail = firstSentence(event.summary) ?? event.headline;
      const line =
        delta == null
          ? detail
          : `${delta > 0 ? "Flop Risk rose" : "Flop Risk fell"} ${Math.abs(delta)} points. ${detail}`;
      const slide: HeroSlide = {
        id: `major-event:${event.id}`,
        type: "major-event",
        subject,
        kicker: majorLabel(event),
        title: event.headline,
        href: event.gameSlug
          ? `/games/${event.gameSlug}`
          : event.studioSlug
            ? `/studios/${event.studioSlug}`
            : null,
        studioSlug: event.studioSlug,
        studioName: event.studioName,
        nameList: subject === event.headline ? null : subject,
        platforms: event.platforms,
        releaseWindow: event.releaseWindow,
        stat: delta == null ? "" : signed(delta),
        statLabel: delta == null ? "" : "Points",
        statBand: null,
        secondary: null,
        secondaryLabel: null,
        secondaryColor:
          delta == null ? null : delta > 0 ? "var(--flop)" : "var(--hit)",
        line,
        cta: event.gameSlug
          ? heroCta("major-event", { scoreRose: delta != null && delta > 0 })
          : event.studioSlug
            ? heroCta("major-event", { studioOnly: true })
            : null,
        artSlug: event.gameSlug,
        artTitle: event.gameTitle,
        artCancelled: event.gameSlug != null && cancelled.has(event.gameSlug),
        marks:
          event.gameSlug || !event.studioSlug
            ? []
            : [{ slug: event.studioSlug, name: event.studioName ?? "Studio" }],
        lineup: [],
      };
      return { slide, date: event.date!.slice(0, 10) };
    });
}

function newRelease(games: HeroGame[], today: string): HeroSlide | null {
  const candidates = games.filter((game) => {
    if (!inWindow(game.releaseDate, today, 30)) return false;
    return game.launchFlopRisk != null || game.flopRisk != null;
  });
  candidates.sort(
    (a, b) =>
      (b.releaseDate ?? "").localeCompare(a.releaseDate ?? "") ||
      compareTitle(a.title, b.title),
  );
  const game = candidates[0];
  if (!game) return null;
  const risk = game.launchFlopRisk ?? game.flopRisk!;
  const band =
    game.calledBand && CLOSED.has(game.calledBand)
      ? game.calledBand
      : bandFromFlopRisk(risk);
  const out = game.releaseDate
    ? `Out ${formatPrecision(game.releaseDate.slice(0, 10), "day")}. `
    : "";
  return gameSlide("new-release", game, {
    kicker: "New release",
    stat: String(risk),
    statLabel: "Flop Risk",
    secondary: band,
    secondaryLabel: "Our call",
    secondaryColor: `var(--${band.toLowerCase()})`,
    line: `${out}We called it a ${band} before launch. See how it's landing so far; we grade it 60 days after release.`,
  });
}

function biggestMove(
  games: HeroGame[],
  moves: HeroMove[],
  today: string,
): HeroSlide | null {
  const bySlug = new Map(games.map((game) => [game.slug, game]));
  const ranked = moves
    .filter((move) => move.pointDelta !== 0 && Math.abs(move.pointDelta) >= 5)
    .filter(
      (move) =>
        move.date == null || inWindow(move.date, today, MOVE_FRESH_DAYS),
    )
    .map((move) => ({ move, game: bySlug.get(move.slug) }))
    .filter((row): row is { move: HeroMove; game: HeroGame } =>
      Boolean(row.game),
    );
  ranked.sort((a, b) => {
    const delta = Math.abs(b.move.pointDelta) - Math.abs(a.move.pointDelta);
    if (delta !== 0) return delta;
    const gap =
      bandGap(b.move.calledBand, b.move.outcomeBand) -
      bandGap(a.move.calledBand, a.move.outcomeBand);
    if (gap !== 0) return gap;
    if (b.move.flopRisk !== a.move.flopRisk)
      return b.move.flopRisk - a.move.flopRisk;
    return compareTitle(a.game.title, b.game.title);
  });
  const winner = ranked[0];
  if (!winner) return null;
  const { move, game } = winner;
  const reason = scoreMoveReason({
    pointDelta: move.pointDelta,
    called: move.calledBand,
    landed: move.outcomeBand,
    changeNote: move.changeNote,
  });
  const direction =
    move.pointDelta > 0
      ? `Flop Risk rose ${move.pointDelta} points.`
      : `Flop Risk fell ${Math.abs(move.pointDelta)} points.`;
  return gameSlide("biggest-move", game, {
    kicker: "Biggest score move",
    stat: String(move.flopRisk),
    statLabel: "Flop Risk",
    secondary: signed(move.pointDelta),
    secondaryLabel: "Points",
    secondaryColor: move.pointDelta > 0 ? "var(--flop)" : "var(--hit)",
    line: `${direction} ${reason}`,
  });
}

function openGames(games: HeroGame[]): HeroGame[] {
  // Cancelled games keep their pages but leave the open lists; a revived game comes back on its own.
  return games.filter(
    (game) =>
      !game.locked &&
      !game.cancelled &&
      game.flopRisk != null &&
      !CLOSED.has(game.outcomeBand ?? ""),
  );
}

function biggestOpenRisk(games: HeroGame[]): HeroSlide | null {
  const open = openGames(games)
    .slice()
    .sort(
      (a, b) => b.flopRisk! - a.flopRisk! || compareTitle(a.title, b.title),
    );
  const game = open[0];
  if (!game) return null;
  return gameSlide("biggest-open-risk", game, {
    kicker: "Biggest open risk",
    stat: String(game.flopRisk),
    statLabel: "Flop Risk",
    secondary: null,
    secondaryLabel: null,
    secondaryColor: null,
    line: `Still open. Flop Risk is ${game.flopRisk}, the highest call that is not locked.`,
  });
}

function biggestFlop(games: HeroGame[], today: string): HeroSlide | null {
  const misses = games
    .filter(
      (game) =>
        game.locked &&
        game.calledPreLaunch === true &&
        CLOSED.has(game.outcomeBand ?? "") &&
        inWindow(game.releaseDate, today, GRADED_FRESH_DAYS),
    )
    .map((game) => ({
      game,
      miss: bandsOff(game.calledBand, game.outcomeBand),
    }))
    .filter(
      (row): row is { game: HeroGame; miss: number } =>
        row.miss != null && row.miss > 0,
    );
  misses.sort((a, b) => {
    if (b.miss !== a.miss) return b.miss - a.miss;
    const band = (value: string | null) =>
      value === "Hit"
        ? 0
        : value === "Solid"
          ? 1
          : value === "Mixed"
            ? 2
            : value === "Flop"
              ? 3
              : -1;
    const landed = band(b.game.outcomeBand) - band(a.game.outcomeBand);
    if (landed !== 0) return landed;
    const risk = (b.game.flopRisk ?? -1) - (a.game.flopRisk ?? -1);
    if (risk !== 0) return risk;
    return compareTitle(a.game.title, b.game.title);
  });
  const winner = misses[0];
  if (!winner) return null;
  return gameSlide("biggest-flop", winner.game, {
    kicker: "Biggest flop",
    stat: winner.game.flopRisk == null ? "—" : String(winner.game.flopRisk),
    statLabel: "Flop Risk",
    secondary: null,
    secondaryLabel: null,
    secondaryColor: null,
    line: `Called ${winner.game.calledBand}, locked ${winner.game.outcomeBand}. ${bandsOffLabel(winner.miss)}.`,
  });
}

function newAnnouncement(
  events: HeroEvent[],
  today: string,
  cancelled: Set<string>,
): HeroSlide | null {
  const horizon = addDays(today, 90);
  const reveals = events.filter((event) => {
    if (
      event.type !== "reveal" ||
      event.status !== "confirmed" ||
      !event.gameSlug ||
      !event.gameTitle
    )
      return false;
    if (!event.releaseDate) return true;
    if (event.releaseDate.slice(0, 10) <= today) return false;
    return event.releaseDate.slice(0, 10) > horizon;
  });
  reveals.sort(
    (a, b) =>
      (b.date ?? "").localeCompare(a.date ?? "") ||
      compareTitle(a.headline, b.headline),
  );
  const event = reveals[0];
  if (!event?.gameSlug || !event.gameTitle) return null;
  const game: HeroGame = {
    slug: event.gameSlug,
    title: event.gameTitle,
    studioSlug: event.studioSlug ?? "",
    studioName: event.studioName ?? "",
    releaseDate: event.releaseDate,
    releaseWindow: event.releaseWindow,
    platforms: event.platforms,
    cancelled: event.gameSlug != null && cancelled.has(event.gameSlug),
    locked: false,
    flopRisk: null,
    launchFlopRisk: null,
    calledBand: null,
    outcomeBand: null,
    successScore: null,
  };
  const when = event.date
    ? formatPrecision(event.date, event.datePrecision)
    : "an undated reveal";
  const headline = /[.!]$/.test(event.headline)
    ? event.headline
    : `${event.headline}.`;
  return gameSlide("new-announcement", game, {
    kicker: "New announcement",
    stat: "",
    statLabel: "",
    secondary: null,
    secondaryLabel: null,
    secondaryColor: null,
    line: `${headline} Revealed ${when}. The release is not inside the next 90 days.`,
  });
}

function safestOpenBet(games: HeroGame[]): HeroSlide | null {
  const open = openGames(games)
    .slice()
    .sort(
      (a, b) => a.flopRisk! - b.flopRisk! || compareTitle(a.title, b.title),
    );
  const game = open[0];
  if (!game) return null;
  return gameSlide("safest-open-bet", game, {
    kicker: "Safest open bet",
    stat: String(game.flopRisk),
    statLabel: "Flop Risk",
    secondary: null,
    secondaryLabel: null,
    secondaryColor: null,
    line: `Still open. Flop Risk is ${game.flopRisk}, the lowest call that is not locked.`,
  });
}

function calledIt(games: HeroGame[], today: string): HeroSlide | null {
  const matches = games.filter(
    (game) =>
      game.locked &&
      game.calledPreLaunch === true &&
      inWindow(game.releaseDate, today, GRADED_FRESH_DAYS) &&
      game.calledBand &&
      game.outcomeBand &&
      game.calledBand === game.outcomeBand &&
      CLOSED.has(game.outcomeBand) &&
      game.successScore != null,
  );
  matches.sort(
    (a, b) =>
      b.successScore! - a.successScore! || compareTitle(a.title, b.title),
  );
  const game = matches[0];
  if (!game) return null;
  return gameSlide("called-it", game, {
    kicker: "Called it",
    stat: String(finalFlopScore(game.successScore!)),
    statLabel: FINAL_SCORE_LABEL,
    secondary: null,
    secondaryLabel: null,
    secondaryColor: null,
    line: `Called ${game.calledBand} and locked ${game.outcomeBand}. ${FINAL_SCORE_LABEL} ${finalFlopScore(game.successScore!)}: lower is better, same as Flop Risk.`,
  });
}

function lineupSlide(
  fields: Pick<
    HeroSlide,
    | "id"
    | "type"
    | "kicker"
    | "title"
    | "href"
    | "stat"
    | "statLabel"
    | "line"
    | "cta"
  >,
  lineup: HeroLineupItem[],
): HeroSlide {
  return {
    ...fields,
    subject: fields.title,
    studioSlug: null,
    studioName: null,
    nameList: null,
    platforms: [],
    releaseWindow: null,
    statBand: null,
    secondary: null,
    secondaryLabel: null,
    secondaryColor: null,
    artSlug: null,
    artTitle: null,
    artCancelled: false,
    marks: [],
    lineup,
  };
}

/** "Game Pass in December": the month's games, ranked by our score. Needs at least three. */
export function serviceMonthSlide(
  month: HeroServiceMonth | null,
): HeroSlide | null {
  if (!month || month.items.length < 3) return null;
  const name = monthName(month.month);
  const gamePass = month.service === "Game Pass";
  const dayOne = month.dayOne.slice(0, 2);
  const more =
    month.total > month.items.length
      ? `${month.total} games join in ${name}. `
      : "";
  const slide = lineupSlide(
    {
      id: `service-month:${month.service}:${month.month}`,
      type: "service-month",
      kicker: gamePass ? "Coming to Game Pass" : "This month on PS Plus",
      title: `${month.service} in ${name}`,
      href: gamePass ? "/game-pass" : "/ps-plus",
      stat: String(month.total),
      statLabel: `Games in ${name}`,
      line: `${more}${
        month.items
          .slice(0, LINEUP_SIZE)
          .some((item) => item.flopRisk != null || item.band)
          ? "Ranked by our score, best bet first."
          : "None of the top picks are scored yet."
      }${dayOne.length ? ` Day One: ${dayOne.join(", ")}.` : ""}`,
      cta: gamePass ? "See All Game Pass Games" : "See All PS Plus Games",
    },
    month.items.slice(0, LINEUP_SIZE),
  );
  slide.theme = gamePass ? "gamepass" : "psplus";
  return slide;
}

function scoredUpcoming(
  games: HeroGame[],
  today: string,
  days: number,
): HeroGame[] {
  const horizon = addDays(today, days);
  return games
    .filter((game) => {
      if (
        game.cancelled ||
        game.locked ||
        game.flopRisk == null ||
        !game.releaseDate
      )
        return false;
      const day = game.releaseDate.slice(0, 10);
      return day > today && day <= horizon;
    })
    .sort(
      (a, b) =>
        a.releaseDate!.localeCompare(b.releaseDate!) ||
        compareTitle(a.title, b.title),
    );
}

/** The next few scored launches on the calendar. */
function comingUp(games: HeroGame[], today: string): HeroSlide | null {
  const upcoming = scoredUpcoming(games, today, COMING_UP_DAYS);
  if (upcoming.length < 2) return null;
  const shown = upcoming.slice(0, LINEUP_SIZE);
  const safest = shown.slice().sort((a, b) => a.flopRisk! - b.flopRisk!)[0];
  return lineupSlide(
    {
      id: `coming-up:${today}`,
      type: "coming-up",
      kicker: "From the calendar",
      title: "Launching Soon",
      href: "/calendar",
      stat: String(upcoming.length),
      statLabel: `Launches in ${COMING_UP_DAYS} days`,
      line: `The next scored launches, soonest first. Safest of the bunch: ${safest.title} at ${safest.flopRisk}.`,
      cta: heroCta("coming-up"),
    },
    shown.map((game) => ({
      slug: game.slug,
      title: game.title,
      poster: null,
      flopRisk: game.flopRisk,
      band: game.calledBand ?? bandFromFlopRisk(game.flopRisk!),
      tag: shortDate(game.releaseDate!),
    })),
  );
}

/** "Launches in 82 days": one scored game inside the 90-day window, picked by the seed. */
function countdown(
  games: HeroGame[],
  today: string,
  random: () => number,
): HeroSlide | null {
  const window = scoredUpcoming(games, today, COUNTDOWN_DAYS);
  if (!window.length) return null;
  const game = window[Math.floor(random() * window.length)];
  const days = daysBetween(today, game.releaseDate!);
  const band = game.calledBand ?? bandFromFlopRisk(game.flopRisk!);
  const slide = gameSlide("countdown", game, {
    kicker: days === 1 ? "Launches tomorrow" : `Launches in ${days} days`,
    stat: String(game.flopRisk),
    statLabel: "Flop Risk",
    secondary: String(days),
    secondaryLabel: days === 1 ? "Day to go" : "Days to go",
    secondaryColor: "#f4f4f5",
    line: `Out ${formatPrecision(game.releaseDate!.slice(0, 10), "day")}. We have it at ${band} right now. Think we're wrong? Your Call closes at launch.`,
  });
  slide.href = `/games/${game.slug}#call-story`;
  return slide;
}

function decidedAwardSlides(
  awards: DecidedAward[],
  today: string,
): { slide: HeroSlide; date: string }[] {
  return awards
    .filter((award) => awardHeroIsLive(award.kind, award.ended, today) && award.game.slug)
    .map((award) => {
      const flop = award.category === "biggest_flop";
      const type = flop ? "award-flop" : "award-safe";
      const slide = gameSlide(type, award.game, {
        kicker: `${flop ? "Worst Game" : "Best Game"} of ${award.label}`,
        stat:
          award.game.successScore != null
            ? String(finalFlopScore(award.game.successScore))
            : String(award.game.launchFlopRisk ?? award.game.flopRisk ?? ""),
        statLabel: award.game.successScore != null ? FINAL_SCORE_LABEL : "Flop Risk",
        secondary: null,
        secondaryLabel: null,
        secondaryColor: null,
        line: award.line,
      });
      slide.id = `${type}:${award.label}:${award.game.slug}`;
      return { slide, date: award.ended };
    });
}

export type HeroOptions = {
  /** Shuffle seed. Same seed, same order. */
  seed?: number;
  services?: (HeroServiceMonth | null)[];
  crowd?: HeroCrowdSplit[];
  epic?: HeroEpic | null;
  epicJokes?: string[];
};

/** Free on Epic: this week's giveaway (and next week's), with a rotating joke and the countdown to the next drop. */
export function epicSlide(
  epic: HeroEpic | null | undefined,
  today: string,
  random: () => number,
  jokes: string[],
): HeroSlide | null {
  if (!epic || epic.items.length === 0 || epic.freeNow === 0) return null;
  const joke = jokes.length ? jokes[Math.floor(random() * jokes.length)] : "";
  const days = epic.nextDrop
    ? Math.max(0, daysBetween(today, epic.nextDrop.slice(0, 10)))
    : null;
  const drop =
    days == null
      ? ""
      : days === 0
        ? " The next one drops today."
        : days === 1
          ? " The next one drops tomorrow."
          : ` The next one drops in ${days} days.`;
  const slide = lineupSlide(
    {
      id: `epic-free:${epic.items[0].title}`,
      type: "epic-free",
      kicker:
        epic.mystery && christmasSeason(today)
          ? "Epic's holiday mystery games"
          : "Free on Epic this week",
      title:
        epic.freeNow === 1
          ? `Free This Week: ${epic.items[0].title}`
          : `${epic.freeNow} Free Games This Week`,
      href: "/free-games",
      stat: "",
      statLabel: "",
      line: `${joke}${drop}`.trim(),
      cta: "Grab This Week's Free Games",
    },
    epic.items.slice(0, LINEUP_SIZE),
  );
  slide.theme = "epic";
  return slide;
}

/** A big storefront sale that's live today: links to the store's own sale page and says so under the button. */
/** The platforms each store sells for. */
const STORE_PLATFORMS: Record<StoreSale["store"], string[]> = {
  steam: ["PC"],
  epic: ["PC"],
  playstation: ["PS5", "PS4"],
  xbox: ["Xbox Series X|S", "Xbox One", "Xbox"],
  nintendo: ["Switch 2", "Switch"],
};

/**
 * Released games on the store's platforms that held up on our scores: graded Hit, then Solid, then the lowest Flop
 * Risk among released games still being scored. More than the slide shows, since the page drops games without art.
 * We don't know what's discounted, so these are "safe buys on this store", never "on sale".
 */
export function salePicks(
  games: HeroGame[],
  store: StoreSale["store"],
  today: string,
  limit = 16,
): HeroGame[] {
  const platforms = STORE_PLATFORMS[store];
  const consoles = Object.values(STORE_PLATFORMS).flat();
  // Only on this store's hardware (Mac, mobile and the like don't count against it): Ghost of Yōtei on PlayStation,
  // not God of War, which is on PC too.
  const exclusive = (game: HeroGame) =>
    game.platforms.every(
      (platform) => platforms.includes(platform) || !consoles.includes(platform),
    );
  const graded = (game: HeroGame) => game.outcomeBand != null;
  // Exclusives that landed, then shared games that landed, then exclusive and shared safe bets.
  const tier = (game: HeroGame) =>
    (graded(game) ? 0 : 2) + (exclusive(game) ? 0 : 1);
  const rank = (game: HeroGame) =>
    game.outcomeBand === "Hit" ? 0 : game.outcomeBand === "Solid" ? 1 : 2;
  return games
    .filter((game) => {
      if (game.cancelled || !game.releaseDate) return false;
      if (game.releaseDate.slice(0, 10) > today) return false;
      // Recent games only: back-catalog entries (Mass Effect 2, 2011's Modern Warfare 3) carry thin platform lists
      // that read as PC exclusives, and a sale slide should show what people are shopping for now.
      if (game.releaseDate.slice(0, 10) < addDays(today, -3 * 365)) return false;
      if (!game.platforms.some((platform) => platforms.includes(platform)))
        return false;
      if (game.outcomeBand) return game.outcomeBand === "Hit" || game.outcomeBand === "Solid";
      const risk = game.launchFlopRisk ?? game.flopRisk;
      return risk != null && risk <= 35;
    })
    .sort(
      (a, b) =>
        tier(a) - tier(b) ||
        rank(a) - rank(b) ||
        (rank(a) === 2
          ? (a.launchFlopRisk ?? a.flopRisk!) - (b.launchFlopRisk ?? b.flopRisk!)
          : (b.successScore ?? 0) - (a.successScore ?? 0)) ||
        b.releaseDate!.localeCompare(a.releaseDate!) ||
        compareTitle(a.title, b.title),
    )
    .slice(0, limit);
}

function salePickItems(games: HeroGame[], store: StoreSale["store"], today: string): HeroLineupItem[] {
  return salePicks(games, store, today).map((game) => ({
    slug: game.slug,
    title: game.title,
    poster: null,
    flopRisk: game.outcomeBand ? null : (game.launchFlopRisk ?? game.flopRisk),
    band: game.outcomeBand ?? bandFromFlopRisk(game.launchFlopRisk ?? game.flopRisk!),
    tag: game.outcomeBand ? `Landed ${game.outcomeBand}` : "Safe bet",
  }));
}

/** How long a sale runs, for its column: "Dec 17 – Jan 4 · 9 days left". Estimated end dates aren't printed. */
export function saleEnds(sale: StoreSale, today: string): string {
  if (sale.estimated) return `${shortDate(sale.start)} – into January`;
  const daysLeft = Math.max(0, daysBetween(today, sale.end));
  const left =
    daysLeft === 0 ? "ends today" : daysLeft === 1 ? "ends tomorrow" : `${daysLeft} days left`;
  return `${shortDate(sale.start)} – ${shortDate(sale.end)} · ${left}`;
}

/** Two or more store sales live: one slide with a column per store, so none waits for its day in the rotation. */
export function storeSalesSlide(
  sales: StoreSale[],
  today: string,
  games: HeroGame[] = [],
): HeroSlide {
  const slide = lineupSlide(
    {
      id: `store-sales:${sales.map((sale) => saleId(sale)).join("+")}`,
      type: "store-sales",
      kicker: `${sales.length} stores, live now`,
      // One heading over every store, so the columns don't each repeat "sale".
      title: /-(12|01)-/.test(`-${today.slice(5, 7)}-`) ? "Holiday Sales Are Live" : "Store Sales Are Live",
      href: null,
      stat: "",
      statLabel: "",
      line: "Check our Flop Risk before you buy: a cheap game that flopped is still a game that flopped.",
      cta: null,
    },
    [],
  );
  slide.sales = sales.map((sale) => ({
    store: sale.store,
    storeName: sale.storeName,
    saleName: sale.name,
    ends: saleEnds(sale, today),
    href: `/go/sale/${saleId(sale)}`,
    article: sale.article ?? null,
    picks: salePickItems(games, sale.store, today),
  }));
  return slide;
}

export function storeSaleSlide(
  sale: StoreSale,
  today: string,
  games: HeroGame[] = [],
): HeroSlide {
  const daysLeft = Math.max(0, daysBetween(today, sale.end));
  const ends = sale.estimated
    ? "Runs into January."
    : daysLeft === 0
      ? "Ends today."
      : daysLeft === 1
        ? "Ends tomorrow."
        : `Ends ${shortDate(sale.end)}, ${daysLeft} days left.`;
  const slide = lineupSlide(
    {
      id: `store-sale:${sale.store}:${sale.start}`,
      type: "store-sale",
      kicker: `Live on ${sale.storeName}`,
      title: `${sale.name} Is On`,
      href: `/go/sale/${saleId(sale)}`,
      stat: "",
      statLabel: "",
      line: `${ends} Check our Flop Risk before you buy: a cheap game that flopped is still a game that flopped.`,
      cta: `Shop the ${sale.name}`,
    },
    salePickItems(games, sale.store, today),
  );
  slide.theme = sale.store === "epic" ? "epic" : sale.store;
  // The store stays the main button; our picks article is a second link under it.
  if (sale.article)
    slide.extraLink = { href: `/articles/${sale.article}`, label: "What We'd Buy" };
  slide.external = true;
  slide.ctaNote = `You'll be taken to the ${/store$/i.test(sale.storeName) ? sale.storeName : `${sale.storeName} store`}.`;
  return slide;
}

/** Christmas shopping season: Black Friday week through Christmas Day. */
export function christmasSeason(today: string): boolean {
  const md = today.slice(5, 10);
  return md >= "11-20" && md <= "12-25";
}

/**
 * Gift picks: games out in the last four months or before Christmas, best landed first (graded Hit and Solid),
 * then lowest Flop Risk. Shared by the hero and the gift guide.
 */
export function giftPicks(
  games: HeroGame[],
  today: string,
  limit = 4,
): HeroGame[] {
  const from = addDays(today, -120);
  const christmas = `${today.slice(0, 4)}-12-24`;
  const landed = (game: HeroGame) =>
    game.outcomeBand === "Hit"
      ? 0
      : game.outcomeBand === "Solid"
        ? 1
        : game.outcomeBand
          ? 9
          : 2;
  return games
    .filter((game) => {
      if (game.cancelled || !game.releaseDate) return false;
      if (game.outcomeBand === "Mixed" || game.outcomeBand === "Flop")
        return false;
      const risk = game.launchFlopRisk ?? game.flopRisk;
      if (risk == null || risk > 40) return false;
      const day = game.releaseDate.slice(0, 10);
      return day >= from && day <= christmas;
    })
    .sort(
      (a, b) =>
        landed(a) - landed(b) ||
        (a.launchFlopRisk ?? a.flopRisk!) - (b.launchFlopRisk ?? b.flopRisk!) ||
        compareTitle(a.title, b.title),
    )
    .slice(0, limit);
}

function holidayGift(games: HeroGame[], today: string): HeroSlide | null {
  if (!christmasSeason(today)) return null;
  const picks = giftPicks(games, today);
  if (picks.length < 3) return null;
  const slide = lineupSlide(
    {
      id: `holiday-gift:${today.slice(0, 4)}`,
      type: "holiday-gift",
      kicker: "Holiday gift guide",
      title: "The Perfect Gift for Your Gamer",
      href: "/gift-guide",
      stat: "",
      statLabel: "",
      line: "Fair warning: they probably already bought it. Publishers ship the big ones in October and November, well before you shop. If they haven't, these are our safest bets under the tree.",
      cta: "Open the Gift Guide",
    },
    picks.map((game) => ({
      slug: game.slug,
      title: game.title,
      poster: null,
      flopRisk: game.outcomeBand
        ? null
        : (game.launchFlopRisk ?? game.flopRisk),
      band:
        game.outcomeBand ??
        game.calledBand ??
        bandFromFlopRisk(game.launchFlopRisk ?? game.flopRisk!),
      tag: game.outcomeBand
        ? `Landed ${game.outcomeBand}`
        : `Out ${shortDate(game.releaseDate!)}`,
    })),
  );
  slide.theme = "christmas";
  return slide;
}

/** Graded on its final-grade run, not a back-catalog game graded long after. */
function onSchedule(game: HeroGame): boolean {
  const due = gradeRunDate(game.releaseDate);
  return (
    due != null &&
    game.gradedAt != null &&
    game.gradedAt.slice(0, 10) <= addDays(due, 3)
  );
}

/**
 * Grade Day: a game we called before launch, graded on its final-grade run (final score posted in the
 * last three days), or whose final grade posts today. Back-catalog locks never qualify.
 */
function gradeDaySlides(
  games: HeroGame[],
  today: string,
): { slide: HeroSlide; date: string }[] {
  const graded = games
    .filter(
      (game) =>
        game.locked &&
        game.calledPreLaunch === true &&
        onSchedule(game) &&
        game.gradedAt &&
        inWindow(game.gradedAt, today, 3) &&
        CLOSED.has(game.outcomeBand ?? ""),
    )
    .sort(
      (a, b) =>
        b.gradedAt!.localeCompare(a.gradedAt!) ||
        compareTitle(a.title, b.title),
    )
    .slice(0, 1)
    .map((game) => {
      const miss = bandsOff(game.calledBand, game.outcomeBand);
      const verdict =
        miss === 0
          ? "We called it."
          : miss == null
            ? ""
            : `${bandsOffLabel(Math.abs(miss))}.`;
      const slide = gameSlide("grade-day", game, {
        kicker: "It's Grade Day",
        stat:
          game.successScore == null
            ? ""
            : String(finalFlopScore(game.successScore)),
        statLabel: game.successScore == null ? "" : FINAL_SCORE_LABEL,
        secondary: game.outcomeBand,
        secondaryLabel: "Final grade",
        secondaryColor: `var(--${game.outcomeBand!.toLowerCase()})`,
        line: `The final score is in. We called it ${game.calledBand ?? "—"} before launch; it landed ${game.outcomeBand}. ${verdict}`.trim(),
      });
      slide.cta = "See How We Did";
      slide.theme = "celebration";
      slide.statBand = game.outcomeBand;
      return { slide, date: game.gradedAt!.slice(0, 10) };
    });
  if (graded.length) return graded;
  return games
    .filter(
      (game) =>
        !game.locked &&
        !game.cancelled &&
        game.calledPreLaunch === true &&
        game.releaseDate &&
        gradeRunDate(game.releaseDate) === today,
    )
    .sort((a, b) => compareTitle(a.title, b.title))
    .slice(0, 1)
    .map((game) => {
      const risk = game.launchFlopRisk ?? game.flopRisk;
      const band =
        game.calledBand ?? (risk == null ? null : bandFromFlopRisk(risk));
      const slide = gameSlide("grade-day", game, {
        kicker: "Grade Day is today",
        stat: risk == null ? "" : String(risk),
        statLabel: risk == null ? "" : "Flop Risk",
        secondary: band,
        secondaryLabel: band ? "Our call" : null,
        secondaryColor: band ? `var(--${band.toLowerCase()})` : null,
        line: `Final grade day. The final score posts at today's update${band ? `, and we find out if our ${band} call holds` : ""}.`,
      });
      slide.cta = "Watch the Grade";
      slide.theme = "celebration";
      return { slide, date: today };
    });
}

/** Us vs. the Crowd: the open game with the most readers disagreeing with our call. */
function crowdSplitSlides(
  games: HeroGame[],
  splits: HeroCrowdSplit[],
  today: string,
): { slide: HeroSlide; date: string }[] {
  const bySlug = new Map(games.map((game) => [game.slug, game]));
  const ranked = splits
    .map((split) => ({ split, game: bySlug.get(split.slug) }))
    .filter((row): row is { split: HeroCrowdSplit; game: HeroGame } => {
      const game = row.game;
      if (!game || game.locked || game.cancelled || game.flopRisk == null)
        return false;
      const ours = game.calledBand ?? bandFromFlopRisk(game.flopRisk);
      return row.split.crowd !== ours;
    })
    .sort(
      (a, b) =>
        b.split.votes - a.split.votes ||
        compareTitle(a.game.title, b.game.title),
    );
  const top = ranked[0];
  if (!top) return [];
  const ours = top.game.calledBand ?? bandFromFlopRisk(top.game.flopRisk!);
  const slide = gameSlide("crowd-split", top.game, {
    kicker: "Us vs. the Crowd",
    stat: String(top.game.flopRisk),
    statLabel: "Flop Risk",
    secondary: top.split.crowd,
    secondaryLabel: "Readers say",
    secondaryColor: `var(--${top.split.crowd.toLowerCase()})`,
    line: `We have it at ${ours}. ${top.split.votes} readers say ${top.split.crowd}. Somebody's wrong, and launch will tell. Voting closes on release day.`,
  });
  slide.cta = "Make Your Call";
  slide.href = `/games/${top.game.slug}#call-story`;
  return [{ slide, date: today }];
}

/** Slides about a game pulled from the rotation (content/hero-hidden.ts) never show. */
function hiddenFromHero(slide: HeroSlide): boolean {
  return slide.artSlug != null && HERO_HIDDEN_GAMES.has(slide.artSlug);
}

export function buildHeroSlides(
  facts: HeroFacts,
  today: string,
  options: HeroOptions = {},
): HeroSlide[] {
  const seed = options.seed ?? Number(today.replace(/-/g, ""));
  const random = seeded(seed + 7);
  const cancelled = new Set(
    facts.games.filter((game) => game.cancelled).map((game) => game.slug),
  );
  const rare = [
    ...nowTrackedSlides(facts.studios, facts.games, today),
    ...majorEventSlides(facts.events, facts.moves, today, cancelled),
    ...decidedAwardSlides(facts.decidedAwards ?? [], today),
    ...gradeDaySlides(facts.games, today),
    ...crowdSplitSlides(facts.games, options.crowd ?? [], today),
  ]
    .filter((entry) => !hiddenFromHero(entry.slide))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, RARE_CAP)
    .map((entry) => entry.slide);
  // In season, the holiday card always makes the hero, ahead of the rare slides.
  const gift = holidayGift(facts.games, today);
  if (gift) rare.unshift(gift);
  // Big store sales are time-limited, so a live one always makes the hero (up to three, rotating daily).
  // The holiday banner owns the hero through Christmas; store sales take over from Dec 26.
  if (!christmasSeason(today))
    rare.unshift(
      ...(liveSales(today).length >= 2
        ? [storeSalesSlide(liveSales(today), today, facts.games)]
        : heroSales(today).map((sale) => storeSaleSlide(sale, today, facts.games))),
    );
  const regular = [
    newRelease(facts.games, today),
    biggestMove(facts.games, facts.moves, today),
    biggestOpenRisk(facts.games),
    biggestFlop(facts.games, today),
    newAnnouncement(facts.events, today, cancelled),
    safestOpenBet(facts.games),
    calledIt(facts.games, today),
    ...(options.services ?? []).map(serviceMonthSlide),
    comingUp(facts.games, today),
    countdown(facts.games, today, random),
    epicSlide(options.epic, today, random, options.epicJokes ?? []),
  ].filter((slide): slide is HeroSlide => slide != null && !hiddenFromHero(slide));
  // Different mix each visit. What's happening now (launches, this month's services, fresh moves) goes ahead of
  // the evergreen picks; each group is shuffled. The same game never gets two slides.
  const TIMELY = new Set<HeroSlide["type"]>([
    "countdown",
    "coming-up",
    "service-month",
    "new-release",
    "biggest-move",
    "epic-free",
  ]);
  const ordered = [
    ...shuffle(
      regular.filter((slide) => TIMELY.has(slide.type)),
      seed,
    ),
    ...shuffle(
      regular.filter((slide) => !TIMELY.has(slide.type)),
      seed + 1,
    ),
  ];
  const seen = new Set(rare.map((slide) => slide.artSlug).filter(Boolean));
  const picked: HeroSlide[] = [];
  for (const slide of ordered) {
    if (slide.artSlug && seen.has(slide.artSlug)) continue;
    if (slide.artSlug) seen.add(slide.artSlug);
    picked.push(slide);
  }
  return [...rare, ...picked].slice(0, SLIDE_CAP);
}
