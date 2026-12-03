import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parentArtSlug } from "./artwork";
import { gameTrivia, MAX_TRIVIA, type TriviaInput } from "./game-trivia";
import { heroCta } from "./hero-slides";

const base: TriviaInput = {
  title: "Fable",
  studioName: "Playground Games",
  stage: "upcoming",
  today: "2026-12-03",
  flopRisk: 44,
  band: "Mixed",
  devStart: "2018-01-01",
  releaseDate: "2027-02-23",
  delays: { count: 2, latest: "Fable delayed to February 2027" },
  directors: ["Ralph Fulton"],
  topRisk: { name: "Dev Turmoil", value: 7, reason: "Two delays and a long development" },
  rank: { rank: 4, of: 120 },
  studio: { founded: "2000-01-01", location: "Leamington Spa, UK", graded: { Hit: 5, Solid: 1, Mixed: 0, Flop: 0 }, last: { title: "Forza Horizon 6", band: "Hit", year: "2026" } },
  services: { gamePass: true, psPlus: null },
  critic: null,
  players: null,
  steamPeak: null,
  read: null,
  lockLabel: null,
};

describe("game trivia", () => {
  it("asks fun and factual questions from what's on file", () => {
    const items = gameTrivia(base);
    const qs = items.map((item) => item.q);
    assert.ok(qs.includes("What would it take for Fable to be a Hit?"));
    assert.match(items[0].a, /from 44 to 20 or lower, a 24-point swing/);
    assert.ok(qs.includes("What's the biggest thing that could sink Fable?"));
    assert.ok(qs.includes("Does Playground Games usually make good games?"));
    assert.match(items.find((i) => i.q.startsWith("Does"))!.a, /5 Hits and 1 Solid\. Its most recent graded game, Forza Horizon 6 \(2026\), landed Hit\./);
    assert.match(items.find((i) => i.q.startsWith("How long"))!.a, /about 8 years and counting\. That's a long stretch/);
    assert.match(items.find((i) => i.q.startsWith("Has Fable"))!.a, /2 times on our record/);
    assert.ok(qs.includes("Can I bet on Fable flopping?"));
    assert.ok(items.length <= MAX_TRIVIA);
  });

  it("leaves out questions with nothing behind them", () => {
    const items = gameTrivia({
      ...base,
      stage: "final",
      devStart: null,
      delays: { count: 0, latest: null },
      directors: [],
      studio: { founded: null, location: null, graded: { Hit: 0, Solid: 0, Mixed: 0, Flop: 0 }, last: null },
      services: { gamePass: false, psPlus: null },
      rank: null,
    });
    assert.deepEqual(items, []);
  });

  it("compares critics and players once a game is out", () => {
    const items = gameTrivia({ ...base, stage: "landing", releaseDate: "2026-11-19", critic: 98, players: { value: 60, from: "Steam" }, read: "Hit", steamPeak: 92834 });
    assert.match(items.find((i) => i.q.startsWith("Do critics"))!.a, /Not really\. Critics average 98, players only 60/);
    assert.ok(items.some((i) => i.q === "Can Fable still turn into a Hit?"));
    assert.ok(!items.some((i) => i.q.startsWith("Can I bet")));
    assert.match(items.find((i) => i.q.startsWith("How long was"))!.a, /About 8 years, from around 2018 until it came out in 2026/);
  });
});

describe("art for DLC and hero buttons", () => {
  it("borrows the base game's art by slug", () => {
    const known = ["ghost-of-yotei", "ghost", "halo", "destiny-2"];
    assert.equal(parentArtSlug("ghost-of-yotei-echoes-of-sekigahara", known), "ghost-of-yotei");
    assert.equal(parentArtSlug("destiny-2-the-edge-of-fate", known), "destiny-2");
    assert.equal(parentArtSlug("halo-infinite", known), null);
    assert.equal(parentArtSlug("ghost-of-yotei", known), null);
  });

  it("says what you'll find instead of 'view card'", () => {
    assert.equal(heroCta("biggest-open-risk"), "See the Red Flags");
    assert.equal(heroCta("new-announcement"), "Make Your Call");
    assert.equal(heroCta("major-event", { scoreRose: true }), "See the Damage");
    assert.equal(heroCta("now-tracked", { studioOnly: true }), "Meet the Studio");
  });
});
