import assert from "node:assert/strict";
import { test } from "node:test";
import { eventTypeFor } from "./types";
import { classifyType } from "./extract";

test("demos, trailers and theme songs are not launches", () => {
  assert.equal(eventTypeFor("launch", "Stranger Than Heaven Demo Available Now on PS5 and Xbox Series X"), "reveal");
  assert.equal(eventTypeFor("launch", "Stranger Than Heaven Theme Song by Snoop Dogg Released"), "reveal");
  assert.equal(eventTypeFor("launch", "TANUKI: Pon's Summer Gets a Launch Trailer"), "reveal");
  assert.equal(eventTypeFor("launch", "FreeStyle Football 2 closed beta begins"), "reveal");
  assert.equal(eventTypeFor("launch", "Path of Exile enters free-to-play open beta"), "launch");
  assert.equal(eventTypeFor("launch", "Forza Horizon 6 is out now"), "launch");
  assert.equal(eventTypeFor("delay", "Demo delayed"), "delay");
  assert.equal(classifyType("Stranger Than Heaven Demo Available Now on PS5"), null);
  assert.equal(classifyType("Forza Horizon 6 Out Now on Xbox"), "launch");
});
