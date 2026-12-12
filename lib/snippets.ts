/**
 * Search titles and descriptions for studio, people and publisher pages. These pages already rank on page one for
 * names (Archetype Entertainment, Mike Laidlaw, James Ohlen) but almost nobody clicks, because the old snippets
 * read like a database ("No biography is on file"). Each one now leads with what the searcher wants: what the
 * studio is making and how we rate it, or where the person worked and on what.
 */

const TITLE_MAX = 62;
const DESC_MAX = 158;

function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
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
  flop_risk: number | null;
  predicted_band: string | null;
  outcome_band: string | null;
};

export function studioSnippet(input: {
  name: string;
  games: StudioSnippetGame[];
  graded: number;
  solidOrBetter: number;
}): { title: string; description: string } {
  const open = input.games.filter(
    (g) => !g.outcome_band && g.flop_risk != null,
  );
  const next = open[open.length - 1] ?? null; // games come oldest first; the newest open one is the one people search
  const finished = input.games
    .filter((g) => g.outcome_band)
    .map((g) => g.title);

  let title = `${input.name}: Track Record and Every Game Graded`;
  if (next) {
    const ask = `${input.name}: Will ${next.title} Flop?`;
    title =
      ask.length <= TITLE_MAX
        ? ask
        : `Will ${next.title} Flop? ${input.name} Track Record`;
  } else if (input.graded === 0) {
    title = `${input.name}: Games, Leadership and Track Record`;
  }

  const parts: string[] = [];
  if (next) {
    parts.push(
      `${input.name} is making ${next.title}. GGMetric rates it ${next.predicted_band ?? "Open"} with a Flop Risk of ${Math.round(next.flop_risk ?? 0)}/100.`,
    );
  }
  if (input.graded > 0) {
    parts.push(
      `${input.solidOrBetter} of ${input.graded} graded games landed Hit or Solid${finished.length ? `, including ${list(finished.slice(-2), 2)}` : ""}.`,
    );
  }
  parts.push("Leadership, layoffs and every game, sourced.");

  return {
    title: clip(title, TITLE_MAX),
    description: clip(parts.join(" "), DESC_MAX),
  };
}

export type PersonSnippetRole = {
  title: string;
  start_date: string | null;
  end_date: string | null;
  studio_name: string | null;
  game_title: string | null;
};

export function personSnippet(input: {
  name: string;
  roles: PersonSnippetRole[];
  events: { headline: string }[];
}): { title: string; description: string } {
  // Newest role first: open-ended roles, then by start date.
  const roles = [...input.roles].sort((a, b) => {
    if (!a.end_date !== !b.end_date) return a.end_date ? 1 : -1;
    return (b.start_date ?? "").localeCompare(a.start_date ?? "");
  });
  const latest = roles[0];
  const studios = list(roles.map((r) => r.studio_name ?? ""));
  const games = list(roles.map((r) => r.game_title ?? ""));

  let title = `${input.name}: Career, Studios and Games`;
  if (latest?.studio_name) {
    const t = `${input.name}: ${latest.title} at ${latest.studio_name}`;
    if (t.length <= TITLE_MAX) title = t;
  }

  const parts: string[] = [];
  if (latest) {
    // An open-ended role often just means the end date isn't recorded, so never claim "now".
    const from = year(latest.start_date);
    const to = latest.end_date ? year(latest.end_date) : null;
    const span = from && to ? `${from}–${to}` : from ? `from ${from}` : "";
    parts.push(
      `${input.name}, ${latest.title}${latest.studio_name ? ` at ${latest.studio_name}` : ""}${span ? ` (${span})` : ""}.`,
    );
  }
  const studioCount = new Set(roles.map((r) => r.studio_name).filter(Boolean))
    .size;
  if (studios && studioCount > 1) parts.push(`Career across ${studios}.`);
  if (games) parts.push(`Worked on ${games}.`);
  if (input.events[0]) parts.push(`Latest: ${input.events[0].headline}`);
  if (parts.length === 0)
    parts.push(
      `${input.name}'s studios, games and career moves, tracked by GGMetric.`,
    );

  return {
    title: clip(title, TITLE_MAX),
    description: clip(parts.join(" "), DESC_MAX),
  };
}

export function publisherSnippet(input: {
  name: string;
  studios: { name: string }[];
  games: { title: string }[];
}): { title: string; description: string } {
  const studios = list(input.studios.map((s) => s.name));
  const parts: string[] = [];
  if (input.studios.length === 1) {
    parts.push(`${input.name} owns ${input.studios[0].name}.`);
  } else if (input.studios.length > 1) {
    parts.push(
      `${input.name} owns ${input.studios.length} tracked studios, including ${studios}.`,
    );
  }
  if (input.games.length)
    parts.push(
      `Flop Risk and grades for ${list(input.games.map((g) => g.title))} and more.`,
    );
  if (parts.length === 0)
    parts.push(
      `${input.name}'s studios and games, with Flop Risk and grades from GGMetric.`,
    );
  return {
    title: clip(`${input.name}: Studios, Games and Flop Risk`, TITLE_MAX),
    description: clip(parts.join(" "), DESC_MAX),
  };
}

/**
 * Thin pages hurt the whole site: Google had 92 bare people pages as "crawled, not indexed." A person page is
 * indexed once it says something a search would want (a confirmed event, two roles, or a role tied to a game);
 * a publisher page once it owns a tracked studio. Pages flip back on by themselves as data arrives. The sitemap
 * query in lib/seo-queries.ts uses the same rules.
 */
export function personIndexable(input: {
  roles: { game_title: string | null }[];
  events: unknown[];
}): boolean {
  return (
    input.events.length > 0 ||
    input.roles.length >= 2 ||
    input.roles.some((r) => r.game_title)
  );
}

export function publisherIndexable(input: { studios: unknown[] }): boolean {
  return input.studios.length > 0;
}
