import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { orderStudios } from "./studio-order";

const s = (
  slug: string,
  latest_news: string | null,
  next_release: string | null = null,
  last_release: string | null = null,
) => ({
  slug,
  latest_news,
  next_release,
  last_release,
});

describe("homepage studio order", () => {
  const today = "2026-12-24";
  it("puts fresh news first, then the nearest release, then the rest", () => {
    const order = orderStudios(
      [
        s("capcom", "2026-09-01", null, "2026-02-28"),
        s("remedy", "2026-12-20"),
        s("warhorse", "2026-12-23"),
        s("rockstar", "2026-10-01", "2027-01-10"),
        s("bioware", null, null, "2026-12-01"),
      ],
      today,
    ).map((x) => x.slug);
    assert.deepEqual(order.slice(0, 4), [
      "warhorse",
      "remedy",
      "rockstar",
      "bioware",
    ]);
    assert.equal(order[4], "capcom");
  });

  it("shuffles the quiet studios differently from one day to the next", () => {
    const quiet = Array.from({ length: 12 }, (_, i) => s(`studio-${i}`, null));
    const a = orderStudios(quiet, "2026-12-24")
      .map((x) => x.slug)
      .join();
    const b = orderStudios(quiet, "2026-12-25")
      .map((x) => x.slug)
      .join();
    assert.notEqual(a, b);
    assert.equal(
      orderStudios(quiet, "2026-12-24")
        .map((x) => x.slug)
        .join(),
      a,
    );
  });
});
