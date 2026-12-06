import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizePlatforms } from "./platforms";

test("collapses spellings into one name each", () => {
  assert.deepEqual(normalizePlatforms(["XSX", "Series X|S", "Xbox Series X/S", "PC (2022)", "PS5 (2020)"]), [
    "PC",
    "PS5",
    "Xbox Series X|S",
  ]);
});

test("drops a bare Xbox when the generation is known, keeps it otherwise", () => {
  assert.deepEqual(normalizePlatforms(["Xbox", "XONE"]), ["Xbox One"]);
  assert.deepEqual(normalizePlatforms(["Xbox"]), ["Xbox"]);
});

test("Switch 2 and Switch stay separate", () => {
  assert.deepEqual(normalizePlatforms(["NS2", "Switch", "PC"]), ["PC", "Switch 2", "Switch"]);
});
