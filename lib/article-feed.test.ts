import { test } from "node:test";
import assert from "node:assert/strict";
import type { HighlightRow } from "@/components/highlight-board";
import { articleFeedTypes, mergeFeed } from "@/lib/article-feed";

function row(id: string, date: string): HighlightRow {
  return {
    id,
    type: "launch",
    date,
    date_precision: "day",
    headline: id,
    summary: null,
    status: "confirmed",
    impact: null,
    game_slug: null,
    game_title: null,
    event_studio_slug: null,
    event_studio_name: null,
    game_studio_slug: null,
    game_studio_name: null,
    sources: [],
  };
}

test("articles slot into the feed by date", () => {
  const merged = mergeFeed([row("a", "2026-12-06"), row("b", "2026-12-01")], [row("art", "2026-12-05")], "date");
  assert.deepEqual(merged.map((r) => r.id), ["a", "art", "b"]);
});

test("impact sort keeps articles after events", () => {
  const merged = mergeFeed([row("a", "2026-12-01")], [row("art", "2026-12-05")], "impact");
  assert.deepEqual(merged.map((r) => r.id), ["a", "art"]);
});

test("feed types include all articles plus each purpose in use", () => {
  const types = articleFeedTypes();
  assert.equal(types[0], "article");
  assert.ok(types.includes("article:studio-call"));
  assert.ok(types.includes("article:drama"));
  assert.ok(types.includes("article:concept"));
});
