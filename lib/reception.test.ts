import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { crowdBand, emptyCounts } from "./crowd";
import { bandShift, callDateFor, earlyRead, gradeRunDate, lockDateFor, shiftLabel, splitNote, stageAnswer, stageFor } from "./reception";

describe("call story", () => {
  it("puts a game in the right stage", () => {
    assert.equal(stageFor({ phase: "final_year", release: "2027-02-23", today: "2026-12-03", locked: false }), "upcoming");
    assert.equal(stageFor({ phase: "post_launch", release: "2026-11-19", today: "2026-12-03", locked: false }), "landing");
    assert.equal(stageFor({ phase: "launch_window", release: "2026-12-01", today: "2026-12-03", locked: false }), "landing");
    assert.equal(stageFor({ phase: "post_launch", release: "2026-08-01", today: "2026-12-03", locked: true }), "final");
    assert.equal(stageFor({ phase: "cancelled", release: null, today: "2026-12-03", locked: false }), "cancelled");
  });

  it("dates the call 90 days before and the grade 90 days after", () => {
    assert.equal(callDateFor("2027-02-23"), "2026-11-25");
    assert.equal(lockDateFor("2026-11-19"), "2027-02-17");
    assert.equal(lockDateFor(null), null);
  });

  it("builds the early read from critics and players", () => {
    const both = earlyRead({ critic: { value: 98 }, steam: { pct: 60 }, players: null });
    assert.equal(both?.score, 81);
    assert.equal(both?.band, "Hit");
    assert.equal(both?.basis, "critic and player reviews");
    const critics = earlyRead({ critic: { value: 75 }, steam: null, players: { value: 90, count: 3 } });
    assert.equal(critics?.band, "Solid");
    assert.equal(critics?.basis, "critic reviews only");
    const igdb = earlyRead({ critic: null, steam: null, players: { value: 35, count: 40 } });
    assert.equal(igdb?.band, "Flop");
    assert.equal(igdb?.playersFrom, "IGDB");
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
    assert.equal(splitNote(99, 60), "Critics like it a lot more than players do (99 vs 60).");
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
    assert.match(text, /landing as a Hit, from critic reviews only/);
    assert.match(text, /February 17, 2027/);
    assert.doesNotMatch(text, /going to/);
  });

  it("doesn't repeat itself when the call and the current read match", () => {
    const text = stageAnswer({
      title: "Fable",
      stage: "upcoming",
      call: { band: "Mixed", flopRisk: 44, dateLabel: "October 22, 2026" },
      current: { band: "Mixed", flopRisk: 44 },
      read: null,
      outcome: null,
      releaseLabel: null,
      keyDate: null,
    });
    assert.equal(text, "On October 22, 2026 we called it a Mixed (Flop Risk 44, where lower is safer). That's the call we're graded on.");
  });

  it("takes the crowd's call from the most votes, once there are enough", () => {
    const counts = emptyCounts();
    counts.Hit = 2;
    counts.Mixed = 1;
    assert.equal(crowdBand(counts, 3), null);
    counts.Mixed = 4;
    assert.equal(crowdBand(counts, 6), "Mixed");
  });

  it("posts the final score at the first 3-day run on or after the 90-day mark", () => {
    // Released Dec 3: 90 days is Mar 3; runs fall on the 1st, 4th, 7th..., so Mar 4.
    assert.equal(gradeRunDate("2026-12-03"), "2027-03-04");
    // A 90-day mark that lands on a run day posts that day.
    assert.equal(gradeRunDate("2026-11-30"), "2027-02-28");
    assert.equal(gradeRunDate(null), null);
  });
});
