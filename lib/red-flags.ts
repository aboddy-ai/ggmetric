/**
 * Red flags and the confidence range, computed at read time.
 *
 * Events on or before a game's baseline snapshot are already in that score.
 * They stay on the page and add nothing. An event dated later adds its points,
 * capped at +4 on each signal, unless the displayed snapshot already moved
 * Dev Turmoil for that same delay. The stored snapshot is left as it is.
 *
 * The range is a first version. It is not calibrated.
 */

import { AI_SLOP_CAP, aiSlopPoints, aiSlopSeverity } from "./ai-slop";
import { addMonths, formatPrecision } from "./format";

export const FLAG_CAP = 4;
export const HALF_WIDTH_START = 15;
export const HALF_WIDTH_FLOOR = 4;
export const SOURCED_EVENT_DISCOUNT_CAP = 8;

export type FlagParent =
  | "veteran_exodus"
  | "dev_turmoil"
  | "publisher_interference"
  | "public_sentiment"
  | "team_genre_fit"
  | "ai_slop";

const PARENT_NAME: Record<FlagParent, string> = {
  veteran_exodus: "Veteran Exodus",
  dev_turmoil: "Dev Turmoil",
  publisher_interference: "Publisher Interference",
  public_sentiment: "Public Sentiment",
  team_genre_fit: "Team-Genre Fit",
  ai_slop: "AI Slop",
};

/** Most points a signal's flags can add. AI Slop runs 1–5 on its own; the rest stop at +4. */
const PARENT_CAP: Partial<Record<FlagParent, number>> = { ai_slop: AI_SLOP_CAP };

const SPEC_ORDER = [
  "director-left",
  "leadership-churn",
  "delays",
  "reboot",
  "layoffs",
  "radio-silence",
  "live-service",
  "ownership",
  "embargo",
  "review-copies",
  "outsourced",
  "new-genre",
  "ai-slop",
] as const;

export type FlagEvent = {
  id: string;
  type: string;
  date: string | null;
  datePrecision: string;
  headline: string;
  summary: string | null;
  status: string;
  gameSlug: string | null;
  sourceCount: number;
};

export type FlagGame = {
  title: string;
  slug: string;
  studioName: string;
  devStart: string | null;
  releaseDate: string | null;
};

export type FlagEffect = "in-score" | "moved";

export type RedFlag = {
  key: string;
  name: string;
  parent: FlagParent;
  parentName: string;
  points: number;
  counted: number;
  /** In the baseline score, or added because the event is after that snapshot. */
  effect: FlagEffect;
  status: "active" | "cleared";
  detail: string;
};

export type ConfidenceRange = {
  halfWidth: number;
  low: number;
  high: number;
  label: string;
};

export type FlagAssessment = {
  flags: RedFlag[];
  range: ConfidenceRange | null;
  /** Points added on top of the stored score. Zero when every flag is already in the baseline. */
  added: number;
};

type Draft = Omit<RedFlag, "parentName" | "counted" | "effect"> & {
  order: number;
  eventDate: string | null;
  /** The displayed snapshot already applied this event, so it adds nothing. */
  absorbed?: boolean;
};

export type SweepApplied = {
  since: string;
  until: string;
  delays: number;
};

const TURMOIL_STEP: Record<string, number> = {
  delay: 1,
  restart: 2,
  engine: 1,
  layoffs: 1,
};

/**
 * The sweep note is the stored reason. A delay counts as already applied only
 * when Dev Turmoil rose by the same formula total as the events in that sweep.
 */
