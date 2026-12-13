import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanBio, cleanYear } from "./person-research";

test("bio must be factual third person and about the right person", () => {
  const ok = "Mike Laidlaw is a Canadian game designer who led Dragon Age at BioWare. He co-founded Yellow Brick Games in 2020.";
  assert.equal(cleanBio(ok, "Mike Laidlaw"), ok);
  assert.equal(cleanBio("A short one.", "Mike Laidlaw"), null);
  assert.equal(cleanBio("Mike Laidlaw is a legendary visionary who changed role-playing games forever at BioWare.", "Mike Laidlaw"), null);
  assert.equal(cleanBio("We spoke to the designer about his new studio and the games he has planned next.", "Mike Laidlaw"), null);
  assert.equal(cleanBio("Casey Hudson is a Canadian producer known for directing the Mass Effect trilogy.", "Mike Laidlaw"), null);
});

test("birth year only for plausible adults", () => {
  const now = new Date("2026-12-13T00:00:00Z");
  assert.equal(cleanYear(1975, now), 1975);
  assert.equal(cleanYear("1980", now), 1980);
  assert.equal(cleanYear(2015, now), null);
  assert.equal(cleanYear(1800, now), null);
  assert.equal(cleanYear(19.5, now), null);
});
