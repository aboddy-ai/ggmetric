import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { BandPill } from "@/components/band-pill";
import { JsonLd } from "@/components/json-ld";
import { SandboxModal } from "@/components/sandbox-modal";
import { GRADING_CHANGELOG } from "@/content/grading-changelog";
import { bandsOffLabel, formatPrecision } from "@/lib/format";
import { bandFromFlopRisk, LOCK_AFTER_DAYS, type Band } from "@/lib/scoring";
import { getMethodology } from "@/lib/queries";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";

const BANDS: Band[] = ["Hit", "Solid", "Mixed", "Flop"];

const BAND_COLOR: Record<Band, string> = {
  Hit: "var(--hit)",
  Solid: "var(--solid)",
  Mixed: "var(--mixed)",
  Flop: "var(--flop)",
};

const TYPE_TONE: Record<string, string> = {
  Objective: "text-[#5ee08a] border-[#5ee08a]/40",
  Measured: "text-[#7cc4ff] border-[#7cc4ff]/40",
  Mixed: "text-[#f5c451] border-[#f5c451]/40",
  Judgment: "text-[#ff9f6b] border-[#ff9f6b]/40",
};

const CALL_GRADES: { delta: number; meaning: string }[] = [
  { delta: 0, meaning: "Same band" },
  { delta: 1, meaning: "One band worse" },
  { delta: -1, meaning: "One band better" },
  { delta: 2, meaning: "Two bands worse" },
  { delta: -2, meaning: "Two bands better" },
  { delta: 3, meaning: "Three bands worse" },
  { delta: -3, meaning: "Three bands better" },
];

const STEPS = [
  {
    title: "Starting Score",
    when: "When a game is found",
    text: "Scored on the eight signals from the studio's record and the confirmed news on file. Every signal gets a written reason.",
  },
  {
    title: "Updates",
    when: "Every 3 days",
    text: "Confirmed news moves the live score within the caps below. No news means a re-check every 90 days, every 30 once release is within four months.",
  },
  {
    title: "Our Call",
    when: "Until launch day",
    text: "Before launch, our call is the current score, red flags included: Hit, Solid, Mixed or Flop. It moves with confirmed news, and a dated copy is saved 90 days out. On launch day it locks, and that number is what the game is graded against. Readers make their own call on the game's page until the final grade.",
  },
  {
    title: "Landing So Far",
    when: `Launch to day ${LOCK_AFTER_DAYS}`,
    text: "Our call stays put. Critic reviews, player reviews, player counts and studio news give an early read in the same four words, next to the call. It can still move.",
  },
  {
    title: "Graded and Locked",
    when: `${LOCK_AFTER_DAYS} days after release`,
    text: "Critics, players, sales, retention and what happened to the studio make the final grade. We show it as a Final Flop Score, the points it fell short of 100, so lower is better just like Flop Risk. Its band is the result, and we're graded on how close our call was. So is the crowd.",
  },
];

export const metadata: Metadata = pageMeta({
  title: "Methodology · GGMetric",
  description:
    "How a Flop Risk is made: eight signals, four bands, a 60-day grade, and a live sandbox to try it on a made-up game.",
  path: "/methodology",
});

