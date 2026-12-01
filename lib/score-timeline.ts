/** Stored Flop Risk plotted from announcement through today. No score is invented before the first snapshot. */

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
};

export type ScoreMark = {
  id: string;
  date: string;
  flopRisk: number;
  band: string | null;
  kind: string;
  official: boolean;
  note: string | null;
  delta: number | null;
};

export type ScorePin = {
  id: string;
  date: string;
  precision: string;
  type: string;
  headline: string;
};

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
  start: string;
  /** Why the axis starts on this day. */
  startReason: "development" | "event" | "score" | "today";
  /** Axis end. A future launch date extends the axis. The line still stops at today. */
  end: string;
  releaseDate: string | null;
  scoringBegan: string | null;
  confidence: ScoreConfidence | null;
  marks: ScoreMark[];
  line: ScoreLinePoint[];
  pins: ScorePin[];
  call: ScoreMark | null;
};

export function isoDay(value: string): string {
  return value.slice(0, 10);
}

export function dayIndex(iso: string): number {
  const [year, month = 1, day = 1] = isoDay(iso).split("-").map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / DAY);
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
  const marks = input.snapshots
    .filter((snapshot) => snapshot.flopRisk != null && isoDay(snapshot.createdAt) <= today)
    .map((snapshot) => ({
      id: snapshot.id,
      date: isoDay(snapshot.createdAt),
      flopRisk: snapshot.flopRisk as number,
      band: snapshot.band,
      kind: snapshot.kind,
      official: snapshot.official,
      note: snapshot.note,
      delta: null as number | null,
    }))
    .sort((a, b) => a.date.localeCompare(b.date) || a.kind.localeCompare(b.kind) || a.id.localeCompare(b.id));

  for (let index = 1; index < marks.length; index += 1) {
    marks[index].delta = marks[index].flopRisk - marks[index - 1].flopRisk;
  }

  const pins = input.events
    .filter((event) => {
      if (event.status !== "confirmed" || !event.date) return false;
      const date = isoDay(event.date);
      if (date > today) return false;
      if (event.gameSlug) return event.gameSlug === input.gameSlug;
      return citesTitle(event.headline, input.title);
    })
    .map((event) => ({
      id: event.id,
      date: isoDay(event.date as string),
      precision: event.datePrecision === "year" || event.datePrecision === "month" ? event.datePrecision : "day",
      type: event.type,
      headline: event.headline,
    }))
    .sort((a, b) => a.date.localeCompare(b.date) || a.headline.localeCompare(b.headline));

  const devStart = input.devStart ? isoDay(input.devStart) : null;
  const earliestEvent = pins[0]?.date ?? null;
  let start = today;
  let startReason: ScoreTimeline["startReason"] = "today";
  if (devStart && devStart <= today) {
    start = devStart;
    startReason = "development";
  }
  if (earliestEvent && earliestEvent < start) {
    start = earliestEvent;
    startReason = "event";
  }
  if (marks[0] && marks[0].date < start) {
    start = marks[0].date;
    startReason = "score";
  }

  const line: ScoreLinePoint[] = marks.map((mark) => ({
    date: mark.date,
    flopRisk: mark.flopRisk,
    hold: false,
    markId: mark.id,
  }));
  const last = line[line.length - 1];
  if (last && last.date < today) {
    line.push({ date: today, flopRisk: last.flopRisk, hold: true, markId: null });
  }

  const call = [...marks].reverse().find((mark) => mark.official) ?? null;
  const releaseDate = input.releaseDate ? isoDay(input.releaseDate) : null;
  const end = releaseDate && releaseDate > today ? releaseDate : today;
  const confidence = input.confidence ?? null;
  return {
    start,
    startReason,
    end,
    releaseDate,
    scoringBegan: marks[0]?.date ?? null,
    confidence: confidence && marks.length > 0 ? confidence : null,
    marks,
    line,
    pins,
    call,
  };
}

export const TIMELINE_WIDTH = 880;
export const TIMELINE_HEIGHT = 320;

/** Flop Risk band edges. Shading uses these stored cutoffs. */
export const FLOP_RISK_BANDS: { label: string; low: number; high: number; fill: string }[] = [
  { label: "Hit", low: 0, high: 20, fill: "rgba(94,224,138,0.14)" },
  { label: "Solid", low: 21, high: 40, fill: "rgba(182,227,74,0.12)" },
  { label: "Mixed", low: 41, high: 60, fill: "rgba(245,196,81,0.14)" },
  { label: "Flop", low: 61, high: 100, fill: "rgba(255,107,107,0.12)" },
];

