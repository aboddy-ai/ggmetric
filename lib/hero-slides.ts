import { awardHeroIsLive } from "./awards";
import { bandsOff, bandsOffLabel, formatPrecision, scoreMoveReason } from "./format";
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
};

export type HeroMove = {
  slug: string;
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
  ended: string;
  label: string;
  category: "biggest_flop" | "safest_bet";
  hindsight: boolean;
  game: HeroGame;
  line: string;
};

export type HeroMark = { slug: string; name: string };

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
    | "award-safe";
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
};

const RARE_CAP = 2;
const SLIDE_CAP = 5;

/** The first slide is GTA VI when that game is in the set, otherwise the Watch List leader. */
export function heroStartIndex(slides: Pick<HeroSlide, "href" | "type">[]): number {
  if (slides.length <= 1) return 0;
  const gta = slides.findIndex((slide) => slide.href === "/games/grand-theft-auto-vi");
  if (gta >= 0) return gta;
  const watch = slides.findIndex((slide) => slide.type === "biggest-open-risk");
  return watch >= 0 ? watch : 0;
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
  if (event.type === "departure") return /\bdirector\b|\bcreative lead\b/.test(text);
  if (event.type === "layoffs" || event.type === "delay" || event.type === "acquisition" || event.type === "sale") {
    return true;
  }
  if (event.type === "restart") return true;
  if (event.type === "shutdown" || event.type === "closure" || event.type === "cancellation") return true;
  if (event.type === "revival") return true;
  if (/\bscrapped\b/.test(text) && /\b(version|build|restart)\b/.test(text)) return true;
  if (/live[- ]service pivot|pivot(?:ing|ed)? (?:to|toward) (?:a )?live[- ]service/.test(text)) return true;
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
export function heroCta(type: HeroSlide["type"], opts: { scoreRose?: boolean; studioOnly?: boolean } = {}): string {
  if (opts.studioOnly) return type === "now-tracked" ? "Meet the Studio" : "See the Studio's Record";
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
    default:
      return "See the Full Story";
  }
}

function gameSlide(
  type: HeroSlide["type"],
  game: HeroGame,
  fields: Pick<HeroSlide, "kicker" | "stat" | "statLabel" | "secondary" | "secondaryLabel" | "secondaryColor" | "line">,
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
    statBand: fields.statLabel === "Flop Risk" ? (game.calledBand ?? game.outcomeBand) : null,
    secondary: fields.secondary,
    secondaryLabel: fields.secondaryLabel,
    secondaryColor: fields.secondaryColor,
    line: fields.line,
    cta: heroCta(type),
    artSlug: game.slug,
    artTitle: game.title,
    artCancelled: game.cancelled,
    marks: [],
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

function nowTrackedSlides(studios: HeroStudio[], today: string): { slide: HeroSlide; date: string }[] {
  const recent = studios.filter((studio) => inWindow(studio.added, today, 7));
  const byDay = new Map<string, HeroStudio[]>();
  for (const studio of recent) {
    const day = studio.added.slice(0, 10);
    const group = byDay.get(day) ?? [];
    group.push(studio);
    byDay.set(day, group);
  }
  return [...byDay.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([day, group]) => {
      const ordered = group.slice().sort((a, b) => compareTitle(a.name, b.name));
      const solid = ordered.reduce((sum, studio) => sum + studio.solidOrBetter, 0);
      const graded = ordered.reduce((sum, studio) => sum + studio.graded, 0);
      const added = formatPrecision(day, "day");
      const single = ordered.length === 1 ? ordered[0] : null;
      const slide: HeroSlide = {
        id: single ? `now-tracked:${single.slug}` : `now-tracked:${day}`,
        type: "now-tracked",
        subject: single ? single.name : ordered.map((studio) => studio.name).join(", "),
        kicker: "Now tracked",
        title: single ? single.name : `${ordered.length} studios`,
        href: single ? `/studios/${single.slug}` : null,
        studioSlug: single?.slug ?? null,
        studioName: single?.name ?? null,
        nameList: single ? null : ordered.slice(0, NAME_PREVIEW).map((studio) => studio.name).join(", "),
        platforms: [],
        releaseWindow: null,
        stat: graded === 0 ? "—" : `${solid}/${graded}`,
        statLabel: "Hit or Solid",
        statBand: null,
        secondary: null,
        secondaryLabel: null,
        secondaryColor: null,
        line: `Added ${added}. ${trackRecord(solid, graded)}`,
        cta: single ? heroCta("now-tracked", { studioOnly: true }) : null,
        artSlug: null,
        artTitle: null,
        artCancelled: false,
        marks: ordered.map((studio) => ({ slug: studio.slug, name: studio.name })),
      };
      return { slide, date: day };
    });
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
    if (!current || Math.abs(move.pointDelta) > Math.abs(current.pointDelta)) moveByGame.set(move.slug, move);
  }
  return events
    .filter((event) => isMajorEvent(event) && inWindow(event.date, today, 7))
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "") || compareTitle(a.headline, b.headline))
    .map((event) => {
      const move = event.gameSlug ? moveByGame.get(event.gameSlug) : undefined;
      const delta = move && move.pointDelta !== 0 ? move.pointDelta : null;
      const subject = event.gameTitle ?? event.studioName ?? event.headline;
      const detail = firstSentence(event.summary) ?? event.headline;
      const line = delta == null ? detail : `${delta > 0 ? "Flop Risk rose" : "Flop Risk fell"} ${Math.abs(delta)} points. ${detail}`;
      const slide: HeroSlide = {
        id: `major-event:${event.id}`,
        type: "major-event",
        subject,
        kicker: majorLabel(event),
        title: event.headline,
        href: event.gameSlug ? `/games/${event.gameSlug}` : event.studioSlug ? `/studios/${event.studioSlug}` : null,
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
        secondaryColor: delta == null ? null : delta > 0 ? "var(--flop)" : "var(--hit)",
        line,
        cta: event.gameSlug
          ? heroCta("major-event", { scoreRose: delta != null && delta > 0 })
          : event.studioSlug
            ? heroCta("major-event", { studioOnly: true })
            : null,
        artSlug: event.gameSlug,
        artTitle: event.gameTitle,
        artCancelled: event.gameSlug != null && cancelled.has(event.gameSlug),
        marks: event.gameSlug || !event.studioSlug ? [] : [{ slug: event.studioSlug, name: event.studioName ?? "Studio" }],
      };
      return { slide, date: event.date!.slice(0, 10) };
    });
}

