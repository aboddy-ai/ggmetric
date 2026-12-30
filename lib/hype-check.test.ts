import assert from "node:assert/strict";
import { test } from "node:test";
import {
  hypePath,
  hypeQuestion,
  hypeStage,
  leadingAnswer,
  HYPE_ANSWERS,
  nextHype,
  openKinds,
  parseHypeSlug,
  priceAnswers,
  shareText,
} from "./hype-check";

test("question URLs round-trip", () => {
  assert.equal(hypePath("good", "fable"), "/hype-check/will-fable-be-good");
  assert.deepEqual(parseHypeSlug("will-the-witcher-iv-be-good"), { kind: "good", gameSlug: "the-witcher-iv" });
  assert.deepEqual(parseHypeSlug("is-fable-worth-full-price"), { kind: "price", gameSlug: "fable" });
  assert.deepEqual(parseHypeSlug("will-exodus-get-delayed"), { kind: "delay", gameSlug: "exodus" });
  assert.deepEqual(parseHypeSlug("will-exodus-launch-broken"), { kind: "broken", gameSlug: "exodus" });
  assert.equal(parseHypeSlug("fable"), null);
});

test("the question changes with the game's stage, and only pre-launch questions close at launch", () => {
  assert.equal(hypeStage({ releaseDate: "2027-02-23", graded: false }, "2026-12-30"), "upcoming");
  assert.equal(hypeStage({ releaseDate: "2026-12-01", graded: false }, "2026-12-30"), "out");
  assert.equal(hypeQuestion("good", "Fable"), "Will Fable Be Good?");
  assert.equal(hypeQuestion("good", "Fable", "out"), "Is Fable Worth It?");
  assert.equal(hypeQuestion("good", "Fable", "graded"), "Was Fable Good?");
  assert.deepEqual(openKinds("out"), ["good"]);
  assert.deepEqual(openKinds("graded"), []);
});

test("will-it-be-good answers count as Your Call bands", () => {
  assert.deepEqual(HYPE_ANSWERS.good.map((a) => a.band), ["Hit", "Solid", "Mixed", "Flop"]);
  assert.equal(priceAnswers(["PS5"]).find((a) => a.key === "sub")?.label, "PS Plus or Nothing");
  assert.equal(priceAnswers(["PC", "Xbox Series X|S"]).find((a) => a.key === "sub")?.label, "Game Pass or Nothing");
});

test("the crowd's split and share line wait for 5 real answers", () => {
  const few = { counts: { Hit: 3 }, total: 3 };
  const many = { counts: { Hit: 3, Flop: 2 }, total: 5 };
  assert.equal(leadingAnswer(few, HYPE_ANSWERS.good), null);
  assert.equal(leadingAnswer(many, HYPE_ANSWERS.good)?.key, "Hit");
  const pass = HYPE_ANSWERS.good[3];
  assert.equal(shareText("Will Fable Be Good?", pass, few), "Will Fable Be Good? I said Hard Pass. What's your call?");
  assert.equal(shareText("Will Fable Be Good?", pass, many), "Will Fable Be Good? I said Hard Pass. 40% of gamers agree. What's your call?");
});

test("next card: same game or another, never one already seen", () => {
  const all = ["good", "price", "delay", "broken"] as const;
  const candidates = [
    { slug: "fable", kinds: [...all] },
    { slug: "exodus", kinds: [...all] },
  ];
  const from = { kind: "good" as const, gameSlug: "fable" };
  assert.equal(nextHype(from, candidates, new Set(), 0.1), "is-fable-worth-full-price");
  assert.equal(nextHype(from, candidates, new Set(), 0.9), "will-exodus-be-good");
  const seen = new Set(["is-fable-worth-full-price", "will-fable-get-delayed", "will-fable-launch-broken", "will-exodus-be-good"]);
  assert.equal(nextHype(from, candidates, seen, 0.1), "is-exodus-worth-full-price");
});
