import { test } from "node:test";
import assert from "node:assert/strict";
import { pickEventDate } from "./date-check";

test("moves late coverage back to the first-announced date", () => {
  assert.equal(pickEventDate("2026-11-27", "2026-10-21"), "2026-10-21");
});

test("ignores tiny gaps, later dates, junk and very old dates", () => {
  assert.equal(pickEventDate("2026-11-27", "2026-11-26"), "2026-11-27");
  assert.equal(pickEventDate("2026-11-27", "2026-11-30"), "2026-11-27");
  assert.equal(pickEventDate("2026-11-27", "Oct 21"), "2026-11-27");
  assert.equal(pickEventDate("2026-11-27", null), "2026-11-27");
  assert.equal(pickEventDate("2026-11-27", "2025-01-10"), "2026-11-27");
});
