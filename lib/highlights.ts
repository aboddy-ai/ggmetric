import { formatPrecision } from "./format";
import { highlightOutletAllowed } from "./outlets";
import type { HeroEvent } from "./hero-slides";

export function highlightBelongsToStudio(
  row: { game_slug: string | null; game_studio_slug: string | null; event_studio_slug: string | null },
  studio: string,
) {
  if (!studio || studio === "all") return true;
  if (row.game_slug) return row.game_studio_slug === studio;
  return row.event_studio_slug === studio;
}

export const HIGHLIGHT_KINDS = [
  "layoffs",
  "lead",
  "delay",
  "restart",
  "pivot",
  "acquisition",
  "sale",
  "closure",
  "launch",
  "controversy",
] as const;

export type HighlightKind = (typeof HIGHLIGHT_KINDS)[number];

export type HighlightCard = {
  id: string;
  kind: HighlightKind;
  label: string;
  name: string;
  href: string;
  summary: string;
  dateLabel: string;
  sortDate: string;
  gameSlug: string | null;
  studioSlug: string | null;
};

const LABELS: Record<HighlightKind, string> = {
  layoffs: "Layoffs",
  lead: "Lead leaves",
  delay: "Delay",
  restart: "Restart",
  pivot: "Live-service pivot",
  acquisition: "Acquisition",
  sale: "Sale",
  closure: "Closure",
  launch: "Launch",
  controversy: "Controversy",
};

const ROUTINE = new Set(["note", "review", "baseline"]);

const CASE_FILE_ASIDE =
  /The case file marks development start years as approximate\.?|The case file marks this Upcoming\.[^.]*\.?/gi;

/** The sentence a highlight shows. Research asides stay in the stored summary for Sources. */
export function highlightSentence(headline: string, summary?: string | null): string {
  const head = headline.replace(/\s+/g, " ").trim();
  if (head && !/the case file marks/i.test(head)) return head;
  const cleaned = (summary ?? "").replace(CASE_FILE_ASIDE, " ").replace(/\s+/g, " ").trim();
  const first = cleaned.split(/(?<=[.!?])\s+/)[0]?.trim() ?? "";
  return first || head;
}

function eventText(event: Pick<HeroEvent, "headline" | "summary">): string {
  return `${event.headline} ${event.summary ?? ""}`.toLowerCase();
}

function isLeadLeaving(text: string): boolean {
  return /\bdirector\b|\bcreative lead\b/.test(text);
}

function isLiveServicePivot(text: string): boolean {
  return /live[- ]service pivot|pivot(?:s|ing|ed)? (?:to|toward) (?:a )?live[- ]service/.test(text);
}

/** A launch dated after today has not happened. It stays on the calendar. */
export function isUpcomingLaunch(event: { type: string; date: string | null }, today: string): boolean {
  if (event.type !== "launch" || !event.date) return false;
  return event.date.slice(0, 10) > today.slice(0, 10);
}

/** Confirmed case-file events for the home highlights band. Routine notes stay off. */
export function highlightKind(event: Pick<HeroEvent, "type" | "status" | "headline" | "summary">): HighlightKind | null {
  if (event.status !== "confirmed") return null;
  if (ROUTINE.has(event.type)) return null;
  const text = eventText(event);
  if (event.type === "layoffs") return "layoffs";
  if (event.type === "delay") return "delay";
  if (event.type === "acquisition") return "acquisition";
  if (event.type === "sale") return "sale";
  if (event.type === "restart") return "restart";
  if (event.type === "shutdown" || event.type === "closure" || event.type === "cancellation") return "closure";
  if (event.type === "launch") return "launch";
  if (event.type === "controversy") return "controversy";
  if (event.type === "departure" && isLeadLeaving(text)) return "lead";
  if (isLiveServicePivot(text)) return "pivot";
  return null;
}

