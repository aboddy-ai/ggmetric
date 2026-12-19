import type { Article } from "./articles";

/**
 * Editor agent, article check: the house rules from the ggmetric-article skill that can be checked by code.
 * "error" findings break a rule readers would notice (wrong headline case, a quote over 15 words, a checklist
 * label that contradicts its icon); "warn" findings are worth a look before publishing.
 */
export type LintFinding = {
  level: "error" | "warn";
  rule: string;
  detail: string;
};

const SMALL = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "but",
  "by",
  "for",
  "if",
  "in",
  "nor",
  "of",
  "on",
  "or",
  "the",
  "to",
  "vs",
  "via",
  "with",
  "so",
  "yet",
]);

/** Words in a headline that should be capitalized but aren't. */
export function headlineCaseMisses(title: string): string[] {
  const words = title.split(/\s+/).filter(Boolean);
  return words.filter((word, i) => {
    const bare = word.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, "");
    if (!bare || /^[0-9]/.test(bare)) return false;
    // After a colon or at the start, even small words are capitalized.
    const starts =
      i === 0 || /[:?!]$/.test(words[i - 1]) || i === words.length - 1;
    if (!starts && SMALL.has(bare.toLowerCase())) return false;
    return (
      bare[0] === bare[0].toLowerCase() && bare[0] !== bare[0].toUpperCase()
    );
  });
}

const NEGATIVE_LABEL =
  /\b(missed|failed|no|not|wrong|bad|flop|broken|cheat|delay|cut|lost|layoff)/i;
const POSITIVE_LABEL =
  /\b(held|called it|nailed|great|strong|good|solid hit|worth|success|right)\b/i;
const HOURS_LINE = /with [\d,]+\s*(hours|h)\b/gi;

const words = (text: string) => text.split(/\s+/).filter(Boolean).length;
const urlHost = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

export function lintArticle(article: Article): LintFinding[] {
  const out: LintFinding[] = [];
  const add = (level: LintFinding["level"], rule: string, detail: string) =>
    out.push({ level, rule, detail });

  const misses = headlineCaseMisses(article.title);
  if (misses.length)
    add("error", "Headline case", `Capitalize: ${misses.join(", ")}`);

  // Quotes: under 15 words, at most one per source.
  const quotesBySource = new Map<string, number>();
  for (const block of article.blocks) {
    if (block.type !== "quote") continue;
    if (words(block.text) >= 15)
      add(
        "error",
        "Quote length",
        `"${block.text.slice(0, 60)}…" is ${words(block.text)} words (limit 14)`,
      );
    const key = block.url ? urlHost(block.url) : block.who;
    quotesBySource.set(key, (quotesBySource.get(key) ?? 0) + 1);
  }
  for (const [source, count] of quotesBySource)
    if (count > 1)
      add("error", "One quote per source", `${count} quotes from ${source}`);

  // Checklists: hit = red X. Labels must agree with their icon.
  for (const block of article.blocks) {
    if (block.type !== "checklist") continue;
    for (const item of block.items) {
      if (
        !item.hit &&
        NEGATIVE_LABEL.test(item.text) &&
        /^(missed|failed|wrong)/i.test(item.text.trim())
      )
        add(
          "error",
          "Checklist icon",
          `"${item.text}" reads as bad news but shows a green check`,
        );
      if (
        item.hit &&
        POSITIVE_LABEL.test(item.text) &&
        !NEGATIVE_LABEL.test(item.text)
      )
        add(
          "warn",
          "Checklist icon",
          `"${item.text}" reads as good news but shows a red X; phrase it as the risk`,
        );
    }
  }

  // Images: a hero plus 2-3 in the body.
  const images = article.blocks.filter((b) => b.type === "image").length;
  // No game: a styled title card is drawn instead, which is fine.
  if (!article.heroGame && !article.heroImage && article.gameSlugs.length)
    add("error", "Images", "No hero image (heroGame or heroImage)");
  // Cards are box art (3:4). A made header image needs a matching portrait cover, or the card falls back to a
  // letterboxed version of the wide image.
  if (article.heroImage && !article.heroGame && !article.coverImage && !article.heroPortrait)
    add(
      "warn",
      "Images",
      "heroImage without coverImage; make a 900x1200 cover with scripts/article-cover.py (.cursor/desk/ARTICLE-IMAGES.md)",
    );
  if (images < 2 && article.purpose !== "concept")
    add(
      "warn",
      "Images",
      `${images} body image${images === 1 ? "" : "s"}; aim for 2-3`,
    );

  // Visual blocks: no walls of text.
  const visual = new Set(
    article.blocks
      .map((b) => b.type)
      .filter((t) => !["p", "h2", "list", "image"].includes(t)),
  );
  if (visual.size < 2)
    add(
      "warn",
      "Visual blocks",
      `Only ${visual.size} kind of interactive block; use stats, timeline, checklist, factcheck, poll, cards`,
    );

  // Polls: 2-6 options, unique ids across the site are checked by lib/articles.test.ts.
  for (const block of article.blocks) {
    if (
      block.type === "poll" &&
      (block.options.length < 2 || block.options.length > 6)
    )
      add(
        "error",
        "Poll",
        `"${block.question}" has ${block.options.length} options (2-6)`,
      );
  }

  // Stats and timeline items should link their source.
  const unsourced = article.blocks.flatMap((b) =>
    b.type === "stats" || b.type === "timeline"
      ? b.items.filter((item) => !item.url).map(() => b.type)
      : [],
  ).length;
  if (unsourced)
    add(
      "warn",
      "Sources",
      `${unsourced} stat or timeline item${unsourced === 1 ? "" : "s"} without a source link`,
    );
  if (article.sources.length === 0)
    add("error", "Sources", "No sources listed");

  // Personal hours lines: at most one per article.
  const text = article.blocks
    .map((b) => ("text" in b && typeof b.text === "string" ? b.text : ""))
    .join(" ");
  const hours = text.match(HOURS_LINE)?.length ?? 0;
  if (hours > 1)
    add(
      "warn",
      "Voice",
      `${hours} "with N hours" lines; use personal history at most once`,
    );

  // Articles about tracked games or studios should list their facts.
  if (
    (article.gameSlugs.length || article.studioSlugs.length) &&
    !article.facts?.length &&
    ["studio-call", "reaction"].includes(article.purpose)
  )
    add(
      "warn",
      "Facts",
      "No facts listed; dated events in the article won't reach the game or studio page",
    );

  return out;
}
