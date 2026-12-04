/**
 * A game's score over time, starting the day we first scored it. Each point is a change to the score (or our
 * call); news from the same stretch sits on the line as numbered pins that link to the story. Nothing is drawn
 * before the first score: earlier news is listed, not plotted, so a brand-new game isn't squeezed into the
 * corner of a years-long axis.
 */

import { gradeRunDate } from "./reception";

const DAY = 86400000;

export type TimelineEvent = {
  id: string;
  type: string;
  date: string | null;
  datePrecision?: string | null;
  headline: string;
  status: string;
  gameSlug: string | null;
};

export type TimelineSnapshot = {
  id: string;
  createdAt: string;
  kind: string;
  flopRisk: number | null;
  band: string | null;
  official: boolean;
  note: string | null;
  /** Page with the full reasons for this score. */
  href?: string | null;
};

export type ScoreMark = {
  id: string;
  date: string;
  flopRisk: number;
  band: string | null;
  kind: string;
  official: boolean;
  note: string | null;
  /** Change from the previous plotted point; null for the first. */
  delta: number | null;
  href: string | null;
};

export type ScorePin = {
  id: string;
  /** 1-based, in date order, shared by the chart and the list. */
  number: number;
  date: string;
  precision: string;
  type: string;
  headline: string;
  href: string;
};

export type EarlierEvent = Omit<ScorePin, "number">;

export type ScoreLinePoint = {
  date: string;
  flopRisk: number;
  hold: boolean;
  markId: string | null;
};

export type ScoreConfidence = {
  low: number;
  high: number;
  label: string;
};

export type ScoreTimeline = {
  /** Axis start: a little before the first score. */
  start: string;
  /** Axis end: today, or a near launch / grading date, plus a little room. */
  end: string;
  today: string;
  releaseDate: string | null;
  lockDate: string | null;
  devStart: string | null;
  scoringBegan: string | null;
  confidence: ScoreConfidence | null;
  /** Plotted points: the first score, every change, and our call. */
  marks: ScoreMark[];
  /** Stored scores, including re-checks that didn't move anything. */
  storedCount: number;
  line: ScoreLinePoint[];
  /** News on or after the first score, on the line. */
  pins: ScorePin[];
  /** News before we started scoring: listed, not plotted. */
  earlier: EarlierEvent[];
  call: ScoreMark | null;
};

export function isoDay(value: string): string {
  return value.slice(0, 10);
}

export function dayIndex(iso: string): number {
  const [year, month = 1, day = 1] = isoDay(iso).split("-").map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / DAY);
}

function fromIndex(index: number): string {
  return new Date(index * DAY).toISOString().slice(0, 10);
}

function addDays(iso: string, days: number): string {
  return fromIndex(dayIndex(iso) + days);
}

/** A studio headline names this game, and it is not another title's launch that merely mentions it. */
function citesTitle(headline: string, title: string): boolean {
  const needle = title.trim().toLowerCase();
  if (needle.length < 3) return false;
  const at = headline.toLowerCase().indexOf(needle);
  if (at < 0) return false;
  const before = headline.slice(0, at);
  return !/\b(launches|releases|released|debuts)\b/i.test(before);
}

/** How far ahead of today a launch or grading date may pull the axis. Farther dates are named, not plotted. */
const LOOKAHEAD_DAYS = 120;
const MIN_SPAN_DAYS = 28;

