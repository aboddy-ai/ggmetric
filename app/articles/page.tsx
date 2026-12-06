import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCardGrid, ArticleCardRow, ArticleCover } from "@/components/article-cards";
import { JsonLd } from "@/components/json-ld";
import { ShareBar } from "@/components/share-bar";
import { ARTICLES } from "@/content/articles";
import { articleHref, PURPOSE_BLURB, PURPOSE_LABEL, PURPOSE_ORDER, PURPOSE_SHELF, toLink, type ArticlePurpose } from "@/lib/articles";
import { formatLongUtc } from "@/lib/format";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";

export const metadata: Metadata = pageMeta({
  title: "Articles: Studio Calls, Drama Checks and Games We Want · GGMetric",
  description: "Our calls on which studios make it, the drama fact-checked, and games we want built. Facts are sourced. Opinions are labeled as ours.",
  path: "/articles",
});

/** A type gets its own shelf once it has this many articles. */
const SHELF_MIN = 3;

function isPurpose(value: string | undefined): value is ArticlePurpose {
  return Boolean(value && (PURPOSE_ORDER as string[]).includes(value));
}

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const active = isPurpose(type) ? type : null;
  const inUse = PURPOSE_ORDER.filter((purpose) => ARTICLES.some((article) => article.purpose === purpose));
  const pool = active ? ARTICLES.filter((article) => article.purpose === active) : ARTICLES;
  const featured = pool[0];
  const rest = pool.slice(1);

  return (
    <div className="flex flex-col gap-8">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Articles", path: "/articles" },
        ])}
      />
      <header>
        <p className="font-mono text-[11px] tracking-[0.16em] text-[#5ee08a] uppercase">From the desk</p>
        <h1 className="font-display text-4xl font-extrabold">{active ? PURPOSE_SHELF[active] : "Articles"}</h1>
        <p className="mt-2 max-w-3xl text-sm text-white/60">
          {active
            ? PURPOSE_BLURB[active]
            : "Every article has a point: a call on a studio, a fact check on the drama, or a game we want built. Facts are sourced. Opinions are labeled as ours."}
        </p>
      </header>

      <nav aria-label="Article types" className="flex flex-wrap gap-2">
        <Link
          href="/articles"
          className={`rounded-full px-3 py-1.5 text-xs font-bold ring-1 transition ${active ? "bg-white/5 text-white/70 ring-white/10 hover:text-[#5ee08a]" : "bg-[#5ee08a] text-black ring-[#5ee08a]"}`}
        >
          All <span className="opacity-70">{ARTICLES.length}</span>
        </Link>
        {inUse.map((purpose) => {
          const count = ARTICLES.filter((article) => article.purpose === purpose).length;
          const on = active === purpose;
          return (
            <Link
              key={purpose}
              href={`/articles?type=${purpose}`}
              className={`rounded-full px-3 py-1.5 text-xs font-bold ring-1 transition ${on ? "bg-[#5ee08a] text-black ring-[#5ee08a]" : "bg-white/5 text-white/70 ring-white/10 hover:text-[#5ee08a]"}`}
            >
              {PURPOSE_SHELF[purpose]} <span className="opacity-70">{count}</span>
            </Link>
          );
        })}
      </nav>

      {featured ? (
        <section aria-label="Latest article" className="overflow-hidden rounded-xl bg-gradient-to-br from-[#1f3d24] via-[#141414] to-[#0d0d0d] ring-1 ring-white/10">
          <div className="flex flex-col gap-5 p-5 md:flex-row md:items-stretch">
            <Link href={articleHref(featured.slug)} className="w-40 shrink-0 self-start overflow-hidden rounded-sm ring-1 ring-white/15 md:w-48">
              <ArticleCover article={toLink(featured)} sizes="192px" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <p className="text-[11px] font-bold tracking-[0.16em] text-[#5ee08a] uppercase">
                Latest · {PURPOSE_LABEL[featured.purpose]} · {formatLongUtc(featured.published)}
              </p>
              <Link href={articleHref(featured.slug)} className="font-display text-2xl leading-tight font-extrabold hover:text-[#5ee08a] md:text-3xl">
                {featured.title}
              </Link>
              <p className="max-w-3xl text-sm leading-6 text-white/70">{featured.dek}</p>
              <div className="max-w-2xl rounded-lg bg-black/30 p-3 ring-1 ring-white/10">
                <p className="font-mono text-[10px] tracking-[0.18em] text-[#5ee08a] uppercase">Our verdict</p>
                <p className="font-extrabold">{featured.verdict.label}</p>
                <p className="mt-0.5 text-sm text-white/70">{featured.verdict.text}</p>
              </div>
              <div className="mt-auto flex flex-wrap items-center gap-4 pt-1">
                <Link href={articleHref(featured.slug)} className="rounded-md bg-[#5ee08a] px-4 py-2 text-sm font-extrabold text-black hover:brightness-110">
                  Read the Article
                </Link>
                <ShareBar path={articleHref(featured.slug)} title={featured.title} />
              </div>
            </div>
          </div>
        </section>
      ) : (
        <p className="text-sm text-white/60">No articles here yet.</p>
      )}

      {active ? (
        rest.length ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-extrabold tracking-tight">More {PURPOSE_SHELF[active]}</h2>
            <ArticleCardGrid articles={rest.map(toLink)} />
          </section>
        ) : null
      ) : (
        <>
          {(() => {
            // Types with fewer than SHELF_MIN articles share one mixed row so the page never shows lonely shelves.
            const small = ARTICLES.filter(
              (article) => article.slug !== featured?.slug && ARTICLES.filter((other) => other.purpose === article.purpose).length < SHELF_MIN,
            );
            return small.length ? (
              <section className="flex flex-col gap-3">
                <h2 className="text-xl font-extrabold tracking-tight">More Articles</h2>
                <ArticleCardRow articles={small.map(toLink)} share />
              </section>
            ) : null;
          })()}
          {inUse.map((purpose) => {
          const all = ARTICLES.filter((article) => article.purpose === purpose);
          if (all.length < SHELF_MIN) return null;
          const shelf = all.filter((article) => article.slug !== featured?.slug);
          if (shelf.length === 0) return null;
          return (
            <section key={purpose} className="flex flex-col gap-3">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold tracking-tight">{PURPOSE_SHELF[purpose]}</h2>
                  <p className="text-xs text-white/55">{PURPOSE_BLURB[purpose]}</p>
                </div>
                <Link href={`/articles?type=${purpose}`} className="shrink-0 text-xs font-bold text-[#5ee08a] hover:underline">
                  See all →
                </Link>
              </div>
              <ArticleCardRow articles={shelf.map(toLink)} share />
            </section>
          );
          })}
        </>
      )}
    </div>
  );
}
