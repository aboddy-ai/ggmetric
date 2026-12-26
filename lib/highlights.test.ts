import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  calendarAnnouncements,
  highlightBelongsToStudio,
  highlightKind,
  highlightSentence,
  isUpcomingLaunch,
  selectHighlights,
} from "./highlights";
import type { HeroEvent } from "./hero-slides";

function event(partial: Partial<HeroEvent> & Pick<HeroEvent, "id" | "type" | "headline">): HeroEvent {
  return {
    status: "confirmed",
    date: "2024-01-01",
    datePrecision: "year",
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

describe("highlight kind", () => {
  it("keeps the major kinds and leaves routine notes off", () => {
    assert.equal(highlightKind(event({ id: "1", type: "layoffs", headline: "Staff cut" })), "layoffs");
    assert.equal(highlightKind(event({ id: "2", type: "delay", headline: "Slips a year" })), "delay");
    assert.equal(highlightKind(event({ id: "3", type: "restart", headline: "Rebooted" })), "restart");
    assert.equal(highlightKind(event({ id: "4", type: "acquisition", headline: "Studio bought" })), "acquisition");
    assert.equal(highlightKind(event({ id: "5", type: "sale", headline: "Studio sold" })), "sale");
    assert.equal(highlightKind(event({ id: "6", type: "shutdown", headline: "Servers shut off" })), "closure");
    assert.equal(highlightKind(event({ id: "7", type: "launch", headline: "Game releases" })), "launch");
    assert.equal(highlightKind(event({ id: "8", type: "note", headline: "A routine production note" })), null);
    assert.equal(highlightKind(event({ id: "9", type: "review", headline: "Metacritic lands" })), null);
    assert.equal(highlightKind(event({ id: "10", type: "baseline", headline: "Earlier release" })), null);
    assert.equal(highlightKind(event({ id: "11", type: "layoffs", headline: "Cut", status: "unconfirmed" })), null);
  });

  it("counts a departure only when a director or creative lead leaves", () => {
    assert.equal(
      highlightKind(event({ id: "d1", type: "departure", headline: "Veilguard director leaves" })),
      "lead",
    );
    assert.equal(
      highlightKind(event({ id: "d2", type: "departure", headline: "The creative lead steps down" })),
      "lead",
    );
    assert.equal(
      highlightKind(event({ id: "d3", type: "departure", headline: "A founder retires" })),
      null,
    );
  });

  it("treats a live-service pivot as its own kind and keeps a launch as a launch", () => {
    assert.equal(
      highlightKind(event({ id: "p1", type: "restructure", headline: "The project pivots to a live service" })),
      "pivot",
    );
    assert.equal(
      highlightKind(
        event({
          id: "p2",
          type: "launch",
          headline: "The game releases",
          summary: "It shipped as a live-service pivot.",
        }),
      ),
      "launch",
    );
  });
});

describe("highlight sentence", () => {
  it("uses one plain sentence and leaves case-file asides out", () => {
    const summary =
      "Development 2017–Feb 23, 2027. The case file marks development start years as approximate. The case file marks this Upcoming. It has not released, so the outcome stays open.";
    assert.equal(highlightSentence("Fable releases", summary), "Fable releases");
    assert.equal(
      highlightSentence("The case file marks this Upcoming.", "Led by Ralph Fulton. The case file marks development start years as approximate."),
      "Led by Ralph Fulton.",
    );
  });
});

describe("highlight cards", () => {
  it("orders newest first and links a game event to the game", () => {
    const cards = selectHighlights([
      event({
        id: "old",
        type: "layoffs",
        headline: "Earlier cut",
        date: "2020-06-01",
        datePrecision: "day",
      }),
      event({
        id: "game",
        type: "launch",
        headline: "Ships",
        summary: "The game ships.",
        date: "2026-10-02",
        datePrecision: "day",
        gameSlug: "ghost-of-yotei",
        gameTitle: "Ghost of Yōtei",
        studioSlug: "sucker-punch",
        studioName: "Sucker Punch",
      }),
      event({
        id: "year",
        type: "delay",
        headline: "Moved to next year",
        date: "2026-01-01",
        datePrecision: "year",
        studioName: "Playground Games",
      }),
    ]);
    assert.deepEqual(
      cards.map((card) => card.id),
      ["game", "year", "old"],
    );
    assert.equal(cards[0].href, "/games/ghost-of-yotei");
    assert.equal(cards[0].name, "Ghost of Yōtei");
    assert.equal(cards[0].summary, "Ships");
    assert.equal(cards[0].dateLabel, "October 2, 2026");
    assert.equal(cards[1].href, "/studios/bungie");
    assert.equal(cards[1].dateLabel, "2026");
    assert.equal(cards[1].name, "Playground Games");
  });

  it("leaves a future launch off the feed", () => {
    const today = "2026-10-26";
    assert.equal(
      isUpcomingLaunch({ type: "launch", date: "2027-02-23" }, today),
      true,
    );
    assert.equal(isUpcomingLaunch({ type: "delay", date: "2027-02-23" }, today), false);
    const cards = selectHighlights(
      [
        event({
          id: "fable",
          type: "launch",
          headline: "Fable releases",
          date: "2027-02-23",
          datePrecision: "day",
          gameSlug: "fable",
          gameTitle: "Fable",
        }),
        event({
          id: "shipped",
          type: "launch",
          headline: "Forza Horizon 6 releases",
          date: "2026-05-19",
          datePrecision: "day",
          gameSlug: "forza-horizon-6",
          gameTitle: "Forza Horizon 6",
        }),
      ],
      today,
    );
    assert.deepEqual(
      cards.map((card) => card.id),
      ["shipped"],
    );
  });
});

describe("calendar announcements", () => {
  it("keeps the release day free of a second launch line and collapses repeats", () => {
    const releases = [{ slug: "mw4", title: "Call of Duty: Modern Warfare 4", date: "2026-10-23" }];
    const items = calendarAnnouncements(
      [
        event({
          id: "delay-day",
          type: "delay",
          headline: "Fable delayed to February 2027",
          date: "2026-10-21",
          datePrecision: "day",
          gameSlug: "fable",
          gameTitle: "Fable",
          studioSlug: "playground",
          studioName: "Playground Games",
        }),
        event({
          id: "delay-copy",
          type: "delay",
          headline: "Fable delayed again in another headline",
          date: "2026-10-21",
          datePrecision: "day",
          gameSlug: "fable",
          gameTitle: "Fable",
          studioSlug: "playground",
          studioName: "Playground Games",
        }),
        event({
          id: "delay-year",
          type: "delay",
          headline: "Moved to next year",
          date: "2026-01-01",
          datePrecision: "year",
        }),
        event({
          id: "review",
          type: "review",
          headline: "Metacritic 87",
          date: "2026-10-06",
          datePrecision: "day",
          gameSlug: "gears-of-war-e-day",
          gameTitle: "Gears of War: E-Day",
        }),
        event({
          id: "patch",
          type: "patch",
          headline: "Patch notes",
          date: "2026-10-23",
          datePrecision: "day",
          gameSlug: "mw4",
          gameTitle: "Call of Duty: Modern Warfare 4",
        }),
        event({
          id: "showcase",
          type: "reveal",
          headline: "Fable gets a new release date at Summer Game Fest",
          date: "2026-10-20",
          datePrecision: "day",
          gameSlug: "fable",
          gameTitle: "Fable",
        }),
        event({
          id: "date-news",
          type: "reveal",
          headline: "Modern Warfare 4 announced",
          date: "2026-05-28",
          datePrecision: "day",
          studioSlug: "infinity-ward",
          studioName: "Infinity Ward",
        }),
        event({
          id: "reveal",
          type: "reveal",
          headline: "Launch trailer",
          date: "2026-10-21",
          datePrecision: "day",
          gameSlug: "gta-6",
          gameTitle: "Grand Theft Auto VI",
        }),
        event({
          id: "launch-same-day",
          type: "launch",
          headline: "Call of Duty: Modern Warfare 4 releases",
          date: "2026-10-23",
          datePrecision: "day",
          gameSlug: "mw4",
          gameTitle: "Call of Duty: Modern Warfare 4",
          releaseDate: "2026-10-23",
        }),
        event({
          id: "launch-same-day-news",
          type: "launch",
          headline: "Modern Warfare 4 officially launches worldwide",
          date: "2026-10-23",
          datePrecision: "day",
          gameSlug: "mw4",
          gameTitle: "Call of Duty: Modern Warfare 4",
          releaseDate: "2026-10-23",
        }),
        event({
          id: "launch-news",
          type: "launch",
          headline: "Multiplayer launches without open matchmaking",
          date: "2026-10-22",
          datePrecision: "day",
          gameSlug: "mw4",
          gameTitle: "Call of Duty: Modern Warfare 4",
          releaseDate: "2026-10-23",
        }),
        event({
          id: "launch-news-copy",
          type: "launch",
          headline: "Another outlet says multiplayer launches",
          date: "2026-10-22",
          datePrecision: "day",
          gameSlug: "mw4",
          gameTitle: "Call of Duty: Modern Warfare 4",
          releaseDate: "2026-10-23",
        }),
      ],
      releases,
    );
    assert.deepEqual(
      items.map((item) => [item.date, item.label, item.name]),
      [
        ["2026-05-28", "Date", "Infinity Ward"],
        ["2026-10-20", "Showcase", "Fable"],
        ["2026-10-21", "Delay", "Fable"],
        ["2026-10-21", "Reveal", "Grand Theft Auto VI"],
        ["2026-10-22", "Launch", "Call of Duty: Modern Warfare 4"],
      ],
    );
    assert.equal(items.filter((item) => item.date === "2026-10-23").length, 0);
    assert.equal(items.find((item) => item.label === "Delay")?.href, "/games/fable");
  });
});

describe("highlight studio filter", () => {
  const rockstarGame = {
    game_slug: "gta-vi",
    game_studio_slug: "rockstar",
    event_studio_slug: "rockstar",
  };
  const otherGame = {
    game_slug: "fable",
    game_studio_slug: "playground",
    event_studio_slug: "rockstar",
  };
  const studioOnly = {
    game_slug: null,
    game_studio_slug: null,
    event_studio_slug: "rockstar",
  };

  it("keeps a studio's games and its own studio notes", () => {
    assert.equal(highlightBelongsToStudio(rockstarGame, "rockstar"), true);
    assert.equal(highlightBelongsToStudio(studioOnly, "rockstar"), true);
    assert.equal(highlightBelongsToStudio(otherGame, "rockstar"), false);
  });

  it("hides that studio's notes when another studio is selected", () => {
    assert.equal(highlightBelongsToStudio(studioOnly, "playground"), false);
    assert.equal(highlightBelongsToStudio(otherGame, "playground"), true);
  });

  it("shows the full list when the studio is cleared", () => {
    assert.equal(highlightBelongsToStudio(otherGame, "all"), true);
    assert.equal(highlightBelongsToStudio(studioOnly, ""), true);
  });
});

describe("controversies", () => {
  it("make the highlights band", () => {
    const cards = selectHighlights(
      [event({ id: "c1", type: "controversy", headline: "Studio faces backlash over AI voice acting" })],
      "2026-12-26",
    );
    assert.equal(cards[0]?.kind, "controversy");
    assert.equal(cards[0]?.label, "Controversy");
  });
});
