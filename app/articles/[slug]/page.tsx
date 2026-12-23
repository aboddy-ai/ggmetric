import { clip, DESC_MAX, sentences } from "@/lib/snippets";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBlocks } from "@/components/article-blocks";
import { ArticleCardRow } from "@/components/article-cards";
import { GameArt } from "@/components/game-art";
import { JsonLd } from "@/components/json-ld";
import { ShareBar } from "@/components/share-bar";
import { ARTICLES, getArticle } from "@/content/articles";
import { pollCounts } from "@/lib/article-polls";
import { articleHref, PURPOSE_LABEL, toLink } from "@/lib/articles";
import { query } from "@/lib/db";
import { formatLongUtc } from "@/lib/format";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";

export function generateStaticParams() {
  return ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article)
    return { title: "Article not found · GGMetric", robots: { index: false } };
  // The share card (opengraph-image) is what shows when an article link is posted on X, Discord or Reddit.
  return pageMeta({
    title: `${article.seoTitle ?? clip(article.title, 54)} · GGMetric`,
    description:
      article.seoDescription ??
      sentences(article.dek.split(/(?<=[.!?])\s+/), DESC_MAX),
    path: articleHref(article.slug),
    image: `${articleHref(article.slug)}/opengraph-image`,
  });
}

async function gameTitles(slugs: string[]): Promise<Record<string, string>> {
  if (slugs.length === 0) return {};
  try {
    const rows = await query<{ slug: string; title: string }>(
      "SELECT slug, title FROM games WHERE slug = ANY($1::text[])",
      [slugs],
    );
    return Object.fromEntries(rows.map((row) => [row.slug, row.title]));
  } catch {
    return {};
  }
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const pollIds = article.blocks.flatMap((block) =>
    block.type === "poll" ? [block.id] : [],
  );
  const gameSlugs = [
    ...new Set([
      ...article.gameSlugs,
      ...(article.heroGame ? [article.heroGame] : []),
      ...article.blocks.flatMap((block) =>
        block.type === "game" ? [block.slug] : [],
      ),
    ]),
  ];
  const [polls, games] = await Promise.all([
    pollCounts(pollIds),
    gameTitles(gameSlugs),
  ]);
  const origin = siteOrigin();
  const more = ARTICLES.filter((other) => other.slug !== article.slug).slice(
    0,
    12,
  );

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-6">
      <JsonLd
        data={crumbGraph(
          origin,
          [
            { name: "Scoreboard", path: "/" },
            { name: "Articles", path: "/articles" },
            { name: article.title, path: articleHref(article.slug) },
          ],
          {
            "@type": "NewsArticle",
            headline: article.title,
            description: article.dek,
            datePublished: article.published,
            dateModified: article.updated ?? article.published,
            author:
              article.author === "GGMetric"
                ? { "@type": "Organization", name: "GGMetric", url: origin }
                : { "@type": "Person", name: article.author },
            publisher: {
              "@type": "Organization",
              name: "GGMetric",
              url: origin,
            },
            mainEntityOfPage: `${origin}${articleHref(article.slug)}`,
            image: `${origin}${articleHref(article.slug)}/opengraph-image`,
            keywords: article.tags.join(", "),
          },
        )}
      />
      <header className="flex flex-col gap-3">
        <p className="text-[11px] font-bold tracking-[0.16em] text-[#5ee08a] uppercase">
          <Link href="/articles" className="hover:underline">
            Articles
          </Link>{" "}
          · {PURPOSE_LABEL[article.purpose]}
        </p>
        <h1 className="font-display text-3xl leading-tight font-extrabold md:text-5xl">
          {article.title}
        </h1>
        <p className="text-lg text-white/75">{article.dek}</p>
        <p className="text-xs text-white/45">
          By {article.author} · {formatLongUtc(article.published)}
          {article.updated && article.updated !== article.published
            ? ` · Updated ${formatLongUtc(article.updated)}`
            : ""}
        </p>
        <ShareBar path={articleHref(article.slug)} title={article.title} />
      </header>

      {article.heroImage && !article.heroPortrait ? (
        // eslint-disable-next-line @next/next/no-img-element -- our own static SVG art
        <img
          src={article.heroImage}
          alt=""
          className="block h-auto w-full rounded-xl ring-1 ring-white/10"
        />
      ) : null}

      {/* items-start: the cover keeps its 3:4 box-art shape instead of stretching to the verdict text (tall on mobile). */}
      <div className="flex items-start gap-4 rounded-xl bg-gradient-to-br from-[#1f3d24] to-[#101010] p-4 ring-1 ring-white/10">
        {article.heroGame ? (
          <GameArt
            slug={article.heroGame}
            title={games[article.heroGame] ?? article.title}
            className="w-24 shrink-0 self-start shadow-none md:w-32"
            priority
          />
        ) : article.heroImage && article.heroPortrait ? (
          // eslint-disable-next-line @next/next/no-img-element -- our own static SVG art
          <img
            src={article.heroImage}
            alt=""
            width={900}
            height={1200}
            className="aspect-[3/4] w-24 shrink-0 self-start rounded-sm object-cover ring-1 ring-white/10 md:w-32"
          />
        ) : null}
        <div className="flex flex-col justify-center">
          <p className="font-mono text-[11px] tracking-[0.18em] text-[#5ee08a] uppercase">
            Our verdict
          </p>
          <p className="font-display text-2xl font-extrabold">
            {article.verdict.label}
          </p>
          <p className="mt-1 text-sm leading-6 text-white/75">
            {article.verdict.text}
          </p>
        </div>
      </div>

      <ArticleBlocks blocks={article.blocks} polls={polls} games={games} />

      <footer className="flex flex-col gap-4 border-t border-white/10 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-white/5 p-3 ring-1 ring-white/10">
          <p className="text-sm font-semibold">
            Agree? Disagree? Send it to your squad.
          </p>
          <ShareBar path={articleHref(article.slug)} title={article.title} />
        </div>
        {article.tags.length ? (
          <ul className="flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/65"
              >
                {tag}
              </li>
            ))}
          </ul>
        ) : null}
        <div>
          <h2 className="text-sm font-extrabold tracking-wide text-white/80 uppercase">
            Sources
          </h2>
          <ul className="mt-2 flex flex-col gap-1 text-sm">
            {article.sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener"
                  className="text-[#5ee08a] hover:underline"
                >
                  {source.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
        {more.length ? (
          <div>
            <h2 className="mb-3 text-sm font-extrabold tracking-wide text-white/80 uppercase">
              More From GGMetric
            </h2>
            <ArticleCardRow articles={more.map(toLink)} />
          </div>
        ) : null}
      </footer>
    </article>
  );
}
