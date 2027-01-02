/**
 * GGMetric articles. Each one lives in content/articles/<slug>.ts as data (blocks), so we can add interactive
 * pieces (polls, timelines, game cards) without a CMS. Rules every article follows:
 *  - It has a purpose: a plug, a studio call, a reaction (surprised or not), drama, a guide, or a game concept we want made.
 *  - It has a verdict box: our honest take in one line.
 *  - Every fact links to a source. Opinion is labeled as ours.
 */

export type ArticlePurpose =
  "studio-call" | "reaction" | "drama" | "guide" | "plug" | "concept";

export const PURPOSE_LABEL: Record<ArticlePurpose, string> = {
  "studio-call": "Studio Call",
  reaction: "Reaction",
  drama: "Drama Check",
  guide: "Guide",
  plug: "Worth Your Money",
  concept: "Game I Want",
};

/** Shelf titles on the articles page, and the order the shelves appear in. */
export const PURPOSE_SHELF: Record<ArticlePurpose, string> = {
  "studio-call": "Studio Calls",
  drama: "Drama Checks",
  reaction: "Reactions",
  concept: "Games I Want",
  guide: "Guides",
  plug: "Worth Your Money",
};

export const PURPOSE_ORDER: ArticlePurpose[] = [
  "studio-call",
  "drama",
  "reaction",
  "concept",
  "guide",
  "plug",
];

/** One line under each shelf title, so readers know what kind of piece it is. */
export const PURPOSE_BLURB: Record<ArticlePurpose, string> = {
  "studio-call":
    "Will a studio make it or fold? Our call, backed by its track record.",
  drama: "The fight everyone's posting about, fact-checked.",
  reaction: "Big news, and whether we saw it coming.",
  concept: "Games we want someone to build, designed out loud.",
  guide: "Help that actually saves you time.",
  plug: "Games and gear we'd spend our own money on.",
};

export type ArticleBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean; start?: number }
  | { type: "quote"; text: string; who: string; url?: string }
  | {
      type: "callout";
      tone: "info" | "warn" | "hot";
      title: string;
      text: string;
    }
  | { type: "stats"; items: { value: string; label: string; url?: string }[] }
  | { type: "timeline"; items: { date: string; text: string; url?: string }[] }
  | {
      type: "checklist";
      title: string;
      items: { text: string; hit: boolean; note?: string }[];
    }
  | { type: "game"; slug: string; note?: string }
  | { type: "studio"; slug: string; note?: string }
  | { type: "poll"; id: string; question: string; options: string[] }
  | { type: "youtube"; id: string; title: string }
  | { type: "image"; src: string; alt: string; caption?: string; portrait?: boolean }
  | {
      type: "factcheck";
      items: {
        claim: string;
        verdict: "true" | "false" | "unproven" | "mixed";
        note: string;
        url?: string;
      }[];
    };

export type Article = {
  slug: string;
  title: string;
  /** One or two sentences under the title. */
  dek: string;
  /** Search title, 54 characters or fewer (" · GGMetric" is added). The on-page headline stays `title`. */
  seoTitle?: string;
  /** Meta description, 155 characters or fewer. Falls back to the dek, trimmed. */
  seoDescription?: string;
  published: string;
  updated?: string;
  author: string;
  purpose: ArticlePurpose;
  /** Our take in one line, e.g. { label: "Not Surprised", text: "..." }. */
  verdict: { label: string; text: string };
  tags: string[];
  gameSlugs: string[];
  studioSlugs: string[];
  /** Highlight (event) ids that get a "Read More" link to this article. */
  highlightIds: string[];
  /** Header art: a game's cover from our art set, or none (a styled title card is drawn). */
  heroGame?: string;
  /** Header art we made ourselves (a path under /public), used when there is no game cover. Wide is fine here. */
  heroImage?: string;
  /** True when heroImage is box-art sized (3:4), so cards match game covers instead of a wide banner. */
  heroPortrait?: boolean;
  /**
   * Box-art cover for the article cards (3:4, 900x1200, a path under /public). Required with heroImage so every
   * card has the same shape as game box art. Make it with scripts/article-cover.py; see .cursor/desk/ARTICLE-IMAGES.md.
   */
  coverImage?: string;
  blocks: ArticleBlock[];
  sources: { title: string; url: string }[];
  /**
   * The article's facts as data. Each becomes (or links to) a highlight on the game or studio page, backed by
   * the article's own cited sources, and that highlight gets a "Read More" link back here. See ingest/article-facts.ts.
   */
  facts?: ArticleFact[];
};

/** Highlight types an article fact can be (the same list the news pipeline uses). */
export const ARTICLE_FACT_TYPES = [
  "shutdown",
  "cancellation",
  "revival",
  "layoffs",
  "departure",
  "delay",
  "acquisition",
  "restart",
  "engine",
  "patch",
  "review",
  "reveal",
  "launch",
  "controversy",
] as const;

