import { test } from "node:test";
import assert from "node:assert/strict";
import { ARTICLES } from "@/content/articles";
import { HIGHLIGHT_ARTICLES } from "@/lib/article-highlight-map";
import { articleProblems, parseInline } from "@/lib/articles";

test("every published article passes validation", () => {
  assert.deepEqual(articleProblems(ARTICLES), []);
});

test("highlight map matches the articles' highlightIds", () => {
  const expected: Record<string, { slug: string; title: string }> = {};
  for (const article of ARTICLES) for (const id of article.highlightIds) expected[id] = { slug: article.slug, title: article.title };
  assert.deepEqual(HIGHLIGHT_ARTICLES, expected);
});

test("articleProblems catches bad data", () => {
  const bad = { ...ARTICLES[0], slug: "Bad Slug", sources: [{ title: "x", url: "http://insecure" }] };
  const problems = articleProblems([bad]);
  assert.ok(problems.some((p) => /slug/i.test(p)));
  assert.ok(problems.some((p) => /https/i.test(p)));
});

test("parseInline reads bold and links", () => {
  const parts = parseInline("A **big** [deal](https://x.com) here");
  assert.deepEqual(parts.map((p) => p.kind), ["text", "bold", "text", "link", "text"]);
});