function newRelease(games: HeroGame[], today: string): HeroSlide | null {
  const candidates = games.filter((game) => {
    if (!inWindow(game.releaseDate, today, 30)) return false;
    return game.launchFlopRisk != null || game.flopRisk != null;
  });
  candidates.sort((a, b) => (b.releaseDate ?? "").localeCompare(a.releaseDate ?? "") || compareTitle(a.title, b.title));
  const game = candidates[0];
  if (!game) return null;
  const risk = game.launchFlopRisk ?? game.flopRisk!;
  const band = game.calledBand && CLOSED.has(game.calledBand) ? game.calledBand : bandFromFlopRisk(risk);
  const out = game.releaseDate ? `Out ${formatPrecision(game.releaseDate.slice(0, 10), "day")}. ` : "";
  return gameSlide("new-release", game, {
    kicker: "New release",
    stat: String(risk),
    statLabel: "Flop Risk",
    secondary: band,
    secondaryLabel: "Our call",
    secondaryColor: `var(--${band.toLowerCase()})`,
    line: `${out}We called it a ${band} before launch. See how it's landing so far; we grade it 90 days after release.`,
  });
}

function biggestMove(games: HeroGame[], moves: HeroMove[]): HeroSlide | null {
  const bySlug = new Map(games.map((game) => [game.slug, game]));
  const ranked = moves
    .filter((move) => move.pointDelta !== 0 && Math.abs(move.pointDelta) >= 5)
    .map((move) => ({ move, game: bySlug.get(move.slug) }))
    .filter((row): row is { move: HeroMove; game: HeroGame } => Boolean(row.game));
  ranked.sort((a, b) => {
    const delta = Math.abs(b.move.pointDelta) - Math.abs(a.move.pointDelta);
    if (delta !== 0) return delta;
    const gap = bandGap(b.move.calledBand, b.move.outcomeBand) - bandGap(a.move.calledBand, a.move.outcomeBand);
    if (gap !== 0) return gap;
    if (b.move.flopRisk !== a.move.flopRisk) return b.move.flopRisk - a.move.flopRisk;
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
  const direction = move.pointDelta > 0 ? `Flop Risk rose ${move.pointDelta} points.` : `Flop Risk fell ${Math.abs(move.pointDelta)} points.`;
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
    (game) => !game.locked && !game.cancelled && game.flopRisk != null && !CLOSED.has(game.outcomeBand ?? ""),
  );
}

function biggestOpenRisk(games: HeroGame[]): HeroSlide | null {
  const open = openGames(games).slice().sort((a, b) => (b.flopRisk! - a.flopRisk!) || compareTitle(a.title, b.title));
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

function biggestFlop(games: HeroGame[]): HeroSlide | null {
  const misses = games
    .filter((game) => game.locked && CLOSED.has(game.outcomeBand ?? ""))
    .map((game) => ({ game, miss: bandsOff(game.calledBand, game.outcomeBand) }))
    .filter((row): row is { game: HeroGame; miss: number } => row.miss != null && row.miss > 0);
  misses.sort((a, b) => {
    if (b.miss !== a.miss) return b.miss - a.miss;
    const band = (value: string | null) => (value === "Hit" ? 0 : value === "Solid" ? 1 : value === "Mixed" ? 2 : value === "Flop" ? 3 : -1);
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

function newAnnouncement(events: HeroEvent[], today: string, cancelled: Set<string>): HeroSlide | null {
  const horizon = addDays(today, 90);
  const reveals = events.filter((event) => {
    if (event.type !== "reveal" || event.status !== "confirmed" || !event.gameSlug || !event.gameTitle) return false;
    if (!event.releaseDate) return true;
    if (event.releaseDate.slice(0, 10) <= today) return false;
    return event.releaseDate.slice(0, 10) > horizon;
  });
  reveals.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "") || compareTitle(a.headline, b.headline));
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
  const when = event.date ? formatPrecision(event.date, event.datePrecision) : "an undated reveal";
  const headline = /[.!]$/.test(event.headline) ? event.headline : `${event.headline}.`;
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
  const open = openGames(games).slice().sort((a, b) => (a.flopRisk! - b.flopRisk!) || compareTitle(a.title, b.title));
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

function calledIt(games: HeroGame[]): HeroSlide | null {
  const matches = games.filter(
    (game) =>
      game.locked &&
      game.calledBand &&
      game.outcomeBand &&
      game.calledBand === game.outcomeBand &&
      CLOSED.has(game.outcomeBand) &&
      game.successScore != null,
  );
  matches.sort((a, b) => (b.successScore! - a.successScore!) || compareTitle(a.title, b.title));
  const game = matches[0];
  if (!game) return null;
  return gameSlide("called-it", game, {
    kicker: "Called it",
    stat: String(game.successScore),
    statLabel: "Success Score",
    secondary: null,
    secondaryLabel: null,
    secondaryColor: null,
    line: `Called ${game.calledBand} and locked ${game.outcomeBand}. Success Score is ${game.successScore}.`,
  });
}

function decidedAwardSlides(awards: DecidedAward[], today: string): { slide: HeroSlide; date: string }[] {
  return awards
    .filter((award) => awardHeroIsLive(award.ended, today) && award.game.slug)
    .map((award) => {
      const flop = award.category === "biggest_flop";
      const type = flop ? "award-flop" : "award-safe";
      const slide = gameSlide(type, award.game, {
        kicker: `${flop ? "Biggest Flop" : "Safest Bet"} of ${award.label}`,
        stat: String(award.game.launchFlopRisk ?? award.game.flopRisk ?? ""),
        statLabel: "Flop Risk",
        secondary: null,
        secondaryLabel: null,
        secondaryColor: null,
        line: award.hindsight && flop ? `${award.line} Hindsight.` : award.line,
      });
      slide.id = `${type}:${award.label}:${award.game.slug}`;
      return { slide, date: award.ended };
    });
}

export function buildHeroSlides(facts: HeroFacts, today: string): HeroSlide[] {
  const cancelled = new Set(facts.games.filter((game) => game.cancelled).map((game) => game.slug));
  const rare = [
    ...nowTrackedSlides(facts.studios, today),
    ...majorEventSlides(facts.events, facts.moves, today, cancelled),
    ...decidedAwardSlides(facts.decidedAwards ?? [], today),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, RARE_CAP)
    .map((entry) => entry.slide);
  const regular = [
    newRelease(facts.games, today),
    biggestMove(facts.games, facts.moves),
    biggestOpenRisk(facts.games),
    biggestFlop(facts.games),
    newAnnouncement(facts.events, today, cancelled),
    safestOpenBet(facts.games),
    calledIt(facts.games),
  ].filter((slide): slide is HeroSlide => slide != null);
  return [...rare, ...regular].slice(0, SLIDE_CAP);
}
