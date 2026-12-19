/**
 * One-shot data cleanups applied by the ingest (ingest/entity-fixes.ts). Each fix is idempotent: already-merged
 * slugs and already-created people are skipped. Keep the "from" slug in next.config redirects too.
 */

export type StudioMerge = {
  from: string;
  into: string;
  note: string;
};

export type PublisherMerge = {
  from: string;
  into: string;
  /** Optional rename of the kept publisher after the merge. */
  rename?: { slug: string; name: string };
  note: string;
};

export type PersonFromStudio = {
  studioSlug: string;
  personSlug: string;
  personName: string;
  roleTitle: string;
  note: string;
};

/** Twin studio rows that split one company's catalog. Merge onto the row that holds the real games. */
export const STUDIO_MERGES: StudioMerge[] = [
  {
    from: "s-game-studio",
    into: "s-game",
    note: "S-GAME Studio was an empty twin of S-Game (Phantom Blade Zero and the Rainblood catalog).",
  },
  {
    from: "rebellion",
    into: "rebellion-developments",
    note: "Rebellion held only Alien Deathstorm (TBA); Rebellion Developments holds the shipped games.",
  },
  {
    from: "milestone-s-r-l",
    into: "milestone",
    note: "Milestone S.r.l. and Milestone split Supercross 25 / MotoGP 26; keep the Milestone brand row.",
  },
];

/** Duplicate publisher rows from IGDB/Wikidata name variants. */
export const PUBLISHER_MERGES: PublisherMerge[] = [
  {
    from: "ea",
    into: "electronic-arts",
    note: "EA and Electronic Arts were separate publisher pages.",
  },
  {
    from: "plaion-formerly-koch-media-part-of-embracer-group",
    into: "plaion-gmbh-formerly-koch-media-part-of-embracer-group",
    note: "Plaion name variants.",
  },
  {
    from: "plaion-formerly-koch-media-gmbh-an-embracer-group-company",
    into: "plaion-gmbh-formerly-koch-media-part-of-embracer-group",
    rename: { slug: "plaion", name: "Plaion" },
    note: "Collapse three Plaion rows onto one Plaion publisher.",
  },
  {
    from: "sega-sega-europe",
    into: "sega-europe",
    note: "Sega (Sega Europe) was a twin of Sega Europe.",
  },
];

/** Solo developers filed as studios. Keep the studio row for game FKs; create the person and redirect the studio URL. */
export const PEOPLE_FROM_STUDIOS: PersonFromStudio[] = [
  {
    studioSlug: "kenny-sun",
    personSlug: "kenny-sun",
    personName: "Kenny Sun",
    roleTitle: "Developer",
    note: "Kenny Sun (Ball x Pit) was filed as a studio.",
  },
  {
    studioSlug: "matthias-linda",
    personSlug: "matthias-linda",
    personName: "Matthias Linda",
    roleTitle: "Developer",
    note: "Matthias Linda (Chained Echoes) was filed as a studio.",
  },
];

/** Studio URLs that should 301 to a person page (Kai Cenat pattern). */
export const STUDIO_TO_PERSON: Record<string, string> = {
  "kai-cenat": "kai-cenat",
  "kenny-sun": "kenny-sun",
  "matthias-linda": "matthias-linda",
};

export type PersonMerge = {
  from: string;
  into: string;
  name: string;
  note: string;
};

/** Duplicate people rows for the same founder. */
export const PERSON_MERGES: PersonMerge[] = [
  {
    from: "liang-qiwei-soulframe-liang",
    into: "liang-qiwei-soulframe",
    name: "Liang Qiwei (Soulframe)",
    note: "S-Game listed Liang Qiwei twice under two alias slugs.",
  },
];
