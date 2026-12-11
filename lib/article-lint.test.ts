import assert from "node:assert/strict";
import { test } from "node:test";
import { ARTICLES } from "../content/articles";
import { headlineCaseMisses, lintArticle } from "./article-lint";

test("headline case flags lowercase words, not small ones", () => {
  assert.deepEqual(
    headlineCaseMisses("Bonfire Studios shut Down 10 Days After Arkheron"),
    ["shut"],
  );
  assert.deepEqual(
    headlineCaseMisses(
      "GTA VI Got a 99 and Record Sales, so Why Are Players Mad?",
    ),
    [],
  );
});

test("no published article breaks an editor rule", () => {
  for (const article of ARTICLES) {
    const errors = lintArticle(article).filter((f) => f.level === "error");
    assert.deepEqual(errors, [], article.slug);
  }
});
