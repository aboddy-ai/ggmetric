import assert from "node:assert/strict";
import { describe, it } from "node:test";
import loader from "./image-loader";

describe("image loader", () => {
  it("asks Microsoft and PlayStation for the slot width, replacing a stored width", () => {
    const ms = "https://store-images.s-microsoft.com/image/apps.1.2.3";
    assert.equal(loader({ src: `${ms}?w=600`, width: 128 }), `${ms}?w=128`);
    assert.equal(loader({ src: ms, width: 256 }), `${ms}?w=256`);
    assert.equal(
      loader({
        src: "https://image.api.playstation.com/x.png?w=600&thumb=false",
        width: 64,
      }),
      "https://image.api.playstation.com/x.png?thumb=false&w=64",
    );
  });

  it("uses Steam's 1x capsule for small slots", () => {
    const cap =
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1/abc/library_capsule_2x.jpg?t=1";
    assert.equal(
      loader({ src: cap, width: 256 }),
      cap.replace("library_capsule_2x", "library_capsule"),
    );
    assert.equal(loader({ src: cap, width: 640 }), cap);
  });

  it("asks IGDB for WebP and a medium screenshot in small slots", () => {
    const shot = "https://images.igdb.com/igdb/image/upload/t_screenshot_big/sc13l9z.jpg";
    assert.equal(
      loader({ src: shot, width: 640 }),
      "https://images.igdb.com/igdb/image/upload/t_screenshot_med/sc13l9z.webp",
    );
    assert.equal(loader({ src: shot, width: 1200 }), shot.replace(/\.jpg$/, ".webp"));
    const cover = "https://images.igdb.com/igdb/image/upload/t_cover_big/coc5rc.jpg";
    assert.equal(loader({ src: cover, width: 384 }), cover.replace(/\.jpg$/, ".webp"));
  });

  it("leaves other hosts alone", () => {
    const steam =
      "https://cdn.akamai.steamstatic.com/steam/apps/1/library_600x900.jpg";
    assert.equal(loader({ src: steam, width: 128 }), steam);
  });
});

describe("optimized local art", () => {
  it("points a cover at the smallest WebP copy that fills the slot, and leaves unknown files alone", async () => {
    const { optimizedLocal } = await import("./image-loader");
    const manifest = (await import("./optimized-art.json")).default as Record<string, { base?: string; widths?: number[] }>;
    const [key, entry] = Object.entries(manifest).find(([k, v]) => k.startsWith("/covers/") && v.widths?.length) ?? [];
    if (!key || !entry?.widths) return;
    const want = entry.widths[0];
    assert.equal(optimizedLocal(key, want), `${entry.base}-${want}.webp`);
    assert.equal(optimizedLocal("/covers/not-a-real-cover.jpg", 384), null);
  });
});
