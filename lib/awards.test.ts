import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  awardChangeSentence,
  awardField,
  awardShortLine,
  pendingGrades,
  raceHistory,
  awardHeroIsLive,
  biggestFlop,
  chicagoDate,
  closedPeriodKeys,
  currentPeriods,
  emptyAwardLine,
  safestBet,
  type AwardGame,
} from "./awards";

function game(partial: Partial<AwardGame> & Pick<AwardGame, "slug" | "title" | "releaseDate" | "launchFlopRisk" | "outcomeBand">): AwardGame {
  return { studioSlug: "a", studioName: "A", hindsight: false, successScore: null, ...partial };
}

// Year 2026, released early enough that the 90-day final score also lands in 2026 (Q3).
const games: AwardGame[] = [
  game({ slug: "flop-big-miss", title: "Flop Big Miss", releaseDate: "2026-04-02", launchFlopRisk: 15, outcomeBand: "Flop", successScore: 30 }),
  game({ slug: "flop-on-call", title: "Flop On Call", releaseDate: "2026-04-03", launchFlopRisk: 80, outcomeBand: "Flop", successScore: 35 }),
  game({ slug: "mixed-miss", title: "Mixed Miss", releaseDate: "2026-04-04", launchFlopRisk: 10, outcomeBand: "Mixed", successScore: 50 }),
  game({ slug: "solid-miss", title: "Solid Miss", releaseDate: "2026-04-05", launchFlopRisk: 5, outcomeBand: "Solid", successScore: 70 }),
  // Graded from its case file, no call before launch: can still win, marked Hindsight.
  game({ slug: "hit-hindsight", title: "Hit Hindsight", releaseDate: "2026-04-06", launchFlopRisk: null, outcomeBand: "Hit", successScore: 88, hindsight: true }),
  // Released late in the year: its final score lands next year, so it can't win 2026.
  game({ slug: "late-hit", title: "Late Hit", releaseDate: "2026-11-20", launchFlopRisk: 1, outcomeBand: "Hit", successScore: 95 }),
  // Still open.
  game({ slug: "open", title: "Open", releaseDate: "2026-10-02", launchFlopRisk: 2, outcomeBand: null }),
];

