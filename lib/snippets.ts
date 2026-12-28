/**
 * Search titles and descriptions for studio, people and publisher pages. These pages already rank on page one for
 * names (Archetype Entertainment, Mike Laidlaw, James Ohlen) but almost nobody clicks, because the old snippets
 * read like a database ("No biography is on file"). Each one now leads with what the searcher wants: what the
 * studio is making and how we rate it, or where the person worked and on what.
 */

export const TITLE_MAX = 60;
export const DESC_MAX = 155;

/** Cut at a word boundary, no ellipsis, and drop trailing punctuation left dangling by the cut. */
export function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max + 1);
  const at = cut.lastIndexOf(" ");
  return (at > 0 ? cut.slice(0, at) : text.slice(0, max)).replace(
    /[\s,;:–—-]+$/,
    "",
  );
}

/** The first candidate that fits, else the last one clipped. */
function fit(candidates: string[], max: number): string {
  return (
    candidates.find((c) => c.length <= max) ??
    clip(candidates[candidates.length - 1], max)
  );
}

/** Whole sentences, in order, while they fit. The first one is clipped if it alone is too long. */
export function sentences(parts: string[], max: number): string {
  const out: string[] = [];
  for (const part of parts.filter(Boolean)) {
    const next = [...out, part].join(" ");
    if (next.length <= max) out.push(part);
    else if (out.length === 0) return clip(part, max);
  }
  return out.join(" ");
}

function list(items: string[], max = 3): string {
  const unique = [...new Set(items.filter(Boolean))];
  const shown = unique.slice(0, max);
  if (shown.length <= 1) return shown[0] ?? "";
  if (shown.length === 2) return `${shown[0]} and ${shown[1]}`;
  return `${shown.slice(0, -1).join(", ")} and ${shown[shown.length - 1]}`;
}

function year(date: string | null | undefined): string | null {
  return date ? date.slice(0, 4) : null;
}

export type StudioSnippetGame = {
  title: string;
  release_date: string | null;
  phase?: string | null;
  flop_risk: number | null;
  predicted_band: string | null;
  outcome_band: string | null;
};

const CANCELLED = new Set(["cancelled", "canceled"]);

/** Out already: a release date on or before today, or a phase that only comes after launch. */
export function isReleased(
  game: { release_date: string | null; phase?: string | null },
  today: string,
): boolean {
  if (game.phase && CANCELLED.has(game.phase)) return false;
  if (game.phase === "post_launch" || game.phase === "locked") return true;
  return game.release_date != null && game.release_date.slice(0, 10) <= today;
}

/**
 * Studio pages are found by searching the studio's name, so the title leads with the studio and what it's known
 * for, and the description says who the studio is before our call. "Did X flop?" for a game that's out,
 * "We rate X" for one that isn't; never "Will X flop?" about a released game.
 */
export function studioSnippet(input: {
  name: string;
  location?: string | null;
  founded?: string | null;
  closed?: string | null;
  games: StudioSnippetGame[];
  graded: number;
  solidOrBetter: number;
  today?: string;
  /** From studioLeaders(): founders first. */
  leaders?: { name: string; title: string; founder: boolean; game?: string | null }[];
}): { title: string; description: string } {
  const today = input.today ?? new Date().toISOString().slice(0, 10);
  const leaders = input.leaders ?? [];
  const founders = leaders.filter((l) => l.founder).map((l) => l.name);
  const heads = leaders.filter((l) => !l.founder && !l.game).map((l) => l.name);
  // Only promise founders or leadership in the title when the page actually names them.
  const peopleWord = founders.length ? "Founders" : heads.length ? "Leadership" : null;
  const live = input.games.filter((g) => !(g.phase && CANCELLED.has(g.phase)));
  // Games come oldest first. The flagship is the next unreleased game we've scored, else the newest released one.
  const upcoming = live.filter(
    (g) => !isReleased(g, today) && g.flop_risk != null,
  );
  const released = live.filter((g) => isReleased(g, today));
  const flagship =
    upcoming[0] ??
    released[released.length - 1] ??
    live[live.length - 1] ??
    null;
  const known = [...released].reverse().map((g) => g.title);
  if (flagship && !known.includes(flagship.title))
    known.unshift(flagship.title);

  const name = input.name;
  const title = fit(
    [
      ...(flagship
        ? [
            ...(peopleWord ? [`${name}: ${flagship.title}, ${peopleWord} & Track Record`] : []),
            `${name}: ${flagship.title} and Track Record`,
          ]
        : []),
      ...(peopleWord ? [`${name}: Games, ${peopleWord} & Track Record`] : []),
      `${name}: Games and Track Record`,
      `${name} Track Record`,
      name,
    ],
    TITLE_MAX,
  );

  const where = input.location ? ` in ${input.location}` : "";
  const since = year(input.founded) ? ` founded in ${year(input.founded)}` : "";
  const closed = year(input.closed) ? ` (closed ${year(input.closed)})` : "";
  const knownFor = known.length ? `, known for ${list(known, 2)}` : "";
  const by = founders.length
    ? ` by ${list(founders, 3)}`
    : "";
  const founderLine = (extra: string) =>
    `${name} is a game studio${where} founded${year(input.founded) ? ` in ${year(input.founded)}` : ""}${by}${closed}${extra}.`;
  const who = founders.length
    ? founderLine(knownFor).length <= DESC_MAX
      ? founderLine(knownFor)
      : founderLine("")
    : `${name} is a game studio${where}${since}${closed}${knownFor}.`;
  const runBy = !founders.length && heads.length ? `Led by ${list(heads, 2)}.` : "";

  let call = "";
  if (flagship && !isReleased(flagship, today) && flagship.flop_risk != null) {
    call = `GGMetric rates ${flagship.title} ${flagship.predicted_band ?? "Open"}, Flop Risk ${Math.round(flagship.flop_risk)}/100.`;
  } else if (flagship && isReleased(flagship, today)) {
    call = flagship.outcome_band
      ? `Did ${flagship.title} flop? We graded it ${flagship.outcome_band}.`
      : `Did ${flagship.title} flop? Reviews so far vs. our call.`;
  }
  const record =
    input.graded > 0
      ? `${input.solidOrBetter} of ${input.graded} graded games landed Hit or Solid.`
      : "";
  return { title, description: sentences([who, runBy, call, record].filter(Boolean), DESC_MAX) };
}

