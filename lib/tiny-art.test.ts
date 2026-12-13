import assert from "node:assert/strict";
import { test } from "node:test";
import { tinyArt } from "./tiny-art";

test("blurred backdrops use each host's small image", () => {
  assert.equal(
    tinyArt(
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1/abc/library_hero.jpg",
    ),
    "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1/abc/library_hero_blur.jpg",
  );
  assert.equal(
    tinyArt("https://images.igdb.com/igdb/image/upload/t_cover_big/co2pjv.jpg"),
    "https://images.igdb.com/igdb/image/upload/t_cover_small/co2pjv.jpg",
  );
  assert.equal(
    tinyArt("https://store-images.s-microsoft.com/image/apps.1.2"),
    "https://store-images.s-microsoft.com/image/apps.1.2?w=200",
  );
  assert.equal(
    tinyArt("https://store-images.s-microsoft.com/image/apps.1.2?w=600"),
    "https://store-images.s-microsoft.com/image/apps.1.2?w=200",
  );
  assert.equal(
    tinyArt(
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1/abc/library_capsule_2x.jpg?t=9",
    ),
    "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1/abc/library_capsule.jpg?t=9",
  );
  assert.equal(tinyArt("/covers/x.png"), "/covers/x.png");
});

test("the image loader asks Microsoft and PlayStation for the shown width", async () => {
  const { default: loader } = await import("./image-loader");
  assert.equal(
    loader({ src: "https://image.api.playstation.com/a.png", width: 256 }),
    "https://image.api.playstation.com/a.png?w=256",
  );
  assert.equal(loader({ src: "/covers/x.png", width: 256 }), "/covers/x.png");
});
