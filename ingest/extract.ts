import { personClaimStatus, type ClaimStatus } from "../lib/guardrails";
import { isAiControversy } from "../lib/ai-slop";
import { outletAllowed } from "../lib/outlets";
import { hasAlias, hostOf, normalize, outletKey, stripOutletSuffix, titleAliases } from "./text";
import type { Catalog, CatalogStudio, Classified, Cluster, ClusterSource, EventType, FeedItem } from "./types";
import { eventTypeFor } from "./types";

/** Studios the live scoreboard tracks. Epic Games is in the database and stays off this sweep. */
export const TRACKED_STUDIOS = [
  "bethesda",
  "bioware",
  "bungie",
  "cd-projekt-red",
  "fromsoftware",
  "infinity-ward",
  "insomniac",
  "naughty-dog",
  "playground",
  "respawn",
  "rockstar",
  "sucker-punch",
  "the-coalition",
  "ubisoft-quebec",
] as const;

const STUDIO_ALIASES: Record<string, string[]> = {
  bethesda: ["bethesda game studios", "bethesda"],
  bioware: ["bioware"],
  bungie: ["bungie"],
  "cd-projekt-red": ["cd projekt red", "cdprojektred", "cdpr"],
  fromsoftware: ["fromsoftware", "from software"],
  "infinity-ward": ["infinity ward"],
  insomniac: ["insomniac games"],
  "naughty-dog": ["naughty dog"],
  playground: ["playground games"],
  respawn: ["respawn entertainment"],
  rockstar: ["rockstar games", "rockstar north"],
  "sucker-punch": ["sucker punch productions"],
  "the-coalition": ["the coalition"],
  "ubisoft-quebec": ["ubisoft quebec"],
};

const OFFICIAL_HOSTS: Record<string, string[]> = {
  bethesda: ["bethesda.net", "bethesdagamestudios.com", "bethsoft.com"],
  bioware: ["blog.bioware.com", "bioware.com", "ea.com", "news.ea.com"],
  bungie: ["bungie.net", "bungie.com"],
  "cd-projekt-red": ["cdprojektred.com", "cdprojekt.com"],
  fromsoftware: ["fromsoftware.jp", "fromsoftware.com"],
  "infinity-ward": ["infinityward.com", "callofduty.com", "activision.com"],
  insomniac: ["insomniac.games", "blog.playstation.com"],
  "naughty-dog": ["naughtydog.com", "blog.playstation.com"],
  playground: ["playground-games.com"],
  respawn: ["respawn.com", "ea.com", "news.ea.com"],
  rockstar: ["rockstargames.com"],
  "sucker-punch": ["suckerpunch.com", "suckerpunch.playstation.com"],
  "the-coalition": ["thecoalition.com", "thecoalitionstudio.com", "news.xbox.com", "xbox.com"],
  "ubisoft-quebec": ["quebec.ubisoft.com", "ubisoft.com"],
};

const OFFICIAL_OUTLET_KEYS: Record<string, string[]> = {
  bioware: ["bioware", "ea", "electronicarts"],
  respawn: ["respawn", "ea", "electronicarts"],
  "the-coalition": ["xbox", "xboxwire", "thecoalition"],
  bethesda: ["bethesda", "bethesdagamestudios"],
  bungie: ["bungie"],
  "cd-projekt-red": ["cdprojektred", "cdprojekt"],
  fromsoftware: ["fromsoftware"],
  "infinity-ward": ["infinityward", "activision"],
  insomniac: ["insomniacgames", "playstation"],
  "naughty-dog": ["naughtydog", "playstation"],
  playground: ["playgroundgames"],
  rockstar: ["rockstargames"],
  "sucker-punch": ["suckerpunch"],
  "ubisoft-quebec": ["ubisoftquebec"],
};

/** One-word titles that also mean something else. They need the studio or a game cue. */
const AMBIGUOUS_TITLES = new Set(["fable", "fuse", "marathon", "destiny"]);

const AMBIGUOUS_CUE =
  /\b(delayed|delays|delay|trailer|gameplay|xbox|playstation|release date|dlc|patch|hotfix)\b/;

const AMBIGUOUS_ADJECTIVE = new Set([
  "a",
  "an",
  "the",
  "musical",
  "feminist",
  "adult",
  "horror",
  "bawdy",
  "heartfelt",
  "quirky",
  "hip",
  "hop",
  "wu",
  "tang",
  "ai",
  "warm",
  "creaky",
  "impish",
  "feisty",
]);

