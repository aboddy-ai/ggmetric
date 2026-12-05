import type { Article } from "@/lib/articles";
import { sortArticles } from "@/lib/articles";
import pubgCreatorStudioBankrupt from "./pubg-creator-studio-bankrupt";
import twitchNewCeoStephenGillett from "./twitch-new-ceo-stephen-gillett";

/** Every published article. Add new ones here (newest-first sorting is automatic). */
export const ARTICLES: Article[] = sortArticles([pubgCreatorStudioBankrupt, twitchNewCeoStephenGillett]);

export function getArticle(slug: string): Article | undefined {
  return ARTICLES.find((article) => article.slug === slug);
}
