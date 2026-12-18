import { publisherPageIndexable } from "@/lib/index-inputs";
import { publisherSnippet } from "@/lib/snippets";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { MissingSlug } from "@/components/missing";
import { displayRelease } from "@/lib/format";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";
import { getPublisherNote } from "@/lib/site-pages";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const publisher = await getPublisherNote(slug);
  if (!publisher)
    return {
      title: "Publisher not found · GGMetric",
      robots: { index: false, follow: true },
    };
  const snippet = publisherSnippet(publisher);
  return pageMeta({
    title: snippet.title,
    description: snippet.description,
    path: `/publishers/${publisher.slug}`,
    index: await publisherPageIndexable(publisher.slug),
  });
}

export default async function PublisherPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const publisher = await getPublisherNote(slug);
  if (!publisher) return <MissingSlug kind="publisher" slug={slug} />;

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8">
      <JsonLd
        data={crumbGraph(
          siteOrigin(),
          [
            { name: "Scoreboard", path: "/" },
            { name: publisher.name, path: `/publishers/${publisher.slug}` },
          ],
          {
            "@type": "Organization",
            name: publisher.name,
            url: `${siteOrigin()}/publishers/${publisher.slug}`,
          },
        )}
      />
      <header>
        <h1 className="text-4xl font-extrabold tracking-tight">
          {publisher.name}
        </h1>
        <p className="mt-3 text-base leading-7 text-white/85">
          {publisherSnippet(publisher).description}
        </p>
      </header>
      <section>
        <h2 className="text-2xl font-extrabold tracking-tight">Studios</h2>
        {publisher.studios.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No studio lists this publisher as the current owner.
          </p>
        ) : (
          <ul className="mt-3 border-t border-white/10">
            {publisher.studios.map((studio) => (
              <li key={studio.slug} className="border-b border-white/10 py-3">
                <Link
                  href={`/studios/${studio.slug}`}
                  className="font-semibold hover:text-[#5ee08a]"
                >
                  {studio.name}
                </Link>
                <p className="mt-1 text-sm text-white/55">
                  {[
                    studio.location,
                    studio.founded
                      ? `Founded ${studio.founded.slice(0, 4)}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ") || "Location and founding date not stored"}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="text-2xl font-extrabold tracking-tight">
          Ownership on file
        </h2>
        {publisher.ownership.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No ownership row names this publisher.
          </p>
        ) : (
          <ul className="mt-3 border-t border-white/10">
            {publisher.ownership.map((row) => (
              <li
                key={`${row.slug}-${row.start_date}`}
                className="flex flex-wrap justify-between gap-2 border-b border-white/10 py-3"
              >
                <Link
                  href={`/studios/${row.slug}`}
                  className="font-semibold hover:text-[#5ee08a]"
                >
                  {row.name}
                </Link>
                <span className="text-sm text-white/55">
                  {row.start_date
                    ? row.start_date.slice(0, 4)
                    : "Start not stored"}
                  {" – "}
                  {row.end_date
                    ? row.end_date.slice(0, 4)
                    : "current or end not stored"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="text-2xl font-extrabold tracking-tight">Games</h2>
        {publisher.games.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No game lists this publisher.
          </p>
        ) : (
          <ul className="mt-3 border-t border-white/10">
            {publisher.games.map((game) => (
              <li
                key={game.slug}
                className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-white/10 py-3"
              >
                <span>
                  <Link
                    href={`/games/${game.slug}`}
                    className="font-semibold hover:text-[#5ee08a]"
                  >
                    {game.title}
                  </Link>
                  <span className="text-white/45"> · </span>
                  <Link
                    href={`/studios/${game.studio_slug}`}
                    className="text-sm text-white/70 hover:text-[#5ee08a]"
                  >
                    {game.studio_name}
                  </Link>
                </span>
                <span className="text-sm text-white/55">
                  {displayRelease(game.release_date, game.release_window) ??
                    "Date not stored"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}
