import type { Metadata } from "next";
import Link from "next/link";
import { Trophy } from "lucide-react";
import { AwardsConfetti } from "@/components/awards-confetti";
import { GameArt } from "@/components/game-art";
import { JsonLd } from "@/components/json-ld";
import { ScoreRing } from "@/components/score-ring";
import { AwardSpot } from "@/components/award-spot";
import { EmptyAward } from "@/components/empty-award";
import { awardPeriodSlug } from "@/lib/award-pages";
import {
  awardShortLine,
  raceHistory,
  type AwardCategory,
  type AwardWinner,
  type FieldEntry,
} from "@/lib/awards";
import { AwardMood } from "@/components/motion/award-mood";
import { formatPrecision } from "@/lib/format";
import {
  loadAwards,
  type AwardBoard,
  type AwardChangeRow,
  type StoredAward,
} from "@/lib/queries";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";

const AWARDS_DESCRIPTION =
  "Best Game and Worst Game of each quarter and year, by final score. Open periods can still change. Closed periods stay frozen.";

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
      <section
        data-awards-stage
        className="relative -mx-4 bg-black px-3 py-6 sm:-mx-0 sm:px-2 sm:py-8"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-primary" />
        <div className="relative grid grid-cols-2 items-start gap-3 sm:gap-6">
          <Stage
            eyebrow="Open quarter"
            titleTag="h1"
            period={board.season}
            cancelled={cancelled}
            today={board.today}
          />
          <Stage
            eyebrow="Open year"
            titleTag="h2"
            period={board.year}
            cancelled={cancelled}
            today={board.today}
          />
        </div>
      </section>
      <p className="mx-auto w-full max-w-3xl text-sm text-white/60">
        Best Game and Worst Game are the highest and lowest final scores graded
        in the period. A quarter counts games whose final grade landed in it; a
        year counts games released that year and graded by December 31. Games we
        only scored after launch can win and are marked Hindsight.
      </p>
      <section className="mx-auto w-full max-w-3xl">
        <details className="group border-y border-white/15 py-4">
          <summary className="cursor-pointer list-none text-lg font-extrabold tracking-tight [&::-webkit-details-marker]:hidden">
            How the race moved
            <span className="ml-2 text-sm font-semibold text-[#5ee08a] group-open:hidden">
              Show
            </span>
            <span className="ml-2 hidden text-sm font-semibold text-[#5ee08a] group-open:inline">
              Hide
            </span>
          </summary>
          <div className="mt-4 flex flex-col gap-5">
            <RaceLines
              label={board.season.period.label}
              rows={board.season.changes}
            />
            <RaceLines
              label={board.year.period.label}
              rows={board.year.changes}
            />
          </div>
        </details>
      </section>
      <section className="mx-auto w-full max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight">
          Earlier periods
        </h2>
        <p className="mt-2 max-w-xl text-sm text-white/70">
          These winners are frozen. Open a year to read them. A closed quarter
          stays on the last day it ended, and a closed year stays on December
          31.
        </p>
        {groups.length === 0 ? (
          <p className="mt-4 max-w-xl text-sm text-white/55">
            Awards started with Q4 2026. The first frozen winners appear here
            when this quarter and year close on December 31, 2026.
          </p>
        ) : null}
        <div className="mt-4 border-t border-white/15">
          {groups.map((group) => (
            <details key={group.year} className="border-b border-white/15">
              <summary className="cursor-pointer list-none py-4 text-xl font-extrabold tracking-tight marker:content-none [&::-webkit-details-marker]:hidden">
                <span className="mr-3 font-mono text-xs tracking-[0.16em] text-[#5ee08a] uppercase">
                  Open
                </span>
                {group.label}
              </summary>
              <div className="flex flex-col gap-8 pb-8">
                {group.periods.map((item) => (
                  <div key={item.period.key + item.period.kind}>
                    <h3 className="text-lg font-extrabold">
                      <Link
                        href={`/awards/${awardPeriodSlug(item.period.kind, item.period.key)}`}
                        className="hover:text-[#5ee08a]"
                      >
                        {item.period.label}
                      </Link>
                    </h3>
                    <p className="mt-1 text-sm text-white/55">
                      Frozen {formatPrecision(item.period.end, "day")}.
                    </p>
                    <div className="mt-4 flex flex-col gap-6">
                      <AwardSpot
                        kind="flop"
                        winner={item.biggestFlop}
                        cancelled={cancelled}
                        periodKey={item.period.key}
                      />
                      <AwardSpot
                        kind="safe"
                        winner={item.safestBet}
                        cancelled={cancelled}
                        periodKey={item.period.key}
                      />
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

function closesLine(period: StoredAward, today: string): string {
  const days = Math.round(
    (Date.parse(`${period.period.end}T00:00:00Z`) -
      Date.parse(`${today}T00:00:00Z`)) /
      86_400_000,
  );
  const when =
    days <= 0
      ? "Closes today"
      : days === 1
        ? "Closes tomorrow"
        : `Closes in ${days} days`;
  return `${when}, ${formatPrecision(period.period.end, "day")}. Not final.`;
}

function Stage({
  eyebrow,
  titleTag,
  period,
  cancelled,
  today,
}: {
  eyebrow: string;
  titleTag: "h1" | "h2";
  period: AwardBoard["season"];
  cancelled: Set<string>;
  today: string;
}) {
  const Title = titleTag;
  return (
    <div className="flex min-w-0 flex-col border border-primary/70 bg-black">
      <div className="border-b border-primary/40 px-3 py-4 sm:px-5">
        <p className="font-mono text-[10px] tracking-[0.2em] text-[#5ee08a] uppercase sm:text-[11px]">
          {eyebrow}
        </p>
        <Title className="mt-1 text-3xl font-extrabold tracking-tight sm:text-5xl">
          {period.period.label}
        </Title>
        <p className="mt-2 text-xs font-semibold leading-snug text-[#5ee08a] sm:text-sm">
          {closesLine(period, today)}
        </p>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-3 sm:gap-5 sm:p-5">
        <Honoree
          kind="safe"
          winner={period.safestBet}
          cancelled={cancelled}
          periodKey={period.period.key}
        />
        <Honoree
          kind="flop"
          winner={period.biggestFlop}
          cancelled={cancelled}
          periodKey={period.period.key}
        />
        <Field
          field={period.standing.field}
          pending={period.standing.pending}
          end={period.period.end}
        />
      </div>
    </div>
  );
}

function Honoree({
  kind,
  winner,
  cancelled,
  periodKey,
}: {
  kind: "flop" | "safe";
  winner: AwardWinner | null;
  cancelled: Set<string>;
  periodKey: string;
}) {
  const flop = kind === "flop";
  const body = winner ? (
    <Link
      href={`/games/${winner.slug}`}
      className="relative flex w-full flex-col items-center"
    >
      <GameArt
        slug={winner.slug}
        title={winner.title}
        mark
        className={
          flop
            ? "w-24 shadow-[0_10px_30px_rgba(0,0,0,0.9)] ring-2 ring-[#7a1f1f] [filter:grayscale(0.55)_contrast(1.05)] sm:w-36"
            : "w-28 shadow-[0_0_44px_rgba(255,214,90,0.45),0_16px_36px_rgba(16,124,16,0.55)] ring-2 ring-[#ffd65a] sm:w-40"
        }
        cancelled={cancelled.has(winner.slug)}
      />
      <span
        className={`mt-3 text-base font-extrabold tracking-tight sm:text-xl ${flop ? "text-white/75" : "text-white"}`}
      >
        {winner.title}
      </span>
      <span className="mt-1 text-xs text-white/50 sm:text-sm">
        {winner.studioName}
      </span>
      <span className="mt-3">
        <ScoreRing
          size="compact"
          value={winner.finalScore ?? winner.launchFlopRisk}
          caption="FINAL"
          band={winner.outcomeBand ?? winner.calledBand}
        />
      </span>
      <span
        className={`mt-2 text-xs sm:text-sm ${flop ? "text-white/55" : "text-white/85"}`}
      >
        {awardShortLine(winner)}
      </span>
    </Link>
  ) : (
    <EmptyAward kind={kind} periodKey={periodKey} />
  );

  if (flop) {
    return (
      <article className="relative flex flex-col items-center overflow-hidden bg-[#070505] px-3 py-5 text-center ring-1 ring-inset ring-[#7a1f1f]/60">
        {winner ? <AwardMood kind="worst" /> : null}
        <Trophy
          aria-hidden
          className="relative size-9 rotate-[200deg] text-[#9b3a3a] sm:size-11"
          strokeWidth={1.5}
        />
        <p className="relative mt-2 font-mono text-[10px] tracking-[0.18em] text-[#d46a6a] uppercase sm:text-[11px]">
          Worst Game
        </p>
        {winner?.hindsight ? (
          <p className="relative mt-1 font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">
            Hindsight
          </p>
        ) : null}
        <div className="relative mt-4 w-full">{body}</div>
      </article>
    );
  }

  return (
    <div className="bg-[linear-gradient(135deg,#ffd65a,#0b5a0b_45%,#5ee08a)] p-1.5 shadow-[0_0_40px_rgba(255,214,90,0.25),0_0_28px_rgba(16,124,16,0.4)]">
      <article className="relative flex flex-col items-center overflow-hidden bg-black px-3 py-5 text-center">
        {winner ? <AwardMood kind="best" /> : null}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[radial-gradient(ellipse_at_top,rgba(255,214,90,0.35),rgba(16,124,16,0.45)_45%,transparent_75%)]" />
        <Trophy
          aria-hidden
          className="relative size-11 text-[#ffd65a] drop-shadow-[0_0_14px_rgba(255,214,90,0.95)] sm:size-14"
          strokeWidth={2.25}
        />
        <p className="relative mt-2 font-mono text-[10px] tracking-[0.18em] text-[#ffe27a] uppercase sm:text-[11px]">
          Best Game
        </p>
        {winner?.hindsight ? (
          <p className="relative mt-1 font-mono text-[10px] tracking-[0.16em] text-white/60 uppercase">
            Hindsight
          </p>
        ) : null}
        <div className="relative mt-4 w-full">{body}</div>
      </article>
    </div>
  );
}

/** The field: every graded game when there are six or fewer, otherwise the top three and bottom three. */
function Field({
  field,
  pending,
  end,
}: {
  field: FieldEntry[];
  pending: { slug: string; title: string }[];
  end: string;
}) {
  if (!field.length && !pending.length) return null;
  const rows: (FieldEntry & { rank: number })[] = field.map((entry, index) => ({
    ...entry,
    rank: index + 1,
  }));
  const shown =
    rows.length <= 6 ? rows : [...rows.slice(0, 3), ...rows.slice(-3)];
  const gap = rows.length > 6 ? 3 : -1;
  return (
    <div className="border-t border-white/10 pt-4 text-left">
      <p className="font-mono text-[10px] tracking-[0.18em] text-white/50 uppercase sm:text-[11px]">
        The field · {field.length} graded
      </p>
      {shown.length ? (
        <ol className="mt-2 flex flex-col">
          {shown.map((entry, index) => (
            <li key={entry.slug}>
              {index === gap ? (
                <p className="py-1 text-center text-xs text-white/35">…</p>
              ) : null}
              <Link
                href={`/games/${entry.slug}`}
                className="flex items-baseline gap-2 py-1 text-xs hover:text-white sm:text-sm"
              >
                <span className="w-5 shrink-0 font-mono text-white/40 tabular-nums">
                  {entry.rank}
                </span>
                <span
                  className={`min-w-0 flex-1 truncate ${
                    entry.rank === 1
                      ? "font-semibold text-[#ffe27a]"
                      : entry.rank === rows.length
                        ? "font-semibold text-[#d46a6a]"
                        : "text-white/80"
                  }`}
                >
                  {entry.title}
                </span>
                <span className="shrink-0 text-white/45">{entry.band}</span>
                <span className="w-10 shrink-0 text-right font-mono font-bold tabular-nums">
                  {entry.finalScore}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      ) : null}
      {pending.length ? (
        <p className="mt-3 text-xs leading-5 text-white/55">
          {pending.length === 1
            ? "1 game still gets"
            : `${pending.length} games still get`}{" "}
          a final grade before {formatPrecision(end, "day")}:{" "}
          {pending.slice(0, 3).map((game, index) => (
            <span key={game.slug}>
              {index ? ", " : ""}
              <Link
                href={`/games/${game.slug}`}
                className="text-white/80 hover:underline"
              >
                {game.title}
              </Link>
            </span>
          ))}
          {pending.length > 3 ? ` and ${pending.length - 3} more` : ""}.
        </p>
      ) : null}
    </div>
  );
}

/** How the race moved: one line per award, holders in order, empty spells and repeats left out. */
function RaceLines({ label, rows }: { label: string; rows: AwardChangeRow[] }) {
  const lines = (["safest_bet", "biggest_flop"] as AwardCategory[]).map(
    (category) => ({
      category,
      ...raceHistory(rows, category),
    }),
  );
  return (
    <div>
      <h3 className="font-mono text-[11px] tracking-[0.18em] text-[#5ee08a] uppercase">
        {label}
      </h3>
      <ul className="mt-2 flex flex-col gap-1.5 text-sm text-white/80">
        {lines.map((line) => (
          <li key={line.category}>
            <span className="font-semibold text-white">
              {line.category === "safest_bet" ? "Best Game" : "Worst Game"}:
            </span>{" "}
            {line.holders.length ? line.holders.join(" → ") : "no winner yet"}
            {line.since ? (
              <span className="text-white/50">
                {" "}
                (since {chicagoDay(line.since)})
              </span>
            ) : null}
          </li>
        ))}
      </ul>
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
    const year =
      item.period.kind === "year"
        ? item.period.key
        : item.period.key.slice(0, 4);
    const list = years.get(year) ?? [];
    list.push(item);
    years.set(year, list);
  }
  return [...years.entries()]
    .sort((a, b) => Number(b[0]) - Number(a[0]))
    .map(([year, periods]) => ({
      year,
      label: periods.some((item) => item.period.kind === "year")
        ? year
        : `${year}, closed quarters`,
      periods: periods.sort((a, b) => {
        if (a.period.kind !== b.period.kind)
          return a.period.kind === "year" ? -1 : 1;
        return b.period.key.localeCompare(a.period.key);
      }),
    }));
}
