// Editor agent, article check (.github/workflows/editor.yml). Runs on every push that touches an article, lints the
// articles that changed, and posts the findings as a comment on the commit. Exits non-zero on an "error" finding so
// the run shows red. Run locally with: npx tsx scripts/editor-check.ts <slug> [slug...]
import { ARTICLES } from "../content/articles";
import { lintArticle } from "../lib/article-lint";

const changed = process.argv
  .slice(2)
  .map((arg) => arg.replace(/^.*\//, "").replace(/\.ts$/, ""));
const targets = ARTICLES.filter(
  (article) => !changed.length || changed.includes(article.slug),
);
const lines: string[] = [];
let errors = 0;
for (const article of targets) {
  const findings = lintArticle(article);
  errors += findings.filter((f) => f.level === "error").length;
  lines.push(`**${article.title}** (\`${article.slug}\`)`);
  lines.push(
    ...(findings.length
      ? findings.map(
          (f) =>
            `- ${f.level === "error" ? "❌" : "⚠️"} ${f.rule}: ${f.detail}`,
        )
      : ["- ✅ No issues found"]),
  );
  lines.push("");
}
const body = targets.length ? `### Editor check\n\n${lines.join("\n")}` : "";
console.log(body || "No changed articles to check.");

async function main() {
  const {
    GITHUB_TOKEN: token,
    GITHUB_REPOSITORY: repo,
    GITHUB_SHA: sha,
  } = process.env;
  if (!body || !token || !repo || !sha) return;
  const response = await fetch(
    `https://api.github.com/repos/${repo}/commits/${sha}/comments`,
    {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        accept: "application/vnd.github+json",
        "content-type": "application/json",
      },
      body: JSON.stringify({ body }),
    },
  );
  console.log(`comment: ${response.status}`);
}
main().then(() => {
  if (errors) process.exit(1);
});