export function sweepAlreadyCounted(note: string | null | undefined): SweepApplied | null {
  if (!note) return null;
  const window = note.match(/News sweep (\d{4}-\d{2}-\d{2}) to (\d{4}-\d{2}-\d{2})/);
  const moved = note.match(/Dev Turmoil moved from ([\d.]+) to ([\d.]+)/);
  const listed = note.match(/Game events in the sweep: ([^.]+)\./);
  if (!window || !moved || !listed) return null;
  const delta = Number(moved[2]) - Number(moved[1]);
  const counts = new Map<string, number>();
  for (const match of listed[1].matchAll(/(\d+) ([a-z]+)/g)) {
    counts.set(match[2], Number(match[1]));
  }
  let formula = 0;
  for (const [type, step] of Object.entries(TURMOIL_STEP)) {
    formula += (counts.get(type) ?? 0) * step;
  }
  if (!(delta > 0) || Math.abs(formula - delta) > 0.001) return null;
  return { since: window[1], until: window[2], delays: counts.get("delay") ?? 0 };
}

function day(value: string | null | undefined): string | null {
  if (!value) return null;
  return value.slice(0, 10);
}

function claim(event: Pick<FlagEvent, "headline">): string {
  return event.headline;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function studioAliases(studioName: string): string[] {
  const aliases = [studioName.trim()];
  const short = studioName.replace(/\s+games$/i, "").trim();
  if (short && short.toLowerCase() !== studioName.trim().toLowerCase()) aliases.push(short);
  return aliases.filter(Boolean);
}

function mentionsTitle(event: FlagEvent, title: string): boolean {
  const pattern = new RegExp(`\\b${escapeRegExp(title)}\\b`, "i");
  return pattern.test(claim(event));
}

function aboutGame(event: FlagEvent, game: FlagGame): boolean {
  if (event.gameSlug && event.gameSlug === game.slug) return true;
  return mentionsTitle(event, game.title);
}

function duringDev(date: string | null, game: FlagGame): boolean {
  const when = day(date);
  if (!when) return false;
  const start = day(game.devStart);
  const release = day(game.releaseDate);
  if (start && when < start) return false;
  if (release && when >= release) return false;
  return true;
}

function confirmed(event: FlagEvent): boolean {
  return event.status === "confirmed";
}

function inFinalYear(when: string, release: string): boolean {
  const start = addMonths(release, -12);
  const launchWindow = addMonths(release, -3);
  const ninety = shiftDays(release, -90);
  const end = ninety < launchWindow ? ninety : launchWindow;
  return when >= start && when < end;
}

function shiftDays(iso: string, days: number): string {
  const [year, month, dayOfMonth] = iso.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, dayOfMonth + days)).toISOString().slice(0, 10);
}

function directorLeft(event: FlagEvent): boolean {
  const text = claim(event);
  const leaving =
    event.type === "departure" ||
    /\b(leaves|left|resigns|resigned|steps down|stepped down|departed|laid off|fired)\b/i.test(text);
  const director =
    /\b(game director|creative director|narrative director|design director|art director|story director|creative lead|\bdirector\b)\b/i.test(
      text,
    );
  return leaving && director;
}

function leadershipDeparture(event: FlagEvent): boolean {
  const text = claim(event);
  const leaving =
    event.type === "departure" ||
    /\b(leaves|left|resigns|resigned|steps down|stepped down|departed|laid off|fired)\b/i.test(text);
  const role = /\b(director|creative lead|studio head|managing director)\b/i.test(text);
  return leaving && role;
}

function leadershipRoles(event: FlagEvent): number {
  const found = claim(event).match(
    /\b(narrative director|design director|art director|creative director|game director|story director|studio head|managing director|creative lead)\b/gi,
  );
  return new Set((found ?? []).map((role) => role.toLowerCase())).size;
}

function delayDestination(headline: string): string {
  const moved = headline.match(
    /\b(?:delayed|moved|slipped|pushed)(?:\s+\w+){0,4}?\s+to\s+((?:[A-Za-z]+\.?\s+)?\d{4})/i,
  );
  const chunk = moved?.[1] ?? headline;
  const monthYear = chunk.match(
    /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+(\d{4})\b/i,
  );
  if (monthYear) {
    const months: Record<string, string> = {
      jan: "01",
      january: "01",
      feb: "02",
      february: "02",
      mar: "03",
      march: "03",
      apr: "04",
      april: "04",
      may: "05",
      jun: "06",
      june: "06",
      jul: "07",
      july: "07",
      aug: "08",
      august: "08",
      sep: "09",
      sept: "09",
      september: "09",
      oct: "10",
      october: "10",
      nov: "11",
      november: "11",
      dec: "12",
      december: "12",
    };
    return `${monthYear[2]}-${months[monthYear[1].toLowerCase()]}`;
  }
  const year = chunk.match(/\b(20\d{2})\b/);
  return year?.[1] ?? chunk.trim().toLowerCase();
}

