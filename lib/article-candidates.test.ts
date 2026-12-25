import { test } from "node:test";
import assert from "node:assert/strict";
import { CANDIDATE_THRESHOLD, rankCandidates, scoreCandidate, type CandidateInput } from "@/lib/article-candidates";

const TODAY = "2026-12-05";

function event(partial: Partial<CandidateInput>): CandidateInput {
  return {
    id: "e1",
    type: "note",
    status: "confirmed",
    headline: "Something happened",
    summary: null,
    impact: null,
    sourceCount: 1,
    date: "2026-12-03",
    gameSlug: "some-game",
    gameTitle: "Some Game",
    studioSlug: "some-studio",
    studioName: "Some Studio",
    ...partial,
  };
}

test("routine notes and future launches are never pitched", () => {
  assert.equal(scoreCandidate(event({ type: "note", sourceCount: 9 }), TODAY), null);
  assert.equal(scoreCandidate(event({ type: "launch", date: "2027-02-23", sourceCount: 9 }), TODAY), null);
});

test("unconfirmed relay closures still qualify, flagged for confirmation", () => {
  const c = scoreCandidate(event({ type: "shutdown", status: "unconfirmed", headline: "EA announces closure of BioWare", date: "2026-11-27" }), TODAY);
  assert.ok(c);
  assert.ok(c.reasons.includes("unconfirmed"));
});

test("a fresh, widely covered studio bankruptcy is a strong studio call", () => {
  const c = scoreCandidate(event({ type: "closure", headline: "Studio declared bankrupt", sourceCount: 6 }), TODAY);
  assert.ok(c);
  assert.ok(c.score >= 90);
  assert.equal(c.purpose, "studio-call");
  assert.ok(c.reasons.includes("bankruptcy"));
});

test("backlash turns a delay into a drama pitch", () => {
  const c = scoreCandidate(event({ type: "delay", headline: "Delay sparks backlash and refund requests", sourceCount: 3 }), TODAY);
  assert.ok(c);
  assert.equal(c.purpose, "drama");
});

test("a lone, single-source delay stays below the bar", () => {
  assert.equal(scoreCandidate(event({ type: "delay", date: "2026-10-01" }), TODAY), null);
});

test("a fresh studio shutdown from the news relay qualifies even with one source and no studio link", () => {
  const c = scoreCandidate(event({ type: "shutdown", headline: "EA announces closure of BioWare", date: "2026-11-27", gameSlug: null, studioSlug: null }), TODAY);
  assert.ok(c);
  assert.equal(c.purpose, "studio-call");
});

test("reveals and patches are not article material on their own", () => {
  assert.equal(scoreCandidate(event({ type: "reveal", headline: "Season 1 Reloaded unveiled" }), TODAY), null);
  assert.equal(scoreCandidate(event({ type: "patch", headline: "Second update is out" }), TODAY), null);
});

test("a fresh controversy with criticism and several sources is a drama pitch", () => {
  const c = scoreCandidate(
    event({ type: "controversy", headline: "Director comments draw criticism", sourceCount: 3 }),
    TODAY,
  );
  assert.ok(c);
  assert.equal(c.purpose, "drama");
  assert.ok(c.score >= CANDIDATE_THRESHOLD);
});

test("an old controversy with no drama signal stays below the bar", () => {
  assert.equal(
    scoreCandidate(event({ type: "controversy", headline: "Studio posted a statement", sourceCount: 1, date: "2026-10-01" }), TODAY),
    null,
  );
});

test("covered or passed highlights are skipped and results are ranked", () => {
  const events = [
    event({ id: "a", type: "layoffs", sourceCount: 5 }),
    event({ id: "b", type: "closure", headline: "bankrupt", sourceCount: 6 }),
    event({ id: "c", type: "closure", sourceCount: 6 }),
  ];
  const ranked = rankCandidates(events, TODAY, new Set(["c"]));
  assert.deepEqual(ranked.map((r) => r.id), ["b", "a"]);
  assert.ok(ranked.every((r) => r.score >= CANDIDATE_THRESHOLD));
});
