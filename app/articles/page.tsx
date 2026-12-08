import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCardGrid, ArticleCardRow, ArticleCover } from "@/components/article-cards";
import { JsonLd } from "@/components/json-ld";
import { buttonVariants } from "@/components/ui/button";
import { ShareBar } from "@/components/share-bar";
import { ARTICLES } from "@/content/articles";
import { articleHref, PURPOSE_BLURB, PURPOSE_LABEL, PURPOSE_ORDER, PURPOSE_SHELF, toLink, type ArticlePurpose } from "@/lib/articles";
import { formatLongUtc } from "@/lib/format";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";

export const metadata: Metadata = pageMeta({
  title: "Articles: Studio Calls, Drama Checks and Games We Want · GGMetric",
  description: "Our calls on which studios make it, the drama fact-checked, and games we want built. Facts are sourced. Opinions are labeled as ours.",
  path: "/articles",
  image: "/opengraph-image",
});

/** A type gets its own shelf once it has this many articles. */
const SHELF_MIN = 3;

function isPurpose(value: string | undefined): value is ArticlePurpose {
  return Boolean(value && (PURPOSE_ORDER as string[]).includes(value));
}

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<{ type?: string; q?: string; sort?: string }> }) {
  const params = await searchParams;
  const active = isPurpose(params.type) ? params.type : null;
  const q = (params.q ?? "").trim().slice(0, 80);
  const sort = params.sort === "oldest" ? "oldest" : "newest";
  const inUse = PURPOSE_ORDER.filter((purpose) => ARTICLES.some((article) => article.purpose === purpose));
  const filtering = Boolean(active || q || sort === "oldest");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (article: (typeof ARTICLES)[number]) => {
    if (active && article.purpose !== active) return false;
    if (!words.length) return true;
    const hay = [article.title, article.dek, ...article.tags, ...article.gameSlugs, ...article.studioSlugs, article.heroGame ?? ""]
      .join(" ")
      .toLowerCase();
    return words.every((word) => hay.includes(word));
  };
  const results = ARTICLES.filter(matches);
  if (sort === "oldest") results.reverse();
  const featured = filtering ? undefined : ARTICLES[0];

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

      <form action="/articles" className="grid grid-cols-2 gap-2 rounded-md bg-card p-3 ring-1 ring-white/10 md:grid-cols-5">
        <label className="col-span-2 flex flex-col gap-1 text-xs text-muted-foreground">
          Search
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Game, studio, topic..."
            className="h-8 rounded-sm border border-input bg-background px-2 text-sm text-foreground"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Type
          <select name="type" defaultValue={active ?? "all"} className="h-8 rounded-sm border border-input bg-background px-2 text-sm text-foreground">
            <option value="all">All types ({ARTICLES.length})</option>
            {inUse.map((purpose) => (
              <option key={purpose} value={purpose}>
                {PURPOSE_SHELF[purpose]} ({ARTICLES.filter((article) => article.purpose === purpose).length})
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Sort
          <select name="sort" defaultValue={sort} className="h-8 rounded-sm border border-input bg-background px-2 text-sm text-foreground">
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
        </label>
        <div className="col-span-2 flex items-end gap-2 md:col-span-1">
          <button type="submit" className={buttonVariants()}>Filter</button>
          <Link href="/articles" className={buttonVariants({ variant: "outline" })}>Clear</Link>
        </div>
      </form>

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
      ) : filtering ? null : (
        <p className="text-sm text-white/60">No articles here yet.</p>
      )}

      {filtering ? (
        <section className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            {results.length} article{results.length === 1 ? "" : "s"}
            {q ? ` matching "${q}"` : ""}
            {active ? ` in ${PURPOSE_SHELF[active]}` : ""}.
          </p>
          {results.length ? (
            <ArticleCardGrid articles={results.map(toLink)} />
          ) : (
            <div className="rounded-md border border-dashed border-border px-4 py-12 text-center">
              <p className="text-xl font-bold">No articles match these filters</p>
              <Link href="/articles" className={`${buttonVariants({ variant: "outline" })} mt-4`}>Show every article</Link>
            </div>
          )}
        </section>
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
