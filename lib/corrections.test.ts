import assert from "node:assert/strict";
import { test } from "node:test";
import { MANUAL_CORRECTIONS } from "../content/corrections";

test("manual corrections have unique refs, dates and plain text", () => {
  const refs = new Set<string>();
  for (const fix of MANUAL_CORRECTIONS) {
    assert.ok(!refs.has(fix.ref), `duplicate ref ${fix.ref}`);
    refs.add(fix.ref);
    assert.match(fix.date ?? "", /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(fix.what.length > 20 && fix.reason.length > 20);
    assert.ok(!fix.link || fix.link.startsWith("/"));
  }
});
