import assert from "node:assert/strict";
import { test } from "node:test";
import { mentionsGame, SALES_PATTERN } from "./sales";

test("spots headlines that report copies sold", () => {
  assert.ok(
    SALES_PATTERN.test("GTA 6 sold 32.5 million copies in pre-release"),
  );
  assert.ok(
    SALES_PATTERN.test(
      "Phantom Blade Zero sells 4 million copies in just 3 days",
    ),
  );
  assert.ok(
    SALES_PATTERN.test("Drunken Goddess Reflux has sold over 500,000 units"),
  );
  assert.ok(!SALES_PATTERN.test("Exodus gets a release date and a free demo"));
});

test("matches the game by full title or a distinctive main title", () => {
  assert.ok(
    mentionsGame(
      "Phantom Blade Zero sells 4 million copies",
      "Phantom Blade Zero",
    ),
  );
  assert.ok(
    mentionsGame("Ghost of Yōtei passes 5 million sold", "Ghost of Yotei"),
  );
  assert.ok(
    mentionsGame(
      "Battlefield 6 sold 7 million copies in three days",
      "Battlefield 6",
    ),
  );
  assert.ok(
    mentionsGame(
      "GTA 6 sold 32.5 million copies in pre-release",
      "Grand Theft Auto VI",
    ),
  );
  assert.ok(
    !mentionsGame(
      "GTA 5 has now sold 220 million copies",
      "Grand Theft Auto VI",
    ),
  );
  assert.ok(!mentionsGame("Destiny 2 expansion sales slump", "Destiny"));
  assert.ok(!mentionsGame("Halo Infinite sold 1 million", "Halo"));
});