export type PersonSnippetRole = {
  title: string;
  start_date: string | null;
  end_date: string | null;
  studio_name: string | null;
  game_title: string | null;
  company?: string | null;
};

/** Short role title for a search title: "Co-founder; CEO (2009-)" → "Co-founder". */
function roleTitle(title: string): string {
  let cut = title.split(/\s*[;(]/)[0].split(/,\s+/)[0].trim();
  if (cut.length > 24) cut = cut.split(/\s+(?:and|&)\s+/i)[0];
  return cut.length <= 32 ? cut : cut.slice(0, 32).replace(/\s+\S*$/, "");
}

const employerName = (r: PersonSnippetRole) =>
  (r.studio_name ?? r.company ?? "").replace(/\s*\([^)]*\)/g, "").trim() || null;

/**
 * A person's newest studio-level role (not a single game credit): the newest start date wins.
 * `current` only when that newest role has no end date. An older open-ended role is usually just a missing end date.
 */
export function newestRole<T extends PersonSnippetRole>(roles: T[]): { role: T | null; current: boolean } {
  const studioRoles = roles.filter((r) => !r.game_title && employerName(r));
  const pool = studioRoles.length ? studioRoles : roles.filter((r) => employerName(r));
  const sorted = [...pool].sort(
    (a, b) =>
      (b.start_date ?? b.end_date ?? "").localeCompare(a.start_date ?? a.end_date ?? "") ||
      Number(!a.end_date) - Number(!b.end_date),
  );
  const role = sorted[0] ?? null;
  return { role, current: Boolean(role && !role.end_date && role.start_date) };
}