describe("awards", () => {
  it("uses the Chicago calendar date", () => {
    assert.equal(chicagoDate(new Date("2026-10-24T04:30:00Z")), "2026-10-23");
    assert.equal(chicagoDate(new Date("2026-10-24T18:00:00Z")), "2026-10-24");
  });

  it("keeps the current quarter and year live", () => {
    const periods = currentPeriods("2026-10-24");
    assert.equal(periods.season.key, "2026-Q4");
    assert.equal(periods.season.label, "Q4 2026");
    assert.equal(periods.year.key, "2026");
    assert.equal(periods.season.live, true);
    const closed = closedPeriodKeys("2026-10-24");
    assert.equal(closed.some((period) => period.key === "2026-Q4"), false);
    assert.equal(closed.some((period) => period.kind === "year" && period.key === "2026"), false);
    // Nothing before launch (Q4 2026) is archived.
    assert.equal(closed.some((period) => period.key === "2026-Q3"), false);
    assert.equal(closed.some((period) => period.key === "2025"), false);
    assert.equal(closed.length, 0);
  });

  it("rolls over on its own: Q4 2026 and 2026 close on Jan 1, 2027", () => {
    const closed = closedPeriodKeys("2027-01-01").map((period) => `${period.kind}:${period.key}`);
    assert.deepEqual(closed.sort(), ["season:2026-Q4", "year:2026"]);
    const later = closedPeriodKeys("2027-07-02").map((period) => period.key);
    assert.deepEqual(later.sort(), ["2026", "2026-Q4", "2027-Q1", "2027-Q2"]);
    assert.equal(currentPeriods("2027-07-02").season.key, "2027-Q3");
    assert.equal(currentPeriods("2027-07-02").year.key, "2027");
  });

  it("Worst Game goes to the lowest final score graded in the year", () => {
    const winner = biggestFlop(games, "2026-01-01", "2026-12-31", "2026-12-31");
    assert.equal(winner?.slug, "flop-big-miss");
    assert.equal(winner?.finalScore, 70);
    assert.match(winner?.line ?? "", /Finished Flop, Final Flop Score 70\. We called it Hit\./);
  });

  it("Best Game goes to the highest final score, and a hindsight game can win", () => {
    const winner = safestBet(games, "2026-01-01", "2026-12-31", "2026-12-31");
    assert.equal(winner?.slug, "hit-hindsight");
    assert.equal(winner?.hindsight, true);
    assert.equal(winner?.calledBand, null);
    assert.match(winner?.line ?? "", /no call before launch/);
  });

  it("runs a quarter's awards on its last day and a year's from Jan 1 to Jan 7", () => {
    assert.equal(awardHeroIsLive("season", "2026-12-31", "2026-12-31"), true);
    assert.equal(awardHeroIsLive("season", "2026-12-31", "2026-12-30"), false);
    assert.equal(awardHeroIsLive("season", "2026-12-31", "2027-01-01"), false);
    assert.equal(awardHeroIsLive("year", "2026-12-31", "2026-12-31"), false);
    assert.equal(awardHeroIsLive("year", "2026-12-31", "2027-01-01"), true);
    assert.equal(awardHeroIsLive("year", "2026-12-31", "2027-01-07"), true);
    assert.equal(awardHeroIsLive("year", "2026-12-31", "2027-01-08"), false);
  });

  it("states the current holder when no earlier change was stored", () => {
    assert.equal(
      awardChangeSentence({ category: "biggest_flop", when: "October 27, 2026", previous: null, title: "Anthem" }),
      "October 27, 2026. Worst Game is Anthem.",
    );
    assert.equal(
      awardChangeSentence({
        category: "safest_bet",
        when: "November 2, 2026",
        previous: { title: "Anthem" },
        title: "Redfall",
      }),
      "November 2, 2026. Best Game changed from Anthem to Redfall.",
    );
  });

  it("counts a game in the quarter its final score lands", () => {
    // Released in Q2 2026, graded 90 days later in Q3: it belongs to Q3, not Q2.
    assert.equal(biggestFlop(games, "2026-04-01", "2026-06-30", "2026-12-31"), null);
    assert.equal(biggestFlop(games, "2026-07-01", "2026-09-30", "2026-12-31")?.slug, "flop-big-miss");
    // Released Nov 20, graded Feb 2027: in Q1 2027, but not in the 2027 year (released in 2026).
    assert.equal(safestBet(games, "2027-01-01", "2027-03-31", "2027-03-31")?.slug, "late-hit");
    assert.equal(safestBet(games, "2027-01-01", "2027-12-31", "2027-12-31"), null);
  });

  it("gives an empty award a steady line", () => {
    assert.equal(emptyAwardLine("flop", "2026-Q4"), emptyAwardLine("flop", "2026-Q4"));
    assert.match(emptyAwardLine("safe", "2027"), /grade/i);
  });
});

describe("awards page extras", () => {
  it("ranks the field best first and lists games still due a grade", () => {
    const field = awardField(games, "2026-01-01", "2026-12-31", "2026-12-24");
    assert.equal(field[0].slug, "hit-hindsight");
    assert.equal(field.at(-1)?.slug, "flop-big-miss");
    assert.ok(!field.some((entry) => entry.slug === "late-hit" || entry.slug === "open"));
    // "open" (released Oct 2) is graded on Dec 23 under the 60-day rule switch, so it's past; nothing else is due.
    const pending = pendingGrades(
      [...games, game({ slug: "due-soon", title: "Due Soon", releaseDate: "2026-10-30", launchFlopRisk: 20, outcomeBand: null })],
      "2026-10-01",
      "2026-12-31",
      "2026-12-24",
    );
    assert.deepEqual(pending.map((row) => row.slug), ["due-soon"]);
  });

  it("writes one short line per winner", () => {
    const winner = safestBet(games, "2026-01-01", "2026-12-31", "2026-12-24")!;
    assert.match(awardShortLine(winner), /^Hit · \d+(\.\d)? · no call before launch$/);
  });

  it("condenses the race to its holders, without empty spells or repeats", () => {
    const history = raceHistory(
      [
        { category: "biggest_flop", title: null, at: "2026-12-01" },
        { category: "biggest_flop", title: "Forza Horizon 6", at: "2026-12-02" },
        { category: "biggest_flop", title: null, at: "2026-12-02" },
        { category: "biggest_flop", title: "Marvel's Wolverine", at: "2026-12-22" },
        { category: "biggest_flop", title: "Marvel's Wolverine", at: "2026-12-22" },
        { category: "safest_bet", title: "Big Walk", at: "2026-12-22" },
        { category: "biggest_flop", title: "Gears of War: E-Day", at: "2026-12-23" },
      ],
      "biggest_flop",
    );
    assert.deepEqual(history.holders, ["Forza Horizon 6", "Marvel's Wolverine", "Gears of War: E-Day"]);
    assert.equal(history.since, "2026-12-23");
  });
});
