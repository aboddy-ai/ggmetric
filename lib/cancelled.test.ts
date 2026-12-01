import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CANCELLED_PHASE, isCancelledPhase } from "./cancelled";

describe("cancelled games", () => {
  it("reads only games.phase", () => {
    assert.equal(CANCELLED_PHASE, "cancelled");
    assert.equal(isCancelledPhase("cancelled"), true);
    assert.equal(isCancelledPhase("locked"), false);
    assert.equal(isCancelledPhase("post_launch"), false);
    assert.equal(isCancelledPhase(null), false);
    assert.equal(isCancelledPhase(undefined), false);
  });
});
