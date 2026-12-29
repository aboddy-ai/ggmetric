import { test } from "node:test";
import assert from "node:assert/strict";
import { DEMO_SUFFIX, isBreakout } from "./breakouts";

const base = { releaseDate: "2026-11-20", today: "2026-12-06", strongDays: 3, majorStudio: false };

test("a new game that holds the chart is a breakout", () => {
  assert.equal(isBreakout(base), true);
});

test("one-day spikes, old games, big studios and unknown dates are not", () => {
  assert.equal(isBreakout({ ...base, strongDays: 1 }), false);
  assert.equal(isBreakout({ ...base, releaseDate: "2026-06-01" }), false);
  assert.equal(isBreakout({ ...base, majorStudio: true }), false);
  assert.equal(isBreakout({ ...base, releaseDate: null }), false);
  assert.equal(isBreakout({ ...base, releaseDate: "2027-01-10" }), false);
});

test("a demo app names the full game, not a launch", () => {
  assert.equal("ALL PASSENGERS BUCKLE UP Demo".replace(DEMO_SUFFIX, "").trim(), "ALL PASSENGERS BUCKLE UP");
  assert.equal(DEMO_SUFFIX.test("Mycopunk Playtest"), true);
  assert.equal(DEMO_SUFFIX.test("Demolition Derby"), false);
  assert.equal(DEMO_SUFFIX.test("Forza Horizon 6"), false);
});
