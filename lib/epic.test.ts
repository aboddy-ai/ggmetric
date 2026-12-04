import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { matchTitle } from "../ingest/epic";
import { buildEpicBoard, epicStoreUrl, epicVerdict, parseEpicFeed, type EpicRow } from "./epic";
import { epicSlide } from "./hero-slides";

// Trimmed from Epic's real feed on Dec 4, 2026.
const FEED = {
  data: {
    Catalog: {
      searchStore: {
        elements: [
          {
            title: "Strange Antiquities",
            id: "72bd05148adb4e2cacb8b2efaa4c0297",
            offerType: "BASE_GAME",
            productSlug: null,
            urlSlug: "e87a7fa33e704dedb97a9927f0750857",
            offerMappings: [{ pageSlug: "strange-antiquities-e37660", pageType: "productHome" }],
            catalogNs: { mappings: [{ pageSlug: "strange-antiquities-e37660", pageType: "productHome" }] },
            keyImages: [
              { type: "OfferImageWide", url: "https://cdn1.epicgames.com/wide.png" },
              { type: "OfferImageTall", url: "https://cdn1.epicgames.com/tall.png" },
            ],
            price: { totalPrice: { originalPrice: 1799, discountPrice: 0 } },
            promotions: {
              promotionalOffers: [
                { promotionalOffers: [{ startDate: "2026-12-03T16:00:00.000Z", endDate: "2026-12-10T16:00:00.000Z", discountSetting: { discountType: "PERCENTAGE", discountPercentage: 0 } }] },
              ],
              upcomingPromotionalOffers: [],
            },
          },
          {
            title: "Mystery Game 1 - Holiday Sale 2026",
            id: "mystery1",
            offerType: "OTHERS",
            offerMappings: [],
            keyImages: [{ type: "VaultClosed", url: "https://cdn1.epicgames.com/vault.png" }],
            price: { totalPrice: { originalPrice: 0 } },
            promotions: {
              promotionalOffers: [],
              upcomingPromotionalOffers: [
                { promotionalOffers: [{ startDate: "2026-12-10T16:00:00.000Z", endDate: "2026-12-17T16:00:00.000Z", discountSetting: { discountPercentage: 0 } }] },
              ],
            },
          },
          {
            title: "Ghostrunner 2",
            id: "gr2",
            offerType: "BASE_GAME",
            offerMappings: [{ pageSlug: "ghostrunner-2", pageType: "productHome" }],
            price: { totalPrice: { originalPrice: 3999 } },
            promotions: {
              promotionalOffers: [],
              upcomingPromotionalOffers: [
                { promotionalOffers: [{ startDate: "2026-12-10T17:00:00.000Z", endDate: "2027-01-07T23:59:00.000Z", discountSetting: { discountPercentage: 20 } }] },
              ],
            },
          },
          { title: "Them's Fightin' Herds", id: "tfh", offerMappings: [{ pageSlug: "thems-fightin-herds", pageType: "productHome" }], promotions: null },
        ],
      },
    },
  },
};

describe("Epic free games", () => {
  it("keeps only 100%-off giveaways, current and upcoming, and flags mystery games", () => {
    const promos = parseEpicFeed(FEED);
    assert.deepEqual(
      promos.map((promo) => [promo.title, promo.pageSlug, promo.mystery, promo.originalCents]),
      [
        ["Strange Antiquities", "strange-antiquities-e37660", false, 1799],
        ["Mystery Game 1 - Holiday Sale 2026", null, true, 0],
      ],
    );
    assert.equal(promos[0].image, "https://cdn1.epicgames.com/tall.png");
    assert.equal(promos[1].image, "https://cdn1.epicgames.com/vault.png");
    assert.deepEqual(parseEpicFeed({}), []);
  });

  it("links to Epic's store page with UTM tags", () => {
    const url = new URL(epicStoreUrl("strange-antiquities-e37660"));
    assert.equal(url.origin + url.pathname, "https://store.epicgames.com/en-US/p/strange-antiquities-e37660");
    assert.equal(url.searchParams.get("utm_source"), "ggmetric");
    assert.equal(url.searchParams.get("utm_campaign"), "epic-free-games");
    assert.equal(url.searchParams.get("utm_content"), "strange-antiquities-e37660");
  });

  it("splits now, next and earlier, totals the savings, and drops a mystery once its week is revealed", () => {
    const row = (title: string, startAt: string, endAt: string, cents: number, mystery = false): EpicRow => ({
      offerId: title,
      title,
      pageSlug: mystery ? null : title.toLowerCase(),
      image: null,
      originalCents: cents,
      startAt,
      endAt,
      mystery,
      game: null,
    });
    const rows = [
      row("old", "2026-11-26T16:00:00.000Z", "2026-12-03T16:00:00.000Z", 2499),
      row("strange", "2026-12-03T16:00:00.000Z", "2026-12-10T16:00:00.000Z", 1799),
      row("Mystery Game 1", "2026-12-10T16:00:00.000Z", "2026-12-11T16:00:00.000Z", 0, true),
      row("Mystery Game 2", "2026-12-11T16:00:00.000Z", "2026-12-12T16:00:00.000Z", 0, true),
      row("revealed", "2026-12-11T16:00:00.000Z", "2026-12-12T16:00:00.000Z", 999),
    ];
    const board = buildEpicBoard(rows, new Date("2026-12-04T06:00:00Z"));
    assert.deepEqual(board.now.map((item) => item.title), ["strange"]);
    assert.deepEqual(board.next.map((item) => item.title), ["Mystery Game 1", "revealed"]);
    assert.deepEqual(board.past.map((item) => item.title), ["old"]);
    assert.equal(board.nextDrop, "2026-12-10T16:00:00.000Z");
    assert.equal(board.savedCents, 2499 + 1799);
  });

  it("grades the freebie in plain words", () => {
    assert.match(epicVerdict(null).line, /haven't graded/);
    assert.equal(epicVerdict({ slug: "x", flopRisk: 70, band: "Flop", outcomeBand: "Flop", successScore: 30 }).line, "It's free, and it's still a Flop.");
    assert.equal(epicVerdict({ slug: "x", flopRisk: 12, band: "Hit", outcomeBand: "Hit", successScore: 86 }).label, "Final Flop Score 14");
  });

  it("matches a giveaway to our game by title, ignoring trademark marks", () => {
    const games = [{ id: "a", title: "Ghostrunner 2" }, { id: "b", title: "Strange Antiquities" }];
    assert.equal(matchTitle("Strange Antiquities™", games), "b");
    assert.equal(matchTitle("Ghostrunner", games), null);
  });

  it("puts this week's freebie on the hero with a joke and the next drop", () => {
    const slide = epicSlide(
      {
        freeNow: 1,
        nextDrop: "2026-12-10T16:00:00.000Z",
        mystery: true,
        items: [{ slug: null, title: "Strange Antiquities", poster: null, flopRisk: null, band: null, tag: "Free till Dec 10", href: "/go/epic/strange-antiquities-e37660" }],
      },
      "2026-12-04",
      () => 0,
      ["Joke one."],
    )!;
    assert.equal(slide.title, "Free This Week: Strange Antiquities");
    assert.equal(slide.theme, "epic");
    assert.equal(slide.kicker, "Epic's holiday mystery games");
    assert.equal(slide.line, "Joke one. The next one drops in 6 days.");
    assert.equal(slide.lineup[0].href, "/go/epic/strange-antiquities-e37660");
    assert.equal(epicSlide({ freeNow: 0, nextDrop: null, mystery: false, items: [] }, "2026-12-04", () => 0, []), null);
  });
});
