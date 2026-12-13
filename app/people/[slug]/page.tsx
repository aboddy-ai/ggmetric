import { personPageIndexable } from "@/lib/index-inputs";
import { personSnippet } from "@/lib/snippets";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { MissingSlug } from "@/components/missing";
import { formatPrecision } from "@/lib/format";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";
import { getPersonNote } from "@/lib/site-pages";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const person = await getPersonNote(slug);
  if (!person)
    return {
      title: "Person not found · GGMetric",
      robots: { index: false, follow: true },
    };
  const snippet = personSnippet(person);
  return pageMeta({
    title: snippet.title,
    description: snippet.description,
    path: `/people/${person.slug}`,
    index: await personPageIndexable(person.slug),
  });
}

export default async function PersonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const person = await getPersonNote(slug);
  if (!person) return <MissingSlug kind="person" slug={slug} />;

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8">
      <JsonLd
        data={crumbGraph(
          siteOrigin(),
          [
            { name: "Scoreboard", path: "/" },
            { name: person.name, path: `/people/${person.slug}` },
          ],
          {
            "@type": "Person",
            name: person.name,
            url: `${siteOrigin()}/people/${person.slug}`,
          },
        )}
      />
      <header>
        <h1 className="text-4xl font-extrabold tracking-tight">
          {person.name}
        </h1>
        <p className="mt-3 text-base leading-7 text-white/85">
          Roles and confirmed events stored for {person.name}. No biography is
          on file.
        </p>
      </header>
      <section>
        <h2 className="text-2xl font-extrabold tracking-tight">Roles</h2>
        {person.roles.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No role is stored for this person.
          </p>
        ) : (
          <ul className="mt-3 border-t border-white/10">
            {person.roles.map((role) => (
              <li
                key={`${role.title}-${role.studio_slug}-${role.game_slug}`}
                className="border-b border-white/10 py-3"
              >
                <p className="font-semibold">{role.title}</p>
                <p className="mt-1 text-sm text-white/70">
                  {role.studio_slug && role.studio_name ? (
                    <Link
                      href={`/studios/${role.studio_slug}`}
                      className="hover:text-[#5ee08a]"
                    >
                      {role.studio_name}
                    </Link>
                  ) : (
                    "Studio not stored"
                  )}
                  {role.game_slug && role.game_title ? (
                    <>
                      {" · "}
                      <Link
                        href={`/games/${role.game_slug}`}
                        className="hover:text-[#5ee08a]"
                      >
                        {role.game_title}
                      </Link>
                    </>
                  ) : null}
                </p>
                <p className="mt-1 text-sm text-white/45">
                  {spanLabel(role.start_date, role.end_date)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="text-2xl font-extrabold tracking-tight">Events</h2>
        {person.events.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No confirmed event names this person.
          </p>
        ) : (
          <ul className="mt-3 border-t border-white/10">
            {person.events.map((event) => (
              <li key={event.id} className="border-b border-white/10 py-3">
                <p className="text-sm text-white/45">
                  {event.date
                    ? formatPrecision(event.date, event.date_precision)
                    : "Date not set"}
                  {event.studio_slug && event.studio_name ? (
                    <>
                      {" · "}
                      <Link
                        href={`/studios/${event.studio_slug}`}
                        className="hover:text-[#5ee08a]"
                      >
                        {event.studio_name}
                      </Link>
                    </>
                  ) : null}
                  {event.game_slug && event.game_title ? (
                    <>
                      {" · "}
                      <Link
                        href={`/games/${event.game_slug}`}
                        className="hover:text-[#5ee08a]"
                      >
                        {event.game_title}
                      </Link>
                    </>
                  ) : null}
                </p>
                <p className="mt-1 leading-snug">{event.headline}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}

function spanLabel(start: string | null, end: string | null) {
  if (!start && !end) return "Dates not stored";
  const from = start ? storedDate(start) : "start not stored";
  const to = end ? storedDate(end) : "no end stored";
  return `${from} – ${to}`;
}

function storedDate(date: string) {
  const [year, month, day] = date.slice(0, 10).split("-");
  if (month === "01" && day === "01") return year;
  if (day === "01") return formatPrecision(date, "month");
  return formatPrecision(date, "day");
}
