import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { excitedOnDay } from "./excited-releases";

describe("excited releases", () => {
  it("circles only Grand Theft Auto VI on November 19, 2026", () => {
    assert.equal(excitedOnDay("2026-11-19", ["grand-theft-auto-vi"]), true);
    assert.equal(excitedOnDay("2026-11-19", ["fable"]), false);
    assert.equal(excitedOnDay("2026-10-23", ["grand-theft-auto-vi"]), false);
    assert.equal(excitedOnDay("2026-11-19", []), false);
  });
});
