import type { Metadata } from "next";
import Link from "next/link";
import type { QueryResult, QueryResultRow } from "pg";
import { NextPassLine } from "@/components/next-pass";
import { JsonLd } from "@/components/json-ld";
import { buildStatus, type DayState } from "@/ingest/status";
import { formatChicago, formatNumber, formatPrecision } from "@/lib/format";
import { getDataActivity, getDataHealth } from "@/lib/queries";
import { query } from "@/lib/db";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";

export const dynamic = "force-dynamic";

const DATA_DESCRIPTION = "Live scoreboard counts, outcomes on file, 90 days of scoring activity, and the last data pass.";

export const metadata: Metadata = pageMeta({
  title: "Data · GGMetric",
  description: DATA_DESCRIPTION,
  path: "/data-health",
});

const db = {
  query: async <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) =>
    ({ rows: await query<T>(text, params ?? []) }) as unknown as QueryResult<T>,
};

const BANNER: Record<DayState, { text: string; cls: string }> = {
  ok: { text: "All Systems Operational", cls: "bg-[#3bd671] text-black" },
  degraded: { text: "Partial System Degradation", cls: "bg-[#f5c451] text-black" },
  down: { text: "Major Outage", cls: "bg-[#ff5c5c] text-black" },
  none: { text: "Collecting Data", cls: "bg-white/10 text-white" },
};