/** A flag cites this game's own events. A headline that leads with another game does not. */
function citesThisGame(event: FlagEvent, game: FlagGame): boolean {
  if (event.gameSlug && event.gameSlug !== game.slug) return false;
  if (event.gameSlug === game.slug) return true;
  if (!mentionsTitle(event, game.title)) return false;
  const at = event.headline.toLowerCase().indexOf(game.title.toLowerCase());
  const before = at < 0 ? "" : event.headline.slice(0, at);
  return !/\b(launches|releases|released|debuts)\b/i.test(before);
}

function delayClauseCites(headline: string, title: string): boolean {
  const match = headline.match(/\b(delayed|moved to|slipped|pushed to)\b/i);
  if (!match || match.index == null) return false;
  const clause = headline.slice(0, match.index).split(/[.;]/).pop() ?? "";
  return new RegExp(`\\b${escapeRegExp(title)}\\b`, "i").test(clause);
}

function isDelayReport(event: FlagEvent, game: FlagGame): boolean {
  if (!citesThisGame(event, game)) return false;
  if (event.type === "launch" && event.headline === `${game.title} releases`) return false;
  if (event.type === "delay") return true;
  if (!/\b(delayed|moved to|slipped|pushed to)\b/i.test(event.headline)) return false;
  return delayClauseCites(event.headline, game.title);
}

function isReboot(event: FlagEvent, game: FlagGame): boolean {
  if (!aboutGame(event, game)) return false;
  if (event.type === "reveal") return false;
  if (/officially announced/i.test(event.headline)) return false;
  if (event.type === "restart") return true;
  return /\b(rebooted|restarted)\b|development restart|mid-dev reboot/i.test(claim(event));
}

function layoffLanguage(text: string): boolean {
  return /layoff|laid off|job cuts?|jobs cut|staff cut|\bcut by\b/i.test(text);
}

function studioExcluded(text: string, studioName: string): boolean {
  return studioAliases(studioName).some((name) =>
    new RegExp(`${escapeRegExp(name)}[^.]{0,80}not among`, "i").test(text),
  );
}

function studioNamed(text: string, studioName: string): boolean {
  return studioAliases(studioName).some((name) => new RegExp(`\\b${escapeRegExp(name)}\\b`, "i").test(text));
}

function isStudioLayoff(event: FlagEvent, game: FlagGame): boolean {
  const text = claim(event);
  if (!layoffLanguage(text)) return false;
  if (studioExcluded(text, game.studioName)) return false;
  if (event.gameSlug === game.slug) return true;
  if (studioNamed(text, game.studioName)) return true;
  if (/\bcut by\b/i.test(text)) return false;
  return /company-wide layoffs|hit by .{0,40}layoffs/i.test(text);
}

function isOwnershipChange(event: FlagEvent, game: FlagGame): boolean {
  if (event.type !== "acquisition" && event.type !== "sale") return false;
  const text = claim(event);
  return studioAliases(game.studioName).some((name) => {
    const token = escapeRegExp(name);
    if (new RegExp(`acquired as\\s+${token}\\b`, "i").test(text)) return false;
    if (new RegExp(`\\b${token}\\b.{0,40}\\b(acquires|buys|purchases)\\b`, "i").test(text)) return false;
    return (
      new RegExp(`\\b(acquires|acquired|buys|bought|purchases|purchased|sold)\\b.{0,48}\\b${token}\\b`, "i").test(text) ||
      new RegExp(`\\b${token}\\b.{0,48}\\b(acquired|bought|sold)\\b`, "i").test(text)
    );
  });
}