export default async function MethodologyPage() {
  const { versions, corrections, current } = await getMethodology();
  if (!current) {
    return (
      <p className="text-muted-foreground">
        No weight version is in the database yet.
      </p>
    );
  }
  const weights = current.weights;
  const topWeight = Math.max(
    ...weights.signalOrder.map((key) => weights.signals[key] ?? 0),
  );
  const topSuccess = Math.max(...Object.values(weights.success));

  return (
    <article className="mx-auto flex max-w-5xl flex-col gap-10">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Methodology", path: "/methodology" },
        ])}
      />
      <header>
        <p className="font-mono text-[11px] tracking-[0.16em] text-[#5ee08a] uppercase">
          How the number is made
        </p>
        <h1 className="text-4xl font-extrabold tracking-tight">Methodology</h1>
        <p className="mt-2 max-w-3xl text-white/65">
          Every game gets a Flop Risk from 0 to 100: eight signals, each scored
          0–10, times their weights. Lower is safer. We score the signals from
          sourced news, and the math and rules below decide the number.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Tile value="8" label="Signals" note="Weighted, 0–10 each" />
          <Tile value="4" label="Bands" note="Hit · Solid · Mixed · Flop" />
          <Tile
            value={`${LOCK_AFTER_DAYS}`}
            label="Days to grade"
            note="After release"
          />
          <Tile
            value={weights.title.replace("Version ", "v")}
            label="Weights"
            note={`Since ${current.effective_date}`}
          />
        </div>
        <a
          href="#try-it"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#5ee08a] px-4 py-2 text-sm font-bold text-black transition hover:opacity-90"
        >
          Try the sandbox: score a made-up game
        </a>
      </header>

      <section>
        <SectionTitle kicker="The life of a score">
          How a Game Is Called and Graded
        </SectionTitle>
        <ol className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="relative rounded-lg border border-white/10 px-4 py-4"
            >
              <span className="font-mono text-3xl font-extrabold text-[#5ee08a]/80">
                {index + 1}
              </span>
              <h3 className="mt-1 font-extrabold">{step.title}</h3>
              <p className="font-mono text-[10px] tracking-wider text-white/45 uppercase">
                {step.when}
              </p>
              <p className="mt-2 text-sm leading-6 text-white/65">
                {step.text}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section id="bands">
        <SectionTitle kicker="Where the number lands">Bands</SectionTitle>
        <p className="mt-1 max-w-3xl text-sm text-white/60">
          One scale. A game&apos;s predicted band is the band of 100 minus its
          Flop Risk, so a call and an outcome are always on the same terms.
        </p>
        <div className="mt-4 rounded-lg border border-white/10 px-5 py-4">
          <p className="font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">
            Flop Risk
          </p>
          <div className="mt-2 flex h-10 overflow-hidden rounded-md">
            {BANDS.map((name) => {
              const [lo, hi] = weights.flopRiskBands[name];
              return (
                <div
                  key={name}
                  className="flex items-center justify-center text-sm font-extrabold text-black"
                  style={{
                    width: `${((hi - lo + 1) / 101) * 100}%`,
                    background: BAND_COLOR[name],
                  }}
                >
                  {name}
                </div>
              );
            })}
          </div>
          <div className="mt-1 flex text-[11px] text-white/45">
            {BANDS.map((name) => {
              const [lo, hi] = weights.flopRiskBands[name];
              return (
                <span
                  key={name}
                  style={{ width: `${((hi - lo + 1) / 101) * 100}%` }}
                >
                  {lo}–{hi}
                </span>
              );
            })}
          </div>
          <div className="mt-4 grid gap-2 text-sm sm:grid-cols-4">
            {BANDS.map((name) => {
              const success = weights.bands[name];
              return (
                <div
                  key={name}
                  className="flex items-center justify-between gap-2 rounded-md bg-white/[0.04] px-3 py-2"
                >
                  <BandPill band={name} />
                  <span className="text-xs text-white/55">
                    Success {success[0]}–{success[1]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-4 rounded-lg border border-white/10 px-5 py-4">
          <h3 className="font-extrabold">Call Grades</h3>
          <p className="mt-1 text-xs text-white/50">
            How far the outcome landed from our call, locked on launch day.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {CALL_GRADES.map((grade) => (
              <span
                key={grade.delta}
                className="rounded-md border border-white/10 px-2.5 py-1 text-xs"
                style={{
                  color:
                    grade.delta === 0
                      ? "var(--hit)"
                      : Math.abs(grade.delta) === 1
                        ? "var(--mixed)"
                        : "var(--flop)",
                }}
              >
                <span className="font-bold">{bandsOffLabel(grade.delta)}</span>
                <span className="text-white/45"> · {grade.meaning}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      <section id="signals">
        <SectionTitle kicker={weights.title}>The Eight Signals</SectionTitle>
        <p className="mt-1 max-w-3xl text-sm text-white/60">
          Objective signals move by fixed formulas when confirmed news lands.
          Judgment signals are our read of the news and can move at most 2
          points per update. Public Sentiment is measured and weighted lowest.
        </p>
        <ul className="mt-4 flex flex-col gap-2">
          {weights.signalOrder.map((key) => {
            const meta = weights.signalMeta[key];
            const weight = weights.signals[key];
            if (!meta || weight == null) return null;
            return (
              <li
                key={key}
                className="rounded-lg border border-white/10 px-4 py-3"
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <h3 className="font-extrabold">{meta.name}</h3>
                  <span
                    className={`rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase ${TYPE_TONE[meta.type] ?? "text-white/60 border-white/20"}`}
                  >
                    {meta.type}
                  </span>
                  <span className="ml-auto font-mono text-lg font-bold tabular-nums text-[#5ee08a]">
                    {Math.round(weight * 100)}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <span
                    className="block h-full rounded-full bg-[#5ee08a]"
                    style={{ width: `${(weight / topWeight) * 100}%` }}
                  />
                </div>
                <p className="mt-2 text-sm text-white/60">{meta.measures}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <SandboxModal />

      <section>
        <SectionTitle kicker="After launch">Final Flop Score</SectionTitle>
        <p className="mt-1 max-w-3xl text-sm text-white/60">
          {LOCK_AFTER_DAYS} days after release, five parts on a 0–100 scale add
          up to the points a game earned. We show the points it missed: a game
          that earns 78 has a Final Flop Score of 22. Lower is better, the same
          way Flop Risk reads, and the same bands apply: 20 or under is a Hit,
          up to 40 Solid, up to 60 Mixed, over 60 a Flop.
        </p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {Object.entries(weights.success).map(([key, weight]) => {
            const meta =
              weights.successMeta[key as keyof typeof weights.successMeta];
            return (
              <li
                key={key}
                className="rounded-lg border border-white/10 px-4 py-3"
              >
                <div className="flex items-baseline justify-between">
                  <h3 className="font-extrabold">{meta.name}</h3>
                  <span className="font-mono text-lg font-bold tabular-nums text-[#5ee08a]">
                    {Math.round(weight * 100)}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <span
                    className="block h-full rounded-full bg-[#5ee08a]"
                    style={{ width: `${(weight / topSuccess) * 100}%` }}
                  />
                </div>
                <p className="mt-2 text-sm text-white/60">{meta.measures}</p>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <Panel title="Where Each Part Comes From">
            <ul className="flex flex-col gap-2">
              <li>
                <strong className="text-white">Critic reception:</strong> the
                OpenCritic average.
              </li>
              <li>
                <strong className="text-white">Owner reviews:</strong> the share
                of positive Steam user reviews.
              </li>
              <li>
                <strong className="text-white">Player retention:</strong> Steam
                players sampled hourly. Players at about 30 days and at the final grade against
                the launch peak (highest in the first 14 days): keeping half the
                peak scores 100, a quarter scores 50. That is averaged with how
                big the launch was against the studio&apos;s earlier Steam
                launches, so keeping half of a small launch doesn&apos;t score
                like a hit.
              </li>
              <li>
                <strong className="text-white">Commercial performance</strong>{" "}
                and <strong className="text-white">studio aftermath:</strong>{" "}
                judged from the news since release, each with a written reason.
                No sequel, DLC, layoffs, or closure news means aftermath is 50.
              </li>
            </ul>
          </Panel>
          <Panel title="When Data Is Missing">
            <p>
              A part with no data is left out and the others fill its share, but
              only when critic or owner reception is present and at least three
              parts are. Games not on Steam have owner reviews and retention
              judged from the news. A game that still can&apos;t be graded is
              retried for 60 more days, then locked without a grade.
            </p>
            <p className="mt-2">
              A Hit needs the whole picture. While the studio aftermath is still
              unknown, a grade that would be a Hit is held at Solid.
            </p>
            <p className="mt-2">{weights.successGap}</p>
            <p className="mt-2">{weights.studioFlopRisk.gap}</p>
          </Panel>
        </div>
      </section>

      <section>
        <SectionTitle kicker="The fine print">
          Rules That Keep It Honest
        </SectionTitle>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <Panel title="Confidence Range" id="confidence-range">
            <p>
              The range next to a Flop Risk starts at ±15. Each sourced event
              takes off 1 (up to 8), and a firm release date inside 12 months
              takes off 2. It never goes below ±4 and stays inside 0–100. A 45
              with ±8 reads 45 (likely 37–53). It is a first version and not
              calibrated yet.
            </p>
            <p className="mt-2">
              Flags dated after a game&apos;s starting score add their points,
              up to +4 on a signal. The stored score is never rewritten, and a
              cleared flag stays in the history.
            </p>
            <p className="mt-2">
              AI Slop is its own small flag: when a game is criticized for
              leaning on generative AI, or using it badly, it adds 1 to 5
              points. A report of AI use is 1, criticism for it is 2, and slop
              calls, review bombs or AI replacing actors and artists are 3. Each
              further story adds 1, up to 5, so it never outweighs Public
              Sentiment.
            </p>
          </Panel>
          <Panel title="How Public Sentiment Is Measured">
            <p>
              Every 3 days: views and likes on each open game&apos;s official
              trailers, and the top YouTube comments. We sort each comment as
              positive or negative about the game, neutral, or a culture-war
              argument that isn&apos;t about the game. Culture-war comments are
              left out. Live Twitch viewers are kept as context.
            </p>
            <p className="mt-2">
              The result is pulled 30% back toward neutral, moves at most 2
              points per run, and keeps the lowest weight, so social noise can
              nudge a score but never drive it.
            </p>
          </Panel>
          <Panel title="Cancelled and Revived Games">
            <p>
              A game is marked cancelled when its studio closes before release
              or confirmed news reports it, and its page links that news.
              Cancelled games keep their history but leave the open lists. If
              confirmed news says it&apos;s back in development, or the studio
              reopens, it returns on the next run.
            </p>
          </Panel>
          <Panel title="The Grading Window">
            <p>
              Games are graded {LOCK_AFTER_DAYS} days after release. Until
              December 3, 2026 the wait was 180 days, then 90 until December 23,
              2026. Sixty days is enough for reviews, player counts and early
              sales to settle. Games already past day 90 on December 23 keep
              their 90-day grade. Games released
              before GGMetric found them get no prediction, so they can&apos;t
              pad the record.
            </p>
          </Panel>
        </div>
      </section>

      <section>
        <SectionTitle kicker="Guardrails">Auto-Publish Rules</SectionTitle>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {weights.guardrails.map((rule) => (
            <li
              key={rule.name}
              className="rounded-lg border border-white/10 px-4 py-3"
            >
              <h3 className="font-extrabold">{rule.name}</h3>
              <p className="mt-1 text-sm text-white/60">{rule.rule}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <SectionTitle kicker="For the math people">Formulas</SectionTitle>
        <details className="mt-4 rounded-lg border border-white/10 px-4 py-3">
          <summary className="cursor-pointer text-sm font-semibold">
            Show the formulas
          </summary>
          <div className="mt-3 flex flex-col gap-2">
            {Object.entries(weights.formulas).map(([key, text]) => (
              <pre
                key={key}
                className="overflow-x-auto rounded-lg bg-white/[0.04] p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap"
              >
                {text}
              </pre>
            ))}
          </div>
        </details>
      </section>

      {weights.gap ? (
        <section>
          <SectionTitle kicker="Hand-built files">Case-File Gap</SectionTitle>
          <p className="mt-1 text-sm text-white/60">{weights.gap.summary}</p>
          <div className="mt-3 overflow-x-auto rounded-lg border border-white/10">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left font-mono text-[11px] tracking-wide text-white/45 uppercase">
                  <th className="px-4 py-2">Game</th>
                  <th>Case file</th>
                  <th>Band</th>
                  <th>Version 1 if sentiment is 0</th>
                  <th>That band</th>
                </tr>
              </thead>
              <tbody>
                {weights.gap.examples.map((row) => {
                  const left = bandFromFlopRisk(row.caseFileFlopRisk);
                  const right = bandFromFlopRisk(
                    row.version1IfPublicSentimentZero,
                  );
                  return (
                    <tr
                      key={row.slug}
                      className="border-b border-white/10 last:border-0"
                    >
                      <td className="px-4 py-2">
                        <Link
                          href={`/games/${row.slug}`}
                          className="hover:text-[#5ee08a]"
                        >
                          {row.title}
                        </Link>
                      </td>
                      <td className="font-mono tabular-nums">
                        {row.caseFileFlopRisk}
                      </td>
                      <td>
                        <BandPill band={left} />
                      </td>
                      <td className="font-mono tabular-nums">
                        {row.version1IfPublicSentimentZero}
                      </td>
                      <td>
                        <BandPill band={right} />
                        {left !== right ? (
                          <span className="ml-2 text-xs text-[#5ee08a]">
                            Band would change
                          </span>
                        ) : null}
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
        <SectionTitle kicker="History">Weight Changelog</SectionTitle>
        <ol className="mt-4 flex flex-col border-l border-white/15 pl-5">
          {versions.map((version, index) => (
            <li key={version.id} className="relative pb-5 last:pb-0">
              <span
                className={`absolute -left-[26px] top-1 size-3 rounded-full ${index === 0 ? "bg-[#5ee08a]" : "bg-white/30"}`}
              />
              <p className="font-mono text-[11px] text-[#5ee08a]">
                {version.effective_date} · {version.weights.title}
                {index === 0 ? (
                  <span className="ml-2 text-white/50">current</span>
                ) : null}
              </p>
              <p className="mt-1 text-sm text-white/60">{version.note}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="grading-changelog">
        <SectionTitle kicker="History">Grading Changelog</SectionTitle>
        <p className="mt-2 text-sm text-white/60">
          Changes to how final grades and the track record are worked out.
          Regrades they cause are listed in the Corrections Log below.
        </p>
        <ol className="mt-4 flex flex-col border-l border-white/15 pl-5">
          {GRADING_CHANGELOG.map((entry, index) => (
            <li key={entry.date} className="relative pb-5 last:pb-0">
              <span
                className={`absolute -left-[26px] top-1 size-3 rounded-full ${index === 0 ? "bg-[#5ee08a]" : "bg-white/30"}`}
              />
              <p className="font-mono text-[11px] text-[#5ee08a]">
                {formatPrecision(entry.date, "day")} · {entry.title}
                {index === 0 ? (
                  <span className="ml-2 text-white/50">current</span>
                ) : null}
              </p>
              <ul className="mt-1 flex list-disc flex-col gap-1 pl-4 text-sm text-white/60">
                {entry.changes.map((change) => (
                  <li key={change}>{change}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section id="corrections">
        <SectionTitle kicker="Owning mistakes">Corrections Log</SectionTitle>
        <p className="mt-2 text-sm text-white/60">
          Anything we got wrong and fixed: scores, calls, dates, studio status,
          sales. Rows are never edited or removed.
        </p>
        {corrections.length === 0 ? (
          <p className="mt-3 rounded-lg border border-dashed border-white/15 px-4 py-8 text-sm text-white/55">
            Nothing has been corrected yet. When we fix something a reader could
            have seen, it gets a row here.
          </p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2">
            {corrections.map((row) => (
              <li
                key={row.id}
                className="rounded-lg border border-white/10 px-4 py-3 text-sm"
              >
                <span className="font-mono text-[11px] text-white/45">
                  {row.created_at}
                  {row.entity ? ` · ${row.entity}` : ""}
                </span>
                <p>
                  {row.what_changed}
                  {row.link ? (
                    <>
                      {" "}
                      <Link
                        href={row.link}
                        className="text-[#5ee08a] hover:underline"
                      >
                        See it
                      </Link>
                    </>
                  ) : null}
                </p>
                <p className="text-white/55">{row.reason}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}

function SectionTitle({
  kicker,
  children,
}: {
  kicker: string;
  children: ReactNode;
}) {
  return (
    <div>
      <p className="font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">
        {kicker}
      </p>
      <h2 className="text-2xl font-extrabold tracking-tight">{children}</h2>
    </div>
  );
}

function Tile({
  value,
  label,
  note,
}: {
  value: string;
  label: string;
  note: string;
}) {
  return (
    <div className="rounded-lg border border-white/10 px-4 py-3">
      <div className="text-3xl font-extrabold tabular-nums text-[#5ee08a]">
        {value}
      </div>
      <div className="mt-1 text-sm font-semibold">{label}</div>
      <div className="text-xs text-white/50">{note}</div>
    </div>
  );
}

function Panel({
  title,
  id,
  children,
}: {
  title: string;
  id?: string;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      className="rounded-lg border border-white/10 px-5 py-4 text-sm leading-6 text-white/60"
    >
      <h3 className="mb-2 font-extrabold text-white">{title}</h3>
      {children}
    </div>
  );
}