export function selectHighlights(events: HeroEvent[], today = new Date().toISOString().slice(0, 10)): HighlightCard[] {
  const cards: HighlightCard[] = [];
  for (const event of events) {
    if (isUpcomingLaunch(event, today)) continue;
    if (!highlightOutletAllowed(event.headline)) continue;
    const kind = highlightKind(event);
    if (!kind) continue;
    const onGame = Boolean(event.gameSlug && event.gameTitle);
    const name = onGame ? event.gameTitle : event.studioName;
    const href = onGame ? `/games/${event.gameSlug}` : event.studioSlug ? `/studios/${event.studioSlug}` : null;
    if (!name || !href) continue;
    const summary = highlightSentence(event.headline, event.summary);
    cards.push({
      id: event.id,
      kind,
      label: LABELS[kind],
      name,
      href,
      summary,
      dateLabel: formatPrecision(event.date, event.datePrecision),
      sortDate: event.date?.slice(0, 10) ?? "",
      gameSlug: onGame ? event.gameSlug : null,
      studioSlug: event.studioSlug,
    });
  }
  cards.sort(
    (a, b) => b.sortDate.localeCompare(a.sortDate) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id),
  );
  return cards;
}

export type CalendarAnnouncement = {
  id: string;
  date: string;
  label: string;
  name: string;
  href: string;
  headline: string;
};

export type CalendarRelease = {
  slug: string;
  title: string;
  date: string;
};

const SHOWCASE = /\b(showcase|game fest|gamescom|state of play|nintendo direct|the game awards)\b/i;
const DATE_ANNOUNCEMENT = /\brelease date\b|\bannounced\b/i;

/** Day-dated highlights and stored announcements. A launch on that game's release day is omitted. */
export function calendarAnnouncements(events: HeroEvent[], releases: CalendarRelease[] = []): CalendarAnnouncement[] {
  const items: CalendarAnnouncement[] = [];
  const seen = new Set<string>();
  const ordered = events.slice().sort((a, b) => a.id.localeCompare(b.id));
  for (const event of ordered) {
    if (event.status !== "confirmed" || event.datePrecision !== "day" || !event.date) continue;
    if (event.type === "review" || event.type === "patch") continue;
    const label = announcementLabel(event, releases);
    if (!label) continue;
    const onGame = Boolean(event.gameSlug && event.gameTitle);
    const name = onGame ? event.gameTitle : event.studioName;
    const href = onGame ? `/games/${event.gameSlug}` : event.studioSlug ? `/studios/${event.studioSlug}` : null;
    if (!name || !href) continue;
    const date = event.date.slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    const key = `${date}|${label}|${event.gameSlug ?? event.studioSlug ?? name}`;
    if (seen.has(key)) continue;
    seen.add(key);
    items.push({ id: event.id, date, label, name, href, headline: event.headline });
  }
  items.sort(
    (a, b) => a.date.localeCompare(b.date) || a.label.localeCompare(b.label) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id),
  );
  return items;
}

function announcementLabel(event: HeroEvent, releases: CalendarRelease[]): string | null {
  const headline = event.headline;
  if (event.type === "reveal" || (event.type !== "launch" && event.type !== "review" && event.type !== "patch" && SHOWCASE.test(headline))) {
    if (SHOWCASE.test(headline)) return "Showcase";
    if (event.type === "reveal" && DATE_ANNOUNCEMENT.test(headline)) return "Date";
    if (event.type === "reveal") return "Reveal";
  }
  const kind = highlightKind(event);
  if (!kind) return null;
  if (kind === "launch" && isReleaseItself(event, releases)) return null;
  return LABELS[kind];
}

function isReleaseItself(event: HeroEvent, releases: CalendarRelease[]): boolean {
  const date = event.date?.slice(0, 10);
  if (!date) return false;
  if (event.gameSlug && event.releaseDate?.slice(0, 10) === date) return true;
  const headline = event.headline.toLowerCase();
  return releases.some((game) => {
    if (game.date.slice(0, 10) !== date) return false;
    if (event.gameSlug && event.gameSlug === game.slug) return true;
    const title = game.title.toLowerCase();
    return title.length > 0 && headline.includes(title) && /\b(releases|released|launches|launched|debuts)\b/.test(headline);
  });
}
