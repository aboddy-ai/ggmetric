import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { MonthTabs, monthName, rankByScore, ServiceGrid, TAG_TONES, TrackerTabs, type ServiceItem } from "@/components/service-grid";
import { formatChicago, formatLongUtc } from "@/lib/format";
import { addDays, gamePassEntry, listGamePass, type GamePassEntry, type GamePassTag } from "@/lib/gamepass";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";

export const dynamic = "force-dynamic";

const DESCRIPTION =
  "Every game coming to and leaving Xbox Game Pass, month by month, with day-one releases called before launch and returning games marked.";

export const metadata: Metadata = pageMeta({
  title: "Xbox Game Pass Tracker: What's Coming, Returning, and Leaving · GGMetric",
  description: DESCRIPTION,
  path: "/game-pass",
});

const TONE: Record<GamePassTag, string> = {
  "Day One": TAG_TONES.green,
  Returning: TAG_TONES.blue,
  New: TAG_TONES.gray,
  "Leaving Soon": TAG_TONES.red,
};

function toItem(entry: GamePassEntry, today: string): ServiceItem {
  const when =
    entry.leaving && entry.leaving_since
      ? `Leaving list since ${formatLongUtc(entry.leaving_since)}`
      : entry.day
        ? entry.approximate
          ? "Recently added"
          : `${entry.day > today ? "Arrives" : "Added"} ${formatLongUtc(entry.day)}`
        : entry.coming
          ? "Date not announced"
          : "";
  return {
    id: entry.store_id,
    title: entry.title,
    maker: entry.developer ?? entry.publisher,
    poster: entry.poster_url,
    href: entry.slug ? `/games/${entry.slug}` : null,
    tags: entry.tags.map((tag) => ({ label: tag, tone: TONE[tag] })),
    when: `${when}${entry.platforms.length ? ` · ${entry.platforms.join(" + ")}` : ""}`,
    score: entry.score,
  };
}

export default async function GamePassPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const params = await searchParams;
  const today = new Date().toISOString().slice(0, 10);
  const { rows, lastSync, firstLook, catalog } = await listGamePass();
  const entries = rows.map((row) => gamePassEntry({ ...row, title: row.title.replace(/[™®©]/g, "") }, today, firstLook));
  const undated = rankByScore(entries.filter((entry) => entry.coming && !entry.month));
  const leaving = entries.filter((entry) => entry.leaving).sort((a, b) => a.title.localeCompare(b.title));
  const byMonth = new Map<string, GamePassEntry[]>();
  for (const entry of entries) {
    if (!entry.month) continue;
    byMonth.set(entry.month, [...(byMonth.get(entry.month) ?? []), entry]);
  }
  const months = [...byMonth.keys()].sort();
  const current = today.slice(0, 7);
  const selected =
    params.month && byMonth.has(params.month) ? params.month : byMonth.has(current) ? current : (months.find((m) => m >= current) ?? months.at(-1) ?? null);
  const monthEntries = selected ? rankByScore(byMonth.get(selected) ?? []) : [];
  const added30 = entries.filter((entry) => !entry.coming && entry.day && entry.day >= addDays(today, -30)).length;
  const returning = entries.filter((entry) => entry.tags.includes("Returning")).length;

  return (
    <article className="mx-auto flex max-w-6xl flex-col gap-10">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Game Pass", path: "/game-pass" },
        ])}
      />
      <header>
        <TrackerTabs active="game-pass" />
        <h1 className="mt-5 text-4xl font-extrabold tracking-tight">Game Pass Tracker</h1>
        <p className="mt-2 max-w-3xl text-white/65">
          What&apos;s coming to Game Pass, what&apos;s back, and what&apos;s about to leave. Day-one releases get our call before
          launch; games that are already out get graded on how they actually did, 90 days after release. Games that left
          the service and came back are marked Returning.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Tile value={entries.filter((entry) => entry.coming).length} label="Coming soon" note="Announced for Game Pass" />
          <Tile value={added30} label="Added, last 30 days" note={`${catalog.toLocaleString("en-US")} games in the catalog`} />
          <Tile value={returning} label="Returning" note="Left, then came back" />
          <Tile value={leaving.length} label="Leaving soon" note="Play them while you can" />
        </div>
        {lastSync ? <p className="mt-3 text-xs text-white/45">Last checked {formatChicago(lastSync)}</p> : null}
      </header>

      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed border-white/15 px-5 py-10 text-center text-white/60">
          The first Game Pass check runs within the hour. This page fills in as soon as it does.
        </p>
      ) : null}

      {undated.length ? (
        <section>
          <SectionTitle kicker="Announced, no date yet">Coming Soon</SectionTitle>
          <ServiceGrid items={undated.map((entry) => toItem(entry, today))} />
        </section>
      ) : null}

      {selected ? (
        <section id="month" className="scroll-mt-20">
          <SectionTitle kicker="Month by month">{monthName(selected)}</SectionTitle>
          <MonthTabs months={months} selected={selected} base="/game-pass" counts={new Map(months.map((key) => [key, byMonth.get(key)?.length ?? 0]))} />
          <p className="mt-2 text-xs text-white/45">Ranked: graded games by how they did, then calls by lowest Flop Risk.</p>
          <ServiceGrid items={monthEntries.map((entry) => toItem(entry, today))} ranked />
        </section>
      ) : null}

      {leaving.length ? (
        <section>
          <SectionTitle kicker="Last chance">Leaving Soon</SectionTitle>
          <ServiceGrid items={leaving.map((entry) => toItem(entry, today))} />
        </section>
      ) : null}

      <section className="rounded-lg border border-white/10 px-5 py-4 text-sm leading-6 text-white/60">
        <h2 className="mb-1 font-extrabold text-white">How This Works</h2>
        We check the Game Pass lists the Xbox app shows once a day and keep our own history, so we can tell when a game
        leaves and when it comes back. Every game here is a full GGMetric game: day-one releases are scored before launch
        with the same{" "}
        <Link href="/methodology" className="text-[#5ee08a] hover:underline">
          method
        </Link>{" "}
        as everything else, and every game is graded 90 days after release. Dates are US availability. Join dates are on
        the{" "}
        <Link href="/calendar" className="text-[#5ee08a] hover:underline">
          calendar
        </Link>
        .
      </section>
    </article>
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

function Tile({ value, label, note }: { value: number; label: string; note: string }) {
  return (
    <div className="rounded-lg border border-white/10 px-4 py-3">
      <div className="text-3xl font-extrabold tabular-nums text-[#5ee08a]">{value}</div>
      <div className="mt-1 text-sm font-semibold">{label}</div>
      <div className="truncate text-xs text-white/50">{note}</div>
    </div>
  );
}
