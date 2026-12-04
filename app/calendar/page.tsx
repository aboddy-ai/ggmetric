import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { MonthCalendar, type MonthCalendarWindow } from "@/components/month-calendar";
import { gameArt } from "@/lib/artwork";
import { loadDbCovers } from "@/lib/db-covers";
import { formatLongUtc } from "@/lib/format";
import { calendarAnnouncements } from "@/lib/highlights";
import { loadHeroFacts } from "@/lib/queries";
import { gradeRunDate, lockDateFor } from "@/lib/reception";
import { daysUntil, windowSlot, type WindowSlot } from "@/lib/release-window";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";
import { listServiceDates } from "@/lib/service-dates";
import { listCalendar, type CalendarGame } from "@/lib/site-pages";

const CALENDAR_DESCRIPTION = "Upcoming release dates and windows for every game GGMetric tracks, with each game's Flop Risk.";

export const metadata: Metadata = pageMeta({
  title: "Release Calendar · GGMetric",
  description: CALENDAR_DESCRIPTION,
  path: "/calendar",
});

const BAND_COLOR: Record<string, string> = {
  Hit: "var(--hit)",
  Solid: "var(--solid)",
  Mixed: "var(--mixed)",
  Flop: "var(--flop)",
};

const OPEN = new Set(["announced", "in_development", "final_year", "launch_window"]);

