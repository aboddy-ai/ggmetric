import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { groupForDropdown, matchScore, rankSearch, wantsNews, type SearchDoc } from "./site-search";

const doc = (kind: SearchDoc["kind"], title: string, extra = "", popularity = 0): SearchDoc => ({
  kind,
  slug: title.toLowerCase().replace(/\W+/g, "-"),
  title,
  extra,
  popularity,
  href: `/${kind}s/x`,
  meta: kind,
});

const DOCS = [
  doc("game", "Gears of War: E-Day", "The Coalition", 0.8),
  doc("studio", "The Coalition", "the coalition", 0.5),
  doc("article", "The Coalition's Track Record Before Gears of War: E-Day", "gears coalition xbox", 0.9),
  doc("game", "Arkheron", "Bonfire Studios", 0.2),
  doc("article", "Bonfire Studios Shut Down 10 Days After Arkheron Launched", "bonfire arkheron closure", 0.9),
  doc("studio", "Bonfire Studios", "bonfire studios", 0.1),
];

describe("site search", () => {
  it("matches exact, prefix and word starts", () => {
    assert.equal(matchScore("arkheron", "Arkheron"), 100);
    assert.equal(matchScore("gears", "Gears of War: E-Day"), 90);
    assert.equal(matchScore("e-day", "Gears of War: E-Day"), 80);
    assert.equal(matchScore("zzz", "Arkheron"), 0);
  });

  it("puts games and studios first for a plain name", () => {
    const hits = rankSearch("gears", DOCS);
    assert.equal(hits[0].kind, "game");
    assert.equal(hits[0].title, "Gears of War: E-Day");
  });

  it("puts articles first when the query reads like news", () => {
    assert.ok(wantsNews("why did bonfire close"));
    assert.ok(wantsNews("arkheron shut down"));
    assert.ok(!wantsNews("arkheron"));
    const hits = rankSearch("arkheron shut down", DOCS);
    assert.equal(hits[0].kind, "article");
    assert.equal(groupForDropdown(hits, "arkheron shut down")[0].kind, "article");
  });

  it("finds a studio by name", () => {
    assert.equal(rankSearch("bonfire", DOCS).find((hit) => hit.kind === "studio")?.title, "Bonfire Studios");
  });
});
