import { studioSnippet } from "@/lib/snippets";
import { RelatedReading } from "@/components/related-reading";
import { addReadMore } from "@/lib/article-read-more";
import { articlesForStudio } from "@/lib/article-links";
import { loadDbCovers } from "@/lib/db-covers";
import type { Metadata } from "next";
import Link from "next/link";
import { GameArt } from "@/components/game-art";
import { JsonLd } from "@/components/json-ld";
import {
  HighlightBoard,
  type HighlightRow,
} from "@/components/highlight-board";
import { MissingSlug } from "@/components/missing";
import { PageTabs } from "@/components/page-tabs";
import { SourceGroups } from "@/components/source-groups";
import { StudioGames } from "@/components/studio-games";
import { StudioHero } from "@/components/studio-hero";
import { StudioTimeline } from "@/components/studio-timeline";
import { isCancelledPhase } from "@/lib/cancelled";
import { displayRelease, formatLongUtc, studioAnswer } from "@/lib/format";
import { leadershipBars } from "@/lib/leadership-bars";
import { studioLeaders } from "@/lib/studio-leaders";
import { isUpcomingLaunch } from "@/lib/highlights";
import { highlightOutletAllowed } from "@/lib/outlets";
import { getStudioPage } from "@/lib/queries";
import { isIndieStudio } from "@/lib/indie-studios";
import { pageMeta, siteOrigin, studioStructuredData } from "@/lib/search";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getStudioPage(slug);
  if (!data)
    return {
      title: "Studio not found · GGMetric",
      robots: { index: false, follow: true },
    };
  const snippet = studioSnippet({
    ...data,
    name: data.studio.name,
    location: data.studio.location,
    founded: data.studio.founded,
    closed: data.studio.closed,
    leaders: studioLeaders(data.roles),
  });
  return pageMeta({
    title: snippet.title,
    description: snippet.description,
    path: `/studios/${data.studio.slug}`,
  });
}

