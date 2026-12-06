import { test } from "node:test";
import assert from "node:assert/strict";
import { shouldRun } from "./cadence";

const backlog = { toGrade: 90, toLink: 20, unscored: 10 };

test("daily while the backlog shrinks", () => {
  assert.deepEqual(shouldRun({ daysSinceLast: 1, backlog, previous: 150 }), { run: true, mode: "daily" });
});

test("back to every 3 days when the backlog is clear or stuck", () => {
  const clear = { toGrade: 0, toLink: 0, unscored: 0 };
  assert.deepEqual(shouldRun({ daysSinceLast: 1, backlog: clear, previous: 5 }), { run: false, mode: "quiet" });
  assert.deepEqual(shouldRun({ daysSinceLast: 1, backlog, previous: 120 }), { run: false, mode: "quiet" });
  assert.deepEqual(shouldRun({ daysSinceLast: 3, backlog, previous: 120 }), { run: true, mode: "quiet" });
});

test("first run always goes", () => {
  assert.equal(shouldRun({ daysSinceLast: null, backlog, previous: null }).run, true);
});