/** Facts that change what the site says a studio or game *is* (closed, cancelled): held for Aaron's OK first. */
export const HELD_FACT_TYPES: readonly string[] = ["shutdown", "cancellation"];

export type ArticleFact = {
  /** Stable within the article, e.g. "closure". The approval key is article:<slug>:<id>. */
  id: string;
  type: (typeof ARTICLE_FACT_TYPES)[number];
  game?: string;
  studio?: string;
  date: string;
  datePrecision?: "day" | "month" | "year";
  headline: string;
  summary?: string;
  /** URLs from this article's sources list that back the fact (at least one). */
  sources: string[];
};

/** The small, client-safe part of an article: enough for links, cards and "Read More". */
export type ArticleLink = Pick<
  Article,
  | "slug"
  | "title"
  | "dek"
  | "published"
  | "purpose"
  | "gameSlugs"
  | "studioSlugs"
  | "highlightIds"
  | "heroGame"
  | "heroImage"
  | "heroPortrait"
  | "coverImage"
>;

export function toLink(article: Article): ArticleLink {
  const {
    slug,
    title,
    dek,
    published,
    purpose,
    gameSlugs,
    studioSlugs,
    highlightIds,
    heroGame,
    heroImage,
    heroPortrait,
    coverImage,
  } = article;
  return {
    slug,
    title,
    dek,
    published,
    purpose,
    gameSlugs,
    studioSlugs,
    highlightIds,
    heroGame,
    heroImage,
    heroPortrait,
    coverImage,
  };
}

export function articleHref(slug: string): string {
  return `/articles/${slug}`;
}

/** Newest first. */
export function sortArticles<T extends { published: string }>(
  articles: T[],
): T[] {
  return [...articles].sort((a, b) => b.published.localeCompare(a.published));
}

/** Problems that should fail the build: missing fields, bad slugs, broken polls. */
/** Official store/press art we hotlink (same hosts as lib/artwork.ts). Credit the publisher in the caption. */
const OFFICIAL_ART =
  /^https:\/\/(shared\.akamai\.steamstatic\.com|cdn\.akamai\.steamstatic\.com|shared\.fastly\.steamstatic\.com|store-images\.s-microsoft\.com|cms-assets\.xboxservices\.com|image\.api\.playstation\.com|gmedia\.playstation\.com|images\.igdb\.com)\//;

export function articleProblems(articles: Article[]): string[] {
  const problems: string[] = [];
  const slugs = new Set<string>();
  const polls = new Set<string>();
  for (const article of articles) {
    const where = article.slug || "(no slug)";
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(article.slug))
      problems.push(`${where}: slug must be kebab-case`);
    if (slugs.has(article.slug)) problems.push(`${where}: duplicate slug`);
    slugs.add(article.slug);
    if (!article.title.trim() || !article.dek.trim())
      problems.push(`${where}: needs a title and dek`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(article.published))
      problems.push(`${where}: published must be YYYY-MM-DD`);
    if (!article.verdict.label.trim() || !article.verdict.text.trim())
      problems.push(`${where}: needs a verdict`);
    if (article.heroImage && !article.heroImage.startsWith("/"))
      problems.push(`${where}: heroImage must be a local /path`);
    if (article.sources.length === 0)
      problems.push(`${where}: needs at least one source`);
    for (const source of article.sources) {
      if (!/^https:\/\//.test(source.url))
        problems.push(`${where}: source "${source.title}" needs an https URL`);
    }
    for (const block of article.blocks) {
      if (block.type === "poll") {
        if (polls.has(block.id))
          problems.push(`${where}: duplicate poll id ${block.id}`);
        polls.add(block.id);
        if (block.options.length < 2 || block.options.length > 6)
          problems.push(`${where}: poll ${block.id} needs 2-6 options`);
      }
      if (block.type === "youtube" && !/^[\w-]{11}$/.test(block.id))
        problems.push(`${where}: bad YouTube id ${block.id}`);
      if (
        block.type === "image" &&
        ((!block.src.startsWith("/") && !OFFICIAL_ART.test(block.src)) ||
          !block.alt.trim())
      )
        problems.push(
          `${where}: images need a local /path or official store art, plus alt text`,
        );
    }
  }
  return problems;
}

/** Light inline formatting for article text: **bold** and [label](https://url). Returns safe segments. */
export type InlinePart =
  | { kind: "text" | "bold"; text: string }
  | { kind: "link"; text: string; href: string };

export function parseInline(text: string): InlinePart[] {
  const parts: InlinePart[] = [];
  const pattern = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(((?:https:\/\/|\/)[^)\s]+)\)/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > last)
      parts.push({ kind: "text", text: text.slice(last, index) });
    if (match[1]) parts.push({ kind: "bold", text: match[1] });
    else parts.push({ kind: "link", text: match[2], href: match[3] });
    last = index + match[0].length;
  }
  if (last < text.length) parts.push({ kind: "text", text: text.slice(last) });
  return parts;
}