export type TimelineLayout = {
  width: number;
  height: number;
  plot: { left: number; right: number; top: number; bottom: number };
  yTicks: { y: number; label: string }[];
  xTicks: { x: number; label: string }[];
  bands: { label: string; y: number; height: number; fill: string }[];
  confidence: { x: number; yLow: number; yHigh: number; label: string } | null;
  scoringBegan: { x: number; label: string } | null;
  launch: { x: number; label: string } | null;
  eventTrack: { y: number; x1: number; x2: number } | null;
  points: {
    x: number;
    y: number;
    date: string;
    flopRisk: number;
    hold: boolean;
    official: boolean;
    showMark: boolean;
    delta: number | null;
    band: string | null;
    kind: string | null;
  }[];
  labels: { x: number; y: number; text: string; anchor: "start" | "middle" | "end"; fill: string }[];
  pins: {
    x: number;
    y: number;
    onScore: boolean;
    date: string;
    precision: string;
    type: string;
    headline: string;
  }[];
};

const PLOT = { left: 44, right: 28, top: 40, bottom: 72 };

export function layoutScoreTimeline(model: ScoreTimeline): TimelineLayout {
  const width = TIMELINE_WIDTH;
  const height = TIMELINE_HEIGHT;
  const plot = {
    left: PLOT.left,
    right: width - PLOT.right,
    top: PLOT.top,
    bottom: height - PLOT.bottom,
  };
  const plotWidth = plot.right - plot.left;
  const start = dayIndex(model.start);
  const end = dayIndex(model.end);
  const span = Math.max(end - start, 1);

  const xOf = (date: string) => plot.left + ((dayIndex(date) - start) / span) * plotWidth;
  const yOf = (risk: number) => plot.bottom - (Math.min(100, Math.max(0, risk)) / 100) * (plot.bottom - plot.top);

  const markById = new Map(model.marks.map((mark) => [mark.id, mark]));
  const points = model.line.map((point) => {
    const mark = point.markId ? markById.get(point.markId) : undefined;
    return {
      x: xOf(point.date),
      y: yOf(point.flopRisk),
      date: point.date,
      flopRisk: point.flopRisk,
      hold: point.hold,
      official: mark?.official ?? false,
      showMark: false,
      delta: mark?.delta ?? null,
      band: mark?.band ?? null,
      kind: mark?.kind ?? null,
    };
  });
  for (const point of points) {
    if (point.hold) continue;
    if (point.official) {
      point.showMark = true;
      continue;
    }
    point.showMark = !points.some(
      (other) => other.official && other.date === point.date && other.flopRisk === point.flopRisk,
    );
  }

  const riskAt = (date: string): number | null => {
    if (!model.scoringBegan || date < model.scoringBegan) return null;
    let risk: number | null = null;
    for (const point of model.line) {
      if (point.date <= date) risk = point.flopRisk;
    }
    return risk;
  };

  const pins = model.pins.map((pin) => {
    const risk = riskAt(pin.date);
    return {
      x: xOf(pin.date),
      y: 0,
      lane: 0,
      onScore: risk != null,
      risk,
      date: pin.date,
      precision: pin.precision,
      type: pin.type,
      headline: pin.headline,
    };
  });
  assignLanes(pins.filter((pin) => pin.onScore));
  assignLanes(pins.filter((pin) => !pin.onScore));
  const trackY = plot.top + 18;
  for (const pin of pins) {
    if (pin.onScore && pin.risk != null) {
      pin.y = Math.max(plot.top + 8, yOf(pin.risk) - pin.lane * 12);
    } else {
      pin.y = Math.min(plot.bottom - 10, trackY + pin.lane * 12);
    }
  }

  const bands = FLOP_RISK_BANDS.map((band) => {
    const y = yOf(band.high);
    return { label: band.label, y, height: Math.max(yOf(band.low) - y, 1), fill: band.fill };
  });

  const latestMark = [...points].reverse().find((point) => !point.hold) ?? null;
  let confidence: TimelineLayout["confidence"] = null;
  if (model.confidence && latestMark) {
    const low = Math.min(model.confidence.low, model.confidence.high);
    const high = Math.max(model.confidence.low, model.confidence.high);
    confidence = {
      x: latestMark.x,
      yLow: yOf(low),
      yHigh: yOf(high),
      label: model.confidence.label,
    };
  }

  const scoringBegan = model.scoringBegan
    ? { x: xOf(model.scoringBegan), label: `Scoring began ${shortDay(model.scoringBegan)}` }
    : null;

  const launch = model.releaseDate && model.releaseDate >= model.start && model.releaseDate <= model.end
    ? { x: xOf(model.releaseDate), label: shortDay(model.releaseDate) }
    : null;

  const trackPins = pins.filter((pin) => !pin.onScore);
  const eventTrack = trackPins.length > 0
    ? {
        y: trackY,
        x1: xOf(model.start),
        x2: scoringBegan ? scoringBegan.x : xOf(model.end),
      }
    : null;

  const yTicks = [0, 20, 40, 60, 80, 100].map((label) => ({ y: yOf(label), label: String(label) }));
  const xTicks: { x: number; label: string }[] = [];
  const startYear = Number(model.start.slice(0, 4));
  const endYear = Number(model.end.slice(0, 4));
  const yearSpan = Math.max(endYear - startYear, 1);
  const step = yearSpan > 20 ? 5 : yearSpan > 10 ? 2 : 1;
  for (let year = startYear; year <= endYear; year += step) {
    const date = `${year}-01-01`;
    const tick = date < model.start ? model.start : date;
    if (tick <= model.end) xTicks.push({ x: xOf(tick), label: String(year) });
  }
  if (launch) {
    for (let index = xTicks.length - 1; index >= 0; index -= 1) {
      if (Math.abs(xTicks[index].x - launch.x) < 48) xTicks.splice(index, 1);
    }
  } else {
    const last = xTicks[xTicks.length - 1];
    if (!last || Math.abs(last.x - xOf(model.end)) > 36) {
      xTicks.push({ x: xOf(model.end), label: shortDay(model.end) });
    }
  }

  const labels = placeScoreLabels(points, plot, confidence);

  return {
    width,
    height,
    plot,
    yTicks,
    xTicks,
    bands,
    confidence,
    scoringBegan,
    launch,
    eventTrack,
    points,
    labels,
    pins: pins.map(({ lane: _lane, risk: _risk, ...pin }) => pin),
  };
}

