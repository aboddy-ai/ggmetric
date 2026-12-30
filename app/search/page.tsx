import type { Metadata } from "next";
import Link from "next/link";
import { SearchBox } from "@/components/site-search";
import { rankSearch, searchOrder, type SearchHit, type SearchKind } from "@/lib/site-search";
import { searchDocs } from "@/lib/site-search-index";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search · GGMetric",
  robots: { index: false, follow: true },
};

const KIND_LABEL: Record<SearchKind, string> = { game: "Games", studio: "Studios", article: "Articles", hype: "Hype Check" };

function Result({ hit }: { hit: SearchHit }) {
  return (
    <li className="flex gap-3 py-3">
      {hit.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={hit.image} alt="" className="h-16 w-12 shrink-0 rounded object-cover" loading="lazy" />
      ) : (
        <span className="grid h-16 w-12 shrink-0 place-items-center rounded bg-white/5 text-lg font-extrabold text-white/40">
          {hit.title.slice(0, 1)}
        </span>
      )}
      <div className="min-w-0">
        <p className="truncate text-xs text-white/45">ggmetric.com{hit.href}</p>
        <Link href={hit.href} className="text-lg font-bold text-[#5ee08a] hover:underline">
          {hit.title}
        </Link>
        <p className="text-sm text-white/65">{hit.meta}</p>
      </div>
    </li>
  );
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string; type?: string }> }) {
  const { q = "", type } = await searchParams;
  const query = q.slice(0, 80);
  const all = query.trim().length >= 2 ? rankSearch(query, await searchDocs(), 200) : [];
  const kind = type === "game" || type === "studio" || type === "article" || type === "hype" ? (type as SearchKind) : null;
  const hits = kind ? all.filter((hit) => hit.kind === kind) : all;
  const counts = { game: 0, studio: 0, article: 0, hype: 0 } as Record<SearchKind, number>;
  for (const hit of all) counts[hit.kind] += 1;
  const order: SearchKind[] = searchOrder(query);
  const top = !kind && hits[0] && hits[0].score >= 90 ? hits[0] : null;

  const tab = (value: SearchKind | null, label: string, n: number) => (
    <Link
      key={label}
      href={`/search?q=${encodeURIComponent(query)}${value ? `&type=${value}` : ""}`}
      className={`border-b-2 px-1 pb-2 text-sm font-semibold ${
        kind === value ? "border-[#5ee08a] text-white" : "border-transparent text-white/55 hover:text-white"
      }`}
    >
      {label} <span className="text-white/40">{n}</span>
    </Link>
  );

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-5">
      <SearchBox initial={query} autoFocus={!query} />
      {query.trim().length < 2 ? (
        <p className="text-white/60">Search games, studios, articles and Hype Check questions.</p>
      ) : (
        <>
          <nav className="flex gap-5 border-b border-white/10" aria-label="Result types">
            {tab(null, "All", all.length)}
            {order.map((value) => tab(value, KIND_LABEL[value], counts[value]))}
          </nav>
          <p className="text-sm text-white/50">
            {hits.length === 0 ? `No results for "${query}".` : `${hits.length} results for "${query}"`}
          </p>
          {top ? (
            <section className="rounded-lg border border-[#5ee08a]/30 bg-[#5ee08a]/[0.04] px-4">
              <ul>
                <Result hit={top} />
              </ul>
            </section>
          ) : null}
          {kind ? (
            <ul className="divide-y divide-white/10">
              {hits.map((hit) => (
                <Result key={`${hit.kind}-${hit.slug}`} hit={hit} />
              ))}
            </ul>
          ) : (
            order.map((value) => {
              const group = hits.filter((hit) => hit.kind === value && hit !== top);
              if (group.length === 0) return null;
              return (
                <section key={value}>
                  <h2 className="text-sm font-bold tracking-wide text-white/60 uppercase">{KIND_LABEL[value]}</h2>
                  <ul className="divide-y divide-white/10">
                    {group.slice(0, 8).map((hit) => (
                      <Result key={`${hit.kind}-${hit.slug}`} hit={hit} />
                    ))}
                  </ul>
                  {group.length > 8 ? (
                    <Link
                      href={`/search?q=${encodeURIComponent(query)}&type=${value}`}
                      className="text-sm font-semibold text-[#5ee08a] hover:underline"
                    >
                      All {group.length} {KIND_LABEL[value].toLowerCase()} →
                    </Link>
                  ) : null}
                </section>
              );
            })
          )}
        </>
      )}
    </article>
  );
}
