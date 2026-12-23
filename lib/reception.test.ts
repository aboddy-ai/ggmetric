import assert from "node:assert/strict";
import { describe, it, test } from "node:test";
import { crowdBand, emptyCounts } from "./crowd";
import {
  bandShift,
  callDateFor,
  earlyRead,
  gradeRunDate,
  lockDateFor,
  lockDaysFor,
  shiftLabel,
  splitNote,
  stageAnswer,
  stageFor,
} from "./reception";

describe("call story", () => {
  it("puts a game in the right stage", () => {
    assert.equal(
      stageFor({
        phase: "final_year",
        release: "2027-02-23",
        today: "2026-12-03",
        locked: false,
      }),
      "upcoming",
    );
    assert.equal(
      stageFor({
        phase: "post_launch",
        release: "2026-11-19",
        today: "2026-12-03",
        locked: false,
      }),
      "landing",
    );
    assert.equal(
      stageFor({
        phase: "launch_window",
        release: "2026-12-01",
        today: "2026-12-03",
        locked: false,
      }),
      "landing",
    );
    assert.equal(
      stageFor({
        phase: "post_launch",
        release: "2026-08-01",
        today: "2026-12-03",
        locked: true,
      }),
      "final",
    );
    assert.equal(
      stageFor({
        phase: "cancelled",
        release: null,
        today: "2026-12-03",
        locked: false,
      }),
      "cancelled",
    );
  });

  it("dates the call 90 days before and the grade 60 days after", () => {
    assert.equal(callDateFor("2027-02-23"), "2026-11-25");
    assert.equal(lockDateFor("2026-11-19"), "2027-01-18");
    assert.equal(lockDateFor(null), null);
  });

  it("keeps 90-day grades made before the switch, and grades day 60-90 games on the switch day", () => {
    // Past day 90 before Dec 23, 2026: graded at 90.
    assert.equal(lockDaysFor("2026-09-01"), 90);
    assert.equal(lockDateFor("2026-09-01"), "2026-11-30");
    // Between day 60 and 90 on Dec 23: graded at the switch.
    assert.equal(lockDaysFor("2026-10-10"), 60);
    assert.equal(lockDateFor("2026-10-10"), "2026-12-23");
  });

  it("builds the early read from critics and players, from real samples", () => {
    // Critics plus a big Steam sample and real players: a measured read.
    const both = earlyRead({
      critic: { value: 98, count: 60 },
      steam: { pct: 60, count: 3000 },
      players: null,
      steamPeak: 30_000,
    });
    assert.equal(both?.band, "Hit");
    assert.match(
      both?.basis ?? "",
      /critic and player reviews and a Steam peak of 30,000/,
    );
    assert.equal(both?.coverage, 0.55);
    assert.deepEqual(
      both?.measures.map((m) => m.state),
      ["in", "in", "later", "in", "later"],
    );
    // Steam % from too few reviews doesn't count, and reviews alone never make a call: no player numbers, no band.
    const critics = earlyRead({
      critic: { value: 75, count: 30 },
      steam: { pct: 90, count: 40 },
      players: null,
    });
    assert.equal(critics?.band, null);
    assert.deepEqual(critics?.missing, ["player numbers"]);
    assert.equal(critics?.measures[1].state, "thin");
    const igdb = earlyRead({
      critic: null,
      steam: null,
      players: { value: 35, count: 60 },
    });
    assert.equal(igdb?.band, null);
    assert.equal(igdb?.playersFrom, "IGDB");
    // Player reviews plus a peak is only 30% of the grade: still too early.
    const thin = earlyRead({
      critic: null,
      steam: { pct: 90, count: 900 },
      players: null,
      steamPeak: 20_000,
    });
    assert.equal(thin?.band, null);
    assert.match(thin?.missing[0] ?? "", /30% so far, need 50%/);
    assert.equal(earlyRead({ critic: null, steam: null, players: null }), null);
  });

  it("says how the result compares with the call in plain words", () => {
    assert.equal(bandShift("Solid", "Hit"), 1);
    assert.equal(shiftLabel("Solid", "Solid"), "Right on");
    assert.equal(shiftLabel("Solid", "Hit"), "One band better than we called");
    assert.equal(shiftLabel("Hit", "Flop"), "Three bands worse than we called");
    assert.equal(shiftLabel(null, "Hit"), null);
  });

  it("flags a critic and player split", () => {
    assert.equal(
      splitNote(99, 60),
      "Critics like it a lot more than players do (99 vs 60).",
    );
    assert.equal(splitNote(80, 75), null);
  });

  it("answers for a released game without asking if it will flop", () => {
    const text = stageAnswer({
      title: "GTA VI",
      stage: "landing",
      call: { band: "Solid", flopRisk: 30, dateLabel: "October 22, 2026" },
      current: { band: "Solid", flopRisk: 30 },
      read: earlyRead({ critic: { value: 98 }, steam: null, players: null }),
      outcome: null,
      releaseLabel: "on November 19, 2026",
      keyDate: "February 17, 2027",
    });
    assert.match(text, /came out on November 19, 2026/);
    assert.match(text, /called it a Solid/);
    // Console-only, critics only: no player numbers, so no call yet.
    assert.match(
      text,
      /Too early to call: we need player numbers before we grade it/,
    );
    assert.match(text, /February 17, 2027/);
    assert.doesNotMatch(text, /going to/);
  });

  it("gives one number before launch: our call is the current score", () => {
    const text = stageAnswer({
      title: "Fable",
      stage: "upcoming",
      call: { band: "Mixed", flopRisk: 40, dateLabel: "October 22, 2026" },
      current: { band: "Mixed", flopRisk: 44 },
      read: null,
      outcome: null,
      releaseLabel: null,
      keyDate: null,
    });
    assert.equal(
      text,
      "Our call: Fable is a Mixed, with a Flop Risk of 44 out of 100 (lower is safer). It moves with confirmed news until launch day, then it locks and that's the number we're graded on.",
    );
    assert.doesNotMatch(text, /40/);
  });

  it("takes the crowd's call from the most votes, once there are enough", () => {
    const counts = emptyCounts();
    counts.Hit = 2;
    counts.Mixed = 1;
    assert.equal(crowdBand(counts, 3), null);
    counts.Mixed = 4;
    assert.equal(crowdBand(counts, 6), "Mixed");
  });

  it("posts the final score at the first 3-day run on or after the 60-day mark", () => {
    // Released Dec 3: 60 days is Feb 1, a run day, so it posts that day.
    assert.equal(gradeRunDate("2026-12-03"), "2027-02-01");
    // Released Nov 30: 60 days is Jan 29; runs fall on the 1st, 4th, ... 28th, 31st, so Jan 31.
    assert.equal(gradeRunDate("2026-11-30"), "2027-01-31");
    assert.equal(gradeRunDate(null), null);
  });
});

