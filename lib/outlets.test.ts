import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { highlightOutletAllowed, outletAllowed } from "./outlets";

describe("outlet allowlist", () => {
  it("keeps established press and official posts", () => {
    assert.equal(outletAllowed("IGN"), true);
    assert.equal(outletAllowed("The Verge"), true);
    assert.equal(outletAllowed("XBOX Wire"), true);
    assert.equal(outletAllowed("BioWare Blog"), true);
    assert.equal(highlightOutletAllowed("IGN reports a delay."), true);
    assert.equal(highlightOutletAllowed("Bloomberg reports Eidos-Montréal is co-developing Fable"), true);
  });

  it("drops aggregators and content farms", () => {
    assert.equal(outletAllowed("FindArticles"), false);
    assert.equal(outletAllowed("Google News"), false);
    assert.equal(highlightOutletAllowed("FindArticles reports Mass Effect Trailer Surfaces After Reported BioWare Shutdown."), false);
    assert.equal(highlightOutletAllowed("KeenGamer reports a leak."), false);
    assert.equal(highlightOutletAllowed("TechJuice reports Forza Horizon 6 Leaks Online."), false);
    assert.equal(outletAllowed("Xbox Achievements"), false);
    assert.equal(outletAllowed("Nintendo"), true);
  });

  it("leaves case-file lines alone", () => {
    assert.equal(highlightOutletAllowed("Fable delayed from 2025 to 2026 (Feb)"), true);
    assert.equal(highlightOutletAllowed("Marathon launches Mar 5; Sony reports a write-down"), true);
  });
});
