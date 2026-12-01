import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { slugify as caseSlug } from "../db/parse-case-html";
import { slugify as ingestSlug } from "../ingest/text";
import { snapshotDateKeys } from "./snapshot-link";

describe("snapshot date keys", () => {
  it("uses the day, and -2 when a second snapshot shares it", () => {
    assert.deepEqual(
      snapshotDateKeys([
        "2026-10-22 00:00:00+00",
        "2026-10-26 02:35:08.19+00",
        "2026-10-26 04:48:39.132444+00",
      ]),
      ["2026-10-22", "2026-10-26", "2026-10-26-2"],
    );
  });
});

describe("slugify", () => {
  it("drops an apostrophe instead of turning it into a hyphen", () => {
    assert.equal(caseSlug("Marvel's Blade"), "marvels-blade");
    assert.equal(caseSlug("Marvel’s Blade"), "marvels-blade");
    assert.equal(ingestSlug("Marvel's Blade"), "marvels-blade");
    assert.equal(caseSlug("Marvel's Wolverine"), "marvels-wolverine");
  });
});
