import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { gradeRevealFrame, REVEAL_SECONDS } from "./grade-reveal-timing";

describe("grade reveal timing", () => {
  it("counts down from 100 to the final score, then slams the stamp on", () => {
    const start = gradeRevealFrame(0, 31.7);
    assert.equal(start.score, 100);
    assert.equal(start.stampOpacity, 0);
    const counted = gradeRevealFrame(1, 31.7);
    assert.equal(counted.score, 31.7);
    assert.equal(counted.stampOpacity, 0);
    const end = gradeRevealFrame(REVEAL_SECONDS, 31.7);
    assert.equal(end.score, 31.7);
    assert.equal(end.stampOpacity, 1);
    assert.equal(end.stampScale, 1);
    assert.equal(end.stampRotate, -6);
  });
  it("never counts up: the number only falls", () => {
    let last = 101;
    for (let t = 0; t <= REVEAL_SECONDS; t += 0.05) {
      const { score } = gradeRevealFrame(t, 12.4);
      assert.ok(score <= last);
      last = score;
    }
  });
});
