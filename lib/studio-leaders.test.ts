import { test } from "node:test";
import assert from "node:assert/strict";
import {
  leaderNameKey,
  shortTitle,
  studioLeaders,
  type StudioRole,
} from "./studio-leaders";

const role = (over: Partial<StudioRole>): StudioRole => ({
  title: "Director",
  start_date: null,
  end_date: null,
  game_slug: null,
  game_title: null,
  person_name: "A",
  person_slug: "a",
  ...over,
});

test("shortTitle drops asides and semicolons", () => {
  assert.equal(
    shortTitle("Co-founder and Studio Head (later Executive Creative Director / producer on Exodus)"),
    "Co-founder and Studio Head",
  );
  assert.equal(shortTitle("Co-founder; Vice President and General Manager"), "Co-founder, Vice President and General Manager");
});

test("founders first, one entry per person, unrelated roles dropped", () => {
  const leaders = studioLeaders([
    role({ person_name: "Chris King", person_slug: "chris-king", title: "Game Director, Exodus", game_slug: "exodus", game_title: "Exodus" }),
    role({ person_name: "James Ohlen", person_slug: "james-ohlen", title: "Co-founder and Studio Head", start_date: "2019-01-01", end_date: "2024-02-01" }),
    role({ person_name: "James Ohlen", person_slug: "james-ohlen", title: "Writer" }),
    role({ person_name: "Pat", person_slug: "pat", title: "Community Manager" }),
    role({ person_name: "Chad Robertson", person_slug: "chad-robertson", title: "Co-founder; Vice President and General Manager", start_date: "2019-01-01" }),
  ]);
  assert.deepEqual(
    leaders.map((l) => [l.slug, l.founder]),
    [
      ["chad-robertson", true],
      ["james-ohlen", true],
      ["chris-king", false],
    ],
  );
  assert.equal(leaders[1].open, false);
});

test("alias twins of the same founder collapse to one leader", () => {
  assert.equal(leaderNameKey("Liang Qiwei (Soulframe)"), "liang qiwei");
  const leaders = studioLeaders([
    role({
      person_name: "Liang Qiwei (Soulframe)",
      person_slug: "liang-qiwei-soulframe",
      title: "Founder",
      start_date: "2011-01-01",
    }),
    role({
      person_name: "Liang Qiwei (Soulframe Liang)",
      person_slug: "liang-qiwei-soulframe-liang",
      title: "Founder",
      start_date: "2011-01-01",
    }),
  ]);
  assert.deepEqual(
    leaders.map((l) => l.name),
    ["Liang Qiwei"],
  );
});
