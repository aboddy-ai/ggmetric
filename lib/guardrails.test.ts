import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  applySentimentSpike,
  isBigMove,
  personClaimMovesScore,
  personClaimStatus,
} from "./guardrails";

describe("named-person claims", () => {
  it("confirms an official statement or two outlets", () => {
    assert.equal(personClaimStatus([]), "unconfirmed");
    assert.equal(
      personClaimStatus([{ outlet: "VGC", official: false }]),
      "unconfirmed",
    );
    assert.equal(
      personClaimStatus([
        { outlet: "VGC", official: false },
        { outlet: "VGC", official: false },
      ]),
      "unconfirmed",
    );
    assert.equal(
      personClaimStatus([{ outlet: "Studio", official: true }]),
      "confirmed",
    );
    assert.equal(
      personClaimStatus([
        { outlet: "God is a Geek", official: false },
        { outlet: "Beebom", official: false },
      ]),
      "confirmed",
    );
    assert.equal(personClaimMovesScore("unconfirmed"), false);
    assert.equal(personClaimMovesScore("confirmed"), true);
  });
});

describe("big moves and sentiment spikes", () => {
  it("flags a change above 10 points", () => {
    assert.equal(isBigMove(null, 40), false);
    assert.equal(isBigMove(20, 30), false);
    assert.equal(isBigMove(20, 30.1), true);
    assert.equal(isBigMove(40, 29), true);
  });

  it("flags a sentiment spike without inventing a discount", () => {
    assert.deepEqual(applySentimentSpike(6, true), {
      value: 6,
      flagged: true,
      discounted: false,
    });
    assert.deepEqual(applySentimentSpike(6, false), {
      value: 6,
      flagged: false,
      discounted: false,
    });
  });
});