export function buildScoreTimeline(input: {
  title: string;
  gameSlug: string;
  devStart: string | null;
  today: string;
  releaseDate?: string | null;
  confidence?: ScoreConfidence | null;
  events: TimelineEvent[];
  snapshots: TimelineSnapshot[];
}): ScoreTimeline {
  const today = isoDay(input.today);
  const stored = input.snapshots
    .filter((snapshot) => snapshot.flopRisk != null && isoDay(snapshot.createdAt) <= today)
    .map((snapshot) => ({
      id: snapshot.id,
      date: isoDay(snapshot.createdAt),
      at: snapshot.createdAt,
      flopRisk: snapshot.flopRisk as number,
      band: snapshot.band,
      kind: snapshot.kind,
      official: snapshot.official,
      note: snapshot.note,
      delta: null as number | null,
      href: snapshot.href ?? null,
    }))
    .sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id));

  // Keep the first score, every change, and our call. A re-check that changed nothing isn't a point.
  const marks: ScoreMark[] = [];
  for (const snap of stored) {
    const prev = marks.at(-1);
    const changed = !prev || snap.flopRisk !== prev.flopRisk;
    if (!changed && !snap.official) continue;
    // Two changes on one day: the later one wins, unless the earlier one is our call.
    if (prev && prev.date === snap.date && !prev.official && changed) marks.pop();
    const before = marks.at(-1);
    const { at: _at, ...mark } = snap;
    marks.push({ ...mark, delta: before ? mark.flopRisk - before.flopRisk : null });
  }

  const scoringBegan = marks[0]?.date ?? null;
  const relevant = input.events
    .filter((event) => {
      if (event.status !== "confirmed" || !event.date) return false;
      if (isoDay(event.date) > today) return false;
      if (event.gameSlug) return event.gameSlug === input.gameSlug;
      return citesTitle(event.headline, input.title);
    })
    .map((event) => ({
      id: event.id,
      date: isoDay(event.date as string),
      precision: event.datePrecision === "year" || event.datePrecision === "month" ? event.datePrecision : "day",
      type: event.type,
      headline: event.headline,
      href: `#e-${event.id}`,
    }))
    .sort((a, b) => a.date.localeCompare(b.date) || a.headline.localeCompare(b.headline));

  const pins: ScorePin[] = relevant
    .filter((event) => scoringBegan != null && event.date >= scoringBegan && event.precision === "day")
    .map((event, index) => ({ ...event, number: index + 1 }));
  const pinned = new Set(pins.map((pin) => pin.id));
  const earlier = relevant.filter((event) => !pinned.has(event.id));

  const line: ScoreLinePoint[] = marks.map((mark) => ({
    date: mark.date,
    flopRisk: mark.flopRisk,
    hold: false,
    markId: mark.id,
  }));
  const last = line.at(-1);
  if (last && last.date < today) line.push({ date: today, flopRisk: last.flopRisk, hold: true, markId: null });

  const releaseDate = input.releaseDate ? isoDay(input.releaseDate) : null;
  // The grade posts at the first 3-day update on or after day 90.
  const lockDate = gradeRunDate(releaseDate);
  const horizon = addDays(today, LOOKAHEAD_DAYS);
  let end = today;
  for (const date of [releaseDate, lockDate]) {
    if (date && date > end && date <= horizon && (!releaseDate || date !== lockDate || releaseDate <= horizon)) end = date;
  }
  let start = scoringBegan ?? today;
  // Room on both sides, and a minimum width so a few days of history don't stretch edge to edge.
  const span = dayIndex(end) - dayIndex(start);
  const pad = Math.max(2, Math.round(span * 0.04));
  start = addDays(start, -pad);
  end = addDays(end, pad);
  if (dayIndex(end) - dayIndex(start) < MIN_SPAN_DAYS) end = addDays(start, MIN_SPAN_DAYS);

  const confidence = input.confidence ?? null;
  return {
    start,
    end,
    today,
    releaseDate,
    lockDate,
    devStart: input.devStart ? isoDay(input.devStart) : null,
    scoringBegan,
    confidence: confidence && marks.length > 0 ? confidence : null,
    marks,
    storedCount: stored.length,
    line,
    pins,
    earlier,
    call: [...marks].reverse().find((mark) => mark.official) ?? null,
  };
}

export const TIMELINE_WIDTH = 880;
export const TIMELINE_HEIGHT = 300;

/** Flop Risk band edges. Shading uses these stored cutoffs. */
export const FLOP_RISK_BANDS: { label: string; low: number; high: number; fill: string }[] = [
  { label: "Hit", low: 0, high: 20, fill: "rgba(94,224,138,0.12)" },
  { label: "Solid", low: 21, high: 40, fill: "rgba(182,227,74,0.10)" },
  { label: "Mixed", low: 41, high: 60, fill: "rgba(245,196,81,0.11)" },
  { label: "Flop", low: 61, high: 100, fill: "rgba(255,107,107,0.10)" },
];