function isLiveServiceFlip(event: FlagEvent, game: FlagGame): boolean {
  if (!aboutGame(event, game)) return false;
  return /live[- ]service pivot|pivot(?:s|ing|ed)? (?:to|toward) (?:a )?live[- ]service/i.test(claim(event));
}

function isEmbargo(event: FlagEvent, game: FlagGame): boolean {
  if (!aboutGame(event, game)) return false;
  return /review embargo|embargo on reviews|reviews? (?:are|were) embargoed/i.test(claim(event));
}

function isReviewCopiesWithheld(event: FlagEvent, game: FlagGame): boolean {
  if (!aboutGame(event, game)) return false;
  return /review cop(?:y|ies)[^.]{0,48}(withheld|denied|refused|not sent|not provided)|(?:withheld|no) review cop/i.test(
    claim(event),
  );
}

function isOutsourced(event: FlagEvent, game: FlagGame): boolean {
  if (!aboutGame(event, game)) return false;
  return /co-develop|outsourc/i.test(claim(event));
}

function isNewGenre(event: FlagEvent, game: FlagGame): boolean {
  if (!aboutGame(event, game)) return false;
  return /non-racing|new genre|first rpg|studio's first|studios' first/i.test(claim(event));
}

function releaseDay(events: FlagEvent[], game: FlagGame): string | null {
  const launch = events.find(
    (event) =>
      event.type === "launch" &&
      event.headline === `${game.title} releases` &&
      event.datePrecision === "day" &&
      day(event.date),
  );
  return day(launch?.date);
}

export function sourcedEventsAboutGame(events: FlagEvent[], game: FlagGame): number {
  return events.filter((event) => event.sourceCount > 0 && aboutGame(event, game)).length;
}

export function firmDateWithin12Months(events: FlagEvent[], game: FlagGame, asOf: string): boolean {
  const release = releaseDay(events, game);
  if (!release) return false;
  const today = day(asOf) ?? asOf;
  return release >= addMonths(today, -12) && release <= addMonths(today, 12);
}

export function halfWidth(sourcedEvents: number, firmWithin12Months: boolean): number {
  const fromEvents = Math.min(SOURCED_EVENT_DISCOUNT_CAP, Math.max(0, Math.floor(sourcedEvents)));
  const discount = fromEvents + (firmWithin12Months ? 2 : 0);
  return Math.max(HALF_WIDTH_FLOOR, HALF_WIDTH_START - discount);
}

export function confidenceRange(flopRisk: number, width: number): ConfidenceRange {
  const low = Math.max(0, flopRisk - width);
  const high = Math.min(100, flopRisk + width);
  return {
    halfWidth: width,
    low,
    high,
    label: `${flopRisk} (likely ${low}–${high})`,
  };
}

function draft(input: Omit<Draft, "order"> & { key: (typeof SPEC_ORDER)[number] }): Draft {
  return { ...input, order: SPEC_ORDER.indexOf(input.key) };
}

function latestDay(events: FlagEvent[]): string | null {
  let latest: string | null = null;
  for (const event of events) {
    const when = day(event.date);
    if (when && (!latest || when > latest)) latest = when;
  }
  return latest;
}

function afterBaseline(date: string | null, baseline: string | null): boolean {
  const when = day(date);
  return Boolean(baseline && when && when > baseline);
}

function absorbSweepDelays(
  listed: FlagEvent[],
  sweep: SweepApplied | null,
): { absorbed: FlagEvent[]; open: FlagEvent[] } {
  if (!sweep || sweep.delays <= 0) return { absorbed: [], open: listed };
  const inside: FlagEvent[] = [];
  const outside: FlagEvent[] = [];
  for (const event of listed) {
    const when = day(event.date);
    if (when && when >= sweep.since && when <= sweep.until) inside.push(event);
    else outside.push(event);
  }
  inside.sort((a, b) => (day(a.date) ?? "").localeCompare(day(b.date) ?? "") || a.id.localeCompare(b.id));
  return {
    absorbed: inside.slice(0, sweep.delays),
    open: [...inside.slice(sweep.delays), ...outside],
  };
}