export function personSnippet(input: {
  name: string;
  roles: PersonSnippetRole[];
  events: { headline: string }[];
  bio?: string | null;
}): { title: string; description: string } {
  const { role: latest, current } = newestRole(input.roles);
  const latestAt = latest ? employerName(latest) : null;
  const former = latest
    ? newestRole(input.roles.filter((r) => employerName(r) && employerName(r) !== latestAt)).role
    : null;
  // Newest first, so "Career across" leads with where they are now.
  const roles = [...input.roles].sort((a, b) =>
    (b.start_date ?? b.end_date ?? "").localeCompare(a.start_date ?? a.end_date ?? ""),
  );
  const studios = list(roles.map((r) => employerName(r) ?? ""));
  const games = list(roles.map((r) => r.game_title ?? ""));

  const options: string[] = [];
  if (latest && latestAt) {
    const role = roleTitle(latest.title);
    if (current) {
      if (former) options.push(`${input.name}: ${role} at ${latestAt}, Ex-${employerName(former)}`);
      options.push(`${input.name}: ${role} at ${latestAt}`);
    } else {
      const from = year(latest.start_date);
      const to = year(latest.end_date);
      const span = from && to ? ` (${from}–${to})` : to ? ` (until ${to})` : "";
      options.push(`${input.name}: ${role} at ${latestAt}${span}`);
      options.push(`${input.name}: Ex-${role} at ${latestAt}`);
    }
    options.push(`${input.name}: ${latestAt}`);
  }
  options.push(`${input.name}: Career, Studios and Games`, input.name);
  const title = fit(options, TITLE_MAX);

  const parts: string[] = [];
  if (input.bio) {
    parts.push(...sentences(input.bio.split(/(?<=\.)\s+/), DESC_MAX).split(/(?<=\.)\s+/));
  } else {
    if (latest) {
      // An open-ended role often just means the end date isn't recorded, so never claim "now".
      const from = year(latest.start_date);
      const to = latest.end_date ? year(latest.end_date) : null;
      const span = from && to ? `${from}–${to}` : from ? `from ${from}` : "";
      parts.push(
        `${input.name}, ${latest.title}${latestAt ? ` at ${latestAt}` : ""}${span ? ` (${span})` : ""}.`,
      );
    }
    const studioCount = new Set(roles.map(employerName).filter(Boolean)).size;
    if (studios && studioCount > 1) parts.push(`Career across ${studios}.`);
    if (games) parts.push(`Worked on ${games}.`);
    if (input.events[0]) parts.push(`Latest: ${input.events[0].headline}`);
    if (parts.length === 0)
      parts.push(
        `${input.name}'s studios, games and career moves, tracked by GGMetric.`,
      );
  }

  return {
    title: clip(title, TITLE_MAX),
    description: sentences(parts, DESC_MAX),
  };
}

export function publisherSnippet(input: {
  name: string;
  studios: { name: string; location?: string | null; founded?: string | null }[];
  games: { title: string }[];
  /** Newest games by its studios, used when it published none of the tracked games itself. */
  studioGames?: { title: string }[];
}): { title: string; description: string } {
  const top = input.studios[0]?.name;
  const title = fit(
    [
      ...(top
        ? [
            `${input.name}: ${top}, Studios & Track Record`,
            `${input.name}: ${top} and More`,
          ]
        : []),
      `${input.name}: Studios, Games and Flop Risk`,
      `${input.name}: Studios and Games`,
      input.name,
    ],
    TITLE_MAX,
  );
  const parts: string[] = [];
  if (input.studios.length === 1) {
    // "Kadokawa Corporation owns FromSoftware." was the whole snippet: 929 impressions a week, 0 clicks.
    const studio = input.studios[0];
    const where = [studio.location, studio.founded ? `founded ${year(studio.founded)}` : null]
      .filter(Boolean)
      .join(", ");
    const made = input.studioGames?.length
      ? `, the studio behind ${list(input.studioGames.map((g) => g.title))}`
      : "";
    parts.push(`${input.name} owns ${studio.name}${where ? ` (${where})` : ""}${made}.`);
  }
  else if (input.studios.length > 1)
    parts.push(
      `${input.name} owns ${input.studios.length} tracked studios, including ${list(input.studios.map((s) => s.name))}.`,
    );
  if (input.games.length)
    parts.push(
      `GGMetric Flop Risk and grades for ${list(input.games.map((g) => g.title))} and more.`,
    );
  else if (input.studioGames?.length)
    parts.push("GGMetric grades every game its studios ship and tracks Flop Risk before launch.");
  if (parts.length === 0)
    parts.push(
      `${input.name}'s studios and games, with Flop Risk and grades from GGMetric.`,
    );
  return { title, description: sentences(parts, DESC_MAX) };
}

/**
 * Thin pages hurt the whole site: Google had 92 bare people pages as "crawled, not indexed," and in Dec 2026 people
 * pages were 405 of 949 sitemap URLs while Google dropped real pages (Capcom, Mass Effect) from the index. A person
 * page is indexed only with a real bio (150+ characters) AND a reason to search for them: a role tied to a game,
 * two confirmed events, or three roles. That keeps the people who earn clicks and drops about 70 bare pages;
 * a publisher page once it owns a tracked studio. Pages flip back on by themselves as data arrives. The sitemap
 * query and page robots both go through lib/index-inputs.ts.
 */
export function personIndexable(input: {
  roles: number;
  roleGames: number;
  events: number;
  /** Characters of stored bio. Missing counts as no bio. */
  bioLength?: number;
}): boolean {
  const hasBio = (input.bioLength ?? 0) >= 150;
  return hasBio && (input.roleGames > 0 || input.events >= 2 || input.roles >= 3);
}

export function publisherIndexable(input: { studios: number }): boolean {
  return input.studios > 0;
}