const HEDGE =
  /\b(reportedly|rumou?rs?|rumou?red|fears?|loom(?:s|ing)?|might|could|allegedly|appears to|coming|may have|fans think)\b/i;

const LEAK = /\b(leaks?|leaked)\b/i;

const LEAD =
  /\b(creative director|game director|studio head|design director|narrative director|lead writer|story director|director)\b/i;

const NOT_A_PERSON = new Set(
  [
    "electronic arts",
    "mass effect",
    "dragon age",
    "bioware",
    "the coalition",
    "gears of war",
    "xbox game",
    "pure xbox",
    "pc gamer",
    "push square",
    "eurogamer",
    "gamesindustry biz",
    "rockstar games",
    "naughty dog",
    "playground games",
    "cd projekt red",
    "fromsoftware",
    "infinity ward",
    "insomniac games",
    "sucker punch",
    "ubisoft quebec",
    "bethesda game studios",
  ].map(normalize),
);

const HEADLINE_RANK = [
  "apnews",
  "reuters",
  "gamesindustry",
  "ign",
  "eurogamer",
  "kotaku",
  "pcgamer",
  "vgc",
  "videogameschronicle",
  "pushsquare",
  "purexbox",
  "theverge",
  "bloomberg",
  "washingtonpost",
  "nytimes",
  "thenewyorktimes",
];

const HIGH_STAKES = new Set<EventType>(["departure", "layoffs", "shutdown", "cancellation", "revival"]);

function officialHost(studio: string, host: string): boolean {
  const hosts = OFFICIAL_HOSTS[studio] ?? [];
  const bare = host.replace(/^www\./, "");
  return hosts.some((item) => bare === item || bare.endsWith(`.${item}`));
}

function isOfficial(studio: string, outlet: string, host: string): boolean {
  if (officialHost(studio, host)) return true;
  const key = outletKey(outlet);
  return (OFFICIAL_OUTLET_KEYS[studio] ?? []).includes(key);
}

export function mentionsStudio(text: string, slug: string): boolean {
  if (slug === "the-coalition") {
    return /\bthe coalition\b/.test(text) && /\b(gears|xbox|e day|eday|unreal|design director)\b/.test(text);
  }
  if (slug === "playground") return /\bplayground games\b/.test(text);
  if (slug === "ubisoft-quebec") return /\bubisoft quebec\b/.test(text);
  if (slug === "respawn") {
    return (
      /\brespawn entertainment\b/.test(text) ||
      (/\brespawn\b/.test(text) && /\b(apex|titanfall|jedi|star wars)\b/.test(text))
    );
  }
  if (slug === "rockstar") {
    return (
      /\brockstar games\b/.test(text) ||
      /\brockstar north\b/.test(text) ||
      (/\brockstar\b/.test(text) && /\b(gta|grand theft|red dead)\b/.test(text))
    );
  }
  if (slug === "sucker-punch") {
    return /\bsucker punch\b/.test(text) && /\b(productions|ghost|tsushima|yotei|infamous|sly|sekigahara)\b/.test(text);
  }
  if (slug === "insomniac") {
    return (
      /\binsomniac games\b/.test(text) ||
      (/\binsomniac\b/.test(text) && /\b(spider|ratchet|wolverine|sunset|resistance)\b/.test(text))
    );
  }
  const aliases = STUDIO_ALIASES[slug] ?? ADDED_STUDIO_ALIASES.get(slug);
  if (!aliases) return false;
  return aliases.some((alias) => hasAlias(text, alias));
}

/** Studios added by the buzz check have no hand-written aliases; their name is the alias. */
const ADDED_STUDIO_ALIASES = new Map<string, string[]>();

export function registerStudioNames(studios: CatalogStudio[]): void {
  for (const studio of studios) {
    if (STUDIO_ALIASES[studio.slug]) continue;
    const name = normalize(studio.name);
    if (name.length >= 4) ADDED_STUDIO_ALIASES.set(studio.slug, [name]);
  }
}

function aliasAllowed(title: string, alias: string, studio: string): boolean {
  if (!AMBIGUOUS_TITLES.has(alias)) return true;
  const text = normalize(title);
  if (/\b(movie|film|album|musical|song|theater|theatre)\b/.test(text) && !mentionsStudio(text, studio)) {
    return false;
  }
  const preceded = text.match(new RegExp(`\\b([a-z0-9]+)\\s+${alias}\\b`));
  if (preceded && AMBIGUOUS_ADJECTIVE.has(preceded[1])) return false;
  if (mentionsStudio(text, studio)) return true;
  return AMBIGUOUS_CUE.test(text);
}

