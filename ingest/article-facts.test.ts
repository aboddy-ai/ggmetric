import assert from "node:assert/strict";
import { test } from "node:test";
import { ARTICLES } from "../content/articles";
import type { Article } from "../lib/articles";
import { factKey, factProblems } from "./article-facts";

const base: Article = {
  slug: "a",
  title: "A",
  dek: "",
  published: "2026-12-01",
  author: "Aaron",
  purpose: "news" as Article["purpose"],
  verdict: { label: "", text: "" },
  tags: [],
  gameSlugs: ["g"],
  studioSlugs: ["s"],
  highlightIds: [],
  blocks: [],
  sources: [{ title: "Src", url: "https://example.com/x" }],
};

test("a well-formed fact has no problems and a stable approval key", () => {
  const fact = {
    id: "layoffs",
    type: "layoffs" as const,
    studio: "s",
    date: "2026-11-30",
    headline: "Layoffs",
    sources: ["https://example.com/x"],
  };
  assert.deepEqual(factProblems({ ...base, facts: [fact] }), []);
  assert.equal(factKey("a", fact), "article:a:layoffs");
});

test("facts must cite the article's own sources and name a game or studio it covers", () => {
  const problems = factProblems({
    ...base,
    facts: [
      {
        id: "x",
        type: "delay",
        game: "other",
        date: "Nov 2026",
        headline: "",
        sources: ["https://elsewhere.com"],
      },
    ],
  });
  assert.equal(problems.length, 3);
});

test("every published article's facts are usable", () => {
  for (const article of ARTICLES)
    assert.deepEqual(factProblems(article), [], article.slug);
});
