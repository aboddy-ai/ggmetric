import Link from "next/link";
import { articleHref, PURPOSE_LABEL, type ArticleLink } from "@/lib/articles";

/** Links to our articles about this game or studio. Titles only; the full read lives on the article page. */
export function RelatedReading({ articles }: { articles: ArticleLink[] }) {
  if (articles.length === 0) return null;
  return (
    <section className="rounded-lg bg-card p-4 ring-1 ring-white/10">
      <h2 className="text-sm font-extrabold tracking-wide uppercase">Our Take</h2>
      <ul className="mt-2 flex flex-col gap-2">
        {articles.map((article) => (
          <li key={article.slug}>
            <Link href={articleHref(article.slug)} className="group block">
              <span className="text-[11px] font-bold tracking-wide text-[#5ee08a] uppercase">{PURPOSE_LABEL[article.purpose]}</span>
              <span className="block font-semibold group-hover:text-[#5ee08a]">{article.title}</span>
              <span className="text-xs font-semibold text-[#5ee08a]">Read More →</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
