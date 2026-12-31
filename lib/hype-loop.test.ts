import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanInitials, hypeGameOrder, hypeSlug, type HypeCandidate, nextQuestion } from "./hype-check";

const all = ["good", "price", "delay", "broken"] as const;
const candidates: HypeCandidate[] = [
  { slug: "a", kinds: [...all] },
  { slug: "b", kinds: [...all] },
  { slug: "c", kinds: ["good"] },
];
const order = ["b", "a", "c"];

test("finishes the current game's questions in order first", () => {
  assert.equal(nextQuestion({ kind: "good", gameSlug: "a" }, candidates, order, new Set()), hypeSlug("price", "a"));
  assert.equal(nextQuestion({ kind: "price", gameSlug: "a" }, candidates, order, new Set([hypeSlug("delay", "a")])), hypeSlug("broken", "a"));
});

test("then moves to the next game in the visit's order, at its first open question", () => {
  assert.equal(nextQuestion({ kind: "broken", gameSlug: "a" }, candidates, order, new Set()), hypeSlug("good", "c"));
  const skip = new Set([hypeSlug("good", "c"), hypeSlug("good", "b")]);
  assert.equal(nextQuestion({ kind: "broken", gameSlug: "a" }, candidates, order, skip), hypeSlug("price", "b"));
});

test("never deals an answered question, and returns null when everything is done", () => {
  const done = new Set(candidates.flatMap((c) => c.kinds.map((k) => hypeSlug(k, c.slug))));
  assert.equal(nextQuestion({ kind: "good", gameSlug: "a" }, candidates, order, done), null);
  done.delete(hypeSlug("good", "a"));
  // The only open one is the card you're on, so nothing new is left.
  assert.equal(nextQuestion({ kind: "good", gameSlug: "a" }, candidates, order, done), null);
  done.delete(hypeSlug("delay", "b"));
  assert.equal(nextQuestion({ kind: "good", gameSlug: "a" }, candidates, order, done), hypeSlug("delay", "b"));
});

test("an earlier skipped question on the same game comes back after the other games", () => {
  const skip = new Set(candidates.flatMap((c) => c.kinds.map((k) => hypeSlug(k, c.slug))));
  skip.delete(hypeSlug("good", "a"));
  assert.equal(nextQuestion({ kind: "broken", gameSlug: "a" }, candidates, order, skip), hypeSlug("good", "a"));
});

test("the game order is a stable shuffle for one seed", () => {
  const one = hypeGameOrder(candidates, 42);
  assert.deepEqual(one, hypeGameOrder(candidates, 42));
  assert.deepEqual([...one].sort(), ["a", "b", "c"]);
});

test("initials are three letters or digits", () => {
  assert.equal(cleanInitials("a.s.s"), "ASS");
  assert.equal(cleanInitials("ab"), null);
  assert.equal(cleanInitials("abcd"), null);
  assert.equal(cleanInitials(7), null);
});