function assignLanes(pins: { x: number; lane: number }[]) {
  const lanes: number[] = [];
  for (const pin of pins) {
    let lane = 0;
    while (lanes[lane] != null && pin.x - lanes[lane] < 14) lane += 1;
    pin.lane = lane;
    lanes[lane] = pin.x;
  }
}

function placeScoreLabels(
  points: TimelineLayout["points"],
  plot: TimelineLayout["plot"],
  confidence: TimelineLayout["confidence"],
): TimelineLayout["labels"] {
  const placed: { x: number; y: number; halfW: number }[] = [];
  const labels: TimelineLayout["labels"] = [];
  const visible = points.filter((point) => point.showMark).sort((a, b) => b.x - a.x || b.date.localeCompare(a.date));

  const fits = (box: { x: number; y: number; halfW: number }) =>
    box.y >= plot.top + 8 &&
    box.y <= plot.bottom - 8 &&
    !placed.some((other) => Math.abs(box.x - other.x) < box.halfW + other.halfW + 8 && Math.abs(box.y - other.y) < 15);

  for (const point of visible) {
    const text = point.official ? `Call ${point.flopRisk}` : String(point.flopRisk);
    const halfW = Math.max(10, text.length * 3.7);
    const shifts = [16, 32, 48, 64, -18];
    let chosen = { x: point.x, y: point.y - 16, anchor: "middle" as "start" | "middle" | "end" };
    let found = false;
    for (const shift of shifts) {
      const y = point.y - shift;
      const options: { x: number; anchor: "start" | "middle" | "end" }[] = [
        { x: point.x, anchor: "middle" },
        { x: Math.min(plot.right - 4, point.x + 10), anchor: "start" },
        { x: Math.max(plot.left + 4, point.x - 10), anchor: "end" },
      ];
      for (const option of options) {
        const box = { x: option.x, y, halfW };
        if (!fits(box)) continue;
        chosen = { x: option.x, y, anchor: option.anchor };
        found = true;
        break;
      }
      if (found) break;
    }
    placed.push({ x: chosen.x, y: chosen.y, halfW });
    labels.push({ ...chosen, text, fill: point.official ? "#5ee08a" : "#f4f4f5" });
  }

  if (confidence) {
    const text = confidence.label;
    const halfW = text.length * 3.4;
    const midY = (confidence.yHigh + confidence.yLow) / 2;
    const options = [
      { x: confidence.x - 12, y: midY, anchor: "end" as const },
      { x: confidence.x + 12, y: midY, anchor: "start" as const },
      { x: confidence.x - 12, y: confidence.yLow + 14, anchor: "end" as const },
      { x: confidence.x - 12, y: confidence.yHigh - 8, anchor: "end" as const },
    ];
    for (const option of options) {
      const box = { x: option.x, y: option.y, halfW };
      if (!fits(box)) continue;
      placed.push(box);
      labels.push({ ...option, text, fill: "rgba(244,244,245,0.85)" });
      break;
    }
  }

  return labels;
}

function shortDay(iso: string): string {
  const [year, month = 1, day = 1] = iso.split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[month - 1]} ${day}, ${year}`;
}
