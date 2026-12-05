// Highlight id to article for the highlight board Read More link. Kept apart from article bodies so the browser bundle stays small. lib/articles.test.ts checks it matches content/articles.
export const HIGHLIGHT_ARTICLES: Record<string, { slug: string; title: string }> = {};
