import { test } from "node:test";
import assert from "node:assert/strict";
import { GATE, refreshDue, researchPriority } from "./deep-research";

const quiet = { activeGame: false, events30: 0, highImpact90: false, breakout: false, gameCount: 1, foundedYear: 2019, inArticle: false };

test("a quiet small studio stays below the bar", () => {
  assert.ok(researchPriority(quiet).score < GATE.threshold);
});

test("a long-history studio with a game out crosses it (Jagex)", () => {
  const { score, reasons } = researchPriority({ ...quiet, activeGame: true, foundedYear: 2001 });
  assert.ok(score >= GATE.threshold);
  assert.ok(reasons.includes("long history"));
});

test("a breakout alone crosses it", () => {
  assert.ok(researchPriority({ ...quiet, breakout: true }).score >= GATE.threshold);
});

test("refresh on news, or after 90 days only while active", () => {
  assert.equal(refreshDue({ lastResearched: "2026-11-30T00:00:00Z", today: "2026-12-06", activeGame: false, newsSince: 1 }), true);
  assert.equal(refreshDue({ lastResearched: "2026-08-01T00:00:00Z", today: "2026-12-06", activeGame: true, newsSince: 0 }), true);
  assert.equal(refreshDue({ lastResearched: "2026-08-01T00:00:00Z", today: "2026-12-06", activeGame: false, newsSince: 0 }), false);
  assert.equal(refreshDue({ lastResearched: "2026-11-01T00:00:00Z", today: "2026-12-06", activeGame: true, newsSince: 0 }), false);
});
