import Link from "next/link";
import { GameArt } from "@/components/game-art";
import { ShareBar } from "@/components/share-bar";
import { ArrowSlider } from "@/components/studio-slider";
import { articleHref, PURPOSE_LABEL, type ArticleLink } from "@/lib/articles";
import { formatLongUtc } from "@/lib/format";

/** Cover for an article: game box art, our own hero art, or a styled title card. */
export function ArticleCover({ article, sizes = "176px", className = "" }: { article: ArticleLink; sizes?: string; className?: string }) {
  if (article.heroGame) return <GameArt slug={article.heroGame} title={article.title} sizes={sizes} className={`w-full shadow-none ${className}`} />;
  if (article.heroImage) {
    // Portrait covers match game box art (3:4). Wide style cards stay 16:9 so text is not cropped.
    const frame = article.heroPortrait
      ? "aspect-[3/4] object-cover"
      : "aspect-[16/9] object-contain object-center";
    // eslint-disable-next-line @next/next/no-img-element -- our own static SVG art
    return <img src={article.heroImage} alt="" className={`${frame} w-full bg-[#0d0d0d] ${className}`} />;
  }
  return (
    <div className={`flex aspect-[3/4] w-full flex-col justify-between bg-gradient-to-br from-[#1f3d24] via-[#141414] to-[#0d0d0d] p-3 ${className}`}>
      <span className="text-[10px] font-extrabold tracking-[0.16em] text-[#5ee08a] uppercase">GGMetric</span>
      <span className="line-clamp-5 text-base leading-tight font-extrabold text-white">{PURPOSE_LABEL[article.purpose]}</span>
    </div>
  );
}

/** Home-page-style article card: cover with purpose chip, title, date, quick share. */
export function ArticleCard({ article, share = true }: { article: ArticleLink; share?: boolean }) {
  return (
    <div className="group flex w-44 shrink-0 flex-col">
      <Link href={articleHref(article.slug)} className="flex flex-col transition duration-200 group-hover:-translate-y-1">
        <div className="relative overflow-hidden rounded-sm ring-1 ring-white/10 transition duration-200 group-hover:brightness-110 group-hover:ring-white/40">
          <ArticleCover article={article} />
          <span className="absolute top-2 left-2 rounded-sm bg-black/75 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-[#5ee08a] uppercase">
            {PURPOSE_LABEL[article.purpose]}
          </span>
        </div>
        <div className="mt-2 line-clamp-3 h-[60px] text-sm leading-5 font-semibold group-hover:text-[#5ee08a]">{article.title}</div>
        <div className="mt-1 text-xs text-white/50">{formatLongUtc(article.published)}</div>
      </Link>
      {share ? (
        <div className="mt-2">
          <ShareBar path={articleHref(article.slug)} title={article.title} compact />
        </div>
      ) : null}
    </div>
  );
}

/** A sliding row of article cards, like the home page shelves. */
export function ArticleCardRow({ articles, share = false }: { articles: ArticleLink[]; share?: boolean }) {
  if (articles.length === 0) return null;
  return (
    <ArrowSlider label="articles">
      {articles.map((article) => (
        <ArticleCard key={article.slug} article={article} share={share} />
      ))}
    </ArrowSlider>
  );
}

/** Wrapping grid of article cards, for a single article type. */
export function ArticleCardGrid({ articles }: { articles: ArticleLink[] }) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-8">
      {articles.map((article) => (
        <ArticleCard key={article.slug} article={article} />
      ))}
    </div>
  );
}
