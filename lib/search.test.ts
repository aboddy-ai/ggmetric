import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { gameAnswer } from "./format";
import {
  datasetStructuredData,
  gameFaq,
  gameIsIndexable,
  gameStructuredData,
  gameTitle,
  studioStructuredData,
  studioTitle,
} from "./search";

const ORIGIN = "http://127.0.0.1:47281";

describe("search markup", () => {
  it("gives every Dataset a license (Google Search Console flags it otherwise)", () => {
    const graph = JSON.stringify(
      datasetStructuredData({
        origin: ORIGIN,
        name: "GGMetric rankings",
        description: "x",
        path: "/rankings",
        variables: ["Flop Risk"],
      }),
    );
    assert.match(
      graph,
      /"license":"http:\/\/127\.0\.0\.1:47281\/terms#content"/,
    );
  });

  it("writes game descriptions in plain words, not database speak", () => {
    const open = gameAnswer({
      asOf: "December 4, 2026",
      title: "Fable",
      band: "Mixed",
      flopRisk: 46,
      outcome: null,
      lockLabel: null,
      context: {
        studio: "Playground Games",
        year: "2027",
        genre: "Action RPG",
        platforms: ["Xbox Series X|S", "PC"],
        criticAvg: null,
        steamPositive: null,
      },
    });
    assert.equal(
      open,
      "Fable from Playground Games is a Mixed on GGMetric, Flop Risk 46/100 as of December 4, 2026. Lower is safer.",
    );
    assert.equal(open.includes("GGMetric rates"), false);
    assert.ok(open.length <= 155, open);
  });

  it("uses the answer-first game and studio titles", () => {
    assert.equal(
      gameTitle({ title: "Fable", scored: true, closed: false, outcome: null }),
      "Is Fable Going to Be Good? · GGMetric",
    );
    assert.equal(
      gameTitle({
        title: "Elden Ring",
        scored: true,
        closed: true,
        outcome: "Hit",
      }),
      "Did Elden Ring Flop? Graded Hit · GGMetric",
    );
    assert.equal(
      gameTitle({
        title: "GTA VI",
        scored: true,
        closed: false,
        outcome: null,
        released: true,
      }),
      "GTA VI: Reviews vs. Our Call · GGMetric",
    );
    assert.equal(
      gameTitle({
        title: "Gears of War",
        scored: false,
        closed: true,
        outcome: null,
      }),
      "Gears of War · GGMetric",
    );
    const long = gameTitle({
      title: "Monster Energy Supercross 25 - The Official Video Game",
      scored: true,
      closed: false,
      outcome: null,
      released: true,
    });
    assert.ok(long.length <= 65, long);
    assert.equal(
      studioTitle("Playground Games"),
      "Playground Games Track Record and Studio Health",
    );
  });

  it("indexes a game only with three signals, three highlights, and five sources", () => {
    assert.equal(
      gameIsIndexable({ signals: 8, highlights: 0, sources: 0 }),
      true,
    );
    assert.equal(
      gameIsIndexable({ signals: 0, highlights: 3, sources: 0 }),
      true,
    );
    assert.equal(
      gameIsIndexable({ signals: 0, highlights: 0, sources: 5 }),
      true,
    );
    assert.equal(
      gameIsIndexable({ signals: 2, highlights: 2, sources: 4 }),
      false,
    );
  });

  it("keeps a pre-launch score off Review, Rating, and Offer markup", () => {
    const data = gameStructuredData({
      origin: ORIGIN,
      title: "Fable",
      description:
        "As of October 25, 2026, GGMetric rates Fable a Mixed, with a Flop Risk of 45 out of 100, where lower is safer.",
      path: "/games/fable",
      platforms: ["Xbox Series X|S", "PC"],
      genre: "Action RPG",
      studioName: "Playground Games",
      studioPath: "/studios/playground-games",
      publisherName: "Xbox Game Studios",
      publisherPath: "/publishers/xbox-game-studios",
      releaseDate: "2027-02-23",
      today: "2026-10-25",
      flopRisk: 45,
      successScore: 80,
    });
    const text = JSON.stringify(data);
    assert.equal(text.includes('"Review"'), false);
    assert.equal(text.includes("AggregateRating"), false);
    assert.equal(text.includes('"Offer"'), false);
    assert.equal(text.includes("reviewRating"), false);
    assert.match(text, /GGMetric Flop Risk/);
    assert.match(text, /"value":45/);
    assert.equal(text.includes("datePublished"), false);
  });

  it("adds a Review only for a released game with a stored Success Score", () => {
    const open = gameStructuredData({
      origin: ORIGIN,
      title: "Elden Ring",
      description: "Stored flop risk only.",
      path: "/games/elden-ring",
      platforms: [],
      genre: null,
      studioName: "FromSoftware",
      studioPath: "/studios/fromsoftware",
      publisherName: null,
      publisherPath: null,
      releaseDate: "2022-02-25",
      today: "2026-10-25",
      flopRisk: 13,
      successScore: null,
    });
    assert.equal(JSON.stringify(open).includes('"Review"'), false);
    assert.match(JSON.stringify(open), /"datePublished":"2022-02-25"/);

    const graded = gameStructuredData({
      origin: ORIGIN,
      title: "Elden Ring",
      description: "Stored scores.",
      path: "/games/elden-ring",
      platforms: [],
      genre: null,
      studioName: "FromSoftware",
      studioPath: "/studios/fromsoftware",
      publisherName: null,
      publisherPath: null,
      releaseDate: "2022-02-25",
      today: "2026-10-25",
      flopRisk: 13,
      successScore: 71,
    });
    const text = JSON.stringify(graded);
    assert.match(text, /"@type":"Review"/);
    assert.match(text, /"ratingValue":71/);
    assert.match(text, /"bestRating":100/);
    assert.match(text, /"worstRating":0/);
    assert.equal(text.includes("reviewBody"), false);
    assert.equal(text.includes('"Offer"'), false);
  });

  it("omits a Studio Success Score that was not stored", () => {
    const data = studioStructuredData({
      origin: ORIGIN,
      name: "Playground Games",
      description: "No studio score is stored.",
      path: "/studios/playground-games",
      location: "Leamington Spa",
      founded: "2010-01-01",
      ownerName: "Xbox Game Studios",
      ownerPath: "/publishers/xbox-game-studios",
      successScore: null,
    });
    const text = JSON.stringify(data);
    assert.equal(text.includes("additionalProperty"), false);
    assert.match(text, /Playground Games/);
    assert.match(text, /Leamington Spa/);
  });
});

