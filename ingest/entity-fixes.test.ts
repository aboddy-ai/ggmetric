import assert from "node:assert/strict";
import { test } from "node:test";
import {
  PEOPLE_FROM_STUDIOS,
  PERSON_MERGES,
  PUBLISHER_MERGES,
  STUDIO_MERGES,
  STUDIO_TO_PERSON,
} from "../content/entity-fixes";
import { LEGACY_PERSON_SLUGS } from "../lib/snapshot-link";
import {
  LEGACY_PUBLISHER_SLUGS,
  LEGACY_STUDIO_SLUGS,
} from "../lib/snapshot-link";
import { displayRelease } from "../lib/format";

test("studio merges point at the row that keeps the catalog", () => {
  assert.deepEqual(
    STUDIO_MERGES.map((m) => [m.from, m.into]),
    [
      ["s-game-studio", "s-game"],
      ["rebellion", "rebellion-developments"],
      ["milestone-s-r-l", "milestone"],
    ],
  );
  for (const merge of STUDIO_MERGES) {
    assert.equal(LEGACY_STUDIO_SLUGS[merge.from], merge.into);
  }
});

test("publisher merges cover EA, Plaion, and Sega Europe twins", () => {
  const from = new Set(PUBLISHER_MERGES.map((m) => m.from));
  assert.ok(from.has("ea"));
  assert.ok(from.has("sega-sega-europe"));
  assert.ok([...from].some((slug) => slug.startsWith("plaion-")));
  assert.equal(LEGACY_PUBLISHER_SLUGS.ea, "electronic-arts");
  assert.equal(LEGACY_PUBLISHER_SLUGS["sega-sega-europe"], "sega-europe");
  assert.equal(
    LEGACY_PUBLISHER_SLUGS["plaion-gmbh-formerly-koch-media-part-of-embracer-group"],
    "plaion",
  );
});

test("duplicate founder rows merge onto the kept person slug", () => {
  assert.deepEqual(
    PERSON_MERGES.map((m) => [m.from, m.into]),
    [["liang-qiwei-soulframe-liang", "liang-qiwei-soulframe"]],
  );
  assert.equal(
    LEGACY_PERSON_SLUGS["liang-qiwei-soulframe-liang"],
    "liang-qiwei-soulframe",
  );
});

test("people filed as studios redirect to /people", () => {
  for (const person of PEOPLE_FROM_STUDIOS) {
    assert.equal(STUDIO_TO_PERSON[person.studioSlug], person.personSlug);
  }
  assert.equal(STUDIO_TO_PERSON["kai-cenat"], "kai-cenat");
});

test("displayRelease prefers a real date over TBA", () => {
  assert.equal(displayRelease("2024-11-15", "TBA"), "November 15, 2024");
  assert.equal(displayRelease(null, "TBA"), "TBA");
  assert.equal(displayRelease(null, null), null);
  assert.equal(displayRelease("2026-03-01", "Q1 2026"), "March 1, 2026");
});
