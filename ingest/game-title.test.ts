import assert from "node:assert/strict";
import { test } from "node:test";
import { gameTitle } from "./gamepass";

test("store labels come off Game Pass titles", () => {
  assert.equal(gameTitle("Schedule I (Game Preview)"), "Schedule I");
  assert.equal(gameTitle("GRAVHOUNDS (Game Preview)"), "GRAVHOUNDS");
  assert.equal(gameTitle("Football Manager 27 Console"), "Football Manager 27");
  assert.equal(gameTitle("Hades II (Xbox Series X|S)"), "Hades II");
  assert.equal(gameTitle("Some Game - Early Access"), "Some Game");
  assert.equal(gameTitle("Forza Horizon 6™"), "Forza Horizon 6");
});

test("real titles are left alone", () => {
  assert.equal(gameTitle("Console Wars"), "Console Wars");
  assert.equal(gameTitle("Preview"), "Preview");
  assert.equal(gameTitle("Xbox Game Studios Collection"), "Xbox Game Studios Collection");
  assert.equal(gameTitle("A Game About Digging A Hole Together"), "A Game About Digging A Hole Together");
});