export default async function StudioPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await loadDbCovers();
  const { slug } = await params;
  const data = await getStudioPage(slug);
  if (!data) return <MissingSlug kind="studio" slug={slug} />;

  const { studio, score, latestVersion } = data;
  const asOf = score ? formatLongUtc(score.created_at) : "the latest entry";
  const answer = studioAnswer({
    asOf,
    name: studio.name,
    solidOrBetter: data.solidOrBetter,
    graded: data.graded,
    pending: data.pending,
  });
  const sourceCount = data.sourceGroups.reduce(
    (sum, group) => sum + group.sources.length,
    0,
  );
  const bars = [
    ...data.games.map((game) => ({
      slug: game.slug,
      title: game.title,
      dev_start: game.dev_start,
      release_date: game.release_date,
      release_window: game.release_window,
      band: game.outcome_band ?? game.predicted_band,
    })),
    ...data.baseline.map((game) => ({
      slug: game.slug,
      title: game.title,
      dev_start: null,
      release_date: game.release_date,
      release_window: game.release_window,
      band: null,
      baseline: true,
    })),
  ].sort((a, b) => (a.release_date ?? "").localeCompare(b.release_date ?? ""));
  const releaseBySlug = new Map(
    [...data.games, ...data.baseline].map((game) => [
      game.slug,
      game.release_date,
    ]),
  );
  const leaders = leadershipBars(
    data.roles.map((role) => ({
      personName: role.person_name,
      title: role.title,
      start: role.start_date,
      end: role.end_date,
      gameRelease: role.game_slug
        ? (releaseBySlug.get(role.game_slug) ?? null)
        : null,
    })),
    data.events.map((event) => ({
      type: event.type,
      date: event.date,
      headline: event.headline,
    })),
    data.people,
  );
  const people = studioLeaders(data.roles);
  const incomplete = data.roles.filter(
    (role) => !role.start_date || role.game_slug,
  );
  const today = new Date().toISOString().slice(0, 10);
  const highlightRows: HighlightRow[] = await addReadMore(
    data.events
      .filter(
        (event) =>
          !isUpcomingLaunch(event, today) &&
          highlightOutletAllowed(event.headline),
      )
      .map((event) => ({
        ...event,
        event_studio_slug: event.studio_slug,
        event_studio_name: event.studio_name,
        game_studio_slug: event.game_slug ? null : event.studio_slug,
        game_studio_name: event.game_slug ? null : event.studio_name,
        game_cancelled: isCancelledPhase(
          data.games.find((game) => game.slug === event.game_slug)?.phase ??
            data.baseline.find((game) => game.slug === event.game_slug)?.phase,
        ),
      })),
  );

  const catalog = [...data.games].reverse();

  const overview = (
    <div className="flex flex-col gap-8">
      <StudioHero
        slug={studio.slug}
        name={studio.name}
        location={studio.location}
        owner={studio.owner_name}
        ownerSlug={studio.owner_slug}
        founded={studio.founded}
        solidOrBetter={data.solidOrBetter}
        graded={data.graded}
        pending={data.pending}
        lowSample={Boolean(score?.low_sample)}
        closed={studio.closed}
        indie={isIndieStudio(studio.slug)}
      />

      <section>
        <h2 className="text-2xl font-extrabold tracking-tight">
          Who Runs {studio.name}
        </h2>
        {people.length === 0 ? (
          <p className="mt-1 text-sm text-muted-foreground">
            No founders or studio heads are on file yet. GGMetric researches
            studios with an empty leadership record and adds them with a
            source.
          </p>
        ) : (
          <>
            <p className="mt-1 text-sm text-muted-foreground">
              Founders, studio heads and game directors on file, each from a
              cited source.
            </p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {people.slice(0, 9).map((person) => (
                <li key={person.slug}>
                  <Link
                    href={`/people/${person.slug}`}
                    className="block h-full rounded-md border border-white/10 bg-white/[0.03] px-3 py-2 hover:border-[#5ee08a]/60"
                  >
                    <span className="block font-semibold text-white">
                      {person.name}
                    </span>
                    <span className="block text-sm text-muted-foreground">
                      {person.title}
                      {person.game && !person.title.includes(person.game)
                        ? `, ${person.game}`
                        : ""}
                      {person.start
                        ? person.end
                          ? ` · ${person.start.slice(0, 4)}–${person.end.slice(0, 4)}`
                          : ` · since ${person.start.slice(0, 4)}`
                        : person.end
                          ? ` · until ${person.end.slice(0, 4)}`
                          : ""}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section>
        <h2 className="text-2xl font-extrabold tracking-tight">Games</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Newest first. Bands are Hit, Solid, Mixed, and Flop.
        </p>
        {catalog.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No games are recorded for this studio.
          </p>
        ) : (
          <StudioGames games={catalog} />
        )}
      </section>

      {data.baseline.length ? (
        <section>
          <h2 className="text-2xl font-extrabold tracking-tight">
            Earlier, not scored
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Cited by the case file. These games were not given a Flop Risk.
          </p>
          <ul className="mt-4 flex max-w-full min-w-0 gap-3 overflow-x-auto">
            {data.baseline.map((game) => (
              <li key={game.slug} className="w-28 shrink-0">
                <Link href={`/games/${game.slug}`} className="group block">
                  <GameArt
                    slug={game.slug}
                    title={game.title}
                    window={displayRelease(game.release_date, game.release_window)}
                    className="w-full shadow-none"
                    cancelled={isCancelledPhase(game.phase)}
                  />
                  <div className="mt-2 text-sm font-semibold leading-snug group-hover:text-[#5ee08a]">
                    {game.title}
                  </div>
                  <div className="text-xs text-white/50">
                    {displayRelease(game.release_date, game.release_window) ??
                      "Date not set"}
                    {game.metacritic != null ? ` · ${game.metacritic}` : ""}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <RelatedReading articles={articlesForStudio(slug)} />

      <section>
        <h2 className="mb-1 text-2xl font-extrabold tracking-tight">
          Highlights
        </h2>
        <p className="mb-3 text-sm text-muted-foreground">
          The news: closures, layoffs, delays, reveals and launches, newest
          first.
        </p>
        {highlightRows.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No studio events are on file.
          </p>
        ) : (
          <HighlightBoard
            rows={highlightRows}
            types={[...new Set(highlightRows.map((row) => row.type))]}
            games={data.games.map((game) => ({
              slug: game.slug,
              title: game.title,
            }))}
            studios={[{ slug: studio.slug, name: studio.name }]}
            filters={{
              type: "all",
              game: "all",
              studio: "all",
              impact: "all",
              sort: "date",
            }}
            showFilters={false}
            context={{ hideStudioSlug: studio.slug }}
            showSummary
            preview={5}
          />
        )}
      </section>

      <section>
        <h2 className="text-2xl font-extrabold tracking-tight">Timeline</h2>
        <p className="mt-1 mb-3 text-sm text-muted-foreground">
          The studio&apos;s story over the years: its eras, the people who led
          it, its headcount and the games it shipped.
        </p>
        {bars.length === 0 && data.eras.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No timeline rows are stored for this studio.
          </p>
        ) : (
          <StudioTimeline
            eras={data.eras}
            games={bars}
            headcount={data.headcount}
            leaders={leaders}
            pins={data.events.map((event) => ({
              id: event.id,
              date: event.date,
              headline: event.headline,
            }))}
          />
        )}
        {incomplete.length ? (
          <details className="mt-3">
            <summary className="cursor-pointer text-xs font-semibold text-[#5ee08a]">
              Named, without a full tenure ({incomplete.length})
            </summary>
            <ul className="mt-2 text-sm text-muted-foreground">
              {incomplete.map((role) => (
                <li
                  key={`${role.person_slug}-${role.title}-${role.game_slug ?? "studio"}`}
                >
                  <Link
                    href={`/people/${role.person_slug}`}
                    className="hover:text-[#5ee08a]"
                  >
                    {role.person_name}
                  </Link>
                  {`, ${role.title}`}
                  {role.game_title ? ` on ${role.game_title}` : ""}
                  {role.end_date
                    ? `, through ${role.end_date.slice(0, 4)}`
                    : ""}
                  {!role.start_date
                    ? ". Start date is not in the case file."
                    : ""}
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </section>

      <details>
        <summary className="cursor-pointer text-xs font-semibold text-[#5ee08a]">
          What is not scored
        </summary>
        <dl className="mt-3 grid max-w-xl grid-cols-[9rem_1fr] gap-y-2 text-sm">
          <dt className="text-muted-foreground">Studio score</dt>
          <dd>{score?.success_score ?? "Not scored"}</dd>
          <dt className="text-muted-foreground">Studio flop risk</dt>
          <dd>{score?.studio_flop_risk ?? "Not scored"}</dd>
        </dl>
        <p className="mt-3 max-w-3xl text-sm text-muted-foreground">{answer}</p>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          {latestVersion?.weights.studioFlopRisk.gap}
        </p>
      </details>
    </div>
  );

  return (
    <div>
      <JsonLd
        data={studioStructuredData({
          origin: siteOrigin(),
          name: studio.name,
          description: answer,
          path: `/studios/${studio.slug}`,
          location: studio.location,
          founded: studio.founded,
          ownerName: studio.owner_name,
          ownerPath: studio.owner_slug
            ? `/publishers/${studio.owner_slug}`
            : null,
          successScore: score?.success_score ?? null,
          founders: people.filter((p) => p.founder),
        })}
      />
      <p className="mb-4 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-[#5ee08a]">
          Scoreboard
        </Link>
        {" / "}
        {studio.name}
      </p>
      <PageTabs
        overview={overview}
        sources={<SourceGroups groups={data.sourceGroups} />}
        sourceCount={sourceCount}
      />
    </div>
  );
}
