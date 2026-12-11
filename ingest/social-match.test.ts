import assert from "node:assert/strict";
import { test } from "node:test";
import type { Article } from "../lib/articles";
import { matchPost } from "./social-match";

const games = [
  {
    slug: "halo-infinite",
    title: "Halo Infinite",
    band: "Solid",
    flopRisk: 30,
    phase: "locked",
  },
  {
    slug: "grand-theft-auto-vi",
    title: "Grand Theft Auto VI",
    band: "Hit",
    flopRisk: 12,
    phase: "upcoming",
  },
];
const article = {
  slug: "gta-delay",
  title: "GTA VI Slips",
  gameSlugs: ["grand-theft-auto-vi"],
  studioSlugs: [],
  published: "2026-12-01",
  verdict: { label: "Not Surprised", text: "x" },
} as unknown as Article;

test("matches a game named in a post and its article", () => {
  const m = matchPost(
    "Honestly GTA 6 is going to be delayed again, calling it now",
    games,
    [article],
    "https://ggmetric.com",
  );
  assert.equal(m.games[0]?.slug, "grand-theft-auto-vi");
  assert.equal(m.articles[0]?.url, "https://ggmetric.com/articles/gta-delay");
});

test("no match, no chime-in", () => {
  assert.equal(
    matchPost(
      "what a great day for coffee",
      games,
      [article],
      "https://ggmetric.com",
    ).games.length,
    0,
  );
});
