import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { giftGuideOpen, thanksgiving } from "./gift-guide";

describe("gift guide season", () => {
  it("finds US Thanksgiving", () => {
    assert.equal(thanksgiving(2026), "2026-11-26");
    assert.equal(thanksgiving(2027), "2027-11-25");
    assert.equal(thanksgiving(2028), "2028-11-23");
  });

  it("is open from Thanksgiving through Christmas only", () => {
    assert.equal(giftGuideOpen("2026-12-30"), false);
    assert.equal(giftGuideOpen("2027-11-24"), false);
    assert.equal(giftGuideOpen("2027-11-25"), true);
    assert.equal(giftGuideOpen("2027-12-25"), true);
    assert.equal(giftGuideOpen("2027-12-26"), false);
  });
});
