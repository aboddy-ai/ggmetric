import { test } from "node:test";
import assert from "node:assert/strict";
import { applyHighlightFixes, validFixes } from "./highlight-fixes";
import { HIGHLIGHT_FIXES } from "../content/highlight-fixes";

const A = "c4205416-b6fa-4ec3-9b9f-f71a12fa9e8c";
const B = "bfda6d02-a531-431d-b8fd-e3df386bd349";

test("every listed fix is well formed", () => {
  assert.equal(validFixes(HIGHLIGHT_FIXES).length, HIGHLIGHT_FIXES.length);
});

test("malformed or self-merging fixes are dropped", () => {
  assert.equal(validFixes([{ id: A, mergeInto: A, note: "" }]).length, 0);
  assert.equal(validFixes([{ id: "nope", mergeInto: B, note: "" }]).length, 0);
});

test("a fix moves sources, then deletes the bad highlight, and skips once it's gone", async () => {
  const events = new Map([
    [A, "Bad"],
    [B, "Good"],
  ]);
  const calls: string[] = [];
  const db = {
    query: async (text: string, params: unknown[] = []) => {
      calls.push(text);
      if (text.startsWith("SELECT id::text, headline FROM events")) {
        const ids = params[0] as string[];
        return { rows: ids.filter((id) => events.has(id)).map((id) => ({ id, headline: events.get(id) })) };
      }
      if (text.startsWith("DELETE FROM events")) events.delete(params[0] as string);
      return { rows: [] };
    },
  } as unknown as Parameters<typeof applyHighlightFixes>[0];
  const fix = [{ id: A, mergeInto: B, note: "test" }];
  assert.deepEqual(await applyHighlightFixes(db, fix), { merged: [A] });
  assert.ok(calls.findIndex((c) => c.startsWith("INSERT INTO event_sources")) < calls.findIndex((c) => c.startsWith("DELETE FROM events")));
  assert.equal(events.has(A), false);
  assert.deepEqual(await applyHighlightFixes(db, fix), { merged: [] });
});
