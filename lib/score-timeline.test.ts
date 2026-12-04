import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isLaunchDayCall, snapshotKindLabel } from "./format";
import { buildScoreTimeline, layoutScoreTimeline, timeTicks } from "./score-timeline";

const TODAY = "2026-12-03";

function snap(id: string, createdAt: string, flopRisk: number, extra: Partial<{ official: boolean; band: string }> = {}) {
  return {
    id,
    createdAt,
    kind: "scheduled",
    flopRisk,
    band: extra.band ?? (flopRisk <= 20 ? "Hit" : flopRisk <= 40 ? "Solid" : flopRisk <= 60 ? "Mixed" : "Flop"),
    official: extra.official ?? false,
    note: `Note for ${id}. More detail.`,
    href: `/games/fable/snapshots/${id}`,
  };
}

const EVENTS = [
  { id: "old", type: "delay", date: "2024-05-01", headline: "Fable slips to 2026", status: "confirmed", gameSlug: "fable" },
  { id: "year", type: "reveal", date: "2023-01-01", datePrecision: "year", headline: "Fable revealed", status: "confirmed", gameSlug: "fable" },
  { id: "slip", type: "delay", date: "2026-11-10", headline: "Fable delayed to February 2027", status: "confirmed", gameSlug: "fable" },
  { id: "other", type: "delay", date: "2026-11-12", headline: "Forza Horizon 6 PS5 delayed", status: "confirmed", gameSlug: null },
  { id: "future", type: "launch", date: "2027-02-23", headline: "Fable releases", status: "confirmed", gameSlug: "fable" },
];

describe("score timeline", () => {
  it("starts at the first score, not years earlier at development start", () => {
    const model = buildScoreTimeline({
      title: "Fable",
      gameSlug: "fable",
      devStart: "2018-01-01",
      today: TODAY,
      releaseDate: "2027-02-23",
      events: EVENTS,
      snapshots: [snap("a", "2026-10-22T10:00:00Z", 44)],
    });
    assert.equal(model.scoringBegan, "2026-10-22");
    assert.ok(model.start >= "2026-10-15" && model.start < "2026-10-22");
    assert.equal(model.devStart, "2018-01-01");
    // Launch within 120 days pulls the axis to it.
    assert.ok(model.end >= "2027-02-23");
  });

  it("plots only the first score, real changes and our call; re-checks that changed nothing are skipped", () => {
    const model = buildScoreTimeline({
      title: "Fable",
      gameSlug: "fable",
      devStart: null,
      today: TODAY,
      events: [],
      snapshots: [
        snap("a", "2026-10-22T10:00:00Z", 44),
        snap("b", "2026-10-25T10:00:00Z", 44),
        snap("c", "2026-11-11T10:00:00Z", 48),
        snap("d", "2026-11-11T18:00:00Z", 47),
        snap("e", "2026-11-25T10:00:00Z", 47, { official: true }),
      ],
    });
    assert.deepEqual(model.marks.map((mark) => mark.id), ["a", "d", "e"]);
    assert.deepEqual(model.marks.map((mark) => mark.delta), [null, 3, 0]);
    assert.equal(model.storedCount, 5);
    assert.equal(model.call?.id, "e");
    assert.equal(model.line.at(-1)?.hold, true);
    assert.equal(model.marks[1].href, "/games/fable/snapshots/d");
  });

  it("pins this game's dated news after the first score and lists the rest as earlier", () => {
    const model = buildScoreTimeline({
      title: "Fable",
      gameSlug: "fable",
      devStart: null,
      today: TODAY,
      events: EVENTS,
      snapshots: [snap("a", "2026-10-22T10:00:00Z", 44), snap("b", "2026-11-10T12:00:00Z", 49)],
    });
    assert.deepEqual(model.pins.map((pin) => [pin.id, pin.number, pin.href]), [["slip", 1, "#e-slip"]]);
    assert.deepEqual(model.earlier.map((event) => event.id), ["year", "old"]);
  });

  it("draws a step line and keeps a brand-new game readable", () => {
    const model = buildScoreTimeline({
      title: "New",
      gameSlug: "new",
      devStart: "2023-01-01",
      today: TODAY,
      events: [],
      snapshots: [snap("a", "2026-12-01T10:00:00Z", 26)],
    });
    const layout = layoutScoreTimeline(model);
    assert.ok(layout.path.startsWith("M"));
    assert.match(layout.path, / H[\d.]+ V[\d.]+$/);
    // The single point sits near the left, not crushed against the right edge.
    assert.ok(layout.points[0].x < layout.plot.left + (layout.plot.right - layout.plot.left) * 0.25);
    assert.ok(layout.markers.some((marker) => marker.label === "Today"));
  });

  it("names a far-off launch instead of stretching the axis to it", () => {
    const model = buildScoreTimeline({
      title: "Far",
      gameSlug: "far",
      devStart: null,
      today: TODAY,
      releaseDate: "2028-06-01",
      events: [],
      snapshots: [snap("a", "2026-11-01T10:00:00Z", 30)],
    });
    assert.ok(model.end < "2027-01-01");
    assert.ok(!layoutScoreTimeline(model).markers.some((marker) => marker.label === "Launch"));
  });

  it("shows launch and the grading date for a released game", () => {
    const model = buildScoreTimeline({
      title: "GTA",
      gameSlug: "gta",
      devStart: null,
      today: TODAY,
      releaseDate: "2026-11-19",
      events: [],
      snapshots: [snap("a", "2026-10-22T10:00:00Z", 30, { official: true })],
    });
    const labels = layoutScoreTimeline(model).markers.map((marker) => marker.label);
    assert.deepEqual(labels.sort(), ["Graded", "Launch", "Today"]);
  });

  it("picks ticks that fit the span", () => {
    assert.match(timeTicks("2026-10-20", "2026-11-20")[0].label, /^Oct \d+$/);
    assert.deepEqual(timeTicks("2026-10-20", "2027-03-01").map((tick) => tick.label), ["Nov", "Dec", "Jan 2027", "Feb"]);
    assert.deepEqual(timeTicks("2022-03-01", "2026-12-01").map((tick) => tick.label), ["2023", "2024", "2025", "2026"]);
  });
});

describe("launch-day call label", () => {
  it("does not call a pre-release score a launch", () => {
    const fable = {
      official: true,
      snapshotAt: "2026-10-22",
      releaseDate: "2027-02-23",
      phase: "in_development",
      today: "2026-10-26",
    };
    assert.equal(isLaunchDayCall(fable), false);
    assert.equal(snapshotKindLabel("launch", false), "Score");
  });

  it("keeps the label for a shipped game's stored call", () => {
    assert.equal(isLaunchDayCall({
      official: true,
      snapshotAt: "2026-10-22",
      releaseDate: "2018-04-20",
      phase: "locked",
      today: "2026-10-26",
    }), true);
    assert.equal(snapshotKindLabel("launch", true), "launch");
  });
});
