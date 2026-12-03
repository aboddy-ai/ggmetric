import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { voice } from "./voice";

describe("voice", () => {
  it("rewords old AI labels as GGMetric", () => {
    assert.equal(
      voice("Provisional baseline, AI-drafted with the GGMetric v1 methodology from X and the news on file."),
      "Starting score, set by GGMetric with the v1 methodology from X and the news on file.",
    );
    assert.equal(voice("AI-drafted: Two leads left in 2025."), "Two leads left in 2025.");
    assert.equal(voice("AI re-check: Same team."), "Same team.");
    assert.equal(voice("First measurement, replacing the AI-drafted value."), "First measurement, replacing our starting estimate.");
    assert.equal(voice("An AIM-listed company."), "An AIM-listed company.");
  });
});
