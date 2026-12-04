import assert from "node:assert/strict";
import { test } from "node:test";
import { storeButtons, storeForUrl, storeRedirectUrl, storeTarget, type StoreInfo } from "./stores";

const base: StoreInfo = {
  slug: "forza-horizon-6",
  title: "Forza Horizon 6",
  platforms: ["PC", "Xbox Series X|S", "PS5"],
  steamAppId: 2483190,
  xboxStoreId: "9NBR2VXT87SJ",
  onGamePass: true,
  epicPageSlug: null,
  sourceUrls: {},
};

test("buttons follow platforms; Epic only when we know the game is there", () => {
  const buttons = storeButtons(base);
  assert.deepEqual(buttons.map((b) => b.store), ["xbox", "playstation", "steam"]);
  assert.equal(buttons[0].note, "On Game Pass");
  assert.equal(buttons[0].href, "/go/buy/xbox/forza-horizon-6");
  assert.equal(buttons[1].direct, false);
});

test("Switch games get Nintendo; an Epic-only PC game skips the Steam search", () => {
  const info = { ...base, platforms: ["Switch 2", "PC"], steamAppId: null, xboxStoreId: null, onGamePass: false, epicPageSlug: "some-game" };
  assert.deepEqual(storeButtons(info).map((b) => b.store), ["epic", "nintendo"]);
});

test("direct IDs beat source links, source links beat searches", () => {
  assert.equal(storeTarget("steam", base).url, "https://store.steampowered.com/app/2483190/");
  const ps = { ...base, sourceUrls: { playstation: "https://store.playstation.com/en-us/concept/10012345" } };
  assert.deepEqual(storeTarget("playstation", ps), { url: "https://store.playstation.com/en-us/concept/10012345", direct: true });
  assert.equal(storeTarget("playstation", base).url, "https://store.playstation.com/en-us/search/Forza%20Horizon%206");
});

test("redirect adds UTMs and affiliate params, and keeps Nintendo's hash", () => {
  const steam = new URL(storeRedirectUrl("steam", base, "aff=gg1"));
  assert.equal(steam.searchParams.get("utm_source"), "ggmetric");
  assert.equal(steam.searchParams.get("utm_campaign"), "store-buttons");
  assert.equal(steam.searchParams.get("utm_content"), "forza-horizon-6");
  assert.equal(steam.searchParams.get("aff"), "gg1");
  const nintendo = storeRedirectUrl("nintendo", { ...base, platforms: ["Switch"] });
  assert.match(nintendo, /\?utm_source=ggmetric.*#q=Forza%20Horizon%206/);
});

test("storeForUrl recognizes product pages only", () => {
  assert.equal(storeForUrl("https://store.steampowered.com/app/1/"), "steam");
  assert.equal(storeForUrl("https://www.xbox.com/en-US/games/store/x/ABC"), "xbox");
  assert.equal(storeForUrl("https://www.nintendo.com/"), null);
  assert.equal(storeForUrl("https://evil.example.com/store.steampowered.com"), null);
  assert.equal(storeForUrl("javascript:alert(1)"), null);
});
