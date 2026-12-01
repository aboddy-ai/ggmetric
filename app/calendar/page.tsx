import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { MonthCalendar } from "@/components/month-calendar";
import { formatLongUtc } from "@/lib/format";
import { calendarAnnouncements } from "@/lib/highlights";
import { loadHeroFacts } from "@/lib/queries";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";
import { listCalendar, type CalendarGame } from "@/lib/site-pages";

const CALENDAR_DESCRIPTION = "Release dates stored for tracked games. No estimate of whether a date will hold.";

export const metadata: Metadata = pageMeta({
  title: "Calendar · GGMetric",
  description: CALENDAR_DESCRIPTION,
  path: "/calendar",
});

export default async function CalendarPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [games, facts] = await Promise.all([listCalendar(), loadHeroFacts()]);
  const dated = games.filter((game) => game.release_date);
  const releaseRows = dated.flatMap((game) =>
    game.release_date ? [{ slug: game.slug, title: game.title, date: game.release_date }] : [],
  );
  const announcements = calendarAnnouncements(facts.events, releaseRows);
  const ahead = dated.filter((game) => (game.release_date as string) >= today);
  const past = dated.filter((game) => (game.release_date as string) < today);
  const undated = games.filter((game) => !game.release_date);
  const years = new Map<string, CalendarGame[]>();
  for (const game of [...past].reverse()) {
    const year = (game.release_date as string).slice(0, 4);
    const list = years.get(year) ?? [];
    list.push(game);
    years.set(year, list);
  }

  return (
    <article className="mx-auto flex max-w-6xl flex-col gap-8">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Calendar", path: "/calendar" },
        ])}
      />
      <header>
        <h1 className="text-4xl font-extrabold tracking-tight">Calendar</h1>
        <p className="mt-3 text-base leading-7 text-white/85">
          {dated.length} tracked games have a release date on file. {ahead.length} of those dates are still ahead of{" "}
          {formatLongUtc(today)}. Stored announcements sit on the day they happened. GGMetric does not estimate whether a date will hold.
        </p>
      </header>
      <p className="text-base leading-7 text-white/85">
        Slips that were logged as events are on{" "}
        <Link href="/delays" className="font-semibold text-[#5ee08a] hover:underline">
          the delay list
        </Link>
        .
      </p>

      <MonthCalendar
        today={today}
        games={dated.flatMap((game) =>
          game.release_date
            ? [{ slug: game.slug, title: game.title, release_date: game.release_date, studio_name: game.studio_name }]
            : [],
        )}
        announcements={announcements}
      />

      <section>
        <h2 className="text-2xl font-extrabold tracking-tight">Still ahead</h2>
        {ahead.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No stored release date is still ahead of today.</p>
        ) : (
          <GameList games={ahead} />
        )}
      </section>

      {[...years.entries()].map(([year, rows]) => (
        <section key={year}>
          <h2 className="text-2xl font-extrabold tracking-tight">{year}</h2>
          <GameList games={rows} />
        </section>
      ))}

      <section>
        <h2 className="text-2xl font-extrabold tracking-tight">No day stored</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          These games have a window in the case file and no release date. They are not placed on a day.
        </p>
        {undated.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Every tracked game has a release date.</p>
        ) : (
          <ul className="mt-3 border-t border-white/10">
            {undated.map((game) => (
              <li key={game.slug} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-white/10 py-3">
                <span>
                  <Link href={`/games/${game.slug}`} className="font-semibold hover:text-[#5ee08a]">
                    {game.title}
                  </Link>
                  <span className="text-white/45"> · </span>
                  <Link href={`/studios/${game.studio_slug}`} className="text-sm text-white/70 hover:text-[#5ee08a]">
                    {game.studio_name}
                  </Link>
                </span>
                <span className="text-sm text-white/55">{game.release_window ?? "Window not stored"}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}

function GameList({ games }: { games: CalendarGame[] }) {
  return (
    <ul className="mt-3 border-t border-white/10">
      {games.map((game) => (
        <li key={game.slug} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-white/10 py-3">
          <span>
            <Link href={`/games/${game.slug}`} className="font-semibold hover:text-[#5ee08a]">
              {game.title}
            </Link>
            <span className="text-white/45"> · </span>
            <Link href={`/studios/${game.studio_slug}`} className="text-sm text-white/70 hover:text-[#5ee08a]">
              {game.studio_name}
            </Link>
          </span>
          <span className="text-sm tabular-nums text-white/70">{game.release_window ?? game.release_date}</span>
        </li>
      ))}
    </ul>
  );
}