export default async function CalendarPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [games, facts, , services] = await Promise.all([
    listCalendar(),
    loadHeroFacts(),
    loadDbCovers(),
    listServiceDates(new Date().toISOString().slice(0, 10)).catch(() => []),
  ]);
  const cover = (slug: string) => gameArt(slug)?.cover ?? null;
  const live = games.filter((game) => game.phase !== "cancelled");
  const dated = live.filter((game) => game.release_date);
  const releaseRows = dated.flatMap((game) =>
    game.release_date ? [{ slug: game.slug, title: game.title, date: game.release_date }] : [],
  );
  const announcements = calendarAnnouncements(facts.events, releaseRows);
  const ahead = dated.filter((game) => (game.release_date as string) >= today);
  const past = dated.filter((game) => (game.release_date as string) < today).reverse();

  // Open games with only a window, grouped by the period they name.
  const windowed = live
    .filter((game) => !game.release_date && OPEN.has(game.phase))
    .map((game) => ({ game, slot: windowSlot(game.release_window) }))
    .filter(({ slot }) => slot.kind === "tba" || slot.sort >= today.slice(0, 7))
    .sort((a, b) => a.slot.sort.localeCompare(b.slot.sort) || a.game.title.localeCompare(b.game.title));
  const radar = new Map<string, { slot: WindowSlot; games: CalendarGame[] }>();
  for (const { game, slot } of windowed) {
    const group = radar.get(slot.label) ?? { slot, games: [] };
    group.games.push(game);
    radar.set(slot.label, group);
  }
  const monthWindows: MonthCalendarWindow[] = windowed
    .filter(({ slot }) => slot.kind === "month" && slot.year && slot.month)
    .map(({ game, slot }) => ({
      slug: game.slug,
      title: game.title,
      month: `${slot.year}-${String(slot.month).padStart(2, "0")}`,
      band: game.band,
      cover: cover(game.slug),
    }));

  const next = ahead[0];
  const thisMonth = dated.filter((game) => (game.release_date as string).startsWith(today.slice(0, 7))).length;
  const pastYears = new Map<string, CalendarGame[]>();
  for (const game of past) {
    const year = (game.release_date as string).slice(0, 4);
    const list = pastYears.get(year) ?? [];
    list.push(game);
    pastYears.set(year, list);
  }

  return (
    <article className="mx-auto flex max-w-6xl flex-col gap-10">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Calendar", path: "/calendar" },
        ])}
      />
      <header>
        <p className="font-mono text-[11px] tracking-[0.16em] text-[#5ee08a] uppercase">What&apos;s coming</p>
        <h1 className="text-4xl font-extrabold tracking-tight">Release Calendar</h1>
        <p className="mt-2 max-w-3xl text-white/65">
          Every tracked game with a date or a window, colored by its current Flop Risk band. We don&apos;t guess whether a
          date will hold; slips are on{" "}
          <Link href="/highlights?type=delay" className="font-semibold text-[#5ee08a] hover:underline">
            the delay list
          </Link>
          . A gold Final Score tag marks the day a game&apos;s grade posts: our first update on or after 90 days past launch.
          Updates run every three days, so it can land up to two days after the 90-day mark. Days marked Game Pass or PS Plus are when a game joins the subscription; the full lists are on the{" "}
          <Link href="/game-pass" className="font-semibold text-[#5ee08a] hover:underline">
            Game Pass
          </Link>{" "}
          and{" "}
          <Link href="/ps-plus" className="font-semibold text-[#5ee08a] hover:underline">
            PlayStation Plus
          </Link>{" "}
          trackers.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Tile value={String(ahead.length)} label="Dated and ahead" note={`As of ${formatLongUtc(today)}`} />
          <Tile value={String(windowed.length)} label="Window only" note="Month, quarter, or year" />
          <Tile value={String(thisMonth)} label="This month" note="Releases on a day" />
          <Tile
            value={next ? `${daysUntil(today, next.release_date as string)}d` : "—"}
            label="Next release"
            note={next ? next.title : "Nothing dated yet"}
          />
        </div>
      </header>

      {ahead.length ? (
        <section>
          <SectionTitle kicker="Countdown">Next Up</SectionTitle>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ahead.slice(0, 8).map((game) => (
              <li key={game.slug}>
                <GameCard game={game} cover={cover(game.slug)} meta={countdown(daysUntil(today, game.release_date as string))} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <MonthCalendar
        today={today}
        games={dated.flatMap((game) =>
          game.release_date
            ? [
                {
                  slug: game.slug,
                  title: game.title,
                  release_date: game.release_date,
                  studio_name: game.studio_name,
                  cover: cover(game.slug),
                  band: game.outcome_band ?? game.band,
                  flop_risk: game.flop_risk,
                  locked: game.phase === "locked",
                },
              ]
            : [],
        )}
        announcements={announcements}
        windows={monthWindows}
        services={services.filter((item) => item.date >= `${Number(today.slice(0, 4)) - 1}${today.slice(4)}`)}
        grades={dated.flatMap((game) =>
          game.release_date && game.phase !== "locked" && !game.outcome_band
            ? [
                {
                  slug: game.slug,
                  title: game.title,
                  release: game.release_date.slice(0, 10),
                  due: lockDateFor(game.release_date)!,
                  date: gradeRunDate(game.release_date)!,
                },
              ]
            : [],
        )}
      />

      <section>
        <SectionTitle kicker="Release radar">No Day Yet</SectionTitle>
        <p className="mt-1 max-w-3xl text-sm text-white/60">
          Open games with only a window. They move onto the calendar as soon as a day is announced.
        </p>
        {radar.size === 0 ? (
          <p className="mt-3 text-sm text-white/50">Every open game has a day on file.</p>
        ) : (
          <div className="mt-4 flex flex-col gap-6">
            {[...radar.values()].map(({ slot, games: rows }) => (
              <div key={slot.label}>
                <div className="flex items-baseline gap-3 border-b border-white/10 pb-1.5">
                  <h3 className="text-lg font-extrabold">{slot.label}</h3>
                  <span className="text-xs text-white/45">
                    {rows.length} game{rows.length === 1 ? "" : "s"}
                  </span>
                </div>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {rows.map((game) => (
                    <li key={game.slug}>
                      <GameCard game={game} cover={cover(game.slug)} meta={game.release_window ?? "Not announced"} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      {pastYears.size ? (
        <section>
          <SectionTitle kicker="Already out">Past Releases</SectionTitle>
          <div className="mt-4 flex flex-col gap-2">
            {[...pastYears.entries()].map(([year, rows], index) => (
              <details key={year} open={index === 0} className="rounded-lg border border-white/10 px-4 py-2">
                <summary className="cursor-pointer py-1 text-sm font-semibold">
                  {year} <span className="font-normal text-white/45">· {rows.length} game{rows.length === 1 ? "" : "s"}</span>
                </summary>
                <ul className="mt-2 border-t border-white/10">
                  {rows.map((game) => (
                    <li key={game.slug} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-white/10 py-2 last:border-0">
                      <span>
                        <Link href={`/games/${game.slug}`} className="font-semibold hover:text-[#5ee08a]">
                          {game.title}
                        </Link>
                        <span className="text-white/45"> · </span>
                        <Link href={`/studios/${game.studio_slug}`} className="text-sm text-white/70 hover:text-[#5ee08a]">
                          {game.studio_name}
                        </Link>
                      </span>
                      <span className="flex items-center gap-3 text-sm tabular-nums text-white/60">
                        {game.outcome_band ? (
                          <span className="text-xs font-bold" style={{ color: BAND_COLOR[game.outcome_band] }}>
                            Landed {game.outcome_band}
                          </span>
                        ) : null}
                        {formatLongUtc(game.release_date as string)}
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}

function countdown(days: number): string {
  if (days === 0) return "Out today";
  if (days === 1) return "Tomorrow";
  if (days < 60) return `In ${days} days`;
  return `In ${Math.round(days / 30)} months`;
}

function GameCard({ game, cover, meta }: { game: CalendarGame; cover: string | null; meta: string }) {
  const color = game.band ? BAND_COLOR[game.band] : "rgba(255,255,255,.25)";
  return (
    <Link
      href={`/games/${game.slug}`}
      className="group flex h-full gap-3 rounded-lg border border-white/10 p-2.5 transition hover:border-white/30"
      style={{ borderLeft: `3px solid ${color}` }}
    >
      {cover ? (
        <img src={cover} alt="" loading="lazy" className="h-20 w-[60px] shrink-0 rounded object-cover" />
      ) : (
        <div className="grid h-20 w-[60px] shrink-0 place-items-center rounded bg-white/[0.06] text-[10px] text-white/40">No art</div>
      )}
      <div className="flex min-w-0 flex-col">
        <span className="line-clamp-2 font-extrabold leading-tight group-hover:text-[#5ee08a]">{game.title}</span>
        <span className="truncate text-xs text-white/50">{game.studio_name}</span>
        <span className="mt-auto flex items-baseline gap-2 pt-1 text-xs">
          <span className="font-semibold text-white/80">{meta}</span>
          {game.flop_risk != null && game.band ? (
            <span className="font-bold tabular-nums" style={{ color }}>
              {Math.round(game.flop_risk)} · {game.band}
            </span>
          ) : (
            <span className="text-white/40">Not scored</span>
          )}
        </span>
      </div>
    </Link>
  );
}

function SectionTitle({ kicker, children }: { kicker: string; children: ReactNode }) {
  return (
    <div>
      <p className="font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">{kicker}</p>
      <h2 className="text-2xl font-extrabold tracking-tight">{children}</h2>
    </div>
  );
}

function Tile({ value, label, note }: { value: string; label: string; note: string }) {
  return (
    <div className="rounded-lg border border-white/10 px-4 py-3">
      <div className="text-3xl font-extrabold tabular-nums text-[#5ee08a]">{value}</div>
      <div className="mt-1 text-sm font-semibold">{label}</div>
      <div className="truncate text-xs text-white/50">{note}</div>
    </div>
  );
}