function silenceEvents(events: FlagEvent[], game: FlagGame, asOf: string): FlagEvent[] {
  const today = day(asOf) ?? asOf;
  return events
    .filter((event) => {
      const when = day(event.date);
      if (!confirmed(event) || !when || when > today) return false;
      if (event.datePrecision !== "month" && event.datePrecision !== "day") return false;
      return aboutGame(event, game);
    })
    .sort((a, b) => (day(a.date) ?? "").localeCompare(day(b.date) ?? "") || a.id.localeCompare(b.id));
}

function radioFlags(events: FlagEvent[], game: FlagGame, asOf: string): Draft[] {
  const timeline = silenceEvents(events, game, asOf);
  const flags: Draft[] = [];
  const today = day(asOf) ?? asOf;
  for (let index = 0; index < timeline.length - 1; index += 1) {
    const start = timeline[index];
    const end = timeline[index + 1];
    const startDay = day(start.date);
    const endDay = day(end.date);
    if (!startDay || !endDay) continue;
    if (endDay < addMonths(startDay, 12)) continue;
    flags.push(
      draft({
        key: "radio-silence",
        name: "Radio Silence",
        parent: "dev_turmoil",
        points: 2,
        status: "cleared",
        detail: `Quiet from ${formatPrecision(startDay, start.datePrecision)} to ${formatPrecision(endDay, end.datePrecision)}. Later news cleared it.`,
        eventDate: endDay,
      }),
    );
  }
  const last = timeline[timeline.length - 1];
  const lastDay = day(last?.date);
  if (lastDay && today >= addMonths(lastDay, 12)) {
    flags.push(
      draft({
        key: "radio-silence",
        name: "Radio Silence",
        parent: "dev_turmoil",
        points: 2,
        status: "active",
        detail: `No confirmed news about the game since ${formatPrecision(lastDay, last?.datePrecision ?? "day")}.`,
        eventDate: addMonths(lastDay, 12),
      }),
    );
  }
  return flags;
}

function applyCap(flags: Draft[], baseline: string | null): { flags: RedFlag[]; added: number } {
  const countedByParent = new Map<FlagParent, number>();
  const active = flags
    .filter((flag) => flag.status === "active")
    .sort((a, b) => a.order - b.order || a.detail.localeCompare(b.detail));
  const withCounts: RedFlag[] = active.map((flag) => {
    const moves = afterBaseline(flag.eventDate, baseline) && !flag.absorbed;
    let counted = 0;
    if (moves) {
      const used = countedByParent.get(flag.parent) ?? 0;
      counted = Math.max(0, Math.min(flag.points, (PARENT_CAP[flag.parent] ?? FLAG_CAP) - used));
      countedByParent.set(flag.parent, used + counted);
    }
    return {
      ...flag,
      parentName: PARENT_NAME[flag.parent],
      counted,
      effect: moves ? "moved" : "in-score",
    };
  });
  const history: RedFlag[] = flags
    .filter((flag) => flag.status === "cleared")
    .sort((a, b) => a.order - b.order || a.detail.localeCompare(b.detail))
    .map((flag) => ({ ...flag, parentName: PARENT_NAME[flag.parent], counted: 0, effect: "in-score" }));
  const added = withCounts.reduce((sum, flag) => sum + flag.counted, 0);
  return { flags: [...withCounts, ...history], added };
}

function pushDated(
  flags: Draft[],
  groups: FlagEvent[][],
  build: (listed: FlagEvent[]) => Omit<Draft, "order" | "eventDate"> & { key: (typeof SPEC_ORDER)[number] },
) {
  for (const listed of groups) {
    if (listed.length === 0) continue;
    flags.push(draft({ ...build(listed), eventDate: latestDay(listed) }));
  }
}

