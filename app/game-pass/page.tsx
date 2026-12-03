import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { formatChicago, formatLongUtc } from "@/lib/format";
import { addDays, gamePassEntry, listGamePass, rankEntries, type GamePassEntry, type GamePassTag } from "@/lib/gamepass";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";

export const dynamic = "force-dynamic";

const DESCRIPTION =
  "Every game coming to and leaving Xbox Game Pass, month by month, with day-one releases called before launch and returning games marked.";

export const metadata: Metadata = pageMeta({
  title: "Xbox Game Pass Tracker: What's Coming, Returning, and Leaving · GGMetric",
  description: DESCRIPTION,
  path: "/game-pass",
});

const BAND_COLOR: Record<string, string> = { Hit: "var(--hit)", Solid: "var(--solid)", Mixed: "var(--mixed)", Flop: "var(--flop)" };
const TAG_TONE: Record<GamePassTag, string> = {
  "Day One": "bg-[#107c10] text-white",
  Returning: "bg-[#5aa9ff]/20 text-[#7cc4ff]",
  New: "bg-white/10 text-white/80",
  "Leaving Soon": "bg-[#ff5c5c]/20 text-[#ff8a8a]",
};
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function monthLabel(key: string): string {
  const [year, month] = key.split("-").map(Number);
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

export default async function GamePassPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const params = await searchParams;
  const today = new Date().toISOString().slice(0, 10);
  const { rows, lastSync, firstLook, catalog } = await listGamePass();
  const entries = rows.map((row) => gamePassEntry({ ...row, title: row.title.replace(/[™®©]/g, "") }, today, firstLook));
  const undated = rankEntries(entries.filter((entry) => entry.coming && !entry.month));
  const leaving = entries.filter((entry) => entry.leaving).sort((a, b) => a.title.localeCompare(b.title));
  const byMonth = new Map<string, GamePassEntry[]>();
  for (const entry of entries) {
    if (!entry.month) continue;
    const list = byMonth.get(entry.month) ?? [];
    list.push(entry);
    byMonth.set(entry.month, list);
  }
  const months = [...byMonth.keys()].sort();
  const current = today.slice(0, 7);
  const selected =
    params.month && byMonth.has(params.month) ? params.month : byMonth.has(current) ? current : (months.find((m) => m >= current) ?? months.at(-1) ?? null);
  const monthEntries = selected ? rankEntries(byMonth.get(selected) ?? []) : [];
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
        <p className="font-mono text-[11px] tracking-[0.16em] text-[#5ee08a] uppercase">Xbox Game Pass</p>
        <h1 className="text-4xl font-extrabold tracking-tight">Game Pass Tracker</h1>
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
          <Grid entries={undated} today={today} />
        </section>
      ) : null}

      {selected ? (
        <section id="month" className="scroll-mt-20">
          <SectionTitle kicker="Month by month">{monthLabel(selected)}</SectionTitle>
          <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
            {months.map((key) => (
              <Link
                key={key}
                href={`/game-pass?month=${key}#month`}
                scroll={false}
                className={`flex min-w-16 shrink-0 flex-col items-center rounded-md border px-2 py-1.5 text-xs transition ${
                  key === selected ? "border-[#5ee08a] bg-[#5ee08a]/15 text-white" : "border-white/10 text-white/60 hover:border-white/30"
                }`}
              >
                <span className="font-semibold">
                  {MONTH_NAMES[Number(key.slice(5)) - 1].slice(0, 3)} {key.slice(2, 4)}
                </span>
                <span className="text-[10px] font-bold text-[#5ee08a]">{byMonth.get(key)?.length}</span>
              </Link>
            ))}
          </div>
          <p className="mt-2 text-xs text-white/45">Ranked: graded games by how they did, then calls by lowest Flop Risk.</p>
          <Grid entries={monthEntries} today={today} ranked />
        </section>
      ) : null}

      {leaving.length ? (
        <section>
          <SectionTitle kicker="Last chance">Leaving Soon</SectionTitle>
          <Grid entries={leaving} today={today} />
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
        as everything else, and every game is graded 90 days after release. Dates are US availability.
      </section>
    </article>
  );
}

function Grid({ entries, today, ranked = false }: { entries: GamePassEntry[]; today: string; ranked?: boolean }) {
  if (!entries.length) return <p className="mt-3 text-sm text-white/50">Nothing on file for this month yet.</p>;
  return (
    <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {entries.map((entry, index) => (
        <li key={entry.store_id}>
          <Card entry={entry} today={today} rank={ranked ? index + 1 : null} />
        </li>
      ))}
    </ol>
  );
}

function Card({ entry, today, rank }: { entry: GamePassEntry; today: string; rank: number | null }) {
  const body = (
    <div className="flex h-full gap-3 rounded-lg border border-white/10 p-2.5 transition hover:border-white/30">
      <div className="relative shrink-0">
        {entry.poster_url ? (
          <img src={entry.poster_url} alt="" loading="lazy" className="h-28 w-[75px] rounded object-cover" />
        ) : (
          <div className="grid h-28 w-[75px] place-items-center rounded bg-white/[0.06] text-[10px] text-white/40">No art</div>
        )}
        {rank ? (
          <span className="absolute -top-1.5 -left-1.5 grid size-6 place-items-center rounded-full bg-black text-[11px] font-extrabold ring-1 ring-white/30">
            {rank}
          </span>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap gap-1">
          {entry.tags.map((tag) => (
            <span key={tag} className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${TAG_TONE[tag]}`}>
              {tag}
            </span>
          ))}
        </div>
        <span className="mt-1 line-clamp-2 font-extrabold leading-tight">{entry.title}</span>
        <span className="truncate text-xs text-white/50">{entry.developer ?? entry.publisher}</span>
        <span className="text-xs text-white/45">
          {entry.leaving && entry.leaving_since
            ? `Leaving list since ${formatLongUtc(entry.leaving_since)}`
            : entry.day
              ? entry.approximate
                ? "Recently added"
                : `${entry.day > today ? "Arrives" : "Added"} ${formatLongUtc(entry.day)}`
              : entry.coming
                ? "Date not announced"
                : ""}
          {entry.platforms.length ? ` · ${entry.platforms.join(" + ")}` : ""}
        </span>
        <div className="mt-auto pt-1.5 text-xs">
          <Score entry={entry} />
        </div>
      </div>
    </div>
  );
  return entry.slug ? (
    <Link href={`/games/${entry.slug}`} className="block h-full">
      {body}
    </Link>
  ) : (
    body
  );
}

function Score({ entry }: { entry: GamePassEntry }) {
  const score = entry.score;
  if (score.kind === "graded") {
    return (
      <span className="font-bold" style={{ color: BAND_COLOR[score.band] }}>
        Graded {score.band}
        {score.value != null ? ` · ${Math.round(score.value)}/100` : ""}
      </span>
    );
  }
  if (score.kind === "call") {
    return (
      <span className="font-bold" style={{ color: BAND_COLOR[score.band] }}>
        Our call: {score.band} · Flop Risk {Math.round(score.value)}
      </span>
    );
  }
  if (score.kind === "pending") {
    return <span className="text-white/50">{score.until ? `Graded ${formatLongUtc(score.until)}` : "Grade coming on the next run"}</span>;
  }
  if (score.kind === "awaiting") return <span className="text-white/50">Our call is coming</span>;
  return <span className="text-white/40">Being added to GGMetric</span>;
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
