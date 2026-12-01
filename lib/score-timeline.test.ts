import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatPrecision, isLaunchDayCall, snapshotKindLabel } from "./format";
import { buildScoreTimeline, layoutScoreTimeline } from "./score-timeline";

const TODAY = "2026-10-25";

describe("score timeline", () => {
  it("draws stored Flop Risk from the first snapshot through today and pins only this game", () => {
    const model = buildScoreTimeline({
      title: "Fable",
      gameSlug: "fable",
      devStart: "2017-01-01",
      today: TODAY,
      events: [
        {
          id: "reveal",
          type: "reveal",
          date: "2026-10-20",
          headline: "Dexerto reports Fable gets a new release date",
          status: "confirmed",
          gameSlug: "fable",
        },
        {
          id: "slip",
          type: "delay",
          date: "2026-10-21",
          headline: "Tech Edition reports Fable delayed to February 2027",
          status: "confirmed",
          gameSlug: "fable",
        },
        {
          id: "earlier",
          type: "delay",
          date: "2025-02-01",
          headline: "Fable delayed from 2025 to 2026 (Feb)",
          status: "confirmed",
          gameSlug: null,
        },
        {
          id: "future",
          type: "launch",
          date: "2027-02-23",
          headline: "Fable releases",
          status: "confirmed",
          gameSlug: "fable",
        },
        {
          id: "other",
          type: "delay",
          date: "2026-10-24",
          headline: "Forza Horizon 6 PS5 release delayed",
          status: "confirmed",
          gameSlug: null,
        },
        {
          id: "horizon-launch",
          type: "launch",
          date: "2026-05-19",
          headline: "Forza Horizon 6 launches (May 19); Fable moved to Feb 2027",
          status: "confirmed",
          gameSlug: null,
        },
        {
          id: "quiet",
          type: "layoffs",
          date: "2024-01-01",
          headline: "Studio layoffs",
          status: "confirmed",
          gameSlug: null,
        },
        {
          id: "rumor",
          type: "delay",
          date: "2026-10-19",
          headline: "Fable might slip",
          status: "unconfirmed",
          gameSlug: "fable",
        },
      ],
      snapshots: [
        {
          id: "call",
          createdAt: "2026-10-22T00:00:00Z",
          kind: "launch",
          flopRisk: 44,
          band: "Mixed",
          official: true,
          note: null,
        },
        {
          id: "now",
          createdAt: "2026-10-25T12:00:00Z",
          kind: "trigger",
          flopRisk: 45,
          band: "Mixed",
          official: false,
          note: null,
        },
      ],
    });

    assert.equal(model.start, "2017-01-01");
    assert.equal(model.startReason, "development");
    assert.equal(model.end, TODAY);
    assert.deepEqual(
      model.line.map((point) => [point.date, point.flopRisk, point.hold]),
      [
        ["2026-10-22", 44, false],
        ["2026-10-25", 45, false],
      ],
    );
    assert.equal(model.call?.flopRisk, 44);
    assert.equal(model.marks[1].delta, 1);
    assert.deepEqual(
      model.pins.map((pin) => pin.id),
      ["earlier", "reveal", "slip"],
    );
  });

  it("holds the last stored score through today and does not invent a point before it", () => {
    const model = buildScoreTimeline({
      title: "Elden Ring",
      gameSlug: "elden-ring",
      devStart: "2017-01-01",
      today: TODAY,
      events: [],
      snapshots: [
        {
          id: "call",
          createdAt: "2026-10-24",
          kind: "launch",
          flopRisk: 13,
          band: "Hit",
          official: true,
          note: null,
        },
        {
          id: "lock",
          createdAt: "2026-10-24",
          kind: "lock",
          flopRisk: 13,
          band: "Hit",
          official: false,
          note: null,
        },
      ],
    });
    const held = model.line[model.line.length - 1];
    assert.equal(model.line[0].date, "2026-10-24");
    assert.equal(model.line[0].flopRisk, 13);
    assert.equal(held.date, TODAY);
    assert.equal(held.hold, true);
    assert.equal(held.flopRisk, 13);
    assert.equal(model.line.some((point) => point.date < "2026-10-24"), false);
  });

  it("keeps a short score on the real axis and runs that axis to launch", () => {
    const model = buildScoreTimeline({
      title: "Fable",
      gameSlug: "fable",
      devStart: "2017-01-01",
      today: TODAY,
      releaseDate: "2027-02-23",
      confidence: { low: 37, high: 53, label: "45 (likely 37–53)" },
      events: [
        {
          id: "during",
          type: "delay",
          date: "2026-10-24",
          headline: "A delay after scoring began",
          status: "confirmed",
          gameSlug: "fable",
        },
        {
          id: "early",
          type: "reveal",
          date: "2017-01-01",
          datePrecision: "year",
          headline: "Work started",
          status: "confirmed",
          gameSlug: "fable",
        },
      ],
      snapshots: [
        {
          id: "call",
          createdAt: "2026-10-22",
          kind: "launch",
          flopRisk: 44,
          band: "Mixed",
          official: true,
          note: null,
        },
        {
          id: "now",
          createdAt: "2026-10-25",
          kind: "trigger",
          flopRisk: 45,
          band: "Mixed",
          official: false,
          note: null,
        },
      ],
    });
    assert.equal(model.end, "2027-02-23");
    assert.equal(model.scoringBegan, "2026-10-22");
    assert.equal(model.line.some((point) => point.date < "2026-10-22" || point.date > TODAY), false);
    assert.deepEqual(
      model.line.map((point) => point.date),
      ["2026-10-22", "2026-10-25"],
    );

    const layout = layoutScoreTimeline(model);
    const call = layout.points.find((point) => point.official);
    const latest = layout.points.find((point) => point.date === TODAY);
    const plotWidth = layout.plot.right - layout.plot.left;
    assert.ok(call && latest && layout.launch && layout.scoringBegan && layout.confidence);
    assert.ok(latest.x > call.x);
    assert.ok((latest.x - call.x) / plotWidth < 0.05);
    assert.ok(layout.launch.x > latest.x);
    assert.equal(layout.launch.label, "Feb 23, 2027");
    assert.equal(layout.scoringBegan.label, "Scoring began Oct 22, 2026");
    assert.equal(layout.bands.map((band) => band.label).join(","), "Hit,Solid,Mixed,Flop");
    assert.ok(layout.confidence.yHigh < latest.y && latest.y < layout.confidence.yLow);

    const onScore = layout.pins.find((pin) => pin.headline.startsWith("A delay"));
    const early = layout.pins.find((pin) => pin.headline === "Work started");
    assert.ok(onScore && early);
    assert.equal(onScore.onScore, true);
    assert.ok(Math.abs(onScore.y - call.y) < 0.01);
    assert.equal(early.onScore, false);
    assert.ok(early.y < layout.plot.bottom && early.y >= layout.plot.top);

    const callLabel = layout.labels.find((label) => label.text === "Call 44");
    const latestLabel = layout.labels.find((label) => label.text === "45");
    assert.ok(callLabel && latestLabel);
    const separated = Math.abs(callLabel.y - latestLabel.y) >= 14 || Math.abs(callLabel.x - latestLabel.x) >= 24;
    assert.equal(separated, true);
  });
});

describe("year-only dates", () => {
  it("keeps a year-precision event as the year", () => {
    const model = buildScoreTimeline({
      title: "Fable",
      gameSlug: "fable",
      devStart: null,
      today: TODAY,
      events: [
        {
          id: "year",
          type: "reveal",
          date: "2017-01-01",
          datePrecision: "year",
          headline: "Second studio announced",
          status: "confirmed",
          gameSlug: "fable",
        },
        {
          id: "month",
          type: "delay",
          date: "2025-02-01",
          datePrecision: "month",
          headline: "Slipped to 2026",
          status: "confirmed",
          gameSlug: "fable",
        },
      ],
      snapshots: [],
    });
    assert.equal(formatPrecision(model.pins[0].date, model.pins[0].precision), "2017");
    assert.equal(formatPrecision(model.pins[1].date, model.pins[1].precision), "February 2025");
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
