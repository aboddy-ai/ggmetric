import type { Metadata } from "next";
import Link from "next/link";
import { Trophy } from "lucide-react";
import { AwardsConfetti } from "@/components/awards-confetti";
import { GameArt } from "@/components/game-art";
import { JsonLd } from "@/components/json-ld";
import { ScoreRing } from "@/components/score-ring";
import { awardChangeSentence, type AwardWinner } from "@/lib/awards";
import { formatPrecision } from "@/lib/format";
import { loadAwards, type AwardChangeRow, type StoredAward } from "@/lib/queries";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";

const AWARDS_DESCRIPTION = "Biggest Flop and Safest Bet. Open periods can still change. Closed periods stay frozen.";

export const metadata: Metadata = pageMeta({
  title: "Awards · GGMetric",
  description: AWARDS_DESCRIPTION,
  path: "/awards",
});

export default async function AwardsPage() {
  const board = await loadAwards();
  const cancelled = new Set(board.cancelledSlugs);
  const groups = archiveGroups(board.archive);
  return (
    <div className="flex flex-col gap-14">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Awards", path: "/awards" },
        ])}
      />
      <AwardsConfetti />
      <section data-awards-stage className="relative -mx-4 bg-black px-3 py-6 sm:-mx-0 sm:px-2 sm:py-8">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-primary" />
        <div className="relative grid grid-cols-2 items-start gap-3 sm:gap-6">
          <Stage eyebrow="Open quarter" titleTag="h1" period={board.season} cancelled={cancelled} />
          <Stage eyebrow="Open year" titleTag="h2" period={board.year} cancelled={cancelled} />
        </div>
      </section>
      <section className="mx-auto w-full max-w-3xl">
        <ChangeLog label={board.season.period.label} rows={board.season.changes} />
        <div className="mt-10">
          <ChangeLog label={board.year.period.label} rows={board.year.changes} />
        </div>
      </section>
      <section className="mx-auto w-full max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight">Earlier periods</h2>
        <p className="mt-2 max-w-xl text-sm text-white/70">
          These winners are frozen. Open a year to read them. A closed quarter stays on the last day it ended, and a closed year stays on December 31.
        </p>
        {groups.length === 0 ? (
          <p className="mt-4 max-w-xl text-sm text-white/55">
            Awards started with Q4 2026. The first frozen winners appear here when this quarter and year close on December 31, 2026.
          </p>
        ) : null}
        <div className="mt-4 border-t border-white/15">
          {groups.map((group) => (
            <details key={group.year} className="border-b border-white/15">
              <summary className="cursor-pointer list-none py-4 text-xl font-extrabold tracking-tight marker:content-none [&::-webkit-details-marker]:hidden">
                <span className="mr-3 font-mono text-xs tracking-[0.16em] text-[#5ee08a] uppercase">Open</span>
                {group.label}
              </summary>
              <div className="flex flex-col gap-8 pb-8">
                {group.periods.map((item) => (
                  <div key={item.period.key + item.period.kind}>
                    <h3 className="text-lg font-extrabold">{item.period.kind === "year" ? item.period.label : item.period.label}</h3>
                    <p className="mt-1 text-sm text-white/55">Frozen {formatPrecision(item.period.end, "day")}.</p>
                    <div className="mt-4 flex flex-col gap-6">
                      <AwardSpot kind="flop" winner={item.biggestFlop} cancelled={cancelled} />
                      <AwardSpot kind="safe" winner={item.safestBet} cancelled={cancelled} />
                    </div>
                  </div>
                ))}
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}

function untilLine(period: StoredAward): string {
  return `Can still change until ${formatPrecision(period.period.end, "day")}. Not final.`;
}

function Stage({
  eyebrow,
  titleTag,
  period,
  cancelled,
}: {
  eyebrow: string;
  titleTag: "h1" | "h2";
  period: StoredAward;
  cancelled: Set<string>;
}) {
  const Title = titleTag;
  return (
    <div className="flex min-w-0 flex-col border border-primary/70 bg-black">
      <div className="border-b border-primary/40 px-3 py-4 sm:px-5">
        <p className="font-mono text-[10px] tracking-[0.2em] text-[#5ee08a] uppercase sm:text-[11px]">{eyebrow}</p>
        <Title className="mt-1 text-3xl font-extrabold tracking-tight sm:text-5xl">{period.period.label}</Title>
        <p className="mt-2 text-xs font-semibold leading-snug text-[#5ee08a] sm:text-sm">{untilLine(period)}</p>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-3 sm:gap-5 sm:p-5">
        <Honoree kind="flop" winner={period.biggestFlop} cancelled={cancelled} />
        <Honoree kind="safe" winner={period.safestBet} cancelled={cancelled} />
      </div>
    </div>
  );
}

function Honoree({
  kind,
  winner,
  cancelled,
}: {
  kind: "flop" | "safe";
  winner: AwardWinner | null;
  cancelled: Set<string>;
}) {
  const flop = kind === "flop";
  const body = winner ? (
    <Link href={`/games/${winner.slug}`} className="flex w-full flex-col items-center">
          <GameArt
            slug={winner.slug}
            title={winner.title}
            mark
            className={flop ? "w-24 shadow-none sm:w-36" : "w-28 shadow-[0_16px_36px_rgba(16,124,16,0.55)] ring-1 ring-primary sm:w-40"}
            cancelled={cancelled.has(winner.slug)}
          />
      <span className={`mt-3 text-base font-extrabold tracking-tight sm:text-xl ${flop ? "text-white/70" : "text-white"}`}>{winner.title}</span>
      <span className="mt-1 text-xs text-white/50 sm:text-sm">{winner.studioName}</span>
      <span className="mt-3">
        <ScoreRing size="compact" value={winner.launchFlopRisk} caption="FLOP RISK" band={winner.calledBand} />
      </span>
      <span className={`mt-2 text-xs sm:text-sm ${flop ? "text-white/50" : "text-white/80"}`}>{winner.line}</span>
    </Link>
  ) : (
    <p className="text-sm text-white/50">No qualifier.</p>
  );

  if (flop) {
    return (
      <article className="flex flex-col items-center bg-[#050505] px-3 py-5 text-center shadow-[inset_0_22px_48px_rgba(0,0,0,0.95)] ring-1 ring-inset ring-white/10">
        <p className="font-mono text-[10px] tracking-[0.18em] text-white/40 uppercase sm:text-[11px]">Biggest Flop</p>
        {winner?.hindsight ? <p className="mt-1 font-mono text-[10px] tracking-[0.16em] text-[#5ee08a] uppercase">Hindsight</p> : null}
        <div className="mt-4 w-full">{body}</div>
        <Trophy aria-hidden className="mt-4 size-9 rotate-180 text-white/55 sm:size-11" strokeWidth={1.75} />
      </article>
    );
  }

  return (
    <div className="bg-[#0b5a0b] p-1.5 shadow-[0_0_28px_rgba(16,124,16,0.35)]">
      <article className="relative flex flex-col items-center overflow-hidden bg-black px-3 py-5 text-center ring-2 ring-primary">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[radial-gradient(ellipse_at_top,rgba(16,124,16,0.7),transparent_70%)]" />
        <Trophy aria-hidden className="relative size-9 text-primary drop-shadow-[0_0_12px_rgba(94,224,138,0.95)] sm:size-11" strokeWidth={2.25} />
        <p className="relative mt-2 font-mono text-[10px] tracking-[0.18em] text-[#5ee08a] uppercase sm:text-[11px]">Safest Bet</p>
        <div className="relative mt-4 w-full">{body}</div>
      </article>
    </div>
  );
}

function AwardSpot({
  kind,
  winner,
  cancelled,
}: {
  kind: "flop" | "safe";
  winner: AwardWinner | null;
  cancelled: Set<string>;
}) {
  const flop = kind === "flop";
  return (
    <article>
      <h3 className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <Trophy
          aria-hidden
          className={flop ? "size-4 rotate-180 text-white/35" : "size-4 text-primary"}
          strokeWidth={flop ? 1.25 : 2.25}
        />
        <span className="text-base font-extrabold">{flop ? "Biggest Flop" : "Safest Bet"}</span>
        {winner?.hindsight ? <span className="font-mono text-[11px] tracking-[0.16em] text-[#5ee08a] uppercase">Hindsight</span> : null}
      </h3>
      {winner ? (
        <Link href={`/games/${winner.slug}`} className="mt-3 flex items-start gap-4">
          <GameArt
            slug={winner.slug}
            title={winner.title}
            mark
            className="w-16 shrink-0 shadow-none"
            cancelled={cancelled.has(winner.slug)}
          />
          <span className="min-w-0">
            <span className="block text-lg font-extrabold tracking-tight">{winner.title}</span>
            <span className="mt-1 block text-sm text-white/60">{winner.studioName}</span>
            <span className="mt-3 flex items-center gap-3">
              <ScoreRing size="compact" value={winner.launchFlopRisk} caption="FLOP RISK" band={winner.calledBand} />
              <span className="text-sm text-white/75">{winner.line}</span>
            </span>
          </span>
        </Link>
      ) : (
        <p className="mt-2 text-sm text-white/55">No qualifier.</p>
      )}
    </article>
  );
}

function ChangeLog({ label, rows }: { label: string; rows: AwardChangeRow[] }) {
  const seen = new Map<string, string | null>();
  const lines = rows.map((row) => {
    const sentence = awardChangeSentence({
      category: row.category,
      when: chicagoDay(row.at),
      previous: seen.has(row.category) ? { title: seen.get(row.category) ?? null } : null,
      title: row.title,
    });
    seen.set(row.category, row.title);
    return sentence;
  });
  return (
    <div className="mt-8">
      <h2 className="font-mono text-[11px] tracking-[0.18em] text-[#5ee08a] uppercase">Change log · {label}</h2>
      <p className="mt-2 max-w-xl text-sm text-white/60">
        A line is written when the holder changes. Earlier shifts that were not stored are not listed. The current holder is the latest line.
      </p>
      {lines.length ? (
        <ol className="mt-4 flex flex-col gap-3">
          {lines.map((line, index) => (
            <li key={`${index}-${line}`} className="text-sm text-white/85">
              {line}
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-sm text-white/55">No change is stored yet.</p>
      )}
    </div>
  );
}

function chicagoDay(timestamp: string): string {
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(timestamp));
  return formatPrecision(day, "day");
}

function archiveGroups(archive: StoredAward[]) {
  const years = new Map<string, StoredAward[]>();
  for (const item of archive) {
    const year = item.period.kind === "year" ? item.period.key : item.period.key.slice(0, 4);
    const list = years.get(year) ?? [];
    list.push(item);
    years.set(year, list);
  }
  return [...years.entries()]
    .sort((a, b) => Number(b[0]) - Number(a[0]))
    .map(([year, periods]) => ({
      year,
      label: periods.some((item) => item.period.kind === "year") ? year : `${year}, closed quarters`,
      periods: periods.sort((a, b) => {
        if (a.period.kind !== b.period.kind) return a.period.kind === "year" ? -1 : 1;
        return b.period.key.localeCompare(a.period.key);
      }),
    }));
}
