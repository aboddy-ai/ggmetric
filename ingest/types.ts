/** Fields the pipeline is allowed to keep. Article body is not one of them. */

export type FeedItem = {
  title: string;
  url: string;
  outlet: string;
  publishedAt: string;
  host: string;
};

export type CatalogGame = {
  slug: string;
  title: string;
  studio: string;
  phase: string;
};

export type CatalogStudio = {
  slug: string;
  name: string;
};

export type CatalogPerson = {
  slug: string;
  name: string;
};

export type Catalog = {
  studios: CatalogStudio[];
  games: CatalogGame[];
  people: CatalogPerson[];
};

export const EVENT_TYPES = [
  "shutdown",
  "cancellation",
  "revival",
  "layoffs",
  "departure",
  "delay",
  "acquisition",
  "restart",
  "engine",
  "patch",
  "review",
  "reveal",
  "launch",
  "controversy",
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

/** Demos, trailers, theme songs and betas are news about a game, not its release. Open betas of free games count. */
const NOT_A_LAUNCH =
  /\b(demo|trailer|teaser|theme song|soundtrack|ost|playtest|closed beta|beta test|music video)\b/i;

/** Seasons, updates and new modes for a game that's already out (Marathon's Symbiosis update, E-Day Season 2). */
// "Season 01/02" is a game title (Championship Manager), so a slash after the number doesn't count.
const AN_UPDATE = /\b(season \d+(?![\d/])|updates?|patch|co-op mode|two-player mode|pve mode)\b/i;
/** ...unless the headline is the game itself coming out: Path of Exile 2's 1.0 update, a game leaving early access. */
const STILL_A_LAUNCH = /\b(leaves early access|1\.0|copies sold|tops)\b/i;

/**
 * Every writer of events passes its type through here: a "launch" whose headline is a demo or trailer is saved as a
 * reveal, and a season or update as a patch, so it stays off the launch highlights (Stranger Than Heaven's demo and theme song were, Dec 2026).
 */
export function eventTypeFor<T extends string | undefined>(type: T, headline: string): T | "reveal" | "patch" {
  if (type !== "launch") return type;
  if (NOT_A_LAUNCH.test(headline)) return "reveal";
  if (AN_UPDATE.test(headline) && !STILL_A_LAUNCH.test(headline)) return "patch";
  return type;
}

export type Classified = {
  type: EventType;
  studio: string;
  game: string | null;
  people: string[];
  date: string;
  publishedAt: string;
  title: string;
  url: string;
  outlet: string;
  outletKey: string;
  host: string;
  official: boolean;
  genericOfficial: boolean;
  hedged: boolean;
  leak: boolean;
  namesPeople: boolean;
  leadDeparture: boolean;
};

export type ClusterSource = {
  url: string;
  outlet: string;
  outletKey: string;
  title: string;
  publishedAt: string;
  host: string;
  official: boolean;
  genericOfficial: boolean;
  hedged: boolean;
};

export type Cluster = {
  type: EventType;
  studio: string;
  game: string | null;
  people: string[];
  date: string;
  headline: string;
  status: "confirmed" | "unconfirmed";
  confidence: number;
  sources: ClusterSource[];
  namesPeople: boolean;
  leadDeparture: boolean;
  leak: boolean;
};