export function assessGame(input: {
  game: FlagGame;
  events: FlagEvent[];
  flopRisk: number | null;
  asOf: string;
  baselineDate?: string | null;
  /** Latest snapshot note. Used only to avoid counting a delay the sweep already applied. */
  sweepNote?: string | null;
}): FlagAssessment {
  const { game, events } = input;
  const baseline = day(input.baselineDate);
  const sweep = sweepAlreadyCounted(input.sweepNote);
  const confirmedEvents = events.filter(confirmed);
  const flags: Draft[] = [];
  const splitByBaseline = (listed: FlagEvent[]) => [
    listed.filter((event) => !afterBaseline(event.date, baseline)),
    listed.filter((event) => afterBaseline(event.date, baseline)),
  ];

  const directors = confirmedEvents.filter(
    (event) => directorLeft(event) && (aboutGame(event, game) || duringDev(event.date, game)),
  );
  pushDated(flags, splitByBaseline(directors), (listed) => {
    const release = day(game.releaseDate);
    const raised = listed.some((event) => {
      const when = day(event.date);
      return when && release && event.datePrecision === "day" && inFinalYear(when, release);
    });
    return {
      key: "director-left",
      name: "Director Left",
      parent: "veteran_exodus",
      points: raised ? 3 : 2,
      status: "active",
      detail: listed.map((event) => event.headline).join(" "),
    };
  });

  const leaders = confirmedEvents.filter(
    (event) => leadershipDeparture(event) && duringDev(event.date, game) && (event.gameSlug == null || event.gameSlug === game.slug || aboutGame(event, game)),
  );
  const roleCount = (listed: FlagEvent[]) => listed.reduce((sum, event) => sum + Math.max(1, leadershipRoles(event)), 0);
  const [leadersBefore, leadersAfter] = splitByBaseline(leaders);
  const churnBefore = leadersBefore.length >= 2 || roleCount(leadersBefore) >= 2;
  const churnAll = leaders.length >= 2 || roleCount(leaders) >= 2;
  if (churnBefore) {
    flags.push(
      draft({
        key: "leadership-churn",
        name: "Leadership Churn",
        parent: "veteran_exodus",
        points: 2,
        status: "active",
        detail: leaders.map((event) => event.headline).join(" "),
        eventDate: latestDay(leadersBefore),
      }),
    );
  } else if (churnAll) {
    flags.push(
      draft({
        key: "leadership-churn",
        name: "Leadership Churn",
        parent: "veteran_exodus",
        points: 2,
        status: "active",
        detail: leaders.map((event) => event.headline).join(" "),
        eventDate: latestDay(leadersAfter),
      }),
    );
  }

  const slips = new Map<string, FlagEvent>();
  for (const event of confirmedEvents) {
    if (!isDelayReport(event, game)) continue;
    const key = delayDestination(event.headline);
    const existing = slips.get(key);
    if (!existing || (day(event.date) ?? "") < (day(existing.date) ?? "")) slips.set(key, event);
  }
  if (slips.size > 0) {
    const listed = [...slips.values()].sort((a, b) => (day(a.date) ?? "").localeCompare(day(b.date) ?? ""));
    const [before, after] = splitByBaseline(listed);
    const { absorbed, open } = absorbSweepDelays(after, sweep);
    const delayFlag = (group: FlagEvent[]) => ({
      key: "delays" as const,
      name: group.length === 1 ? "Delay" : "Delays",
      parent: "dev_turmoil" as const,
      points: Math.min(3, group.length),
      status: "active" as const,
      detail: group.map((event) => event.headline).join(" · "),
    });
    pushDated(flags, [before, open], delayFlag);
    if (absorbed.length > 0) {
      flags.push(draft({ ...delayFlag(absorbed), eventDate: latestDay(absorbed), absorbed: true }));
    }
  }

  const reboot = confirmedEvents.find((event) => isReboot(event, game));
  if (reboot) {
    flags.push(
      draft({
        key: "reboot",
        name: "Reboot Reported",
        parent: "dev_turmoil",
        points: 3,
        status: "active",
        detail: reboot.headline,
        eventDate: day(reboot.date),
      }),
    );
  }

  const layoff = confirmedEvents.find((event) => isStudioLayoff(event, game) && duringDev(event.date, game));
  if (layoff) {
    flags.push(
      draft({
        key: "layoffs",
        name: "Studio Layoffs Mid-Dev",
        parent: "dev_turmoil",
        points: 2,
        status: "active",
        detail: layoff.headline,
        eventDate: day(layoff.date),
      }),
    );
  }

  flags.push(...radioFlags(confirmedEvents, game, input.asOf));

  const pivot = confirmedEvents.find((event) => isLiveServiceFlip(event, game));
  if (pivot) {
    flags.push(
      draft({
        key: "live-service",
        name: "Live-Service Flip",
        parent: "publisher_interference",
        points: 3,
        status: "active",
        detail: pivot.headline,
        eventDate: day(pivot.date),
      }),
    );
  }

  const owner = confirmedEvents.find((event) => isOwnershipChange(event, game) && duringDev(event.date, game));
  if (owner) {
    flags.push(
      draft({
        key: "ownership",
        name: "Ownership Change Mid-Dev",
        parent: "publisher_interference",
        points: 1,
        status: "active",
        detail: owner.headline,
        eventDate: day(owner.date),
      }),
    );
  }

  const embargo = confirmedEvents.find((event) => isEmbargo(event, game));
  if (embargo) {
    const when = day(embargo.date);
    const release = day(game.releaseDate);
    const afterLaunch = Boolean(when && release && when >= release);
    flags.push(
      draft({
        key: "embargo",
        name: "Late Review Embargo",
        parent: "public_sentiment",
        points: afterLaunch ? 3 : 2,
        status: "active",
        detail: embargo.headline,
        eventDate: day(embargo.date),
      }),
    );
  }

  const copies = confirmedEvents.find((event) => isReviewCopiesWithheld(event, game));
  if (copies) {
    flags.push(
      draft({
        key: "review-copies",
        name: "Review Copies Withheld",
        parent: "public_sentiment",
        points: 2,
        status: "active",
        detail: copies.headline,
        eventDate: day(copies.date),
      }),
    );
  }

  const outsourced = confirmedEvents.find((event) => isOutsourced(event, game));
  if (outsourced) {
    flags.push(
      draft({
        key: "outsourced",
        name: "Outsourced Core Dev",
        parent: "team_genre_fit",
        points: 1,
        status: "active",
        detail: outsourced.headline,
        eventDate: day(outsourced.date),
      }),
    );
  }

  const genre = confirmedEvents.find((event) => isNewGenre(event, game));
  if (genre) {
    flags.push(
      draft({
        key: "new-genre",
        name: "New Genre for Team",
        parent: "team_genre_fit",
        points: 2,
        status: "active",
        detail: genre.headline,
        eventDate: day(genre.date),
      }),
    );
  }

  // AI Slop: stories about the game leaning on generative AI, or doing it badly. One flag, 1–5 points.
  const aiStories = confirmedEvents.filter((event) => aboutGame(event, game) && aiSlopSeverity(claim(event)) > 0);
  if (aiStories.length) {
    const listed = aiStories.slice().sort((a, b) => (day(a.date) ?? "").localeCompare(day(b.date) ?? ""));
    flags.push(
      draft({
        key: "ai-slop",
        name: "AI Slop",
        parent: "ai_slop",
        points: aiSlopPoints(listed.map((event) => aiSlopSeverity(claim(event)))),
        status: "active",
        detail: listed.map((event) => event.headline).join(" · "),
        eventDate: latestDay(listed),
      }),
    );
  }

  const sourced = sourcedEventsAboutGame(events, game);
  const firm = firmDateWithin12Months(events, game, input.asOf);
  const width = halfWidth(sourced, firm);
  const capped = applyCap(flags, baseline);
  const shown = input.flopRisk == null ? null : Math.min(100, Math.max(0, input.flopRisk + capped.added));
  return {
    flags: capped.flags,
    added: capped.added,
    range: shown == null ? null : confidenceRange(shown, width),
  };
}