function day(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

export default async function DataHealthPage() {
  const [data, activity, status] = await Promise.all([
    getDataHealth(),
    getDataActivity().catch(() => ({ days: [], cancelled: 0, headlines: 0 })),
    buildStatus(db).catch(() => null),
  ]);
  const run = data.run;
  const live = status?.components.map((component) => component.current).filter((state) => state !== "none") ?? [];
  const overall: DayState = !status ? "none" : live.includes("down") ? "down" : live.includes("degraded") ? "degraded" : live.length ? "ok" : "none";
  const outcomes = [
    { name: "Hit", n: data.hit, color: "var(--hit)" },
    { name: "Solid", n: data.solid, color: "var(--solid)" },
    { name: "Mixed", n: data.mixed, color: "var(--mixed)" },
    { name: "Flop", n: data.flop, color: "var(--flop)" },
  ];
  const lockedTotal = outcomes.reduce((sum, row) => sum + row.n, 0);
  const peak = Math.max(1, ...activity.days.map((row) => row.scores + row.events));
  // Square-root scale: one huge day (the case-file import) shouldn't flatten every normal day to nothing.
  const scale = (value: number) => Math.max(6, (Math.sqrt(value) / Math.sqrt(peak)) * 100);
  const scores90 = activity.days.reduce((sum, row) => sum + row.scores, 0);
  const events90 = activity.days.reduce((sum, row) => sum + row.events, 0);

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Data", path: "/data-health" },
        ])}
      />
      <header className="flex items-end justify-between gap-4">
        <h1 className="text-4xl font-extrabold tracking-tight">Data Health</h1>
        {run ? <p className="text-xs text-white/50">Last pass {formatChicago(run.finished_at)}</p> : null}
      </header>

      <Link
        href="/status"
        className={`flex items-center justify-between rounded-lg px-5 py-4 text-lg font-bold transition hover:opacity-90 ${BANNER[overall].cls}`}
      >
        <span>{BANNER[overall].text}</span>
        <span className="text-sm font-semibold opacity-80">View status →</span>
      </Link>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Tile label="Studios tracked" value={data.studios_tracked} note={`${formatNumber(data.studios_closed)} closed`} />
        <Tile label="Scored games" value={data.scored} note={`${formatNumber(data.not_scored)} not scored`} />
        <Tile label="Open games" value={data.open_games} note="Outcome not locked" />
        <Tile label="Locked games" value={data.locked_games} note="Outcome on file" />
        <Tile label="Cancelled" value={activity.cancelled} note="Kept on record" />
        <Tile label="Headlines kept" value={activity.headlines} note="For final grading" />
      </section>

      <section className="rounded-lg border border-white/10 px-5 py-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-extrabold tracking-tight">Locked Outcomes</h2>
          <span className="text-sm text-white/50">{formatNumber(lockedTotal)} graded</span>
        </div>
        <div className="mt-3 flex h-4 overflow-hidden rounded-full bg-white/10">
          {lockedTotal > 0
            ? outcomes.map((row) =>
                row.n ? (
                  <span key={row.name} title={`${row.name}: ${row.n}`} style={{ width: `${(row.n / lockedTotal) * 100}%`, background: row.color }} />
                ) : null,
              )
            : null}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {outcomes.map((row) => (
            <span key={row.name} className="flex items-center gap-1.5">
              <span className="inline-block size-2.5 rounded-sm" style={{ background: row.color }} />
              <span className="text-white/80">{row.name}</span>
              <span className="font-bold tabular-nums" style={{ color: row.color }}>
                {formatNumber(row.n)}
              </span>
              {lockedTotal ? <span className="text-white/45">({Math.round((row.n / lockedTotal) * 100)}%)</span> : null}
            </span>
          ))}
        </div>
        <p className="mt-3 text-xs text-white/45">
          How far each call landed is on{" "}
          <Link href="/receipts" className="text-[#5ee08a] hover:underline">
            Receipts
          </Link>
          .
        </p>
      </section>

      {activity.days.length ? (
        <section className="rounded-lg border border-white/10 px-5 py-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-extrabold tracking-tight">Activity, Last 90 Days</h2>
            <span className="text-sm text-white/50">
              {formatNumber(scores90)} score entries · {formatNumber(events90)} confirmed events
            </span>
          </div>
          <div className="mt-4 flex h-24 items-end gap-[2px]" aria-label="Score entries and events per day, last 90 days">
            {activity.days.map((row, i) => {
              const total = row.scores + row.events;
              return (
                <span
                  key={row.date}
                  title={`${day(row.date)}: ${row.scores} score ${row.scores === 1 ? "entry" : "entries"}, ${row.events} ${row.events === 1 ? "event" : "events"}`}
                  className={`flex flex-1 flex-col justify-end ${i < 60 ? "hidden md:flex" : ""}`}
                  style={{ height: "100%" }}
                >
                  {total === 0 ? (
                    <span className="block h-[2px] rounded-[1px] bg-white/12" />
                  ) : (
                    <>
                      <span className="block rounded-t-[2px] bg-[#f5c451]" style={{ height: `${(scale(total) * row.events) / total}%` }} />
                      <span className="block bg-[#3bd671]" style={{ height: `${(scale(total) * row.scores) / total}%` }} />
                    </>
                  )}
                </span>
              );
            })}
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] text-white/45">
            <span>
              <span className="hidden md:inline">90 days ago</span>
              <span className="md:hidden">30 days ago</span>
            </span>
            <span className="flex gap-3">
              <span className="flex items-center gap-1">
                <span className="inline-block size-2 rounded-sm bg-[#3bd671]" /> Score entries
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block size-2 rounded-sm bg-[#f5c451]" /> Events
              </span>
            </span>
            <span>Today</span>
          </div>
        </section>
      ) : null}

      <section className="rounded-lg border border-white/10">
        <div className="flex items-baseline justify-between border-b border-white/10 px-5 py-3">
          <h2 className="text-lg font-extrabold tracking-tight">Last Pass</h2>
          {run ? (
            <span className="text-sm text-white/50">
              {formatPrecision(run.window_since, "day")} – {formatPrecision(run.window_until, "day")}
            </span>
          ) : null}
        </div>
        {run ? (
          <dl className="grid grid-cols-2 divide-white/10 sm:grid-cols-3">
            <Stat label="Feeds returned" value={run.feeds_returned} />
            <Stat label="Headlines read" value={run.headlines_read} />
            <Stat label="Events kept" value={run.events_kept} />
            <Stat label="Left unconfirmed" value={run.events_unconfirmed} />
            <Stat label="Scores moved" value={run.scores_moved} />
            <Stat label="Corrections" value={run.corrections} />
          </dl>
        ) : (
          <p className="px-5 py-4 text-sm text-white/60">A pass has not been recorded yet.</p>
        )}
        <div className="border-t border-white/10 px-5 pb-4">
          <NextPassLine nextRunAt={data.nextRunAt} />
          <p className="mt-1 text-xs leading-5 text-white/45">
            {data.cadenceMode === "daily"
              ? "A pass runs daily while a backlog is clearing."
              : "A pass runs every 3 days once the backlog is clear."}{" "}
            It reads the news, gathers measured facts, rates open games, and grades games 60 days after release.
          </p>
        </div>
      </section>

      <section className="rounded-lg border border-white/10 px-5 py-4">
        <h2 className="text-lg font-extrabold tracking-tight">Feeds and Sitemaps</h2>
        <p className="mt-1 text-sm text-white/60">Follow every new article and score move, or point a crawler at the site.</p>
        <ul className="mt-3 flex flex-col gap-1.5 text-sm">
          <li>
            <a href="/feed.xml" className="font-semibold text-[#5ee08a] hover:underline">RSS Feed</a>
            <span className="text-white/50"> · articles and score moves</span>
          </li>
          <li>
            <a href="/sitemap.xml" className="font-semibold text-[#5ee08a] hover:underline">Sitemap</a>
            <span className="text-white/50"> · every game, studio and article</span>
          </li>
          <li>
            <a href="/hype-check/sitemap.xml" className="font-semibold text-[#5ee08a] hover:underline">Hype Check Sitemap</a>
            <span className="text-white/50"> · every open question</span>
          </li>
        </ul>
      </section>
    </article>
  );
}

function Tile({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <div className="rounded-lg border border-white/10 px-4 py-3">
      <div className="text-3xl font-extrabold tabular-nums text-[#5ee08a]">{formatNumber(value)}</div>
      <div className="mt-1 text-sm font-semibold">{label}</div>
      <div className="text-xs text-white/50">{note}</div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="border-b border-white/10 px-5 py-3 sm:[&:nth-last-child(-n+3)]:border-b-0">
      <dt className="text-xs text-white/50">{label}</dt>
      <dd className="text-xl font-extrabold tabular-nums">{formatNumber(value)}</dd>
    </div>
  );
}
