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
