import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  awardChangeSentence,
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
  return { studioSlug: "a", studioName: "A", hindsight: false, ...partial };
}

// Year 2026, released early enough that the 90-day final score also lands in 2026.
const games: AwardGame[] = [
  game({ slug: "flop-big-miss", title: "Flop Big Miss", releaseDate: "2026-04-02", launchFlopRisk: 15, outcomeBand: "Flop" }),
  game({ slug: "flop-on-call", title: "Flop On Call", releaseDate: "2026-04-03", launchFlopRisk: 80, outcomeBand: "Flop" }),
  game({ slug: "mixed-miss", title: "Mixed Miss", releaseDate: "2026-04-04", launchFlopRisk: 10, outcomeBand: "Mixed" }),
  // Called Hit, finished Solid: one band off, but not a flop. Never Biggest Flop (the Forza Horizon 6 case).
  game({ slug: "solid-miss", title: "Solid Miss", releaseDate: "2026-04-05", launchFlopRisk: 5, outcomeBand: "Solid" }),
  game({ slug: "hit-safe", title: "Hit Safe", releaseDate: "2026-04-06", launchFlopRisk: 8, outcomeBand: "Hit" }),
  // Released late in the year: its final score lands next year, so it can't win 2026.
  game({ slug: "late-hit", title: "Late Hit", releaseDate: "2026-11-20", launchFlopRisk: 1, outcomeBand: "Hit" }),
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

  it("Biggest Flop goes to the worst finish among closed Mixed or Flop games", () => {
    const winner = biggestFlop(games, "2026-01-01", "2026-12-31", "2026-12-31");
    assert.equal(winner?.slug, "flop-big-miss");
    assert.equal(winner?.outcomeBand, "Flop");
    assert.match(winner?.line ?? "", /Called Hit, finished Flop/);
  });

  it("never names a game that finished Hit or Solid as Biggest Flop", () => {
    const winner = biggestFlop(
      games.filter((entry) => entry.outcomeBand === "Solid" || entry.outcomeBand === "Hit"),
      "2026-01-01",
      "2026-12-31",
      "2026-12-31",
    );
    assert.equal(winner, null);
  });

  it("keeps a decided award in the hero for 14 days after the period ends", () => {
    assert.equal(awardHeroIsLive("2026-09-30", "2026-10-14"), true);
    assert.equal(awardHeroIsLive("2026-09-30", "2026-10-15"), false);
    assert.equal(awardHeroIsLive("2026-12-31", "2026-12-31"), false);
  });

  it("states the current holder when no earlier change was stored", () => {
    assert.equal(
      awardChangeSentence({ category: "biggest_flop", when: "October 27, 2026", previous: null, title: "Anthem" }),
      "October 27, 2026. Biggest Flop is Anthem.",
    );
    assert.equal(
      awardChangeSentence({
        category: "safest_bet",
        when: "November 2, 2026",
        previous: { title: "Anthem" },
        title: "Redfall",
      }),
      "November 2, 2026. Safest Bet changed from Anthem to Redfall.",
    );
  });

  it("counts a game in the period its final score lands", () => {
    // Released in Q2 2026, graded 90 days later in Q3: it belongs to Q3, not Q2.
    assert.equal(biggestFlop(games, "2026-04-01", "2026-06-30", "2026-12-31"), null);
    assert.equal(safestBet(games, "2026-04-01", "2026-06-30", "2026-12-31"), null);
    assert.equal(biggestFlop(games, "2026-07-01", "2026-09-30", "2026-12-31")?.slug, "flop-big-miss");
    // Released Nov 20, graded Feb 2027: a Q1 2027 contender.
    assert.equal(safestBet(games, "2027-01-01", "2027-03-31", "2027-03-31")?.slug, "late-hit");
  });

  it("never awards a game we only scored after launch (hindsight)", () => {
    const hindsight = games.map((entry) => ({ ...entry, hindsight: true }));
    assert.equal(biggestFlop(hindsight, "2026-01-01", "2026-12-31", "2026-12-31"), null);
    assert.equal(safestBet(hindsight, "2026-01-01", "2026-12-31", "2026-12-31"), null);
  });

  it("Safest Bet goes to the lowest launch risk among closed Hit or Solid games", () => {
    const winner = safestBet(games, "2026-01-01", "2026-12-31", "2026-12-31");
    assert.equal(winner?.slug, "solid-miss");
    assert.equal(winner?.callHeld, false);
    assert.match(winner?.line ?? "", /Called Hit, finished Solid/);
  });

  it("gives an empty award a steady joke", () => {
    assert.equal(emptyAwardLine("flop", "2026-Q4"), emptyAwardLine("flop", "2026-Q4"));
    assert.match(emptyAwardLine("safe", "2027"), /safe|qualified/i);
  });
});
