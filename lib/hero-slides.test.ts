import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildHeroSlides, heroStartIndex, isMajorEvent, type DecidedAward, type HeroEvent, type HeroFacts, type HeroGame, type HeroMove, type HeroStudio } from "./hero-slides";

const TODAY = "2026-10-24";

function studio(partial: Partial<HeroStudio> & Pick<HeroStudio, "slug" | "name">): HeroStudio {
  return { added: "2026-10-22", graded: 2, solidOrBetter: 1, ...partial };
}

function game(partial: Partial<HeroGame> & Pick<HeroGame, "slug" | "title">): HeroGame {
  return {
    studioSlug: "bungie",
    studioName: "Bungie",
    releaseDate: "2020-01-01",
    releaseWindow: "2020",
    platforms: ["Xbox"],
    cancelled: false,
    locked: true,
    flopRisk: 40,
    launchFlopRisk: 40,
    calledBand: "Solid",
    outcomeBand: "Solid",
    successScore: null,
    ...partial,
  };
}

function event(partial: Partial<HeroEvent> & Pick<HeroEvent, "id" | "type" | "headline">): HeroEvent {
  return {
    status: "confirmed",
    date: "2026-10-20",
    datePrecision: "day",
    summary: null,
    gameSlug: null,
    gameTitle: null,
    studioSlug: "bungie",
    studioName: "Bungie",
    releaseDate: null,
    releaseWindow: null,
    platforms: [],
    ...partial,
  };
}

function facts(partial: Partial<HeroFacts> = {}): HeroFacts {
  return { studios: [], games: [], moves: [], events: [], ...partial };
}