export function matchSubject(
  title: string,
  catalog: Catalog,
  targets: ReadonlySet<string>,
): { studio: string; game: string | null } | null {
  const text = normalize(title);
  const games = catalog.games.filter((game) => targets.has(game.studio));
  const hits = games
    .flatMap((game) =>
      titleAliases(game.title)
        .filter((alias) => hasAlias(text, alias) && aliasAllowed(title, alias, game.studio))
        .map((alias) => ({ game, alias })),
    )
    .sort((a, b) => b.alias.length - a.alias.length);
  if (hits[0]) return { studio: hits[0].game.studio, game: hits[0].game.slug };
  for (const studio of catalog.studios) {
    if (!targets.has(studio.slug)) continue;
    if (mentionsStudio(text, studio.slug)) return { studio: studio.slug, game: null };
  }
  return null;
}

const SHUTDOWN_WORDS =
  /\b(shut(?:ting|s)? down|shutter(?:s|ed|ing)?|clos(?:e|es|ing) down|closed by|closure|is closing)\b|\bclosed\b(?!\s+(?:beta|alpha|captions?|off|out)\b)/i;

const REACTION =
  /\b(reacts?|reactions?|responds|response|mourns|speak(?:s|ing)? out|petition|still in|moving forward|despite|blows up|what a loss|loss for all|yanks|removed from|predictable|analysts say|such a bummer|should be ashamed)\b/i;

function shutdownVerbAt(title: string): number {
  return title.search(SHUTDOWN_WORDS);
}

/** The closure itself, not a later reaction that mentions it. */
function primaryShutdown(title: string): boolean {
  if (!SHUTDOWN_WORDS.test(title) || REACTION.test(title)) return false;
  const shutAt = shutdownVerbAt(title);
  const afterAt = title.search(/\b(after|following|despite)\b/i);
  if (afterAt >= 0 && shutAt > afterAt) return false;
  return true;
}

const CANCEL_WORDS = /\b(cancel(?:l?ed|s|l?ing)?|axed|axes|pulls? the plug)\b/i;
const NOT_A_GAME_CANCELLED =
  /\b(pre-?orders?|subscriptions?|events?|show(?:case)?s?|panels?|tours?|concerts?|tournaments?|streams?|beta|playtests?|season|series|contracts?|deals?|reservations?)\b/i;

