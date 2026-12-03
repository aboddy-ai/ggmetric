import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { daysUntil, windowSlot } from "./release-window";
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

describe("release windows", () => {
  it("places windows without inventing a day", () => {
    assert.deepEqual(windowSlot("Q2 2027"), { sort: "2027-04", label: "Q2 2027", year: 2027, month: null, kind: "quarter" });
    assert.equal(windowSlot("March 2027").month, 3);
    assert.equal(windowSlot("Fall 2027").label, "Fall 2027");
    assert.equal(windowSlot("2028").kind, "year");
    assert.equal(windowSlot("TBD").kind, "tba");
    assert.equal(windowSlot("Early 2027").label, "Early 2027");
    assert.equal(daysUntil("2026-12-03", "2026-12-25"), 22);
  });
});
