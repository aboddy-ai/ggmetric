import assert from "node:assert/strict";
import { test } from "node:test";
import {
  heroSales,
  liveSales,
  saleById,
  saleId,
  saleRedirectUrl,
  STORE_SALES,
} from "./store-sales";
import { christmasSeason, salePicks, storeSaleSlide, type HeroGame } from "./hero-slides";

test("live sales are the ones running today, soonest ending first", () => {
  assert.deepEqual(
    liveSales("2026-12-26").map((s) => s.store),
    ["nintendo", "steam", "xbox", "epic", "playstation"],
  );
  assert.deepEqual(
    liveSales("2027-01-05").map((s) => s.store),
    ["xbox", "epic", "playstation"],
  );
  assert.equal(liveSales("2027-02-01").length, 0);
});

test("a sale id round-trips and the redirect carries UTM tags", () => {
  const steam = STORE_SALES[0];
  assert.equal(saleById(saleId(steam)), steam);
  assert.equal(saleById("steam-1999-01-01"), null);
  assert.match(
    saleRedirectUrl(steam),
    /^https:\/\/store\.steampowered\.com\/specials\?utm_source=ggmetric/,
  );
});

test("store sale slide tells the reader where they're going", () => {
  const spring = STORE_SALES.find((sale) => sale.name === "Steam Spring Sale")!;
  const slide = storeSaleSlide(spring, "2027-03-24");
  assert.equal(slide.external, true);
  assert.equal(slide.theme, "steam");
  assert.equal(slide.href, "/go/sale/steam-2027-03-18");
  assert.equal(slide.ctaNote, "You'll be taken to the Steam store.");
  assert.match(slide.line, /^Ends tomorrow\./);
});

test("a sale with our picks article keeps the store button and links the article under it", () => {
  const slide = storeSaleSlide(STORE_SALES[0], "2027-01-03");
  assert.equal(slide.external, true);
  assert.equal(slide.href, "/go/sale/steam-2026-12-17");
  assert.deepEqual(slide.extraLink, {
    href: "/articles/steam-winter-sale-2026-what-we-would-buy",
    label: "What We'd Buy",
  });
  assert.match(slide.line, /^Ends tomorrow\./);
});

test("every sale article exists", async () => {
  const { ARTICLES } = await import("../content/articles");
  for (const sale of STORE_SALES.filter((s) => s.article))
    assert.ok(
      ARTICLES.some((a) => a.slug === sale.article),
      `${sale.name}: no article ${sale.article}`,
    );
});

test("the holiday banner is gone after Christmas", () => {
  assert.equal(christmasSeason("2026-12-25"), true);
  assert.equal(christmasSeason("2026-12-26"), false);
});

test("a store named ...Store isn't called a store twice", () => {
  const epic = STORE_SALES.find((sale) => sale.store === "epic")!;
  assert.equal(
    storeSaleSlide({ ...epic, article: undefined }, "2026-12-28").ctaNote,
    "You'll be taken to the Epic Games Store.",
  );
});

test("the hero shows three live sales and rotates which three each day", () => {
  const a = heroSales("2026-12-26").map((s) => s.store);
  const b = heroSales("2026-12-27").map((s) => s.store);
  assert.equal(a.length, 3);
  assert.notDeepEqual(a, b);
  const seen = new Set<string>();
  for (let d = 26; d <= 30; d++)
    heroSales(`2026-12-${d}`).forEach((s) => seen.add(s.store));
  assert.equal(seen.size, 5);
});

test("an estimated sale doesn't claim an exact end date", () => {
  const xbox = STORE_SALES.find((sale) => sale.store === "xbox")!;
  const slide = storeSaleSlide({ ...xbox, article: undefined }, "2026-12-28");
  assert.match(slide.line, /^Runs into January\./);
  assert.equal(slide.ctaNote, "You'll be taken to the Xbox Store.");
  assert.equal(slide.theme, "xbox");
});

test("sale picks are released games on that store that held up, best first", () => {
  const game = (slug: string, over: Partial<HeroGame>): HeroGame => ({
    slug, title: slug, studioSlug: "s", studioName: "S", releaseDate: "2026-06-01", releaseWindow: null,
    platforms: ["PS5"], cancelled: false, locked: false, flopRisk: 30, launchFlopRisk: null,
    calledBand: null, outcomeBand: null, successScore: null, ...over,
  });
  const games = [
    game("solid", { outcomeBand: "Solid", successScore: 66 }),
    game("hit", { outcomeBand: "Hit", successScore: 81 }),
    game("flop", { outcomeBand: "Flop" }),
    game("open", { flopRisk: 20 }),
    game("risky", { flopRisk: 60 }),
    game("pc-only", { outcomeBand: "Hit", platforms: ["PC"] }),
    game("unreleased", { releaseDate: "2027-03-01", flopRisk: 10 }),
  ];
  assert.deepEqual(salePicks(games, "playstation", "2026-12-26").map((g) => g.slug), ["hit", "solid", "open"]);
  assert.deepEqual(salePicks(games, "steam", "2026-12-26").map((g) => g.slug), ["pc-only"]);
  const shared = game("shared-hit", { outcomeBand: "Hit", successScore: 95, platforms: ["PS5", "PC", "Mac"] });
  assert.deepEqual(
    salePicks([shared, ...games], "playstation", "2026-12-26").map((g) => g.slug),
    ["hit", "solid", "shared-hit", "open"],
  );
  const slide = storeSaleSlide(STORE_SALES.find((s) => s.store === "playstation")!, "2026-12-26", games);
  assert.deepEqual(slide.lineup.map((item) => item.tag), ["Landed Hit", "Landed Solid", "Safe bet"]);
});
