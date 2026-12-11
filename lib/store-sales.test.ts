import assert from "node:assert/strict";
import { test } from "node:test";
import {
  liveSales,
  saleById,
  saleId,
  saleRedirectUrl,
  STORE_SALES,
} from "./store-sales";
import { christmasSeason, storeSaleSlide } from "./hero-slides";

test("live sales are the ones running today, soonest ending first", () => {
  assert.deepEqual(
    liveSales("2026-12-26").map((s) => s.store),
    ["nintendo", "steam", "epic"],
  );
  assert.deepEqual(
    liveSales("2027-01-05").map((s) => s.store),
    ["epic"],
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
  const slide = storeSaleSlide(STORE_SALES[0], "2027-01-03");
  assert.equal(slide.external, true);
  assert.equal(slide.theme, "steam");
  assert.equal(slide.href, "/go/sale/steam-2026-12-17");
  assert.equal(slide.ctaNote, "You'll be taken to the Steam store.");
  assert.match(slide.line, /^Ends tomorrow\./);
});

test("the holiday banner is gone after Christmas", () => {
  assert.equal(christmasSeason("2026-12-25"), true);
  assert.equal(christmasSeason("2026-12-26"), false);
});

test("a store named ...Store isn't called a store twice", () => {
  const epic = STORE_SALES.find((sale) => sale.store === "epic")!;
  assert.equal(
    storeSaleSlide(epic, "2026-12-28").ctaNote,
    "You'll be taken to the Epic Games Store.",
  );
});
