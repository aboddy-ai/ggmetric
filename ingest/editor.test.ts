import assert from "node:assert/strict";
import { test } from "node:test";
import { headlineCase, headlineKey, splitReported } from "./editor";

test("splits the outlet credit off a pipeline headline", () => {
  assert.deepEqual(splitReported("IGN reports Exodus Demo Is Available Now."), {
    outlet: "IGN",
    claim: "Exodus Demo Is Available Now",
  });
  assert.deepEqual(
    splitReported(
      "Bungie published an official update. Kotaku reports Marathon delayed.",
    ),
    {
      outlet: "Kotaku",
      claim: "Marathon delayed",
    },
  );
  assert.equal(splitReported("Arkheron Enters Early Access"), null);
});

test("duplicate keys ignore the outlet, trailer suffixes and case", () => {
  assert.equal(
    headlineKey("Rockstar Games reports Grand Theft Auto VI - Launch Trailer."),
    headlineKey(
      "IGN reports Grand Theft Auto VI - Launch Trailer | The Game Awards",
    ),
  );
});

test("headline case keeps small words low and brand casing alone", () => {
  assert.equal(
    headlineCase("the witcher 4 gets a trailer with lady gaga"),
    "The Witcher 4 Gets a Trailer with Lady Gaga",
  );
  assert.equal(
    headlineCase("FromSoftware reveals Armored Core VII"),
    "FromSoftware Reveals Armored Core VII",
  );
});
