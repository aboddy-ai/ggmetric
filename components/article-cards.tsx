import Link from "next/link";
import { GameArt } from "@/components/game-art";
import { ArrowSlider } from "@/components/studio-slider";
import { articleHref, PURPOSE_LABEL, type ArticleLink } from "@/lib/articles";
import { formatLongUtc } from "@/lib/format";

/** Home-page-style card row for articles: cover art (or a styled title card), purpose, title, date. */
export function ArticleCardRow({ articles }: { articles: ArticleLink[] }) {
  if (articles.length === 0) return null;
  return (
    <ArrowSlider label="articles">
      {articles.map((article) => (
        <Link
          key={article.slug}
          href={articleHref(article.slug)}
          className="group flex w-44 shrink-0 flex-col transition duration-200 hover:-translate-y-1"
        >
          <div className="relative overflow-hidden rounded-sm ring-1 ring-white/10 transition duration-200 group-hover:brightness-110 group-hover:ring-white/40">
            {article.heroGame ? (
              <GameArt slug={article.heroGame} title={article.title} sizes="176px" className="w-full shadow-none" />
            ) : article.heroImage ? (
              // eslint-disable-next-line @next/next/no-img-element -- our own static SVG art
              <img src={article.heroImage} alt="" className="aspect-[3/4] w-full bg-[#0d0d0d] object-cover" />
            ) : (
              <div className="flex aspect-[3/4] w-full flex-col justify-between bg-gradient-to-br from-[#1f3d24] via-[#141414] to-[#0d0d0d] p-3">
                <span className="text-[10px] font-extrabold tracking-[0.16em] text-[#5ee08a] uppercase">GGMetric</span>
                <span className="line-clamp-5 text-base leading-tight font-extrabold text-white">{article.title}</span>
              </div>
            )}
            <span className="absolute top-2 left-2 rounded-sm bg-black/75 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-[#5ee08a] uppercase">
              {PURPOSE_LABEL[article.purpose]}
            </span>
          </div>
          <div className="mt-2 line-clamp-3 h-[60px] text-sm leading-5 font-semibold group-hover:text-[#5ee08a]">{article.title}</div>
          <div className="mt-1 text-xs text-white/50">{formatLongUtc(article.published)}</div>
        </Link>
      ))}
    </ArrowSlider>
  );
}