/** A game itself being cancelled, not an event, order, or reaction. */
function primaryCancellation(title: string): boolean {
  if (!CANCEL_WORDS.test(title) || REACTION.test(title)) return false;
  if (NOT_A_GAME_CANCELLED.test(title)) return false;
  if (/\b(un-?cancel|revived|back from the dead|not cancell?ed|isn'?t cancell?ed)\b/i.test(title)) return false;
  return true;
}

const REVIVE_WORDS =
  /\b(un-?cancell?ed|revived|revives|back from the dead|no longer cancell?ed|back in development|resum(?:es|ed|ing) development|development (?:has )?resumed)\b/i;

/** A cancelled game confirmed back in development. Denials and rumors are not revivals. */
function primaryRevival(title: string): boolean {
  if (!REVIVE_WORDS.test(title) || REACTION.test(title)) return false;
  if (/\b(isn'?t|not|won'?t|never|no plans|rumou?r|could|might|hopes?)\b/i.test(title)) return false;
  return true;
}

function trailerLeak(title: string): boolean {
  return /\btrailer\b/i.test(title) && /\b(leaks?|leaked|appears online|suddenly appears)\b/i.test(title);
}

const SHOWCASE_MONTH: [RegExp, number][] = [
  [/\bsummer game fest\b/i, 6],
  [/\bgamescom\b/i, 8],
  [/\bthe game awards\b/i, 12],
];

/** A June showcase does not become an October event. Drop it instead of inventing the day. */
export function showcaseMatchesArticleDate(title: string, publishedAt: string): boolean {
  const month = Number(publishedAt.slice(5, 7));
  if (!Number.isFinite(month)) return true;
  return SHOWCASE_MONTH.every(([pattern, expected]) => !pattern.test(title) || month === expected);
}

export function classifyType(title: string): EventType | null {
  if ((LEAK.test(title) || trailerLeak(title)) && !REACTION.test(title)) return "reveal";
  if (primaryShutdown(title)) {
    if (/\bstore\b/i.test(title) && !/\bstudio\b/i.test(title)) return null;
    return "shutdown";
  }
  if (SHUTDOWN_WORDS.test(title)) return null;
  if (primaryRevival(title)) return "revival";
  if (primaryCancellation(title)) return "cancellation";
  if (/\blay-?offs?\b|\blaid off\b|\bjob cuts\b|\bcuts \d+ jobs\b|\bcutting \d+ jobs\b|\bjobs cut\b/i.test(title)) {
    if (/\blay-?offs?\b/i.test(title) && /\b(fears?|loom|coming)\b/i.test(title) && !/\b(laid off|jobs cut|cuts \d+ jobs|cutting \d+)\b/i.test(title)) {
      return null;
    }
    return "layoffs";
  }
  if (/\b(delayed|delays|pushed back)\b/i.test(title)) return "delay";
  if (/\b(acquires|acquired|has acquired|to acquire|bought by)\b/i.test(title)) return "acquisition";
  if (/\b(scrapped|(?:rebooted|restart(?:ed|s)?)\s+(?:development|the game|from scratch))\b/i.test(title)) return "restart";
  if (/\b(engine switch|switches to unreal|moving to unreal)\b/i.test(title)) return "engine";
  // Criticism for leaning on generative AI is a controversy, even when the headline also says "patch" or "review".
  if (isAiControversy(title)) return "controversy";
  if (/\b(patch notes|hotfix|hot-fix|title update)\b/i.test(title) || /\b(hotfix|patch)\b/i.test(title)) return "patch";
  if (/\b(?:gets|got|received|releases) (?:its |a |another )?(?:first |second |third |fourth |new )?(?:update|hotfix|patch)\b/i.test(title)) {
    return "patch";
  }
  if (/\breviews?\b/i.test(title)) return "review";
  if (
    !/\b(says|said)\b/i.test(title) &&
    /\b(leaves|has left|departs|departed|steps down|stepped down|was fired|is fired)\b/i.test(title)
  ) {
    return "departure";
  }
  if (!REACTION.test(title) && /\b(unveils|announces|trailer)\b/i.test(title)) return "reveal";
  if (
    /\b(out now|out today|available now|launches today|launched today|officially launches|launches worldwide)\b/i.test(
      title,
    ) &&
    eventTypeFor("launch", title) === "launch" &&
    !/\b(hub|merchandise|store|trailer)\b/i.test(title) &&
    !/\blaunches on\b/i.test(title)
  ) {
    return "launch";
  }
  if (/\b(backlash|controversy|outrage)\b/i.test(title)) return "controversy";
  return null;
}

function blockedNames(catalog: Catalog): Set<string> {
  const names = new Set(NOT_A_PERSON);
  for (const studio of catalog.studios) names.add(normalize(studio.name));
  for (const game of catalog.games) names.add(normalize(game.title));
  return names;
}

function peopleIn(title: string, catalog: Catalog, type: EventType): string[] {
  if (type !== "departure" && type !== "layoffs") return [];
  const found = new Set<string>();
  const text = normalize(title);
  const blocked = blockedNames(catalog);
  for (const person of catalog.people) {
    if (text.includes(normalize(person.name))) found.add(person.name);
  }
  const named = title.match(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)\b/g) ?? [];
  for (const name of named) {
    if (blocked.has(normalize(name))) continue;
    if (name.split(" ").length < 2) continue;
    found.add(name);
  }
  return [...found];
}

function genericOfficial(title: string): boolean {
  if (/\b(shut|clos|layoff|lay-off|depart|delay|acquir|review|patch|hotfix|leak|trailer)\b/i.test(title)) {
    return false;
  }
  return /^(bioware|ea|electronic arts|xbox|the coalition|bethesda|bungie|cd projekt|fromsoftware|from software|infinity ward|insomniac|naughty dog|playground games|respawn|rockstar|sucker punch|ubisoft quebec)\b/i.test(title) &&
    /\b(update|statement|announcement|blog|news)\b/i.test(title);
}

function skipTitle(title: string, outlet: string, url: string): boolean {
  if (/youtube/i.test(outlet) || /youtube\.com|youtu\.be/i.test(url)) return true;
  if (/\([A-Za-z0-9]{8,}\)/.test(title)) return true;
  if (/\binterview\b/i.test(title)) return true;
  if (/\b(guide|walkthrough|how to|vr mod|pc vr mod)\b/i.test(title)) return true;
  if (/\bmods?\b/i.test(title) && !/\b(shut|layoff|delay|review)\b/i.test(title)) return true;
  return false;
}

export function classifyItem(item: FeedItem, catalog: Catalog, targets: ReadonlySet<string>): Classified | null {
  if (!showcaseMatchesArticleDate(item.title, item.publishedAt)) return null;
  if (skipTitle(item.title, item.outlet, item.url)) return null;
  const subject = matchSubject(item.title, catalog, targets);
  if (!subject) return null;
  const type = classifyType(item.title);
  const cleaned = stripOutletSuffix(item.title, item.outlet);
  const official = isOfficial(subject.studio, item.outlet, item.host);
  if (!official && !outletAllowed(item.outlet)) return null;
  if (!type) {
    if (!(official && genericOfficial(cleaned))) return null;
  }
  const resolved = type ?? "shutdown";
  const people = type ? peopleIn(item.title, catalog, type) : [];
  const namesPeople = people.length > 0 && (resolved === "departure" || resolved === "layoffs");
  return {
    type: resolved,
    studio: subject.studio,
    game: subject.game,
    people,
    date: item.publishedAt.slice(0, 10),
    publishedAt: item.publishedAt,
    title: cleaned,
    url: item.url,
    outlet: item.outlet,
    outletKey: outletKey(item.outlet),
    host: item.host,
    official,
    genericOfficial: !type && official && genericOfficial(cleaned),
    hedged: HEDGE.test(item.title),
    leak: LEAK.test(item.title) || trailerLeak(item.title),
    namesPeople,
    leadDeparture: resolved === "departure" && LEAD.test(item.title),
  };
}

function clusterKey(item: Classified): string {
  if (item.genericOfficial) return `${item.studio}:official:${item.date}`;
  if (item.type === "shutdown" || (item.type === "layoffs" && /\b(shut|clos)/i.test(item.title))) {
    return `${item.studio}:closure`;
  }
  if (item.type === "patch") return `${item.game ?? item.studio}:patch`;
  if (item.type === "review") return `${item.game ?? item.studio}:review:${normalize(item.title)}`;
  if (item.type === "reveal" && item.leak) return `${item.studio}:leak`;
  if (item.type === "departure") {
    return `${item.studio}:departure:${item.people.map(normalize).sort().join("+") || item.date}`;
  }
  return `${item.studio}:${item.type}:${item.game ?? ""}:${item.date}`;
}

function rank(source: ClusterSource): number {
  const index = HEADLINE_RANK.indexOf(source.outletKey);
  return index === -1 ? HEADLINE_RANK.length : index;
}

function oneLine(sources: ClusterSource[], officialAttached: boolean): string {
  const concrete = sources.filter((source) => !source.genericOfficial);
  const pool = concrete.length ? concrete : sources;
  const best = [...pool].sort((a, b) => {
    if (a.hedged !== b.hedged) return a.hedged ? 1 : -1;
    const rankDelta = rank(a) - rank(b);
    if (rankDelta !== 0) return rankDelta;
    if (a.title.length !== b.title.length) return a.title.length - b.title.length;
    return a.url.localeCompare(b.url);
  })[0];
  const claim = stripOutletSuffix(best.title, best.outlet).replace(/[.]+$/, "");
  const reported = `${best.outlet} reports ${claim}.`;
  if (!officialAttached) return reported;
  const official = sources.find((source) => source.official);
  const name = official?.outlet ?? "The studio";
  return `${name} published an official update. ${reported}`;
}

function statusFor(sources: ClusterSource[], type: EventType, namesPeople: boolean, leak: boolean): ClaimStatus {
  if (leak) return "unconfirmed";
  const concrete = sources.filter((source) => !source.genericOfficial);
  const reports = concrete.map((source) => ({
    outlet: source.outletKey,
    official: source.official && !source.genericOfficial,
  }));
  const hedged = concrete.length > 0 && concrete.every((source) => source.hedged);
  const official = reports.some((report) => report.official);
  if (hedged && !official) return "unconfirmed";
  if (HIGH_STAKES.has(type) || namesPeople) return personClaimStatus(reports);
  return reports.length >= 1 ? "confirmed" : "unconfirmed";
}

function confidenceFor(status: ClaimStatus, sources: ClusterSource[], type: EventType): number {
  const outlets = new Set(sources.map((source) => source.outletKey)).size;
  let value = type === "review" || type === "patch" || type === "shutdown" ? 0.8 : 0.7;
  if (outlets >= 2) value += 0.1;
  if (sources.some((source) => source.official && !source.genericOfficial)) value = Math.max(value, 0.9);
  if (status === "unconfirmed") value = Math.min(value, 0.45);
  return Math.round(Math.min(0.95, value) * 100) / 100;
}

function toSource(item: Classified): ClusterSource {
  return {
    url: item.url,
    outlet: item.outlet,
    outletKey: item.outletKey,
    title: item.title,
    publishedAt: item.publishedAt,
    host: item.host,
    official: item.official,
    genericOfficial: item.genericOfficial,
    hedged: item.hedged,
  };
}

export function buildClusters(
  items: FeedItem[],
  catalog: Catalog,
  targets: readonly string[],
): Cluster[] {
  const targetSet = new Set(targets);
  const classified = items
    .map((item) => classifyItem(item, catalog, targetSet))
    .filter((item): item is Classified => item !== null)
    .sort((a, b) => a.publishedAt.localeCompare(b.publishedAt) || a.url.localeCompare(b.url));

  const groups = new Map<string, Classified[]>();
  const generics: Classified[] = [];
  for (const item of classified) {
    if (item.genericOfficial) {
      generics.push(item);
      continue;
    }
    const key = clusterKey(item);
    const list = groups.get(key) ?? [];
    list.push(item);
    groups.set(key, list);
  }

  for (const generic of generics) {
    const sameDay = [...groups.entries()].filter(([, list]) =>
      list.some((item) => item.studio === generic.studio && Math.abs(dayDistance(item.date, generic.date)) <= 1),
    );
    sameDay.sort((a, b) => b[1].length - a[1].length);
    const dominant = sameDay[0];
    if (!dominant) continue;
    const concrete = dominant[1].filter((item) => !item.genericOfficial);
    const outlets = new Set(concrete.map((item) => item.outletKey));
    if (outlets.size < 2) continue;
    dominant[1].push({ ...generic, official: true });
  }

  const clusters: Cluster[] = [];
  for (const group of groups.values()) {
    const concrete = group.filter((item) => !item.genericOfficial);
    if (concrete.length === 0) continue;
    const sources = dedupeSources(group.map(toSource));
    if (sources.length === 0 || sources.some((source) => !source.url)) continue;
    const type = concrete[0].type;
    const namesPeople = concrete.some((item) => item.namesPeople);
    const leak = concrete.some((item) => item.leak);
    const status = statusFor(sources, type, namesPeople, leak);
    const people = [...new Set(concrete.flatMap((item) => item.people))].sort();
    const gameVotes = [...new Set(concrete.map((item) => item.game))];
    const agreedGame = gameVotes.length === 1 ? gameVotes[0] : null;
    clusters.push({
      type,
      studio: concrete[0].studio,
      game: type === "shutdown" ? null : agreedGame,
      people,
      date: concrete.map((item) => item.date).sort()[0],
      headline: oneLine(sources, sources.some((source) => source.genericOfficial && source.official)),
      status,
      confidence: confidenceFor(status, sources, type),
      sources,
      namesPeople,
      leadDeparture: concrete.some((item) => item.leadDeparture),
      leak,
    });
  }

  return clusters.sort((a, b) => a.date.localeCompare(b.date) || a.headline.localeCompare(b.headline));
}

function dayDistance(a: string, b: string): number {
  const left = Date.parse(`${a}T00:00:00Z`);
  const right = Date.parse(`${b}T00:00:00Z`);
  return Math.round((left - right) / 86_400_000);
}

function dedupeSources(sources: ClusterSource[]): ClusterSource[] {
  const seen = new Set<string>();
  const kept: ClusterSource[] = [];
  for (const source of sources) {
    const key = `${source.outletKey}|${normalize(source.title)}|${source.url}`;
    const titleKey = `${source.outletKey}|${normalize(source.title)}`;
    if (seen.has(key) || seen.has(titleKey)) continue;
    seen.add(key);
    seen.add(titleKey);
    kept.push(source);
  }
  return kept;
}

export function hostFromUrl(url: string): string {
  return hostOf(url);
}

export function studioQuery(studio: CatalogStudio): string {
  if (studio.slug === "the-coalition") return '"The Coalition" (Gears OR Xbox)';
  if (studio.slug === "rockstar") return '"Rockstar Games"';
  return `"${studio.name}"`;
}
