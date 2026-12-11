import assert from "node:assert/strict";
import { test } from "node:test";
import { postProblems, xLength } from "./social";

test("a link counts as 23 characters plus a space", () => {
  assert.equal(
    xLength("hello", "https://ggmetric.com/games/grand-theft-auto-vi"),
    29,
  );
});

test("posts follow the house rules", () => {
  const link = "https://ggmetric.com/games/x";
  assert.deepEqual(
    postProblems(
      "We called GTA VI a Solid, Flop Risk 30. It's landing Solid. Screenshot this.",
      link,
    ),
    [],
  );
  assert.ok(
    postProblems("Follow us for more calls like this one, every week!", link)
      .length,
  );
  assert.ok(
    postProblems("Huge call on @IGN's favorite game this year, read it", link)
      .length,
  );
  assert.ok(postProblems("x".repeat(260), link).length);
  assert.ok(
    postProblems("#gaming #games two hashtags is spam territory", link).length,
  );
});
