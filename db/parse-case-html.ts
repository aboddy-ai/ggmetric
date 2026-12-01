import { readFileSync } from "node:fs";
import { isStudioStatusNote } from "./case-events";

const SIGNAL_KEYS: Record<string, string> = {
  ve: "veteran_exodus",
  dt: "dev_turmoil",
  pi: "publisher_interference",
  pp: "publisher_interference",
  fd: "franchise_drift",
  ms: "messaging_over_story",
  as: "audience_stance",
  tf: "team_genre_fit",
  ps: "public_sentiment",
};

export type CaseSignals = Partial<Record<string, number>>;

export type ParsedGame = {
  id: string;
  title: string;
  startYear: number | null;
  releaseDate: string | null;
  releasePrecision: "day" | "year";
  releaseWindow: string | null;
  platforms: string[];
  publisher: string | null;
  engine: string | null;
  leads: { name: string; title: string }[];
  coDevelopers: string[];
  metacritic: number | null;
  award: string | null;
  signals: CaseSignals;
  hasPublicSentiment: boolean;
  why: string[];
  after: string | null;
  outcome: string | null;
  units: number | null;
  sales: string | null;
  steam: string | null;
  sources: { title: string; url: string | null }[];
};

export type ParsedStudio = {
  slug: string;
  name: string;
  location: string | null;
  foundedYear: number | null;
  owner: string | null;
  headline: string | null;
  studioNow: string | null;
  events: { year: number; text: string }[];
  headcount: { year: number | null; label: string }[];
  sources: { title: string; url: string | null }[];
  games: ParsedGame[];
  fileWeights: { key: string; weight: number }[];
};

function extractBetween(html: string, startToken: string): string | null {
  const start = html.indexOf(startToken);
  if (start < 0) return null;
  let index = start + startToken.length;
  const open = html[index];
  const close = open === "[" ? "]" : "}";
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (; index < html.length; index += 1) {
    const char = html[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') {
      inString = true;
      continue;
    }
    if (char === open) depth += 1;
    else if (char === close) {
      depth -= 1;
      if (depth === 0) return html.slice(start + startToken.length, index + 1);
    }
  }
  return null;
}

function evaluateLiteral<T>(source: string): T {
  return Function(`"use strict"; return (${source});`)() as T;
}

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\([^)]*\)/g, " ")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’ʻʼ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function asSources(value: unknown): { title: string; url: string | null }[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as { title?: unknown; url?: unknown };
    const title = typeof row.title === "string" ? row.title.trim() : "";
    const url = typeof row.url === "string" && row.url.trim() ? row.url.trim() : null;
    if (!title && !url) return [];
    return [{ title: title || url || "Source", url }];
  });
}

function leadsFrom(value: unknown): { name: string; title: string }[] {
  if (typeof value !== "string" || !value.trim()) return [];
  return value
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const match = part.match(/^(.+?)\s*\((.+)\)\s*$/);
      if (!match) return { name: part, title: "Named lead" };
      return { name: match[1].trim(), title: match[2].trim() };
    })
    .filter((lead) => lead.name.length > 0);
}

function isoDate(value: unknown): { date: string | null; precision: "day" | "year" } {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return { date: value, precision: "day" };
  }
  if (typeof value === "number" && value >= 1970 && value <= 2100) {
    return { date: `${value}-01-01`, precision: "year" };
  }
  if (typeof value === "string" && /^\d{4}$/.test(value)) {
    return { date: `${value}-01-01`, precision: "year" };
  }
  return { date: null, precision: "year" };
}

function signalsFrom(raw: unknown): { signals: CaseSignals; hasPublicSentiment: boolean } {
  const signals: CaseSignals = {};
  if (!raw || typeof raw !== "object") return { signals, hasPublicSentiment: false };
  let hasPublicSentiment = false;
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    const mapped = SIGNAL_KEYS[key];
    if (!mapped || value == null || value === "") continue;
    const number = Number(value);
    if (Number.isNaN(number)) continue;
    signals[mapped] = number;
    if (key === "ps") hasPublicSentiment = true;
  }
  return { signals, hasPublicSentiment };
}

function statusText(studio: Record<string, unknown>): string | null {
  return typeof studio.studioNow === "string" && studio.studioNow.trim() ? studio.studioNow.trim() : null;
}

function eventsFrom(studio: Record<string, unknown>): { year: number; text: string }[] {
  const note = statusText(studio);
  if (!Array.isArray(studio.events)) return [];
  return studio.events.flatMap((row) => {
    if (!Array.isArray(row) || typeof row[1] !== "string") return [];
    const year = Number(row[0]);
    if (!Number.isFinite(year)) return [];
    if (isStudioStatusNote(row[1], note)) return [];
    return [{ year, text: row[1] }];
  });
}

