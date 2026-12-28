import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  clip,
  personIndexable,
  personSnippet,
  publisherIndexable,
  publisherSnippet,
  studioSnippet,
} from "./snippets";

describe("search snippets", () => {
  it("leads a studio with who it is, then our call", () => {
    const s = studioSnippet({
      name: "Archetype Entertainment",
      location: "Austin, Texas",
      founded: "2018-06-01",
      games: [
        {
          title: "Exodus",
          release_date: "2027-01-01",
          phase: "pre_launch",
          flop_risk: 33.4,
          predicted_band: "Solid",
          outcome_band: null,
        },
      ],
      graded: 0,
      solidOrBetter: 0,
      today: "2026-12-12",
    });
    assert.equal(
      s.title,
      "Archetype Entertainment: Exodus and Track Record",
    );
    assert.match(
      s.description,
      /^Archetype Entertainment is a game studio in Austin, Texas founded in 2018, known for Exodus\./,
    );
    assert.match(s.description, /rates Exodus Solid, Flop Risk 33\/100/);
    assert.ok(s.title.length <= 60 && s.description.length <= 155);
  });

  it("never asks Will X Flop about a released game", () => {
    const s = studioSnippet({
      name: "Infinity Ward",
      games: [
        {
          title: "Call of Duty: Modern Warfare 4",
          release_date: "2026-10-23",
          phase: "post_launch",
          flop_risk: 26,
          predicted_band: "Solid",
          outcome_band: null,
        },
      ],
      graded: 3,
      solidOrBetter: 3,
      today: "2026-12-12",
    });
    assert.doesNotMatch(s.title + s.description, /Will /);
    assert.match(s.description, /Did Call of Duty: Modern Warfare 4 flop\?/);
    assert.ok(s.title.length <= 60, s.title);
  });

  it("clips at a word boundary without an ellipsis", () => {
    assert.equal(clip("one two three four", 9), "one two");
    assert.doesNotMatch(clip("a ".repeat(100), 20), /…/);
  });

  it("names a person's latest role and games", () => {
    const s = personSnippet({
      name: "Mike Laidlaw",
      roles: [
        {
          title: "Creative Director",
          start_date: "2004-01-01",
          end_date: "2017-01-01",
          studio_name: "BioWare",
          game_title: "Dragon Age: Inquisition",
        },
        {
          title: "Chief Creative Officer",
          start_date: "2022-01-01",
          end_date: null,
          studio_name: "Yellow Brick Games",
          game_title: null,
        },
      ],
      events: [],
    });
    assert.equal(
      s.title,
      "Mike Laidlaw: Chief Creative Officer at Yellow Brick Games",
    );
    assert.match(s.description, /Worked on Dragon Age: Inquisition/);
    assert.match(s.description, /Career across Yellow Brick Games and BioWare/);
    assert.doesNotMatch(s.description, /now\)/);
    assert.doesNotMatch(s.description, /No biography/);
  });

  it("falls back cleanly with no data", () => {
    assert.match(
      personSnippet({ name: "A B", roles: [], events: [] }).description,
      /tracked by GGMetric/,
    );
    assert.match(
      publisherSnippet({ name: "Kadokawa Corporation", studios: [], games: [] })
        .title,
      /Studios, Games and Flop Risk/,
    );
  });

  it("gives a one-studio publisher a full snippet", () => {
    const d = publisherSnippet({
      name: "Kadokawa Corporation",
      studios: [{ name: "FromSoftware", location: "Tokyo, Japan", founded: "1986-11-01" }],
      games: [],
      studioGames: [{ title: "Elden Ring Nightreign" }, { title: "Elden Ring" }],
    }).description;
    assert.match(d, /owns FromSoftware \(Tokyo, Japan, founded 1986\), the studio behind Elden Ring Nightreign and Elden Ring\./);
    assert.ok(d.length <= 155);
  });

  it("keeps thin people and publisher pages out of the index", () => {
    // No bio, or a short one: never indexed, whatever else is on file.
    assert.equal(personIndexable({ roles: 6, roleGames: 2, events: 4 }), false);
    assert.equal(personIndexable({ roles: 6, roleGames: 2, events: 4, bioLength: 149 }), false);
    // A real bio still needs a reason to search for the person.
    assert.equal(personIndexable({ roles: 2, roleGames: 0, events: 1, bioLength: 400 }), false);
    assert.equal(personIndexable({ roles: 1, roleGames: 1, events: 0, bioLength: 400 }), true);
    assert.equal(personIndexable({ roles: 0, roleGames: 0, events: 2, bioLength: 400 }), true);
    assert.equal(personIndexable({ roles: 3, roleGames: 0, events: 0, bioLength: 150 }), true);
    assert.equal(publisherIndexable({ studios: 0 }), false);
    assert.equal(publisherIndexable({ studios: 1 }), true);
  });
});

it("studio snippet names founders and only promises them when on file", () => {
  const base = {
    name: "Archetype Entertainment",
    location: "Austin, United States",
    founded: "2019-01-01",
    games: [{ title: "Exodus", release_date: null, flop_risk: 32, predicted_band: "Solid", outcome_band: null }],
    graded: 0,
    solidOrBetter: 0,
    today: "2026-12-13",
  };
  const withFounders = studioSnippet({
    ...base,
    leaders: [
      { name: "James Ohlen", title: "Co-founder", founder: true },
      { name: "Chad Robertson", title: "Co-founder", founder: true },
    ],
  });
  assert.match(withFounders.title, /Founders/);
  assert.match(withFounders.description, /founded in 2019 by James Ohlen and Chad Robertson/);
  const none = studioSnippet(base);
  assert.doesNotMatch(none.title, /Founders|Leadership/);
});

it("person title says what they do now and where they came from", () => {
  const s = personSnippet({
    name: "Mike Laidlaw",
    roles: [
      { title: "Creative director", start_date: null, end_date: "2017-01-01", studio_name: "BioWare", game_title: null },
      { title: "Co-founder and Chief Creative Officer", start_date: "2020-01-01", end_date: null, studio_name: null, game_title: null, company: "Yellow Brick Games" },
    ],
    events: [],
  });
  assert.equal(s.title, "Mike Laidlaw: Co-founder at Yellow Brick Games, Ex-BioWare");
});
