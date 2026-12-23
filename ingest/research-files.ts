import type { Found } from "./deep-research";
import type { FoundPerson } from "./person-research";

/**
 * Research files the Cursor research desk commits (.cursor/desk/RESEARCH.md):
 * content/research/studios/<slug>-<YYYY-MM-DD>.json and content/research/people/<slug>-<YYYY-MM-DD>.json.
 * Pure checks here; scripts/check-research.ts runs them before a commit and rebuilds content/research/index.ts.
 */
export type StudioResearchFile = {
  kind: "studio";
  slug: string;
  mode: "full" | "refresh";
  researched: string;
  by: string;
  data: Found & { founded_url?: string | null; location_url?: string | null };
};
export type PersonResearchFile = {
  kind: "person";
  slug: string;
  researched: string;
  by: string;
  data: FoundPerson;
};
export type ResearchFile = StudioResearchFile | PersonResearchFile;

export const EVENT_TYPES = [
  "founding", "acquisition", "departure", "layoffs", "rename", "restructure", "shutdown", "launch", "controversy",
  "cancellation", "delay", "reveal", "revival", "engine", "policy",
];

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const isUrl = (value: unknown): value is string => {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
};
const optDate = (value: unknown) => value == null || (typeof value === "string" && DATE.test(value));

/** Every problem with one file, as short lines. Empty means it's fine. `path` is relative to content/research. */
export function checkResearchFile(path: string, raw: unknown): string[] {
  const problems: string[] = [];
  const say = (line: string) => problems.push(`${path}: ${line}`);
  const match = /^(studios|people)\/([a-z0-9-]+)-(\d{4}-\d{2}-\d{2})\.json$/.exec(path);
  if (!match) return [`${path}: name must be studios/<slug>-<YYYY-MM-DD>.json or people/<slug>-<YYYY-MM-DD>.json`];
  if (!raw || typeof raw !== "object") return [`${path}: not a JSON object`];
  const file = raw as Record<string, unknown>;
  const kind = match[1] === "studios" ? "studio" : "person";
  if (file.kind !== kind) say(`kind must be "${kind}"`);
  if (typeof file.slug !== "string" || !SLUG.test(file.slug)) say("slug missing or not kebab-case");
  else if (file.slug !== match[2]) say(`slug "${file.slug}" doesn't match the file name`);
  if (typeof file.researched !== "string" || !DATE.test(file.researched)) say("researched must be YYYY-MM-DD");
  else if (file.researched !== match[3]) say("researched date doesn't match the file name");
  if (typeof file.by !== "string" || !file.by) say("by is required");
  const data = file.data as Record<string, unknown> | undefined;
  if (!data || typeof data !== "object") return [...problems, `${path}: data is required`];

  const needUrl = (label: string, item: { url?: unknown } | null | undefined) => {
    if (item && !isUrl(item.url)) say(`${label} has no source url`);
  };
  const needDate = (label: string, value: unknown) => {
    if (!optDate(value)) say(`${label} date must be YYYY-MM-DD or null`);
  };

  if (kind === "studio") {
    if (file.mode !== "full" && file.mode !== "refresh") say('mode must be "full" or "refresh"');
    if (data.founded != null) {
      needDate("founded", data.founded);
      if (!isUrl(data.founded_url)) say("founded has no founded_url");
    }
    if (data.location != null && !isUrl(data.location_url)) say("location has no location_url");
    const events = Array.isArray(data.events) ? (data.events as Record<string, unknown>[]) : [];
    if (events.length > 25) say("more than 25 events");
    events.forEach((e, i) => {
      const label = `events[${i}]`;
      if (typeof e.headline !== "string" || !e.headline) say(`${label} needs a headline`);
      if (typeof e.date !== "string" || !DATE.test(e.date)) say(`${label} date must be YYYY-MM-DD`);
      if (!EVENT_TYPES.includes(String(e.type))) say(`${label} type "${String(e.type)}" isn't allowed`);
      if (e.precision != null && !["day", "month", "year"].includes(String(e.precision))) say(`${label} precision must be day, month or year`);
      needUrl(label, e);
    });
    const people = Array.isArray(data.people) ? (data.people as Record<string, unknown>[]) : [];
    if (people.length > 15) say("more than 15 people");
    people.forEach((p, i) => {
      if (!p.name || !p.title) say(`people[${i}] needs name and title`);
      needDate(`people[${i}] start`, p.start);
      needDate(`people[${i}] end`, p.end);
      needUrl(`people[${i}]`, p);
    });
    (Array.isArray(data.eras) ? (data.eras as Record<string, unknown>[]) : []).forEach((e, i) => {
      if (!e.name || typeof e.start !== "string" || !DATE.test(e.start)) say(`eras[${i}] needs name and start date`);
      needDate(`eras[${i}] end`, e.end);
    });
    (Array.isArray(data.departures) ? (data.departures as Record<string, unknown>[]) : []).forEach((d, i) => {
      if (!d.name) say(`departures[${i}] needs a name`);
      needDate(`departures[${i}] end`, d.end);
      needUrl(`departures[${i}]`, d);
    });
    for (const key of ["owner", "new_era", "closure"] as const) {
      const item = data[key] as { url?: unknown } | null | undefined;
      if (item) needUrl(key, item);
    }
    (Array.isArray(data.corrections) ? (data.corrections as Record<string, unknown>[]) : []).forEach((c, i) => {
      if (c.field !== "founded" && c.field !== "location") say(`corrections[${i}] field must be founded or location`);
      needUrl(`corrections[${i}]`, c);
    });
  } else {
    if (data.bio != null) {
      if (typeof data.bio !== "string" || data.bio.length < 60 || data.bio.length > 600) say("bio must be 60–600 characters");
      if (!isUrl(data.bio_url)) say("bio has no bio_url");
    }
    if (data.nationality != null && !isUrl(data.nationality_url)) say("nationality has no nationality_url");
    if (data.born_year != null && !isUrl(data.born_url)) say("born_year has no born_url");
    const current = data.current as Record<string, unknown> | null | undefined;
    if (current) {
      needUrl("current", current);
      needDate("current since", current.since);
    }
    const roles = Array.isArray(data.roles) ? (data.roles as Record<string, unknown>[]) : [];
    if (roles.length > 15) say("more than 15 roles");
    roles.forEach((r, i) => {
      if (!r.title || !r.company) say(`roles[${i}] needs title and company`);
      needDate(`roles[${i}] start`, r.start);
      needDate(`roles[${i}] end`, r.end);
      needUrl(`roles[${i}]`, r);
    });
  }
  return problems;
}

/** Every source url in a file, for the link check. */
export function researchUrls(file: ResearchFile): string[] {
  const out = new Set<string>();
  const walk = (value: unknown, key = "") => {
    if (Array.isArray(value)) value.forEach((v) => walk(v));
    else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) walk(v, k);
    else if (typeof value === "string" && (key === "url" || key.endsWith("_url")) && /^https?:\/\//.test(value)) out.add(value);
  };
  walk(file.data);
  return [...out];
}

/**
 * Link check verdict. A page that loads counts; so does one that exists but turns bots away (401, 403, 429), since
 * many outlets block servers. A missing page (404, 410), a server error or no answer doesn't.
 */
export function linkCounts(status: number | null): boolean {
  if (status === null) return false;
  return status < 400 || status === 401 || status === 403 || status === 429;
}