function gameFrom(raw: Record<string, unknown>): ParsedGame {
  const release = isoDate(raw.release ?? raw.rel);
  const { signals, hasPublicSentiment } = signalsFrom(raw.s);
  const platforms = Array.isArray(raw.plat) ? raw.plat.filter((item): item is string => typeof item === "string") : [];
  const codev = typeof raw.codev === "string" ? raw.codev.trim() : "";
  const units = typeof raw.units === "number" ? raw.units : null;
  return {
    id: String(raw.id ?? ""),
    title: String(raw.t ?? "").trim(),
    startYear: typeof raw.start === "number" ? raw.start : null,
    releaseDate: release.date,
    releasePrecision: release.precision,
    releaseWindow: typeof raw.date === "string" ? raw.date : null,
    platforms,
    publisher: typeof raw.pub === "string" ? raw.pub.trim() : null,
    engine: typeof raw.eng === "string" ? raw.eng.trim() : null,
    leads: leadsFrom(raw.lead),
    coDevelopers: codev && !/^in-house\b/i.test(codev) ? [codev] : [],
    metacritic: typeof raw.mc === "number" ? raw.mc : null,
    award: typeof raw.award === "string" ? raw.award : null,
    signals,
    hasPublicSentiment,
    why: Array.isArray(raw.why) ? raw.why.filter((item): item is string => typeof item === "string") : [],
    after: typeof raw.after === "string" && raw.after.trim() ? raw.after.trim() : null,
    outcome: typeof raw.o === "string" ? raw.o : null,
    units,
    sales: typeof raw.sales === "string" ? raw.sales : null,
    steam: raw.steam == null ? null : String(raw.steam),
    sources: asSources(raw.sources),
  };
}

export function parseCaseJson(studio: Record<string, unknown>, slugOverride?: string): ParsedStudio {
  const games = Array.isArray(studio.games)
    ? studio.games.map((game) => gameFrom(game as Record<string, unknown>))
    : [];
  const events = eventsFrom(studio);
  const headcount = Array.isArray(studio.headcount)
    ? studio.headcount.flatMap((row) => {
        if (!Array.isArray(row) || typeof row[1] !== "string") return [];
        const year = Number(row[0]);
        return [{ year: Number.isFinite(year) ? year : null, label: row[1] }];
      })
    : [];
  const slug = slugOverride ?? (typeof studio.slug === "string" ? studio.slug : "");
  if (!slug) throw new Error("Case file is missing a slug");
  return {
    slug,
    name: String(studio.name ?? slug),
    location: typeof studio.location === "string" ? studio.location : null,
    foundedYear: typeof studio.founded === "number" ? studio.founded : null,
    owner: typeof studio.owner === "string" ? studio.owner : null,
    headline: typeof studio.headline === "string" ? studio.headline : null,
    studioNow: statusText(studio),
    events,
    headcount,
    sources: asSources(studio.sources),
    games,
    fileWeights: [],
  };
}

export function parseCaseHtml(path: string, slugOverride?: string): ParsedStudio {
  const html = readFileSync(path, "utf8");
  const signalSource = extractBetween(html, "const SIGNALS=");
  const fileWeights = signalSource
    ? evaluateLiteral<{ k: string; w: number }[]>(signalSource).map((row) => ({ key: row.k, weight: row.w }))
    : [];

  if (html.includes("const D=")) {
    const studioSource = extractBetween(html, "const D=");
    if (!studioSource) throw new Error(`No studio object in ${path}`);
    const studio = evaluateLiteral<Record<string, unknown>>(studioSource);
    const games = Array.isArray(studio.games) ? studio.games.map((game) => gameFrom(game as Record<string, unknown>)) : [];
    const events = eventsFrom(studio);
    const headcount = Array.isArray(studio.headcount)
      ? studio.headcount.flatMap((row) => {
          if (!Array.isArray(row) || typeof row[1] !== "string") return [];
          const year = Number(row[0]);
          return [{ year: Number.isFinite(year) ? year : null, label: row[1] }];
        })
      : [];
    return {
      slug: slugOverride ?? String(studio.slug),
      name: String(studio.name),
      location: typeof studio.location === "string" ? studio.location : null,
      foundedYear: typeof studio.founded === "number" ? studio.founded : null,
      owner: typeof studio.owner === "string" ? studio.owner : null,
      headline: typeof studio.headline === "string" ? studio.headline : null,
      studioNow: statusText(studio),
      events,
      headcount,
      sources: asSources(studio.sources),
      games,
      fileWeights,
    };
  }

  const gamesSource = extractBetween(html, "const GAMES=");
  if (!gamesSource) throw new Error(`No games array in ${path}`);
  const title = html.match(/<title>([^<]+)/)?.[1]?.trim() ?? slugOverride ?? "Studio";
  return {
    slug: slugOverride ?? slugify(title),
    name: title,
    location: null,
    foundedYear: null,
    owner: null,
    headline: null,
    studioNow: null,
    events: [],
    headcount: [],
    sources: [],
    games: evaluateLiteral<Record<string, unknown>[]>(gamesSource).map(gameFrom),
    fileWeights,
  };
}

export function fileFlopRisk(weights: { key: string; weight: number }[], raw: CaseSignals, keyMap: Record<string, string>): number {
  const bySignal = new Map(Object.entries(raw));
  const total = weights.reduce((sum, row) => {
    const signal = keyMap[row.key];
    const value = signal ? bySignal.get(signal) ?? 0 : 0;
    return sum + value * row.weight;
  }, 0);
  return Math.round(total / 10);
}
