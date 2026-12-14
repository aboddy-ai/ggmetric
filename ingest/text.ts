export function decodeXml(value: string): string {
  const cdata = value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  const named = cdata
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCodePoint(parseInt(code, 16)));
  return named.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

/** Lowercase, strip punctuation, fold dashes so "E-Day" and "E‑Day" match. */
export function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[\u2010-\u2015]/g, "-")
    .replace(/[\u2018\u2019\u02bc]/g, "'")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export function outletKey(outlet: string): string {
  return outlet
    .toLowerCase()
    .trim()
    .replace(/\.(com|net|org|biz|gg|co\.uk)$/g, "")
    .replace(/[^a-z0-9]+/g, "");
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function stripOutletSuffix(title: string, outlet: string): string {
  const trimmed = title.trim();
  const suffixes = [` - ${outlet}`, ` | ${outlet}`, ` — ${outlet}`, ` – ${outlet}`];
  for (const suffix of suffixes) {
    if (trimmed.toLowerCase().endsWith(suffix.toLowerCase())) {
      return trimmed.slice(0, -suffix.length).trim();
    }
  }
  return trimmed;
}

const SEQUEL_AFTER =
  /^(?:\d+|andromeda|reloaded|ultimate edition|judgment|judgement|tactics)\b/;

export function hasAlias(text: string, alias: string): boolean {
  if (!alias) return false;
  const padded = ` ${text} `;
  const needle = ` ${alias} `;
  let from = 0;
  while (from < padded.length) {
    const at = padded.indexOf(needle, from);
    if (at < 0) return false;
    const before = padded.slice(0, at).trim();
    const previous = before.split(" ").pop() ?? "";
    const after = padded.slice(at + needle.length).trim();
    if (previous !== "next" && previous !== "new" && !SEQUEL_AFTER.test(after)) return true;
    from = at + needle.length;
  }
  return false;
}

export function titleAliases(title: string): string[] {
  const base = normalize(title);
  const extras = new Set<string>([base]);
  const withoutNotes = normalize(title.replace(/\([^)]*\)/g, " "));
  if (withoutNotes) extras.add(withoutNotes);
  if (base.includes("e day")) extras.add(base.replaceAll("e day", "eday"));
  if (base.includes("eday")) extras.add(base.replaceAll("eday", "e day"));
  return [...extras].filter(Boolean);
}

export function inWindow(iso: string, since: string, until: string): boolean {
  const day = iso.slice(0, 10);
  return day >= since && day <= until;
}

export function shiftDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Letters NFKD can't split into a base letter plus accent. */
const FOLD: Record<string, string> = { ł: "l", ø: "o", đ: "d", ð: "d", þ: "th", ß: "ss", æ: "ae", œ: "oe", ı: "i" };

export function slugify(value: string): string {
  return value
    .toLowerCase()
    // Kenzō → kenzo, Stéphane → stephane, Michał → michal (accents used to be dropped with the letter).
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[łøđðþßæœı]/g, (c) => FOLD[c] ?? c)
    .replace(/['’ʻʼ®™©]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
