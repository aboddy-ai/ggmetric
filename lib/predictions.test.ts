import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { scoreChangeLine } from "./format";
import { countdownLabel, livePredictionCalls, type PredictionCall } from "./predictions";

const TODAY = "2026-10-26";

function call(partial: Partial<PredictionCall> & Pick<PredictionCall, "slug" | "releaseDate">): PredictionCall {
  return {
    title: partial.slug,
    releaseWindow: null,
    flopRisk: 30,
    band: "Solid",
    studioName: "Studio",
    ...partial,
  };
}

describe("live prediction calls", () => {
  it("shows the next game out plus the two most-watched trailers within 90 days, in date order", () => {
    const calls = livePredictionCalls(
      [
        call({ slug: "old-game", releaseDate: "2026-10-01", trailerViews: 9_000_000 }),
        call({ slug: "next-indie", releaseDate: "2026-11-02", trailerViews: 5_000 }),
        call({ slug: "big-one", releaseDate: "2027-01-10", trailerViews: 8_000_000 }),
        call({ slug: "mid", releaseDate: "2026-11-20", trailerViews: 900_000 }),
        call({ slug: "big-two", releaseDate: "2026-12-15", trailerViews: 3_000_000 }),
        call({ slug: "too-far", releaseDate: "2027-06-01", trailerViews: 20_000_000 }),
      ],
      TODAY,
    );
    assert.deepEqual(
      calls.map((game) => game.slug),
      ["next-indie", "big-two", "big-one"],
    );
    assert.equal(countdownLabel("2026-11-19", TODAY), "24 days");
    assert.equal(countdownLabel("2026-10-27", TODAY), "1 day");
  });

  it("fills with the next games by date when there are no headliners", () => {
    const calls = livePredictionCalls(
      [
        call({ slug: "c", releaseDate: "2026-12-01" }),
        call({ slug: "a", releaseDate: "2026-11-01" }),
        call({ slug: "b", releaseDate: "2026-11-15", trailerViews: 200_000 }),
        call({ slug: "d", releaseDate: "2026-12-20" }),
      ],
      TODAY,
    );
    assert.deepEqual(
      calls.map((game) => game.slug),
      ["a", "b", "c"],
    );
  });
});

describe("score change line", () => {
  const forza =
    "News sweep 2026-10-19 to 2026-10-26. Weight version v1. Flop Risk moved from 16 to 18. Dev Turmoil moved from 3 to 4 by formula (delay +1, restart +2, engine switch +1, confirmed layoff +1). Game events in the sweep: 1 delay.";
  const fable =
    "Case-file refresh. Weight version v1. Development has run about 10 years since the team formed in 2017.";
  const modernWarfare =
    "Correction. The news sweep read a headline about the rebooted Modern Warfare story as a development restart. It was not a restart. Flop Risk returns to 26. The launch-day call was not rewritten.";

  it("names the stored reason and the day the score moved", () => {
    const lines = [
      scoreChangeLine({ pointDelta: 2, moved: "2026-10-26 04:48:39+00", changeNote: forza }),
      scoreChangeLine({ pointDelta: -1, moved: "2026-10-26", changeNote: fable }),
      scoreChangeLine({ pointDelta: -4, moved: "2026-10-25", changeNote: modernWarfare }),
    ];
    assert.deepEqual(lines, [
      "Up 2 on Oct 26 because of a delay.",
      "Down 1 on Oct 26 because the case file was refreshed.",
      "Down 4 on Oct 25 because it was not a restart.",
    ]);
    for (const line of lines) {
      assert.equal(/news sweep/i.test(line ?? ""), false);
      assert.equal(/\d{4}-\d{2}-\d{2}\s+to\s+\d{4}-\d{2}-\d{2}/.test(line ?? ""), false);
    }
    assert.equal(
      scoreChangeLine({
        pointDelta: 2,
        moved: "2026-10-26",
        changeNote: "News sweep 2026-10-19 to 2026-10-26. Weight version v1.",
      }),
      null,
    );
    assert.equal(scoreChangeLine({ pointDelta: 0, moved: "2026-10-22", changeNote: "Same." }), null);
  });
});