describe("hero slides", () => {
  it("opens on GTA VI, or the Watch List leader when GTA VI is absent", () => {
    assert.equal(heroStartIndex([]), 0);
    assert.equal(heroStartIndex([{ href: "/games/rainbow-six-mobile", type: "biggest-flop" }]), 0);
    assert.equal(
      heroStartIndex([
        { href: "/games/rainbow-six-mobile", type: "biggest-flop" },
        { href: "/games/grand-theft-auto-vi", type: "biggest-open-risk" },
      ]),
      1,
    );
    assert.equal(
      heroStartIndex([
        { href: "/games/rainbow-six-mobile", type: "biggest-flop" },
        { href: "/games/fable", type: "biggest-open-risk" },
      ]),
      1,
    );
  });

  it("collapses studios added the same day into one slate and puts it first", () => {
    const slides = buildHeroSlides(
      facts({
        studios: [
          studio({ slug: "bungie", name: "Bungie", added: "2026-10-22" }),
          studio({ slug: "bioware", name: "BioWare", added: "2026-10-22" }),
        ],
        games: [game({ slug: "open", title: "Open Game", locked: false, flopRisk: 10, outcomeBand: null, releaseDate: "2024-01-01" })],
      }),
      TODAY,
    );
    assert.equal(slides[0].type, "now-tracked");
    assert.equal(slides[0].title, "2 studios");
    assert.equal(slides[0].subject, "BioWare, Bungie");
    assert.match(slides[0].line, /Added October 22, 2026/);
    assert.match(slides[0].line, /2 of 4 graded games were Hit or Solid/);
    assert.equal(slides.filter((slide) => slide.type === "now-tracked").length, 1);
  });

  it("names a few studios when a same-day slate is long", () => {
    const studios = Array.from({ length: 24 }, (_, index) =>
      studio({ slug: `studio-${index}`, name: `Studio ${String(index).padStart(2, "0")}`, added: "2026-10-22" }),
    );
    const slides = buildHeroSlides(facts({ studios }), TODAY);
    const slide = slides.find((item) => item.type === "now-tracked");
    assert.ok(slide);
    assert.equal(slide.title, "24 studios");
    assert.equal(slide.marks.length, 24);
    assert.equal(slide.nameList, "Studio 00, Studio 01, Studio 02");
    assert.equal(slide.stat, "24/48");
    assert.equal(slide.subject.split(", ").length, 24);
  });

  it("keeps a single newly tracked studio as its own slide", () => {
    const slides = buildHeroSlides(facts({ studios: [studio({ slug: "bungie", name: "Bungie", graded: 8, solidOrBetter: 5 })] }), TODAY);
    assert.equal(slides[0].title, "Bungie");
    assert.equal(slides[0].marks.length, 1);
    assert.match(slides[0].line, /5 of 8 graded games were Hit or Solid/);
  });

  it("takes the two newest rare slides, then fills the regular list, and caps at five", () => {
    const slides = buildHeroSlides(
      facts({
        studios: [
          studio({ slug: "old", name: "Old Studio", added: "2026-10-18" }),
          studio({ slug: "newer", name: "Newer Studio", added: "2026-10-21" }),
        ],
        events: [event({ id: "layoffs", type: "layoffs", headline: "Studio cuts staff", date: "2026-10-23", summary: "A confirmed cut." })],
        games: [
          game({ slug: "shipped", title: "Shipped", releaseDate: "2026-10-23", locked: false, outcomeBand: null, launchFlopRisk: 26, flopRisk: 26 }),
          game({ slug: "risky", title: "Risky", releaseDate: "2024-01-01", locked: false, outcomeBand: null, flopRisk: 80 }),
          game({ slug: "safe", title: "Safe", releaseDate: "2024-01-01", locked: false, outcomeBand: null, flopRisk: 5 }),
          game({ slug: "miss", title: "Missed", calledBand: "Hit", outcomeBand: "Flop", flopRisk: 30 }),
          game({ slug: "called", title: "Called", successScore: 90, calledBand: "Hit", outcomeBand: "Hit" }),
        ],
        moves: [{ slug: "shipped", pointDelta: 6, changeNote: "The beta missed.", calledBand: "Solid", outcomeBand: null, flopRisk: 26 }],
      }),
      TODAY,
    );
    assert.equal(slides.length, 5);
    assert.deepEqual(slides.map((slide) => slide.type), ["major-event", "now-tracked", "new-release", "biggest-move", "biggest-open-risk"]);
    assert.equal(slides[1].subject, "Newer Studio");
  });

  it("skips a zero-point move and any move under five points", () => {
    const moves: HeroMove[] = [
      { slug: "flat", pointDelta: 0, changeNote: null, calledBand: "Solid", outcomeBand: "Flop", flopRisk: 38 },
      { slug: "small", pointDelta: 4, changeNote: "A small tick.", calledBand: "Solid", outcomeBand: null, flopRisk: 20 },
    ];
    const slides = buildHeroSlides(
      facts({
        games: [
          game({ slug: "flat", title: "Flat" }),
          game({ slug: "small", title: "Small", locked: false, outcomeBand: null }),
        ],
        moves,
      }),
      TODAY,
    );
    assert.equal(slides.some((slide) => slide.type === "biggest-move"), false);
  });

  it("picks the newest ship, the highest open risk, the largest band miss, and the safest open call", () => {
    const slides = buildHeroSlides(
      facts({
        games: [
          game({ slug: "older-ship", title: "Older Ship", releaseDate: "2026-10-01", locked: false, outcomeBand: null, launchFlopRisk: 10, flopRisk: 10 }),
          game({ slug: "new-ship", title: "New Ship", releaseDate: "2026-10-23", locked: false, outcomeBand: null, launchFlopRisk: 26, flopRisk: 26 }),
          game({ slug: "stale", title: "Stale Ship", releaseDate: "2026-09-01", locked: false, outcomeBand: null, launchFlopRisk: 90, flopRisk: 90 }),
          game({ slug: "future", title: "Future", releaseDate: "2026-11-19", locked: false, outcomeBand: null, flopRisk: 30 }),
          game({ slug: "edge", title: "Edge", calledBand: "Solid", outcomeBand: "Flop", flopRisk: 38 }),
          game({ slug: "anthem", title: "Anthem", calledBand: "Mixed", outcomeBand: "Flop", flopRisk: 58 }),
          game({ slug: "safe", title: "Echoes", locked: false, outcomeBand: null, flopRisk: 10, releaseDate: "2026-10-01" }),
        ],
      }),
      TODAY,
    );
    const byType = Object.fromEntries(slides.map((slide) => [slide.type, slide.subject]));
    assert.equal(byType["new-release"], "New Ship");
    assert.equal(byType["biggest-open-risk"], "Stale Ship");
    assert.equal(byType["biggest-flop"], "Edge");
    assert.equal(byType["safest-open-bet"], "Echoes");
    assert.match(slides.find((slide) => slide.type === "new-release")!.line, /We called it a .+ before launch/);
    assert.match(slides.find((slide) => slide.type === "biggest-flop")!.line, /Called Solid, locked Flop/);
  });

  it("keeps patches, reviews, unconfirmed claims, and non-lead departures off the hero", () => {
    const ignored = [
      event({ id: "patch", type: "patch", headline: "Day-one patch" }),
      event({ id: "review", type: "review", headline: "Metacritic 84" }),
      event({ id: "rumor", type: "layoffs", headline: "Rumored cuts", status: "unconfirmed" }),
      event({ id: "composer", type: "departure", headline: "Composer leaves the studio" }),
      event({ id: "month", type: "layoffs", headline: "Cuts sometime in October", date: "2026-10-01", datePrecision: "month" }),
      event({ id: "old", type: "delay", headline: "Old delay", date: "2026-01-02" }),
    ];
    for (const item of ignored) {
      if (item.id === "composer") assert.equal(isMajorEvent(item), false);
      const slides = buildHeroSlides(facts({ events: [item] }), TODAY);
      assert.equal(slides.some((slide) => slide.type === "major-event"), false, item.id);
    }
    const director = event({ id: "director", type: "departure", headline: "Creative director leaves" });
    assert.equal(isMajorEvent(director), true);
    const slides = buildHeroSlides(facts({ events: [director] }), TODAY);
    assert.equal(slides[0].type, "major-event");
    assert.equal(slides[0].kicker, "Director leaves");
  });

  it("announces only a reveal whose release is outside the next 90 days", () => {
    const soon = event({
      id: "soon",
      type: "reveal",
      headline: "Soon",
      date: "2026-10-01",
      gameSlug: "soon",
      gameTitle: "Soon Game",
      releaseDate: "2026-12-01",
    });
    const far = event({
      id: "far",
      type: "reveal",
      headline: "Far game announced",
      date: "2026-08-01",
      gameSlug: "far",
      gameTitle: "Far Game",
      releaseDate: "2027-02-23",
    });
    const shipped = event({
      id: "shipped",
      type: "reveal",
      headline: "Already out",
      date: "2026-09-01",
      gameSlug: "out",
      gameTitle: "Out Game",
      releaseDate: "2026-10-06",
    });
    const slides = buildHeroSlides(facts({ events: [soon, far, shipped] }), TODAY);
    const announcement = slides.find((slide) => slide.type === "new-announcement");
    assert.equal(announcement?.subject, "Far Game");
    assert.match(announcement!.line, /not inside the next 90 days/);
  });

  it("skips Called it when no locked match has a Success Score", () => {
    const slides = buildHeroSlides(
      facts({
        games: [
          game({ slug: "match", title: "Match", calledBand: "Hit", outcomeBand: "Hit", successScore: null }),
          game({ slug: "scored", title: "Scored", calledBand: "Hit", outcomeBand: "Hit", successScore: 70 }),
          game({ slug: "higher", title: "Higher", calledBand: "Solid", outcomeBand: "Solid", successScore: 88 }),
          game({ slug: "miss", title: "Miss", calledBand: "Hit", outcomeBand: "Flop", successScore: 99 }),
        ],
      }),
      TODAY,
    );
    assert.equal(slides.find((slide) => slide.type === "called-it")?.subject, "Higher");
    const blank = buildHeroSlides(
      facts({ games: [game({ slug: "match", title: "Match", calledBand: "Hit", outcomeBand: "Hit", successScore: null })] }),
      TODAY,
    );
    assert.equal(blank.some((slide) => slide.type === "called-it"), false);
  });

  it("runs a decided flop and a decided safe bet as separate rare slides for 14 days", () => {
    const decided = (category: DecidedAward["category"], slug: string, ended: string): DecidedAward => ({
      ended,
      label: "Q3 2026",
      category,
      hindsight: category === "biggest_flop",
      line: category === "biggest_flop" ? "Called Solid, locked Flop. Missed by 2." : "The call held. Locked Hit.",
      game: game({
        slug,
        title: slug,
        launchFlopRisk: category === "biggest_flop" ? 40 : 12,
        flopRisk: category === "biggest_flop" ? 40 : 12,
        calledBand: category === "biggest_flop" ? "Solid" : "Hit",
        outcomeBand: category === "biggest_flop" ? "Flop" : "Hit",
      }),
    });
    const slides = buildHeroSlides(
      facts({
        decidedAwards: [
          decided("biggest_flop", "quarter-flop", "2026-10-10"),
          decided("safest_bet", "quarter-safe", "2026-10-10"),
          decided("biggest_flop", "too-old", "2026-09-01"),
        ],
        games: [game({ slug: "grand-theft-auto-vi", title: "GTA VI", locked: false, outcomeBand: null, flopRisk: 30, releaseDate: "2026-11-19" })],
      }),
      TODAY,
    );
    const awards = slides.filter((slide) => slide.type === "award-flop" || slide.type === "award-safe");
    assert.deepEqual(
      awards.map((slide) => slide.kicker),
      ["Biggest Flop of Q3 2026", "Safest Bet of Q3 2026"],
    );
    assert.equal(new Set(awards.map((slide) => slide.id)).size, 2);
    assert.equal(slides.some((slide) => slide.subject === "too-old"), false);
    assert.equal(slides[heroStartIndex(slides)].href, "/games/grand-theft-auto-vi");
    assert.match(awards[0].line, /Hindsight/);
  });
});
