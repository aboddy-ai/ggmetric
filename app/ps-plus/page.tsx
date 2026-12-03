import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { MonthTabs, monthName, rankByScore, ServiceGrid, TAG_TONES, TrackerTabs, type ServiceItem } from "@/components/service-grid";
import { loadDbCovers } from "@/lib/db-covers";
import { formatChicago, formatLongUtc } from "@/lib/format";
import { listPsPlus, psPlusEntry, type PsPlusEntry, type PsPlusTag } from "@/lib/psplus";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";

export const dynamic = "force-dynamic";

const DESCRIPTION =
  "Every PlayStation Plus Monthly Game and Game Catalog addition, month by month, with returning games marked and every game called or graded.";

export const metadata: Metadata = pageMeta({
  title: "PlayStation Plus Tracker: Monthly Games and Game Catalog · GGMetric",
  description: DESCRIPTION,
  path: "/ps-plus",
});

const TONE: Record<PsPlusTag, string> = {
  Essential: TAG_TONES.ps,
  Extra: TAG_TONES.gold,
  Premium: TAG_TONES.gold,
  "Day One": TAG_TONES.green,
  Returning: TAG_TONES.blue,
};

function toItem(entry: PsPlusEntry, today: string): ServiceItem {
  const when = entry.available_from
    ? `${entry.available_from > today ? "Arrives" : "Added"} ${formatLongUtc(entry.available_from)}`
    : "Date not announced";
  return {
    id: `${entry.key}-${entry.available_from}`,
    title: entry.title,
    maker: entry.studio_name,
    poster: entry.poster,
    href: entry.slug ? `/games/${entry.slug}` : null,
    tags: entry.tags.map((tag) => ({ label: tag, tone: TONE[tag] })),
    when: `${when}${entry.platforms.length ? ` · ${entry.platforms.join(" + ")}` : ""}`,
    score: entry.score,
  };
}

export default async function PsPlusPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const params = await searchParams;
  const today = new Date().toISOString().slice(0, 10);
  await loadDbCovers();
  const { rows, lastSync } = await listPsPlus();
  const entries = rows.map((row) => psPlusEntry(row, today));
  const byMonth = new Map<string, PsPlusEntry[]>();
  for (const entry of entries) {
    if (!entry.month) continue;
    byMonth.set(entry.month, [...(byMonth.get(entry.month) ?? []), entry]);
  }
  const months = [...byMonth.keys()].sort();
  const current = today.slice(0, 7);
  const selected =
    params.month && byMonth.has(params.month) ? params.month : byMonth.has(current) ? current : (months.at(-1) ?? null);
  const monthEntries = selected ? byMonth.get(selected) ?? [] : [];
  const essential = rankByScore(monthEntries.filter((entry) => entry.tier === "Essential"));
  const catalog = rankByScore(monthEntries.filter((entry) => entry.tier !== "Essential"));
  const returning = entries.filter((entry) => entry.returning).length;

  return (
    <article className="mx-auto flex max-w-6xl flex-col gap-10">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "PlayStation Plus", path: "/ps-plus" },
        ])}
      />
      <header>
        <TrackerTabs active="ps-plus" />
        <h1 className="mt-5 text-4xl font-extrabold tracking-tight">PlayStation Plus Tracker</h1>
        <p className="mt-2 max-w-3xl text-white/65">
          Every month&apos;s PlayStation Plus Monthly Games (Essential) and Game Catalog additions (Extra and Premium),
          ranked. New releases get our call before launch; games that are already out get graded on how they actually did,
          90 days after release. Games that were in an earlier lineup are marked Returning.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Tile value={monthEntries.length} label={selected ? `In ${monthName(selected)}` : "This month"} note="Across all tiers" />
          <Tile value={essential.length} label="Monthly Games" note="Essential and up" />
          <Tile value={catalog.length} label="Game Catalog" note="Extra and Premium" />
          <Tile value={returning} label="Returning" note="Back from an earlier lineup" />
        </div>
        {lastSync ? <p className="mt-3 text-xs text-white/45">Last checked {formatChicago(lastSync)}</p> : null}
      </header>

      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed border-white/15 px-5 py-10 text-center text-white/60">
          The first PlayStation Plus check runs with the next hourly job. This page fills in as soon as it does.
        </p>
      ) : null}

      {selected ? (
        <section id="month" className="scroll-mt-20">
          <SectionTitle kicker="Month by month">{monthName(selected)}</SectionTitle>
          <MonthTabs months={months} selected={selected} base="/ps-plus" counts={new Map(months.map((key) => [key, byMonth.get(key)?.length ?? 0]))} />
          <h3 className="mt-6 text-lg font-extrabold">Monthly Games</h3>
          <ServiceGrid items={essential.map((entry) => toItem(entry, today))} ranked empty="This month's Monthly Games aren't announced yet." />
          <h3 className="mt-8 text-lg font-extrabold">Game Catalog</h3>
          <ServiceGrid items={catalog.map((entry) => toItem(entry, today))} ranked empty="This month's Game Catalog isn't announced yet." />
        </section>
      ) : null}

      <section className="rounded-lg border border-white/10 px-5 py-4 text-sm leading-6 text-white/60">
        <h2 className="mb-1 font-extrabold text-white">How This Works</h2>
        Sony doesn&apos;t publish a catalog feed, so once a day we read the PlayStation Blog&apos;s PS Plus lineup posts and pull
        out every game, its tier, and the date it arrives. Each game becomes a full GGMetric game, scored with the same{" "}
        <Link href="/methodology" className="text-[#5ee08a] hover:underline">
          method
        </Link>{" "}
        as everything else. Sony doesn&apos;t announce what&apos;s leaving the catalog in its posts, so there&apos;s no Leaving
        Soon list here yet. Arrival dates are on the{" "}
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
      <div className="mt-1 truncate text-sm font-semibold">{label}</div>
      <div className="truncate text-xs text-white/50">{note}</div>
    </div>
  );
}