export type TimelineLayout = {
  width: number;
  height: number;
  plot: { left: number; right: number; top: number; bottom: number };
  yTicks: { y: number; label: string }[];
  xTicks: { x: number; label: string }[];
  bands: { label: string; y: number; height: number; fill: string }[];
  confidence: { x: number; yLow: number; yHigh: number; label: string } | null;
  /** Step path: the score holds flat until it changes. */
  path: string;
  /** Past today, the axis is the future: shaded. */
  future: { x: number; width: number } | null;
  markers: { x: number; label: string; sub: string; strong: boolean }[];
  points: {
    id: string;
    x: number;
    y: number;
    date: string;
    flopRisk: number;
    official: boolean;
    first: boolean;
    latest: boolean;
    delta: number | null;
    band: string | null;
    kind: string;
    note: string | null;
    href: string | null;
  }[];
  labels: { x: number; y: number; text: string; anchor: "start" | "middle" | "end"; fill: string; size: number }[];
  pins: (ScorePin & { x: number; y: number; lineY: number })[];
};

const PLOT = { left: 40, right: 56, top: 34, bottom: 52 };

export function layoutScoreTimeline(model: ScoreTimeline): TimelineLayout {
  const width = TIMELINE_WIDTH;
  const height = TIMELINE_HEIGHT;
  const plot = { left: PLOT.left, right: width - PLOT.right, top: PLOT.top, bottom: height - PLOT.bottom };
  const plotWidth = plot.right - plot.left;
  const start = dayIndex(model.start);
  const span = Math.max(dayIndex(model.end) - start, 1);
  const xOf = (date: string) => plot.left + ((dayIndex(date) - start) / span) * plotWidth;
  const yOf = (risk: number) => plot.bottom - (Math.min(100, Math.max(0, risk)) / 100) * (plot.bottom - plot.top);

  const markById = new Map(model.marks.map((mark) => [mark.id, mark]));
  const plotted = model.line.map((point) => ({ ...point, x: xOf(point.date), y: yOf(point.flopRisk) }));
  let path = "";
  plotted.forEach((point, index) => {
    if (index === 0) path = `M${point.x},${point.y}`;
    else path += ` H${point.x} V${point.y}`;
  });

  const realMarks = plotted.filter((point) => !point.hold && point.markId);
  const points = realMarks.map((point, index) => {
    const mark = markById.get(point.markId!)!;
    return {
      id: mark.id,
      x: point.x,
      y: point.y,
      date: mark.date,
      flopRisk: mark.flopRisk,
      official: mark.official,
      first: index === 0,
      latest: index === realMarks.length - 1,
      delta: mark.delta,
      band: mark.band,
      kind: mark.kind,
      note: mark.note,
      href: mark.href,
    };
  });

  const riskAt = (date: string): number => {
    let risk = model.line[0]?.flopRisk ?? 0;
    for (const point of model.line) if (point.date <= date) risk = point.flopRisk;
    return risk;
  };
  // News pins ride a lane along the top of the chart, clear of the score labels, with a dotted drop to the line.
  const lanes: { x: number; y: number }[] = [];
  const pins = model.pins.map((pin) => {
    const x = xOf(pin.date);
    let y = plot.top + 11;
    while (lanes.some((other) => Math.abs(other.x - x) < 18 && other.y === y)) y += 18;
    lanes.push({ x, y });
    return { ...pin, x, y, lineY: yOf(riskAt(pin.date)) };
  });

  const bands = FLOP_RISK_BANDS.map((band) => {
    const y = yOf(band.high);
    return { label: band.label, y, height: Math.max(yOf(band.low) - y, 1), fill: band.fill };
  });

  const latest = points.at(-1);
  const confidence =
    model.confidence && latest
      ? {
          x: xOf(model.today),
          yLow: yOf(Math.min(model.confidence.low, model.confidence.high)),
          yHigh: yOf(Math.max(model.confidence.low, model.confidence.high)),
          label: model.confidence.label,
        }
      : null;

  const todayX = xOf(model.today);
  const future = todayX < plot.right - 2 ? { x: todayX, width: plot.right - todayX } : null;
  const markers: TimelineLayout["markers"] = [];
  if (future) markers.push({ x: todayX, label: "Today", sub: shortDay(model.today), strong: false });
  const inAxis = (date: string | null) => date != null && date >= model.start && date <= model.end;
  if (inAxis(model.releaseDate)) {
    markers.push({ x: xOf(model.releaseDate!), label: "Launch", sub: shortDay(model.releaseDate!), strong: true });
  }
  if (inAxis(model.lockDate) && model.releaseDate && model.releaseDate <= model.end) {
    markers.push({ x: xOf(model.lockDate!), label: "Graded", sub: shortDay(model.lockDate!), strong: true });
  }

  const yTicks = [0, 20, 40, 60, 80, 100].map((label) => ({ y: yOf(label), label: String(label) }));
  const xTicks = timeTicks(model.start, model.end)
    .map((date) => ({ x: xOf(date.date), label: date.label }))
    .filter((tick) => !markers.some((marker) => Math.abs(marker.x - tick.x) < 44));

  return {
    width,
    height,
    plot,
    yTicks,
    xTicks,
    bands,
    confidence,
    path,
    future,
    markers,
    points,
    labels: placeLabels(points, plot),
    pins,
  };
}

