import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  awardChangeSentence,
  awardHeroIsLive,
  biggestFlop,
  chicagoDate,
  closedPeriodKeys,
  currentPeriods,
  safestBet,
  type AwardGame,
} from "./awards";

function game(partial: Partial<AwardGame> & Pick<AwardGame, "slug" | "title" | "releaseDate" | "launchFlopRisk" | "outcomeBand">): AwardGame {
  return { studioSlug: "a", studioName: "A", hindsight: true, ...partial };
}

const games: AwardGame[] = [
  game({
    slug: "softer-miss",
    title: "Softer Miss",
    releaseDate: "2026-04-01",
    launchFlopRisk: 30,
    outcomeBand: "Flop",
  }),
  game({
    slug: "harder-later",
    title: "Harder Later",
    releaseDate: "2026-04-10",
    launchFlopRisk: 39,
    outcomeBand: "Flop",
  }),
  game({
    slug: "harder-earlier",
    title: "Harder Earlier",
    releaseDate: "2026-04-02",
    launchFlopRisk: 39,
    outcomeBand: "Flop",
  }),
  game({
    slug: "on-call",
    title: "On Call",
    releaseDate: "2026-04-03",
    launchFlopRisk: 8,
    outcomeBand: "Hit",
  }),
  game({
    slug: "open-safe",
    title: "Open Safe",
    studioSlug: "b",
    studioName: "B",
    releaseDate: "2026-10-02",
    launchFlopRisk: 12,
    outcomeBand: null,
  }),
  game({
    slug: "open-later",
    title: "Open Later",
    studioSlug: "b",
    studioName: "B",
    releaseDate: "2026-10-20",
    launchFlopRisk: 12,
    outcomeBand: null,
  }),
  game({
    slug: "future",
    title: "Future",
    studioSlug: "b",
    studioName: "B",
    releaseDate: "2026-11-19",
    launchFlopRisk: 1,
    outcomeBand: null,
  }),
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

  it("picks the worst band miss, then the higher launch risk, then the earlier lock", () => {
    const winner = biggestFlop(games, "2026-10-01", "2026-12-31", "2026-10-24");
    assert.equal(winner?.slug, "harder-earlier");
    assert.equal(winner?.miss, 2);
    assert.match(winner?.line ?? "", /Missed by 2/);
    assert.equal(winner?.hindsight, true);
  });

  it("does not label hindsight when a locked game was called before release", () => {
    const winner = biggestFlop(
      games.map((entry) => (entry.slug === "on-call" ? { ...entry, hindsight: false } : entry)),
      "2026-10-01",
      "2026-12-31",
      "2026-10-24",
    );
    assert.equal(winner?.hindsight, false);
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

  it("leaves biggest flop empty when nothing locked in the period", () => {
    assert.equal(biggestFlop(games, "2026-01-01", "2026-03-31", "2026-10-24"), null);
  });

  it("picks the lowest launch-day risk and breaks ties on the earlier launch", () => {
    const winner = safestBet(games, "2026-10-01", "2026-12-31", "2026-10-24");
    assert.equal(winner?.slug, "open-safe");
    assert.equal(winner?.callHeld, null);
    assert.match(winner?.line ?? "", /has not locked/);
  });

  it("says whether a later lock held", () => {
    const winner = safestBet(games, "2026-04-01", "2026-06-30", "2026-10-24");
    assert.equal(winner?.slug, "on-call");
    assert.equal(winner?.callHeld, true);
  });
});
