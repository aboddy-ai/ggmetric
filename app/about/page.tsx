import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";

const DESCRIPTION = "GGMetric publishes Flop Risk for the case-file studios. Lower is safer.";

export const metadata: Metadata = pageMeta({
  title: "About · GGMetric",
  description: DESCRIPTION,
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <header>
        <h1 className="font-display text-4xl font-extrabold">About</h1>
        <p className="mt-3 text-muted-foreground">
          GGMetric scores games from the case files. Flop Risk is the number on the page. Lower is safer.
          The bands are Hit, Solid, Mixed, and Flop.
        </p>
      </header>
      <p className="text-sm leading-6 text-muted-foreground">
        A score is the stored case-file total. Flags already inside that baseline stay on the page and do not
        move it. A flag dated after the baseline can add points, up to +4 on a signal. There is no model for
        whether a game will hit its date.
      </p>
      <p className="text-sm leading-6 text-muted-foreground">
        The rubric and the corrections log are on <Link href="/methodology" className="text-[#5ee08a] hover:underline">Methodology</Link>.
        What is stored, and what is missing, is on <Link href="/data-health" className="text-[#5ee08a] hover:underline">Data</Link>.
      </p>
    </div>
  );
}
