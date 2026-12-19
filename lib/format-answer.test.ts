import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { gameAnswer } from "./format";

describe("gameAnswer", () => {
  it("leads a graded game with the locked outcome, matching the title", () => {
    const text = gameAnswer({
      asOf: "October 22, 2026",
      title: "Marvel's Wolverine",
      band: "Mixed",
      flopRisk: 47,
      outcome: "Solid",
      lockLabel: null,
    });
    assert.match(text, /^Marvel's Wolverine is graded Solid\./);
    assert.match(text, /Our call was Mixed/);
    assert.doesNotMatch(text, /As of /);
    assert.doesNotMatch(text, /case file/);
  });

  it("does not call a post-launch score a pre-launch call", () => {
    const text = gameAnswer({
      asOf: "October 22, 2026",
      title: "Marvel's Wolverine",
      band: "Mixed",
      flopRisk: 47,
      outcome: "Solid",
      lockLabel: null,
      hindsight: true,
    });
    assert.equal(
      text,
      "Marvel's Wolverine is graded Solid. Hindsight score Mixed, Flop Risk 47/100.",
    );
    assert.doesNotMatch(text, /Our call/);
  });

  it("asks if an upcoming game will be good, without database phrasing", () => {
    const text = gameAnswer({
      asOf: "December 7, 2026",
      title: "Witchbrook",
      band: "Solid",
      flopRisk: 34,
      outcome: null,
      lockLabel: null,
    });
    assert.match(text, /Is Witchbrook going to be good\?/);
    assert.match(text, /Flop Risk 34\/100/);
    assert.doesNotMatch(text, /where lower is safer/);
  });

  it("says a released open game is out and points at reviews vs our call", () => {
    const text = gameAnswer({
      asOf: "December 12, 2026",
      title: "Path of Exile 2",
      band: "Solid",
      flopRisk: 30,
      outcome: null,
      lockLabel: null,
      released: true,
    });
    assert.match(text, /Path of Exile 2 is out/);
    assert.match(text, /Reviews vs\. our call/);
  });
});
