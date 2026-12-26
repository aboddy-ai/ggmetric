import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildHeroSlides,
  christmasSeason,
  giftPicks,
  heroStartIndex,
  isMajorEvent,
  serviceMonthSlide,
  type DecidedAward,
  type HeroEvent,
  type HeroFacts,
  type HeroGame,
  type HeroMove,
  type HeroStudio,
} from "./hero-slides";

const TODAY = "2026-10-24";

function studio(
  partial: Partial<HeroStudio> & Pick<HeroStudio, "slug" | "name">,
): HeroStudio {
  return { added: "2026-10-22", graded: 2, solidOrBetter: 1, ...partial };
}

function game(
  partial: Partial<HeroGame> & Pick<HeroGame, "slug" | "title">,
): HeroGame {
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
    calledPreLaunch: true,
    ...partial,
  };
}

function event(
  partial: Partial<HeroEvent> & Pick<HeroEvent, "id" | "type" | "headline">,
): HeroEvent {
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
  it("opens on the first slide; the order comes from the shuffle", () => {
    assert.equal(heroStartIndex([]), 0);
    assert.equal(
      heroStartIndex([
        { href: "/games/a", type: "biggest-flop" },
        { href: "/games/grand-theft-auto-vi", type: "biggest-open-risk" },
      ]),
      0,
    );
  });

  it("collapses studios added the same day into one slate and puts it first", () => {
    const slides = buildHeroSlides(
      facts({
        studios: [
          studio({ slug: "bungie", name: "Bungie", added: "2026-10-22" }),
          studio({ slug: "bioware", name: "BioWare", added: "2026-10-22" }),
        ],
        games: [
          game({
            slug: "open",
            title: "Open Game",
            locked: false,
            flopRisk: 10,
            outcomeBand: null,
            releaseDate: "2024-01-01",
          }),
        ],
      }),
      TODAY,
    );
    assert.equal(slides[0].type, "now-tracked");
    assert.equal(slides[0].title, "2 studios");
    assert.equal(slides[0].subject, "BioWare, Bungie");
    assert.match(slides[0].line, /Added October 22, 2026/);
    assert.match(slides[0].line, /2 of 4 graded games were Hit or Solid/);
    assert.equal(
      slides.filter((slide) => slide.type === "now-tracked").length,
      1,
    );
  });

  it("names a few studios when a same-day slate is long", () => {
    const studios = Array.from({ length: 24 }, (_, index) =>
      studio({
        slug: `studio-${index}`,
        name: `Studio ${String(index).padStart(2, "0")}`,
        added: "2026-10-22",
      }),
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
    const slides = buildHeroSlides(
      facts({
        studios: [
          studio({
            slug: "bungie",
            name: "Bungie",
            graded: 8,
            solidOrBetter: 5,
          }),
        ],
      }),
      TODAY,
    );
    assert.equal(slides[0].title, "Bungie");
    assert.equal(slides[0].marks.length, 1);
    assert.match(slides[0].line, /5 of 8 graded games were Hit or Solid/);
  });

  it("takes the two newest rare slides first, then a shuffled regular mix, capped at six", () => {
    const input = () =>
      facts({
        studios: [
          studio({ slug: "old", name: "Old Studio", added: "2026-10-18" }),
          studio({ slug: "newer", name: "Newer Studio", added: "2026-10-21" }),
        ],
        events: [
          event({
            id: "layoffs",
            type: "layoffs",
            headline: "Studio cuts staff",
            date: "2026-10-23",
            summary: "A confirmed cut.",
          }),
        ],
        games: [
          game({
            slug: "shipped",
            title: "Shipped",
            releaseDate: "2026-10-23",
            locked: false,
            outcomeBand: null,
            launchFlopRisk: 26,
            flopRisk: 26,
          }),
          game({
            slug: "risky",
            title: "Risky",
            releaseDate: "2024-01-01",
            locked: false,
            outcomeBand: null,
            flopRisk: 80,
          }),
          game({
            slug: "safe",
            title: "Safe",
            releaseDate: "2024-01-01",
            locked: false,
            outcomeBand: null,
            flopRisk: 5,
          }),
          game({
            slug: "miss",
            title: "Missed",
            calledBand: "Hit",
            outcomeBand: "Flop",
            flopRisk: 30,
          }),
          game({
            slug: "called",
            title: "Called",
            successScore: 90,
            calledBand: "Hit",
            outcomeBand: "Hit",
          }),
        ],
        moves: [
          {
            slug: "shipped",
            pointDelta: 6,
            changeNote: "The beta missed.",
            calledBand: "Solid",
            outcomeBand: null,
            flopRisk: 26,
          },
        ],
      });
    const slides = buildHeroSlides(input(), TODAY, { seed: 1 });
    assert.ok(slides.length <= 6);
    assert.deepEqual(
      slides.slice(0, 2).map((slide) => slide.type),
      ["major-event", "now-tracked"],
    );
    // Studios added across the week share one slide.
    assert.equal(slides[1].subject, "Newer Studio, Old Studio");
    // Same seed, same order; the regular slides are a shuffle, not a fixed list.
    assert.deepEqual(
      buildHeroSlides(input(), TODAY, { seed: 1 }).map((slide) => slide.id),
      slides.map((slide) => slide.id),
    );
    const orders = new Set(
      [1, 2, 3, 4, 5, 6, 7, 8].map((seed) =>
        buildHeroSlides(input(), TODAY, { seed })
          .slice(2)
          .map((slide) => slide.type)
          .join(),
      ),
    );
    assert.ok(orders.size > 1);
  });

  it("folds a week of studio adds into one slide with a card per studio", () => {
    const slides = buildHeroSlides(
      facts({
        studios: [
          studio({
            slug: "capcom",
            name: "Capcom",
            added: "2026-10-23",
            graded: 0,
            solidOrBetter: 0,
          }),
          studio({
            slug: "kap",
            name: "KAP Games",
            added: "2026-10-21",
            graded: 1,
            solidOrBetter: 1,
          }),
          studio({
            slug: "rebellion",
            name: "Rebellion",
            added: "2026-10-19",
            graded: 0,
            solidOrBetter: 0,
          }),
        ],
        games: [
          game({
            slug: "pragmata",
            title: "Pragmata",
            studioSlug: "capcom",
            studioName: "Capcom",
            releaseDate: "2027-04-01",
            locked: false,
            outcomeBand: null,
          }),
          game({
            slug: "old-capcom",
            title: "Old Capcom",
            studioSlug: "capcom",
            studioName: "Capcom",
            releaseDate: "2020-01-01",
          }),
          game({
            slug: "kap-one",
            title: "KAP One",
            studioSlug: "kap",
            studioName: "KAP Games",
            releaseDate: "2025-05-01",
          }),
        ],
      }),
      TODAY,
    );
    const tracked = slides.filter((slide) => slide.type === "now-tracked");
    assert.equal(tracked.length, 1);
    const slide = tracked[0];
    assert.equal(slide.title, "3 studios");
    assert.match(slide.line, /^Added this week\./);
    // One graded game isn't a headline: show games tracked instead of "1/1 Hit or Solid".
    assert.equal(slide.stat, "3");
    assert.equal(slide.statLabel, "Games tracked");
    // Cards: studios with a game, each showing its next release (else latest), linking to the studio.
    assert.deepEqual(
      slide.lineup.map((item) => [item.title, item.tag, item.href]),
      [
        ["Capcom", "Pragmata", "/studios/capcom"],
        ["KAP Games", "KAP One", "/studios/kap"],
      ],
    );
  });

  it("spotlights a lone new studio on its next game", () => {
    const slides = buildHeroSlides(
      facts({
        studios: [
          studio({
            slug: "capcom",
            name: "Capcom",
            graded: 0,
            solidOrBetter: 0,
          }),
        ],
        games: [
          game({
            slug: "pragmata",
            title: "Pragmata",
            studioSlug: "capcom",
            studioName: "Capcom",
            releaseDate: "2027-04-01",
            releaseWindow: "April 2027",
            locked: false,
            outcomeBand: null,
          }),
        ],
      }),
      TODAY,
    );
    assert.equal(slides[0].title, "Capcom");
    assert.equal(slides[0].artSlug, "pragmata");
    assert.match(slides[0].line, /Next up: Pragmata \(April 2027\)\./);
  });

  it("skips a zero-point move and any move under five points", () => {
    const moves: HeroMove[] = [
      {
        slug: "flat",
        pointDelta: 0,
        changeNote: null,
        calledBand: "Solid",
        outcomeBand: "Flop",
        flopRisk: 38,
      },
      {
        slug: "small",
        pointDelta: 4,
        changeNote: "A small tick.",
        calledBand: "Solid",
        outcomeBand: null,
        flopRisk: 20,
      },
    ];
    const slides = buildHeroSlides(
      facts({
        games: [
          game({ slug: "flat", title: "Flat" }),
          game({
            slug: "small",
            title: "Small",
            locked: false,
            outcomeBand: null,
          }),
        ],
        moves,
      }),
      TODAY,
    );
    assert.equal(
      slides.some((slide) => slide.type === "biggest-move"),
      false,
    );
  });

  it("picks the newest ship, the highest open risk, the largest band miss, and the safest open call", () => {
    const slides = buildHeroSlides(
      facts({
        games: [
          game({
            slug: "older-ship",
            title: "Older Ship",
            releaseDate: "2026-10-01",
            locked: false,
            outcomeBand: null,
            launchFlopRisk: 10,
            flopRisk: 10,
          }),
          game({
            slug: "new-ship",
            title: "New Ship",
            releaseDate: "2026-10-23",
            locked: false,
            outcomeBand: null,
            launchFlopRisk: 26,
            flopRisk: 26,
          }),
          game({
            slug: "stale",
            title: "Stale Ship",
            releaseDate: "2026-09-01",
            locked: false,
            outcomeBand: null,
            launchFlopRisk: 90,
            flopRisk: 90,
          }),
          game({
            slug: "future",
            title: "Future",
            releaseDate: "2026-11-19",
            locked: false,
            outcomeBand: null,
            flopRisk: 30,
          }),
          game({
            slug: "edge",
            title: "Edge",
            calledBand: "Solid",
            outcomeBand: "Flop",
            flopRisk: 38,
            releaseDate: "2026-03-01",
          }),
          game({
            slug: "anthem",
            title: "Anthem",
            calledBand: "Mixed",
            outcomeBand: "Flop",
            flopRisk: 58,
            releaseDate: "2026-03-01",
          }),
          game({
            slug: "ancient",
            title: "Ancient Miss",
            calledBand: "Hit",
            outcomeBand: "Flop",
            flopRisk: 10,
            releaseDate: "2025-01-01",
          }),
          game({
            slug: "safe",
            title: "Echoes",
            locked: false,
            outcomeBand: null,
            flopRisk: 10,
            releaseDate: "2026-10-01",
          }),
        ],
      }),
      TODAY,
    );
    const byType = Object.fromEntries(
      slides.map((slide) => [slide.type, slide.subject]),
    );
    assert.equal(byType["new-release"], "New Ship");
    assert.equal(byType["biggest-open-risk"], "Stale Ship");
    assert.equal(byType["biggest-flop"], "Edge");
    assert.equal(byType["safest-open-bet"], "Echoes");
    assert.match(
      slides.find((slide) => slide.type === "new-release")!.line,
      /We called it a .+ before launch/,
    );
    assert.match(
      slides.find((slide) => slide.type === "biggest-flop")!.line,
      /Called Solid, locked Flop/,
    );
  });

  it("keeps patches, reviews, unconfirmed claims, and non-lead departures off the hero", () => {
    const ignored = [
      event({ id: "patch", type: "patch", headline: "Day-one patch" }),
      event({ id: "review", type: "review", headline: "Metacritic 84" }),
      event({
        id: "rumor",
        type: "layoffs",
        headline: "Rumored cuts",
        status: "unconfirmed",
      }),
      event({
        id: "composer",
        type: "departure",
        headline: "Composer leaves the studio",
      }),
      event({
        id: "month",
        type: "layoffs",
        headline: "Cuts sometime in October",
        date: "2026-10-01",
        datePrecision: "month",
      }),
      event({
        id: "old",
        type: "delay",
        headline: "Old delay",
        date: "2026-01-02",
      }),
    ];
    for (const item of ignored) {
      if (item.id === "composer") assert.equal(isMajorEvent(item), false);
      const slides = buildHeroSlides(facts({ events: [item] }), TODAY);
      assert.equal(
        slides.some((slide) => slide.type === "major-event"),
        false,
        item.id,
      );
    }
    const director = event({
      id: "director",
      type: "departure",
      headline: "Creative director leaves",
    });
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
    const slides = buildHeroSlides(
      facts({ events: [soon, far, shipped] }),
      TODAY,
    );
    const announcement = slides.find(
      (slide) => slide.type === "new-announcement",
    );
    assert.equal(announcement?.subject, "Far Game");
    assert.match(announcement!.line, /not inside the next 90 days/);
  });

  it("skips Called it when no locked match has a Success Score", () => {
    const slides = buildHeroSlides(
      facts({
        games: [
          game({
            slug: "match",
            title: "Match",
            calledBand: "Hit",
            outcomeBand: "Hit",
            successScore: null,
            releaseDate: "2026-04-01",
          }),
          game({
            slug: "scored",
            title: "Scored",
            calledBand: "Hit",
            outcomeBand: "Hit",
            successScore: 70,
            releaseDate: "2026-04-01",
          }),
          game({
            slug: "higher",
            title: "Higher",
            calledBand: "Solid",
            outcomeBand: "Solid",
            successScore: 88,
            releaseDate: "2026-04-01",
          }),
          game({
            slug: "stale",
            title: "Stale Destiny DLC",
            calledBand: "Solid",
            outcomeBand: "Solid",
            successScore: 99,
            releaseDate: "2025-06-01",
          }),
          game({
            slug: "miss",
            title: "Miss",
            calledBand: "Hit",
            outcomeBand: "Flop",
            successScore: 99,
            releaseDate: "2026-04-01",
          }),
        ],
      }),
      TODAY,
    );
    assert.equal(
      slides.find((slide) => slide.type === "called-it")?.subject,
      "Higher",
    );
    const blank = buildHeroSlides(
      facts({
        games: [
          game({
            slug: "match",
            title: "Match",
            calledBand: "Hit",
            outcomeBand: "Hit",
            successScore: null,
          }),
        ],
      }),
      TODAY,
    );
    assert.equal(
      blank.some((slide) => slide.type === "called-it"),
      false,
    );
  });

  it("runs a decided worst game and best game as separate rare slides for 14 days", () => {
    const decided = (
      category: DecidedAward["category"],
      slug: string,
      ended: string,
    ): DecidedAward => ({
      kind: "season",
      ended,
      label: "Q3 2026",
      category,
      hindsight: category === "biggest_flop",
      line:
        category === "biggest_flop"
          ? "Called Solid, locked Flop. Missed by 2."
          : "The call held. Locked Hit.",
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
          // A quarter's awards run on its last day only.
          decided("biggest_flop", "quarter-flop", TODAY),
          decided("safest_bet", "quarter-safe", TODAY),
          decided("biggest_flop", "too-old", "2026-10-23"),
        ],
        games: [
          game({
            slug: "grand-theft-auto-vi",
            title: "GTA VI",
            locked: false,
            outcomeBand: null,
            flopRisk: 30,
            releaseDate: "2026-11-19",
          }),
        ],
      }),
      TODAY,
    );
    const awards = slides.filter(
      (slide) => slide.type === "award-flop" || slide.type === "award-safe",
    );
    assert.deepEqual(
      awards.map((slide) => slide.kicker),
      ["Worst Game of Q3 2026", "Best Game of Q3 2026"],
    );
    assert.equal(new Set(awards.map((slide) => slide.id)).size, 2);
    assert.equal(
      slides.some((slide) => slide.subject === "too-old"),
      false,
    );
    assert.equal(slides[heroStartIndex(slides)].type, "award-flop");
    assert.match(awards[0].line, /Called Solid/);
  });

  it("leaves out score moves older than a month", () => {
    const slides = buildHeroSlides(
      facts({
        games: [
          game({
            slug: "old-move",
            title: "Old Move",
            locked: false,
            outcomeBand: null,
          }),
        ],
        moves: [
          {
            slug: "old-move",
            date: "2026-08-01",
            pointDelta: 12,
            changeNote: null,
            calledBand: "Solid",
            outcomeBand: null,
            flopRisk: 52,
          },
        ],
      }),
      TODAY,
    );
    assert.equal(
      slides.some((slide) => slide.type === "biggest-move"),
      false,
    );
  });

  it("shows a service's month as four ranked games with a link to the full list", () => {
    const item = (title: string, flopRisk: number) => ({
      slug: title.toLowerCase(),
      title,
      poster: null,
      flopRisk,
      band: "Solid",
      tag: "Day One",
    });
    const slide = serviceMonthSlide({
      service: "Game Pass",
      month: "2026-12",
      total: 9,
      dayOne: ["Alpha", "Beta", "Gamma"],
      items: [
        item("Alpha", 12),
        item("Beta", 20),
        item("Gamma", 31),
        item("Delta", 40),
        item("Echo", 55),
      ],
    })!;
    assert.equal(slide.title, "Game Pass in December");
    assert.equal(slide.href, "/game-pass");
    assert.equal(slide.cta, "See All Game Pass Games");
    assert.equal(slide.lineup.length, 4);
    assert.match(slide.line, /9 games join in December/);
    assert.match(slide.line, /Day One: Alpha, Beta\./);
    assert.equal(
      serviceMonthSlide({
        service: "PS Plus",
        month: "2026-12",
        total: 2,
        dayOne: [],
        items: [item("A", 1), item("B", 2)],
      }),
      null,
    );
  });

  it("puts the calendar's next launches and a countdown for a game inside 90 days on the hero", () => {
    const upcoming = (slug: string, releaseDate: string, flopRisk: number) =>
      game({
        slug,
        title: slug,
        releaseDate,
        locked: false,
        outcomeBand: null,
        flopRisk,
        calledBand: null,
      });
    const slides = buildHeroSlides(
      facts({
        games: [
          upcoming("fable", "2027-01-15", 44),
          upcoming("soon", "2026-11-01", 20),
          upcoming("later", "2026-11-20", 35),
          upcoming("far", "2027-06-01", 30),
        ],
      }),
      TODAY,
      { seed: 3 },
    );
    const coming = slides.find((slide) => slide.type === "coming-up");
    assert.deepEqual(
      coming?.lineup.map((item) => item.title),
      ["soon", "later"],
    );
    assert.equal(coming?.href, "/calendar");
    const count = slides.find((slide) => slide.type === "countdown");
    assert.ok(count);
    assert.notEqual(count!.subject, "far");
    assert.match(count!.kicker, /^Launches in \d+ days$/);
    assert.match(count!.href ?? "", /#call-story$/);
  });

  it("runs a Christmas gift card from Nov 20 to Dec 25 with recent safe picks", () => {
    const out = (
      slug: string,
      releaseDate: string,
      flopRisk: number,
      outcomeBand: string | null = null,
    ) =>
      game({
        slug,
        title: slug,
        releaseDate,
        locked: outcomeBand != null,
        outcomeBand,
        flopRisk,
        launchFlopRisk: flopRisk,
        calledBand: null,
      });
    const games = [
      out("hit", "2026-09-10", 30, "Hit"),
      out("safe", "2026-11-19", 18),
      out("solid", "2026-10-23", 26),
      out("risky", "2026-11-01", 70),
      out("dud", "2026-10-01", 20, "Flop"),
      out("old", "2025-11-01", 10),
    ];
    assert.equal(christmasSeason("2026-12-03"), true);
    assert.equal(christmasSeason("2026-12-26"), false);
    assert.deepEqual(
      giftPicks(games, "2026-12-03").map((item) => item.slug),
      ["hit", "safe", "solid"],
    );
    const slides = buildHeroSlides(facts({ games }), "2026-12-03", { seed: 1 });
    assert.equal(slides[0].type, "holiday-gift");
    assert.equal(slides[0].theme, "christmas");
    assert.equal(slides[0].title, "The Perfect Gift for Your Gamer");
    assert.match(slides[0].line, /probably already bought it/);
    assert.equal(
      buildHeroSlides(facts({ games }), "2026-07-01").some(
        (slide) => slide.type === "holiday-gift",
      ),
      false,
    );
  });

  it("celebrates Grade Day for a game graded in the last three days", () => {
    const graded = game({
      slug: "wolverine",
      title: "Wolverine",
      calledBand: "Solid",
      outcomeBand: "Hit",
      successScore: 84,
      releaseDate: "2026-07-26",
      gradedAt: "2026-10-23",
    });
    const slides = buildHeroSlides(facts({ games: [graded] }), TODAY);
    const party = slides.find((slide) => slide.type === "grade-day");
    assert.equal(party?.theme, "celebration");
    assert.equal(party?.secondary, "Hit");
    assert.match(
      party!.line,
      /We called it Solid before launch; it landed Hit/,
    );
    const due = game({
      slug: "due",
      title: "Due Today",
      locked: false,
      outcomeBand: null,
      releaseDate: "2026-07-26",
      gradedAt: null,
    });
    assert.equal(
      buildHeroSlides(facts({ games: [due] }), "2026-10-25").find(
        (slide) => slide.type === "grade-day",
      )?.kicker,
      "Grade Day is today",
    );
  });

  it("never gives Grade Day, Called It or Biggest Flop to a game we didn't call before launch", () => {
    // Choplifter HD: a 2012 game locked today for studio history, no prediction on file.
    const backCatalog = game({
      slug: "choplifter-hd",
      title: "Choplifter HD",
      calledBand: null,
      outcomeBand: "Solid",
      successScore: 66,
      releaseDate: "2012-01-10",
      gradedAt: "2026-10-24",
      calledPreLaunch: false,
    });
    // Called after release, then locked: still not a pre-launch call.
    const lateCall = game({
      slug: "late-call",
      title: "Late Call",
      calledBand: "Hit",
      outcomeBand: "Mixed",
      successScore: 45,
      releaseDate: "2026-07-26",
      gradedAt: "2026-10-24",
      calledPreLaunch: false,
    });
    // Called before launch but graded long after its 90-day run.
    const offSchedule = game({
      slug: "off-schedule",
      title: "Off Schedule",
      outcomeBand: "Solid",
      successScore: 70,
      releaseDate: "2026-03-01",
      gradedAt: "2026-10-24",
    });
    const slides = buildHeroSlides(
      facts({ games: [backCatalog, lateCall, offSchedule] }),
      TODAY,
    );
    assert.equal(
      slides.some((slide) => slide.type === "grade-day"),
      false,
    );
    for (const slug of ["choplifter-hd", "late-call"]) {
      assert.equal(
        slides.some(
          (slide) =>
            ["grade-day", "called-it", "biggest-flop"].includes(slide.type) &&
            slide.href?.includes(slug),
        ),
        false,
      );
    }
    const dueUncalled = game({
      slug: "due-uncalled",
      title: "Due Uncalled",
      locked: false,
      outcomeBand: null,
      releaseDate: "2026-07-26",
      gradedAt: null,
      calledPreLaunch: false,
    });
    assert.equal(
      buildHeroSlides(facts({ games: [dueUncalled] }), "2026-10-25").some(
        (slide) => slide.type === "grade-day",
      ),
      false,
    );
  });

  it("shows Us vs. the Crowd only when readers disagree with our call", () => {
    const open = game({
      slug: "open",
      title: "Open Game",
      locked: false,
      outcomeBand: null,
      flopRisk: 50,
      calledBand: "Mixed",
      releaseDate: "2027-05-01",
    });
    const split = buildHeroSlides(facts({ games: [open] }), TODAY, {
      crowd: [{ slug: "open", votes: 12, crowd: "Hit" }],
    });
    const slide = split.find((item) => item.type === "crowd-split");
    assert.equal(slide?.secondary, "Hit");
    assert.match(slide!.line, /12 readers say Hit/);
    const agree = buildHeroSlides(facts({ games: [open] }), TODAY, {
      crowd: [{ slug: "open", votes: 12, crowd: "Mixed" }],
    });
    assert.equal(
      agree.some((item) => item.type === "crowd-split"),
      false,
    );
  });
});

it("a live store sale leads the hero after Christmas", () => {
  const slides = buildHeroSlides(facts(), "2026-12-28");
  // Five sales are live, so they share one slide: a column per store, each with the store link and our article.
  const sales = slides.filter((slide) => slide.type === "store-sales");
  assert.equal(sales.length, 1);
  assert.equal(slides.filter((slide) => slide.type === "store-sale").length, 0);
  const panels = sales[0].sales!;
  assert.equal(panels.length, 5);
  assert.ok(
    panels.every(
      (panel) => panel.href.startsWith("/go/sale/") && panel.article && panel.ends,
    ),
  );
  assert.equal(
    slides.some((slide) => slide.theme === "christmas"),
    false,
  );
});

it("no store sale slide while the holiday banner is up", () => {
  assert.equal(
    buildHeroSlides(facts(), "2026-12-20").some(
      (slide) => slide.type === "store-sale" || slide.type === "store-sales",
    ),
    false,
  );
});
