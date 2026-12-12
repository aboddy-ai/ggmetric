import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { personSnippet, publisherSnippet, studioSnippet } from "./snippets";

describe("search snippets", () => {
  it("leads a studio with its next game and our rating", () => {
    const s = studioSnippet({
      name: "Archetype Entertainment",
      games: [
        {
          title: "Exodus",
          release_date: "2027-01-01",
          flop_risk: 33.4,
          predicted_band: "Solid",
          outcome_band: null,
        },
      ],
      graded: 0,
      solidOrBetter: 0,
    });
    assert.equal(s.title, "Archetype Entertainment: Will Exodus Flop?");
    assert.match(s.description, /rates it Solid with a Flop Risk of 33\/100/);
    assert.ok(s.description.length <= 158);
    assert.doesNotMatch(s.description, /case files|on file/);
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
});
