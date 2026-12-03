/**
 * Turns a stored release window ("Q2 2027", "March 2027", "Fall 2027", "2027", "TBA") into a slot the calendar can
 * place and sort. Nothing here guesses a day: a window stays a window.
 */
export type WindowSlot = {
  /** Sort key: first month the window could mean, "YYYY-MM". TBA sorts last. */
  sort: string;
  /** Group heading, e.g. "Q2 2027", "March 2027", "2027", "Date Not Announced". */
  label: string;
  year: number | null;
  /** Set when the window names one month. */
  month: number | null;
  kind: "month" | "quarter" | "half" | "year" | "tba";
};

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const MONTH_LABEL = MONTHS.map((name) => name[0].toUpperCase() + name.slice(1));
const SEASON: Record<string, number> = { winter: 1, spring: 2, summer: 3, fall: 4, autumn: 4, holiday: 4 };

const pad = (n: number) => String(n).padStart(2, "0");

export function windowSlot(raw: string | null | undefined): WindowSlot {
  const tba: WindowSlot = { sort: "9999-99", label: "Date Not Announced", year: null, month: null, kind: "tba" };
  if (!raw) return tba;
  const text = raw.trim().toLowerCase();
  const year = Number(text.match(/\b(19|20)\d{2}\b/)?.[0] ?? NaN);
  if (!Number.isFinite(year)) return tba;

  const q = text.match(/\bq([1-4])\b/);
  if (q) {
    const quarter = Number(q[1]);
    return { sort: `${year}-${pad(quarter * 3 - 2)}`, label: `Q${quarter} ${year}`, year, month: null, kind: "quarter" };
  }
  const monthIndex = MONTHS.findIndex((name) => text.includes(name) || new RegExp(`\\b${name.slice(0, 3)}\\b`).test(text));
  if (monthIndex >= 0) {
    return { sort: `${year}-${pad(monthIndex + 1)}`, label: `${MONTH_LABEL[monthIndex]} ${year}`, year, month: monthIndex + 1, kind: "month" };
  }
  const season = Object.keys(SEASON).find((name) => text.includes(name));
  if (season) {
    const quarter = SEASON[season];
    const name = season === "autumn" ? "Fall" : season[0].toUpperCase() + season.slice(1);
    return { sort: `${year}-${pad(quarter * 3 - 2)}`, label: `${name} ${year}`, year, month: null, kind: "quarter" };
  }
  if (/\b(h1|first half|early)\b/.test(text)) {
    return { sort: `${year}-01`, label: `Early ${year}`, year, month: null, kind: "half" };
  }
  if (/\b(h2|second half|late)\b/.test(text)) {
    return { sort: `${year}-07`, label: `Late ${year}`, year, month: null, kind: "half" };
  }
  return { sort: `${year}-01`, label: `${year}`, year, month: null, kind: "year" };
}

/** Whole days from today to a release day (negative once it has passed). */
export function daysUntil(today: string, day: string): number {
  return Math.round((Date.parse(`${day.slice(0, 10)}T00:00:00Z`) - Date.parse(`${today.slice(0, 10)}T00:00:00Z`)) / 86_400_000);
}
