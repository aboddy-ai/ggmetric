import assert from "node:assert/strict";
import { test } from "node:test";
import { HAND_CALLS } from "../content/hand-calls";
import { SIGNAL_ORDER } from "../lib/scoring";
import {
  applyHandCalls,
  HAND_CALL_NOTE_PREFIX,
  handCallNote,
  handCallScore,
} from "./hand-calls";

test("every hand call scores what the file says, with all eight signals and reasons", () => {
  const games = new Set<string>();
  for (const call of HAND_CALLS) {
    assert.ok(!games.has(call.game), `${call.game} has two hand calls`);
    games.add(call.game);
    assert.match(call.approved, /^\d{4}-\d{2}-\d{2}$/);
    for (const key of SIGNAL_ORDER) {
      const signal = call.signals[key];
      assert.ok(signal, `${call.game}: missing ${key}`);
      assert.ok(signal.value >= 0 && signal.value <= 10, `${call.game}: ${key} out of range`);
      assert.ok(signal.reason.trim().length > 20, `${call.game}: ${key} needs a reason`);
    }
    assert.equal(handCallScore(call).risk, call.expectedFlopRisk, `${call.game}: Flop Risk drifted`);
    assert.ok(call.sources.length > 0 && call.sources.every((url) => url.startsWith("https://")));
  }
});

test("Path of Exile 2's hand call is Solid, Flop Risk 22", () => {
  const call = HAND_CALLS.find((row) => row.game === "path-of-exile-2");
  assert.ok(call);
  assert.deepEqual(handCallScore(call), { risk: 22, band: "Solid" });
  assert.ok(handCallNote(call, 22, "Solid").startsWith(HAND_CALL_NOTE_PREFIX));
});

test("a hand call is saved once and skipped when an official score exists", async () => {
  const calls: { text: string; params?: unknown[] }[] = [];
  let hasOfficial = false;
  const db = {
    query: async (text: string, params?: unknown[]) => {
      calls.push({ text, params });
      if (text.startsWith("SELECT id::text AS id, is_dlc")) return { rows: [{ id: "g1", is_dlc: false }] };
      if (text.includes("SELECT 1 FROM score_snapshots")) return { rows: hasOfficial ? [{}] : [] };
      if (text.includes("INSERT INTO score_snapshots")) return { rows: [{ id: "s1" }] };
      return { rows: [] };
    },
  } as never;
  const first = await applyHandCalls(db, HAND_CALLS.slice(0, 1));
  assert.equal(first.saved.length, 1);
  const snapshot = calls.find((row) => row.text.includes("INSERT INTO score_snapshots"));
  assert.equal(snapshot?.params?.[1], HAND_CALLS[0].expectedFlopRisk);
  assert.equal(calls.filter((row) => row.text.includes("INSERT INTO signal_scores")).length, 8);
  hasOfficial = true;
  const second = await applyHandCalls(db, HAND_CALLS.slice(0, 1));
  assert.equal(second.saved.length, 0);
  assert.equal(second.skipped.length, 1);
});
