import type { Metadata } from "next";
import Link from "next/link";
import { NextPassLine } from "@/components/next-pass";
import { missingFactKeys } from "@/ingest/facts";
import { formatChicago, formatNumber, formatPrecision } from "@/lib/format";
import { JsonLd } from "@/components/json-ld";
import { getDataHealth } from "@/lib/queries";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";

const DATA_DESCRIPTION = "Live scoreboard counts and the last news pass on file.";

export const metadata: Metadata = pageMeta({
  title: "Data · GGMetric",
  description: DATA_DESCRIPTION,
  path: "/data-health",
});

export default async function DataHealthPage() {
  const data = await getDataHealth();
  const run = data.run;
  const missing = missingFactKeys();

  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-8">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Data", path: "/data-health" },
        ])}
      />
      <header>
        <h1 className="text-4xl font-extrabold tracking-tight">Data health</h1>
        <div className="mt-4 flex flex-col gap-3 text-base leading-7 text-white/85">
          <p>
            GGMetric tracks {count(data.studios_tracked, "studio")}. {count(data.studios_closed, "of them is", "of them are")}{" "}
            marked closed.
          </p>
          <p>
            {count(data.scored, "game has", "games have")} an official Flop Risk.{" "}
            {count(data.not_scored, "game is", "games are")} not scored.
          </p>
          <p>
            {count(data.open_games, "scored game is", "scored games are")} still open.{" "}
            {count(data.locked_games, "game is", "games are")} locked, with the launch-day call and an outcome kept on
            the page.
          </p>
        </div>
      </header>

      <p className="text-base leading-7 text-white/85">
        Graded calls, and how far each one landed, are on the{" "}
        <Link href="/track-record" className="font-semibold text-[#5ee08a] hover:underline">
          Track Record
        </Link>
        . The event feed for tracked games and studios is in{" "}
        <Link href="/highlights" className="font-semibold text-[#5ee08a] hover:underline">
          Highlights
        </Link>
        .
      </p>

      <dl className="border-t border-white/10">
        <Row label="Studios tracked" value={data.studios_tracked} note={`${formatNumber(data.studios_closed)} marked closed`} />
        <Row label="Scored games" value={data.scored} note={`${formatNumber(data.not_scored)} not scored`} />
        <Row label="Open games" value={data.open_games} note="The outcome is not locked" />
        <Row label="Locked games" value={data.locked_games} note="The outcome is on file" />
      </dl>

      <p className="text-sm leading-6 text-white/55">
        Locked outcomes: <Band n={data.hit} name="Hit" color="var(--hit)" />,{" "}
        <Band n={data.solid} name="Solid" color="var(--solid)" />,{" "}
        <Band n={data.mixed} name="Mixed" color="var(--mixed)" />, and{" "}
        <Band n={data.flop} name="Flop" color="var(--flop)" />.
      </p>

      <section>
        <h2 className="text-2xl font-extrabold tracking-tight">Last pass</h2>
        {run ? (
          <p className="mt-3 text-base leading-7 text-white/85">
            The last pass finished {formatChicago(run.finished_at)}. It covered{" "}
            {formatPrecision(run.window_since, "day")} through {formatPrecision(run.window_until, "day")}.{" "}
            {count(run.feeds_returned, "feed returned", "feeds returned")}, and{" "}
            {count(run.headlines_read, "headline was", "headlines were")} read.{" "}
            {count(run.events_kept, "event was", "events were")} kept, and{" "}
            {count(run.events_unconfirmed, "was", "were")} left unconfirmed.{" "}
            {count(run.scores_moved, "score moved", "scores moved")}. The pass corrected{" "}
            {count(run.corrections, "score", "scores")}.
          </p>
        ) : (
          <p className="mt-3 text-base leading-7 text-white/85">A pass has not been recorded yet.</p>
        )}
        <p className="mt-3 text-sm leading-6 text-white/55">
          A pass runs every 3 days. It reads the news, gathers measured facts, and rates open games with the current
          rules.           Steam owner reviews come from the public store page when the game has a Steam app id.
          {missing.length
            ? ` ${missing.map((item) => item.service).join(", ")} ${missing.length === 1 ? "stays" : "stay"} on the local mock until ${missing
                .map((item) => item.env)
                .join(", ")} ${missing.length === 1 ? "is" : "are"} set.`
            : ""}
        </p>
        <NextPassLine nextRunAt={data.nextRunAt} />
      </section>
    </article>
  );
}

function count(value: number, one: string, many = `${one}s`): string {
  return `${formatNumber(value)} ${value === 1 ? one : many}`;
}

function Row({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-white/10 py-4">
      <dt>
        <div className="text-base font-semibold">{label}</div>
        <div className="text-sm text-white/55">{note}</div>
      </dt>
      <dd className="text-2xl font-extrabold tabular-nums text-[#5ee08a]">{formatNumber(value)}</dd>
    </div>
  );
}

function Band({ n, name, color }: { n: number; name: string; color: string }) {
  return (
    <span style={{ color }}>
      {formatNumber(n)} {name}
    </span>
  );
}
