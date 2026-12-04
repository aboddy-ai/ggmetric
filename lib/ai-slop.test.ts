import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { aiSlopPoints, aiSlopSeverity, isAiControversy } from "./ai-slop";
import { assessGame, type FlagEvent } from "./red-flags";

describe("AI slop", () => {
  it("rates a headline 0–3", () => {
    assert.equal(aiSlopSeverity("Fable gets a new trailer"), 0);
    assert.equal(aiSlopSeverity("Fable used generative AI for some background textures"), 1);
    assert.equal(aiSlopSeverity("Fans slam Fable's AI-generated loading screens"), 2);
    assert.equal(aiSlopSeverity("Fable review-bombed over AI art"), 3);
    assert.equal(aiSlopSeverity("Studio replaced voice actors with AI voices"), 3);
    assert.equal(aiSlopSeverity("AI art pulled from Fable after complaints"), 3);
    assert.equal(isAiControversy("Fans slam Fable's AI-generated loading screens"), true);
    assert.equal(isAiControversy("Fable used generative AI for some background textures"), false);
  });

  it("scores the worst story plus one per further story, between 1 and 5", () => {
    assert.equal(aiSlopPoints([]), 0);
    assert.equal(aiSlopPoints([0, 0]), 0);
    assert.equal(aiSlopPoints([1]), 1);
    assert.equal(aiSlopPoints([2, 1]), 3);
    assert.equal(aiSlopPoints([3, 3, 2, 1]), 5);
  });

  it("adds an AI Slop red flag of up to 5 points after the baseline", () => {
    const event = (id: string, headline: string): FlagEvent => ({
      id,
      type: "controversy",
      date: "2026-11-20",
      datePrecision: "day",
      headline,
      summary: null,
      status: "confirmed",
      gameSlug: "fable",
      sourceCount: 1,
    });
    const report = assessGame({
      game: { title: "Fable", slug: "fable", studioName: "Playground Games", devStart: "2017-01-01", releaseDate: "2027-02-23" },
      events: [
        event("a", "Fable review-bombed over AI art"),
        event("b", "Fans slam Fable's AI-generated loading screens"),
        event("c", "Playground confirms Fable used generative AI for NPC barks"),
        event("d", "Fable AI voices draw backlash"),
      ],
      flopRisk: 44,
      asOf: "2026-12-03",
      baselineDate: "2026-10-22",
    });
    const flag = report.flags.find((item) => item.key === "ai-slop");
    assert.equal(flag?.parentName, "AI Slop");
    assert.equal(flag?.points, 5);
    assert.equal(flag?.counted, 5);
    assert.equal(report.added, 5);
  });
});
