import type { Metadata } from "next";
import Link from "next/link";
import { GameArt } from "@/components/game-art";
import { JsonLd } from "@/components/json-ld";
import { ARTICLE_LINKS } from "@/lib/article-links";
import { articleHref, PURPOSE_LABEL } from "@/lib/articles";
import { formatLongUtc } from "@/lib/format";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";

export const metadata: Metadata = pageMeta({
  title: "Articles: Studio Calls, Drama Checks and Guides · GGMetric",
  description: "Our takes on the news that matters for games: why studios succeed or fail, the drama fact-checked, and guides worth your time.",
  path: "/articles",
});

export default function ArticlesPage() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Articles", path: "/articles" },
        ])}
      />
      <header>
        <p className="font-mono text-[11px] tracking-[0.16em] text-[#5ee08a] uppercase">From the desk</p>
        <h1 className="font-display text-4xl font-extrabold">Articles</h1>
        <p className="mt-2 max-w-3xl text-sm text-white/60">
          Every article has a point: a call on a studio, a fact check on the drama, a guide, or something worth your money.
          Facts are sourced. Opinions are labeled as ours.
        </p>
      </header>
      <ul className="flex flex-col gap-3">
        {ARTICLE_LINKS.map((article) => (
          <li key={article.slug}>
            <Link
              href={articleHref(article.slug)}
              className="flex gap-4 rounded-lg bg-[#141414] p-4 ring-1 ring-white/10 transition hover:ring-[#5ee08a]/60"
            >
              {article.heroGame ? (
                <GameArt slug={article.heroGame} title={article.title} className="w-20 shrink-0 shadow-none" />
              ) : article.heroImage ? (
                // eslint-disable-next-line @next/next/no-img-element -- our own static SVG art
                <img src={article.heroImage} alt="" className="aspect-[3/4] w-20 shrink-0 rounded-sm object-cover" />
              ) : null}
              <span className="min-w-0">
                <span className="text-[11px] font-bold tracking-wide text-[#5ee08a] uppercase">
                  {PURPOSE_LABEL[article.purpose]} · {formatLongUtc(article.published)}
                </span>
                <span className="mt-1 block text-lg leading-snug font-extrabold">{article.title}</span>
                <span className="mt-1 block text-sm text-white/65">{article.dek}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
