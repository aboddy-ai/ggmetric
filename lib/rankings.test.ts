import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bandMatchRate, splitRankings, type RankedGame } from "./rankings";

function game(partial: Partial<RankedGame> & Pick<RankedGame, "slug" | "title">): RankedGame {
  return {
    studio_slug: "studio",
    studio_name: "Studio",
    phase: "locked",
    flop_risk: 40,
    predicted_band: "Solid",
    outcome_band: "Solid",
    ...partial,
  };
}

describe("rankings", () => {
  it("splits open lists from hindsight grades without inventing a pre-release cohort", () => {
    const split = splitRankings([
      game({ slug: "open-high", title: "Open High", phase: "announced", flop_risk: 47, predicted_band: "Mixed", outcome_band: null }),
      game({ slug: "open-low", title: "Open Low", phase: "post_launch", flop_risk: 10, predicted_band: "Hit", outcome_band: null }),
      game({ slug: "called", title: "Called", predicted_band: "Hit", outcome_band: "Hit", flop_risk: 12 }),
      game({ slug: "miss", title: "Miss", predicted_band: "Hit", outcome_band: "Flop", flop_risk: 18 }),
      game({ slug: "better", title: "Better", predicted_band: "Flop", outcome_band: "Solid", flop_risk: 70 }),
      game({ slug: "bare", title: "Bare", phase: "locked", predicted_band: "Mixed", outcome_band: null, flop_risk: 30 }),
    ]);
    assert.deepEqual(split.watchList.map((row) => row.slug), ["open-high", "open-low"]);
    assert.deepEqual(split.safest.map((row) => row.slug), ["open-low", "open-high"]);
    assert.deepEqual(split.calledIt.map((row) => row.slug), ["called"]);
    assert.equal(split.calledIt[0].hindsight, true);
    assert.deepEqual(split.misses.map((row) => row.slug), ["miss"]);
    assert.equal(split.misses[0].bands_off, 3);
    assert.equal(split.better.length, 1);
    assert.equal(split.ungraded, 1);
    assert.equal(bandMatchRate(1, 3), "33.3%");
    assert.equal(bandMatchRate(65, 119), "54.6%");
  });
});