describe("game questions", () => {
  const base = {
    title: "Fable",
    answer: "As of today, GGMetric rates Fable a Mixed.",
    cancelled: false,
    cancelReason: null,
    flopRisk: 55,
    band: "Mixed",
    closed: false,
    outcome: null,
    topRisks: ["Dev Turmoil", "Veteran Exodus"],
    released: false,
    releaseLabel: null,
    releaseWindow: "2026",
    asOf: "December 2, 2026",
    studioName: "Playground Games",
    publisherName: "Xbox Game Studios",
    platforms: ["PC", "Xbox Series X|S"],
  };
  it("answers the search questions in plain words", () => {
    const faq = gameFaq(base);
    assert.equal(faq.length, 5);
    assert.match(
      faq[1].a,
      /Flop Risk of 55 out of 100, which points to a Mixed result/,
    );
    assert.match(faq[1].a, /Dev Turmoil and Veteran Exodus/);
    assert.match(faq[2].a, /window for Fable is 2026/);
    assert.match(faq[3].a, /^No\. As of December 2, 2026/);
  });
  it("says cancelled plainly", () => {
    const faq = gameFaq({
      ...base,
      cancelled: true,
      cancelReason: "BioWare closed.",
    });
    assert.equal(faq[2].a, "It won't. Fable was cancelled.");
    assert.match(faq[3].a, /^Yes\. BioWare closed\. /);
  });
});