import { earlyRead as readFor, playersScore } from "./reception";

describe("early read needs measurement, not just reviews", () => {
  it("won't call a game from a few hundred Steam reviews (Arkheron)", () => {
    const read = readFor({
      critic: null,
      steam: { pct: 84, count: 371 },
      players: null,
      steamPeak: 159,
    });
    assert.equal(read?.band, null);
    assert.ok(read?.missing[0].includes("371 so far"));
  });
  it("calls a shutdown a Flop whatever the reviews say", () => {
    assert.equal(
      readFor({
        critic: null,
        steam: { pct: 84, count: 5000 },
        players: null,
        steamPeak: 159,
        ended: { label: "the game shutting down" },
      })?.band,
      "Flop",
    );
  });
  it("holds great reviews down when almost nobody is playing", () => {
    const read = readFor({
      critic: { value: 90, count: 30 },
      steam: { pct: 95, count: 2000 },
      players: null,
      steamPeak: 400,
    });
    assert.equal(read?.band, "Mixed");
  });
  it("makes no call from reviews alone, however good", () => {
    assert.equal(
      readFor({ critic: { value: 92, count: 80 }, steam: null, players: null })
        ?.band,
      null,
    );
  });
  it("still calls a real hit a Hit", () => {
    assert.equal(
      readFor({
        critic: { value: 90, count: 80 },
        steam: { pct: 94, count: 40000 },
        players: null,
        steamPeak: 180000,
      })?.band,
      "Hit",
    );
  });
});

describe("console-only games and sales", () => {
  it("reads a console-only game from reviews alone, capped at Solid", () => {
    const read = earlyRead({
      critic: { value: 98.5, count: 120, outlet: "OpenCritic" },
      steam: null,
      players: { value: 96, count: 400 },
      onSteam: false,
    })!;
    assert.equal(read.band, "Solid");
    assert.equal(read.score, 79);
    assert.deepEqual(read.missing, ["sales numbers"]);
    assert.match(read.basis, /not on Steam/);
  });

  it("lets publisher sales stand in for player numbers and reach Hit", () => {
    const read = earlyRead({
      critic: { value: 98.5, count: 120, outlet: "OpenCritic" },
      steam: null,
      players: { value: 96, count: 400 },
      onSteam: false,
      sold: { units: 32_500_000, label: "Take-Two" },
    })!;
    assert.equal(read.band, "Hit");
    assert.equal(
      read.measures.find((m) => m.key === "commercial_performance")!.state,
      "in",
    );
    assert.match(read.basis, /32,500,000 sold/);
  });

  it("still waits for player numbers on a PC game", () => {
    const read = earlyRead({
      critic: { value: 90, count: 50 },
      steam: null,
      players: null,
    })!;
    assert.equal(read.band, null);
    assert.ok(read.missing.includes("player numbers"));
  });
});

test("player count is judged against the studio's own track record", () => {
  const big = { value: 200_000 };
  // 20k at a studio whose games usually draw 200k: flat 70, expectation 30, so 50.
  assert.equal(playersScore(20_000, big), 50);
  // 5k at a studio whose games usually draw 1k: flat 70, expectation 95, so 83.
  assert.equal(playersScore(5_000, { value: 1_000 }), 83);
  // No track record: the flat scale.
  assert.equal(playersScore(5_000, null), 70);
});
