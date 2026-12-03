import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";

const DESCRIPTION =
  "GGMetric calls whether upcoming games will be a Hit, Solid, Mixed, or Flop before they launch, then grades every call in public.";

export const metadata: Metadata = pageMeta({
  title: "About · GGMetric",
  description: DESCRIPTION,
  path: "/about",
});

const POINTS = [
  {
    title: "We Call It Before Launch",
    text: "Every game we track gets a Flop Risk from 0 to 100, built from eight signals: who left the team, development trouble, publisher pressure, how far the game drifts from what fans came for, and more. Lower is safer.",
  },
  {
    title: "It Updates Itself",
    text: "Every three days we read the gaming news, check what's confirmed, and move scores only by the rules on the Methodology page. New games, studios, trailers, and release dates come in on their own.",
  },
  {
    title: "Then We Grade Ourselves",
    text: "Ninety days after a game ships, we grade it on critics, players, sales, and what happened to the studio, and put the result next to our call. Hits and misses both stay on the page.",
  },
  {
    title: "Nothing Gets Rewritten",
    text: "Scores are never edited after the fact. A fix is a new entry with a note, and it shows up in the corrections log.",
  },
];

export default function AboutPage() {
  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <header>
        <p className="font-mono text-[11px] tracking-[0.16em] text-[#5ee08a] uppercase">Who we are</p>
        <h1 className="text-4xl font-extrabold tracking-tight">About GGMetric</h1>
        <p className="mt-3 text-base leading-7 text-white/75">
          GGMetric tries to answer one question before a game comes out: is this going to be good? We look at the people
          making it and the history behind it, make a call, and show our work.
        </p>
      </header>
      <ul className="grid gap-3 sm:grid-cols-2">
        {POINTS.map((point) => (
          <li key={point.title} className="rounded-lg border border-white/10 px-5 py-4">
            <h2 className="font-extrabold">{point.title}</h2>
            <p className="mt-1.5 text-sm leading-6 text-white/65">{point.text}</p>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-3 text-sm">
        <Link href="/methodology" className="rounded-lg bg-[#5ee08a] px-4 py-2 font-bold text-black hover:opacity-90">
          How the number is made
        </Link>
        <Link href="/receipts" className="rounded-lg border border-white/15 px-4 py-2 font-semibold hover:border-white/40">
          See our track record
        </Link>
        <Link href="/data-health" className="rounded-lg border border-white/15 px-4 py-2 font-semibold hover:border-white/40">
          What&apos;s in the data
        </Link>
      </div>
    </article>
  );
}
