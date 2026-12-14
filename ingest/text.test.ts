import { test } from "node:test";
import assert from "node:assert/strict";
import { slugify } from "./text";

test("slugify keeps accented letters as their plain form", () => {
  assert.equal(slugify("Kenzō Tsujimoto"), "kenzo-tsujimoto");
  assert.equal(slugify("Stéphane Roussel"), "stephane-roussel");
  assert.equal(slugify("Michał Nowakowski"), "michal-nowakowski");
  assert.equal(slugify("Samuli Syvähuoko"), "samuli-syvahuoko");
  assert.equal(slugify("Rare®"), "rare");
  assert.equal(slugify("Tom's Game"), "toms-game");
});
