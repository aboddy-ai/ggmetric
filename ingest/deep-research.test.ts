import { test } from "node:test";
import assert from "node:assert/strict";
import { GATE, extractJsonObject, normUrl, refreshDue, researchPriority } from "./deep-research";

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

test("an empty page with an upcoming predicted game crosses it (CD Projekt Red)", () => {
  const { score, reasons } = researchPriority({ ...quiet, gameCount: 2, foundedYear: null, thinPage: true, upcomingScored: true });
  assert.ok(score >= GATE.threshold);
  assert.ok(reasons.includes("empty page, upcoming game the site predicts"));
});

test("an empty page alone does not", () => {
  assert.ok(researchPriority({ ...quiet, foundedYear: null, thinPage: true }).score < GATE.threshold);
});

test("cited links match their search hits despite spelling", () => {
  assert.equal(normUrl("https://en.m.wikipedia.org/wiki/CD Projekt Red/"), normUrl("http://en.wikipedia.org/wiki/CD_Projekt_Red"));
  assert.equal(normUrl("https://www.vgc.com/news/x?utm_source=tw#top"), normUrl("https://vgc.com/news/x"));
  assert.notEqual(normUrl("https://vgc.com/news/x"), normUrl("https://vgc.com/news/y"));
});

test("an empty page next to a game that's out stays below the bar (catalog indies)", () => {
  assert.ok(researchPriority({ ...quiet, activeGame: true, foundedYear: null, thinPage: true }).score < GATE.threshold);
});

test("an upcoming game on a filled-in page adds nothing by itself", () => {
  assert.equal(researchPriority({ ...quiet, upcomingScored: true }).score, 0);
});

test("extractJsonObject reads a fenced object and ignores surrounding prose", () => {
  assert.equal(extractJsonObject('Here you go:\n```json\n{"ok":true}\n```\n'), '{"ok":true}');
  assert.equal(extractJsonObject("no object here"), null);
});

test("a studio with nobody on file crosses the research bar", () => {
  const quiet = { activeGame: false, events30: 0, highImpact90: false, breakout: false, gameCount: 1, foundedYear: 2015, inArticle: false };
  assert.ok(researchPriority({ ...quiet, noLeaders: true }).score >= GATE.threshold);
});
