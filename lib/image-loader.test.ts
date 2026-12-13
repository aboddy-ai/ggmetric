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

  it("leaves other hosts alone", () => {
    const steam =
      "https://cdn.akamai.steamstatic.com/steam/apps/1/library_600x900.jpg";
    assert.equal(loader({ src: steam, width: 128 }), steam);
  });
});