/** Ticks that fit the span: weeks for a month or two, months for a year or two, years beyond. */
export function timeTicks(start: string, end: string): { date: string; label: string }[] {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const span = dayIndex(end) - dayIndex(start);
  const ticks: { date: string; label: string }[] = [];
  if (span <= 70) {
    const step = span <= 35 ? 7 : 14;
    for (let i = dayIndex(start) + 2; i < dayIndex(end) - 1; i += step) {
      const date = fromIndex(i);
      ticks.push({ date, label: `${months[Number(date.slice(5, 7)) - 1]} ${Number(date.slice(8, 10))}` });
    }
    return ticks;
  }
  if (span <= 800) {
    const step = span <= 240 ? 1 : span <= 480 ? 2 : 3;
    let year = Number(start.slice(0, 4));
    let month = Number(start.slice(5, 7)) + 1;
    for (;;) {
      if (month > 12) {
        month -= 12;
        year += 1;
      }
      const date = `${year}-${String(month).padStart(2, "0")}-01`;
      if (date >= end) break;
      ticks.push({ date, label: month === 1 ? `Jan ${year}` : months[month - 1] });
      month += step;
    }
    return ticks;
  }
  for (let year = Number(start.slice(0, 4)) + 1; `${year}-01-01` < end; year += 1) {
    ticks.push({ date: `${year}-01-01`, label: String(year) });
  }
  return ticks;
}

/** Number on the first and latest points, +/− on each change, "Our call" on the call. */
function placeLabels(points: TimelineLayout["points"], plot: TimelineLayout["plot"]): TimelineLayout["labels"] {
  const placed: { x: number; y: number; halfW: number }[] = [];
  const labels: TimelineLayout["labels"] = [];
  const fits = (box: { x: number; y: number; halfW: number }) =>
    box.y >= plot.top + 6 &&
    box.y <= plot.bottom - 4 &&
    box.x - box.halfW >= plot.left - 4 &&
    box.x + box.halfW <= plot.right + 40 &&
    !placed.some((other) => Math.abs(box.x - other.x) < box.halfW + other.halfW + 6 && Math.abs(box.y - other.y) < 14);

  const ordered = [...points].sort((a, b) => Number(b.latest) - Number(a.latest) || Number(b.official) - Number(a.official) || b.x - a.x);
  for (const point of ordered) {
    const texts: { text: string; fill: string; size: number }[] = [];
    if (point.latest || point.first) texts.push({ text: String(point.flopRisk), fill: "#f4f4f5", size: 13 });
    else if (point.delta) {
      texts.push({ text: point.delta > 0 ? `+${point.delta}` : `−${Math.abs(point.delta)}`, fill: point.delta > 0 ? "#ff8a8a" : "#5ee08a", size: 11 });
    }
    if (point.official) texts.push({ text: "Our call", fill: "#5ee08a", size: 11 });
    let offset = 0;
    for (const label of texts) {
      const halfW = Math.max(8, label.text.length * (label.size * 0.31));
      const options = [
        { x: point.x, y: point.y - 12 - offset, anchor: "middle" as const },
        { x: point.x, y: point.y + 20 + offset, anchor: "middle" as const },
        { x: point.x + 10, y: point.y - 8 - offset, anchor: "start" as const },
        { x: point.x - 10, y: point.y - 8 - offset, anchor: "end" as const },
      ];
      for (const option of options) {
        const center = option.anchor === "start" ? option.x + halfW : option.anchor === "end" ? option.x - halfW : option.x;
        const box = { x: center, y: option.y, halfW };
        if (!fits(box)) continue;
        placed.push(box);
        labels.push({ ...option, ...label });
        offset += 14;
        break;
      }
    }
  }
  return labels;
}

export function shortDay(iso: string): string {
  const [year, month = 1, day = 1] = iso.split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[month - 1]} ${day}, ${year}`;
}
