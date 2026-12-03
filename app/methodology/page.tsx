import type { Metadata } from "next";
import Link from "next/link";
import { BandPill } from "@/components/band-pill";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { JsonLd } from "@/components/json-ld";
import { bandsOffLabel } from "@/lib/format";
import { bandFromFlopRisk, type Band } from "@/lib/scoring";
import { getMethodology } from "@/lib/queries";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";

const BANDS: Band[] = ["Hit", "Solid", "Mixed", "Flop"];

const PERCENT = "font-mono text-lg font-semibold text-[#5ee08a]";

const CALL_GRADES: { delta: number; meaning: string }[] = [
  { delta: 0, meaning: "Same band" },
  { delta: 1, meaning: "One band worse" },
  { delta: -1, meaning: "One band better" },
  { delta: 2, meaning: "Two bands worse" },
  { delta: -2, meaning: "Two bands better" },
  { delta: 3, meaning: "Three bands worse" },
  { delta: -3, meaning: "Three bands better" },
];

export const metadata: Metadata = pageMeta({
  title: "Methodology · GGMetric",
  description: "Weights, bands, guardrails, and the corrections log.",
  path: "/methodology",
});

export default async function MethodologyPage() {
  const { versions, corrections, current } = await getMethodology();
  if (!current) {
    return <p className="text-muted-foreground">No weight version is in the database yet.</p>;
  }
  const weights = current.weights;

  return (
    <div className="flex flex-col gap-8">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Methodology", path: "/methodology" },
        ])}
      />
      <header>
        <p className="font-mono text-[11px] tracking-[0.16em] text-[#5ee08a] uppercase">How the number is made</p>
        <h1 className="font-display text-4xl font-extrabold">Methodology</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">{current.note}</p>
      </header>

      <section id="confidence-range">
        <h2 className="font-display text-2xl font-bold">Confidence range</h2>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          The range next to a Flop Risk is a first version. It is not calibrated yet.
        </p>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          The half-width starts at 15. Subtract 1 for each sourced event, up to 8. Subtract 2 when a firm
          release date is inside 12 months. The half-width never goes below 4. The range is the current Flop
          Risk plus and minus that half-width, and both ends stay inside 0–100. A score of 45 with a half-width
          of 8 reads 45 (likely 37–53).
        </p>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Flags on or before a game&apos;s baseline snapshot are already in that score. A flag dated after
          the baseline adds its points, up to +4 on a signal, and that is what can move the Flop Risk on the
          page. The stored snapshot is not rewritten. A cleared flag stays in the history.
        </p>
      </section>

      <section id="bands">
        <h2 className="font-display text-2xl font-bold">Bands</h2>
        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
          One list. A game&apos;s predicted band is the band of 100 minus Flop Risk.
        </p>
        <ol className="mt-4 flex max-w-xl flex-col gap-3">
          {BANDS.map((name) => {
            const flop = weights.flopRiskBands[name];
            const success = weights.bands[name];
            return (
              <li key={name} className="rounded-lg bg-card px-4 py-3 ring-1 ring-foreground/10">
                <BandPill band={name} />
                <p className="mt-2 text-sm">Flop Risk {flop[0]}–{flop[1]}</p>
                <p className="text-sm">Success Score {success[0]}–{success[1]}</p>
              </li>
            );
          })}
        </ol>
        <h3 className="mt-6 font-display text-lg font-bold">Call grades</h3>
        <ul className="mt-2 flex max-w-xl flex-col gap-1 text-sm">
          {CALL_GRADES.map((grade) => (
            <li key={grade.delta}>
              {grade.meaning}: {bandsOffLabel(grade.delta)}
            </li>
          ))}
        </ul>
      </section>

      <section id="signals">
        <h2 className="font-display text-2xl font-bold">{weights.title} signals</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {weights.signalOrder.map((key) => {
            const meta = weights.signalMeta[key];
            const weight = weights.signals[key];
            if (!meta || weight == null) return null;
            return (
              <Card key={key}>
                <CardContent>
                  <p className={PERCENT}>{Math.round(weight * 100)}% · {meta.type}</p>
                  <h3 className="font-display text-lg font-bold">{meta.name}</h3>
                  <p className="text-sm text-muted-foreground">{meta.measures}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold">Success Score components</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {Object.entries(weights.success).map(([key, weight]) => (
            <li key={key} className="text-sm">
              <span className={PERCENT}>{Math.round(weight * 100)}%</span>{" "}
              {weights.successMeta[key as keyof typeof weights.successMeta].name}.{" "}
              <span className="text-muted-foreground">
                {weights.successMeta[key as keyof typeof weights.successMeta].measures}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted-foreground">{weights.successGap}</p>
        <p className="mt-2 text-sm text-muted-foreground">{weights.studioFlopRisk.gap}</p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold">How a Game Is Called and Graded</h2>
        <ol className="mt-3 flex max-w-3xl list-decimal flex-col gap-3 pl-5 text-sm leading-6">
          <li>
            <strong>Starting score.</strong> A newly tracked game is scored on the eight signals above from the
            studio&apos;s record and the confirmed news on file. Every signal gets a written reason. This first score is the
            game&apos;s official prediction. Games already released when GGMetric finds them get no prediction.
          </li>
          <li>
            <strong>Updates.</strong> News moves the live score, within the caps in the auto-publish rules. A game with no
            news is re-checked every 90 days, and every 30 days once its release is within four months. Re-checks never
            change the official prediction.
          </li>
          <li>
            <strong>Launch-day call.</strong> On release day the current score is saved as the launch-day call. It is the
            number the game is graded against.
          </li>
          <li>
            <strong>Lock.</strong> 90 days after release the game is graded with the Success Score and locked. The
            outcome band is the band of that Success Score. (Until December 3, 2026 the wait was 180 days; version 1.1
            shortened it so outcomes are called while people still care.)
          </li>
        </ol>
        <h3 className="mt-6 font-display text-lg font-bold">Where each Success Score part comes from</h3>
        <ul className="mt-3 flex max-w-3xl flex-col gap-2 text-sm leading-6">
          <li>
            <strong>Critic reception:</strong> the OpenCritic average.
          </li>
          <li>
            <strong>Owner reviews:</strong> the share of positive Steam user reviews.
          </li>
          <li>
            <strong>Player retention:</strong> Steam concurrent players, sampled hourly from launch. The players at about
            30 and 90 days are compared with the launch peak (the highest in the first 14 days). Keeping half of the peak
            scores 100; keeping a quarter scores 50.
          </li>
          <li>
            <strong>Commercial performance</strong> and <strong>studio aftermath:</strong> judged from the news on file
            since release, each with a written reason. With no sequel or DLC greenlight, layoffs, cancelled DLC, leadership
            exits, or closure, studio aftermath is 50 (no change).
          </li>
        </ul>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
          A part with no data is left out and the others are re-weighted to fill its share, but only when critic or owner
          reception is present and at least three parts are. Games not on Steam have their owner reviews and retention
          judged from the news instead. If a game still can&apos;t be graded, it is retried for 60 more days and then
          locked without a grade. Each locked game&apos;s page shows its parts, marked Measured or Judged from the news.
        </p>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
          Cancelled games keep their score history. A game is marked cancelled when its studio closes before release or
          when confirmed news reports the cancellation, and its page links to that news. Cancelled games leave the open
          lists (Biggest Open Risk, Safest Open Bet, the watch list). If confirmed news says the game is back in
          development, or its studio reopens, it returns to those lists on the next run.
        </p>
        <h3 className="mt-6 font-display text-lg font-bold">How Public Sentiment is measured</h3>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
          Every 3 days, for each open game with official trailers: views and likes on the trailers, and the top YouTube
          comments. Claude sorts each comment as positive or negative about the game, neutral, or a culture-war
          argument that isn&apos;t about the game. Culture-war comments are left out. Live Twitch viewers are recorded
          as context. The result is pulled 30% back toward neutral, moves at most 2 points per run, and Public
          Sentiment keeps the lowest weight of the eight signals, so social noise can nudge a score but never drive it.
          The first measurement replaces the AI-drafted starting value.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold">Formulas</h2>
        <div className="mt-3 flex flex-col gap-2">
          {Object.entries(weights.formulas).map(([key, text]) => (
            <pre key={key} className="overflow-x-auto rounded-lg bg-card p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap ring-1 ring-foreground/10">
              {text}
            </pre>
          ))}
        </div>
      </section>

      {weights.gap ? (
        <section>
          <h2 className="font-display text-2xl font-bold">Case-file gap</h2>
          <p className="mt-2 text-sm text-muted-foreground">{weights.gap.summary}</p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border text-left font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
                  <th className="py-2">Game</th>
                  <th>Case file</th>
                  <th>Band</th>
                  <th>Version 1 if sentiment is 0</th>
                  <th>That band</th>
                </tr>
              </thead>
              <tbody>
                {weights.gap.examples.map((row) => {
                  const left = bandFromFlopRisk(row.caseFileFlopRisk);
                  const right = bandFromFlopRisk(row.version1IfPublicSentimentZero);
                  return (
                    <tr key={row.slug} className="border-b border-border">
                      <td className="py-2">
                        <Link href={`/games/${row.slug}`} className="hover:text-[#5ee08a]">{row.title}</Link>
                      </td>
                      <td className="font-mono tabular-nums">{row.caseFileFlopRisk}</td>
                      <td><BandPill band={left} /></td>
                      <td className="font-mono tabular-nums">{row.version1IfPublicSentimentZero}</td>
                      <td>
                        <BandPill band={right} />
                        {left !== right ? <span className="ml-2 text-xs text-[#5ee08a]">Band would change</span> : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <section>
        <h2 className="font-display text-2xl font-bold">Weight changelog</h2>
        <div className="mt-3 flex flex-col gap-3">
          {versions.map((version) => (
            <Card key={version.id}>
              <CardContent>
                <p className="font-mono text-[11px] text-[#5ee08a]">
                  {version.effective_date} · {version.weights.title}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{version.note}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold">Auto-publish rules</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          These rules are implemented as functions and tested. They are not wired to ingestion in this slice.
        </p>
        <Separator className="my-3" />
        <ul className="flex flex-col gap-3">
          {weights.guardrails.map((rule) => (
            <li key={rule.name}>
              <h3 className="font-display font-bold">{rule.name}</h3>
              <p className="text-sm text-muted-foreground">{rule.rule}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="corrections">
        <h2 className="font-display text-2xl font-bold">Corrections log</h2>
        {corrections.length === 0 ? (
          <p className="mt-2 rounded-xl border border-dashed border-border px-4 py-8 text-sm text-muted-foreground">
            The corrections log is empty. A fix on the live site would add a new snapshot marked Correction and a row here. Nothing has been corrected.
          </p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2">
            {corrections.map((row) => (
              <li key={row.id} className="rounded-lg bg-card p-3 text-sm ring-1 ring-foreground/10">
                <span className="font-mono text-[11px] text-muted-foreground">{row.created_at}</span>
                <p>{row.what_changed}</p>
                <p className="text-muted-foreground">{row.reason}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
