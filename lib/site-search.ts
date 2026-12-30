/**
 * Site search ranking: keyword match first, then context and popularity.
 * Games and studios lead, unless the query reads like it's after news (then articles lead).
 * Pure functions, so the ranking can be tested without a database.
 */

export type SearchKind = "game" | "studio" | "article" | "hype";

export type SearchDoc = {
  kind: SearchKind;
  slug: string;
  title: string;
  /** Other text that should match: studio name, dek, tags, aliases. */
  extra: string;
  /** 0-1: how well-known it is on the site (player peak, games tracked, recency). */
  popularity: number;
  href: string;
  /** A short line under the title. */
  meta: string;
  image?: string | null;
};

export type SearchHit = SearchDoc & { score: number };

const NEWS_WORDS = new Set([
  "news",
  "why",
  "article",
  "articles",
  "report",
  "closed",
  "closes",
  "closing",
  "closure",
  "shut",
  "shutdown",
  "layoff",
  "layoffs",
  "laid",
  "drama",
  "breakout",
  "fired",
  "lawsuit",
  "acquired",
  "acquisition",
  "bankrupt",
  "boycott",
  "delay",
  "delayed",
  "announced",
  "reveal",
  "revealed",
  "what",
  "happened",
  "explained",
]);

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function tokens(text: string): string[] {
  return normalize(text).split(" ").filter(Boolean);
}

/** True when the words or shape of the query suggest the person wants an article, not a game page. */
export function wantsNews(query: string): boolean {
  const words = tokens(query);
  if (words.some((word) => NEWS_WORDS.has(word))) return true;
  // "2026" or "dec 2026" style dates read like a news lookup.
  return words.some((word) => /^(19|20)\d\d$/.test(word)) && words.length > 1;
}

/** How well the text matches the query, 0-100. */
const ROMAN: Record<string, string> = { ii: "2", iii: "3", iv: "4", v: "5", vi: "6", vii: "7", viii: "8", ix: "9", x: "10" };

/**
 * Other names a title answers to: roman numerals as digits ("Grand Theft Auto VI" → "6") and the series acronym
 * gamers type ("gta", "cod", "tes"), taken from the words before the first number or colon.
 */
export function searchAliases(title: string): string {
  const words = tokens(title.split(":")[0]);
  const digits = tokens(title).map((word) => ROMAN[word] ?? word);
  const head: string[] = [];
  for (const word of words) {
    if (/^\d+$/.test(word) || ROMAN[word]) break;
    head.push(word);
  }
  const out = [digits.join(" ")];
  // Three-letter-plus acronyms only: two letters ("tw", "es") would match half the site.
  const acronyms = [head, head[0] === "the" ? head.slice(1) : []].map((part) => part.map((word) => word[0]).join(""));
  for (const acronym of new Set(acronyms)) if (acronym.length >= 3) out.push(acronym);
  return out.join(" ");
}

/** Question filler ("will", "is", "be", "it") that would make every Hype Check question match every search. */
const FILLER = new Set(["will", "is", "was", "be", "it", "the", "a", "an", "any", "get", "gonna", "going", "to", "does", "do"]);

/** The query without question filler, unless that would leave nothing. */
export function coreQuery(query: string): string {
  const words = tokens(query);
  const core = words.filter((word) => !FILLER.has(word));
  return (core.length ? core : words).join(" ");
}

export function matchScore(query: string, title: string, extra = ""): number {
  const q = coreQuery(query);
  if (!q) return 0;
  const t = normalize(title);
  const qWords = q.split(" ");
  const tWords = t.split(" ");
  if (t === q) return 100;
  if (t.startsWith(q)) return 90;
  if (tWords.some((word, i) => tWords.slice(i).join(" ").startsWith(q))) return 80;
  const inTitle = qWords.filter((word) => tWords.some((tw) => tw.startsWith(word))).length;
  if (inTitle === qWords.length) return 70;
  const e = normalize(extra);
  const eWords = e.split(" ");
  const inExtra = qWords.filter((word) => tWords.some((tw) => tw.startsWith(word)) || eWords.some((ew) => ew.startsWith(word))).length;
  if (inExtra === qWords.length) return inTitle > 0 ? 55 : 40;
  // Some of the words match: partial credit, enough to show but not to lead.
  const share = inExtra / qWords.length;
  return share >= 0.5 ? Math.round(30 * share) : 0;
}

/** Reads like a Google-style question about a game ("will gta 6 be good", "is fable worth it"). */
export function wantsHype(query: string): boolean {
  return /\b(will|is|was|worth|good|delay(ed)?|slip|broken|hype|flop)\b/i.test(query);
}

/** Which kind of result to list first. */
export function searchOrder(query: string): SearchKind[] {
  if (wantsNews(query)) return ["article", "game", "studio", "hype"];
  if (wantsHype(query)) return ["hype", "game", "studio", "article"];
  return ["game", "studio", "article", "hype"];
}

/** Rank documents for a query. Kind order (games and studios first) is a tiebreak boost, not a hard sort. */
export function rankSearch(query: string, docs: SearchDoc[], limit = 50): SearchHit[] {
  const news = wantsNews(query);
  const boost: Record<SearchKind, number> = news
    ? { article: 12, game: 0, studio: 0, hype: 0 }
    : { game: 8, studio: 6, article: 0, hype: wantsHype(query) ? 14 : 2 };
  return docs
    .map((doc) => {
      const match = matchScore(query, doc.title, doc.extra);
      if (match === 0) return null;
      // A Hype Check question has to match the game, not just "good" or "worth".
      if (doc.kind === "hype" && match < 40) return null;
      return { ...doc, score: match + boost[doc.kind] + doc.popularity * 10 };
    })
    .filter((hit): hit is SearchHit => hit !== null)
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, limit);
}

/** For the dropdown: games and studios first (articles first when it reads like news), a few of each. */
export function groupForDropdown(hits: SearchHit[], query: string, perKind = 4): SearchHit[] {
  return searchOrder(query).flatMap((kind) => hits.filter((hit) => hit.kind === kind).slice(0, perKind));
}
