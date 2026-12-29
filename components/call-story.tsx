import { ChevronDown, Lock } from "lucide-react";
import { GradeReveal } from "@/components/motion/grade-reveal";
import { YourCall } from "@/components/your-call";
import { FINAL_SCORE_LABEL, finalFlopScore } from "@/lib/format";
import {
  BAND_MEANING,
  MIN_COVERAGE,
  shiftLabel,
  splitNote,
  type EarlyRead,
  type Measure,
  type Stage,
} from "@/lib/reception";
import type { Band } from "@/lib/scoring";

const COLOR: Record<string, string> = {
  Hit: "var(--hit)",
  Solid: "var(--solid)",
  Mixed: "var(--mixed)",
  Flop: "var(--flop)",
};

export type CallStoryProps = {
  slug: string;
  title: string;
  stage: Stage;
  /** Our dated call (the last official prediction before launch), if made. */
  call: {
    band: string;
    flopRisk: number | null;
    dateLabel: string;
    daysBefore: number | null;
    /** Saved after release: shown as a hindsight score, not a call. */
    hindsight?: boolean;
    /** Before launch: the call is the current score and still moves with the news. */
    live?: boolean;
  } | null;
  /** The live score, when it differs from the call or there is no call yet. */
  current: { band: string; flopRisk: number | null } | null;
  read: EarlyRead | null;
  outcome: string | null;
  successScore: number | null;
  releaseLabel: string | null;
  callDateLabel: string | null;
  lockLabel: string | null;
  critic: { value: number; count: number | null; outlet: string | null } | null;
  steam: { pct: number } | null;
  players: { value: number; count: number } | null;
  steamPeak: number | null;
  /** Grade Day reveal: only for a game we called before launch that just reached its final grade. */
  reveal?: boolean;
};

function BandWord({
  band,
  dashed = false,
}: {
  band: string | null;
  dashed?: boolean;
}) {
  if (!band)
    return <div className="mt-1 text-3xl font-extrabold text-white/40">—</div>;
  return (
    <div
      className={`mt-1 inline-block text-4xl font-extrabold tracking-tight uppercase sm:text-5xl ${dashed ? "opacity-90" : ""}`}
      style={{ color: COLOR[band] ?? "white" }}
    >
      {band}
    </div>
  );
}

const STATE_TEXT: Record<Measure["state"], string> = {
  in: "",
  thin: "Not enough yet",
  later: "At final grade",
  missing: "Not in yet",
};


function MeasureRow({ m }: { m: Measure }) {
  return (
    <li className="text-xs">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-semibold text-white/85">
          {m.label}{" "}
          <span className="font-normal text-white/40">
            {Math.round(m.weight * 100)}%
          </span>
        </span>
        {m.state === "in" && m.value != null ? (
          <span className="tabular-nums text-white">
            {Math.round(m.value)}
            <span className="text-white/45">/100</span>
          </span>
        ) : (
          <span className="text-white/45">{STATE_TEXT[m.state]}</span>
        )}
      </div>
      {m.state === "in" && m.value != null ? (
        <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-white/10">
          <span
            className="block h-full rounded-full bg-white/80"
            style={{ width: `${Math.max(2, Math.min(100, m.value))}%` }}
          />
        </span>
      ) : null}
      <span className="mt-0.5 block text-[11px] text-white/50">{m.note}</span>
    </li>
  );
}

/** The five measures the grade is built from: what's in, what isn't, and how much of the grade that covers. */
function Scorecard({
  read,
  lockLabel,
}: {
  read: EarlyRead;
  lockLabel: string | null;
}) {
  const pct = Math.round(read.coverage * 100);
  const count = read.measures.filter((m) => m.state === "in").length;
  const enough = read.band != null;
  return (
    <div className="mt-4">
      <div className="flex items-baseline justify-between gap-2 text-[11px]">
        <span className="font-semibold text-white/80">
          {count} of 5 measures in · {pct}% of the grade
        </span>
        <span className={enough ? "text-[#5ee08a]" : "text-[var(--mixed)]"}>
          {enough
            ? read.missing.includes("sales numbers")
              ? "Called from reviews, capped at Solid"
              : "Enough to call"
            : `Need ${MIN_COVERAGE * 100}% and a player count or sales`}
        </span>
      </div>
      <span
        className="mt-1 block h-1 overflow-hidden rounded-full bg-white/10"
        aria-hidden
      >
        <span
          className="block h-full rounded-full bg-[#5ee08a]"
          style={{ width: `${pct}%` }}
        />
      </span>
      <p className="mt-2 text-xs text-white/70">
        <span className="font-semibold text-white">
          Final grade {lockLabel ?? "60 days after launch"}.
        </span>{" "}
        This can still move.
      </p>
      {/* The measures sit behind one toggle so this column stays the size of the others (Aaron, Dec 28 2026). */}
      <details className="group mt-2">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 py-1 text-xs font-semibold text-[#5ee08a] hover:text-white [&::-webkit-details-marker]:hidden">
          <ChevronDown
            className="size-4 transition-transform group-open:rotate-180"
            aria-hidden
          />
          <span className="group-open:hidden">
            See the {read.measures.length} measures
          </span>
          <span className="hidden group-open:inline">Hide the measures</span>
        </summary>
        <ul className="mt-2 flex flex-col gap-2.5">
          {read.measures.map((m) => (
            <MeasureRow key={m.key} m={m} />
          ))}
        </ul>
        <p className="mt-3 text-xs leading-5 text-white/50">
          {read.band
            ? `Early read from ${read.basis}. `
            : "No early read yet: reviews alone don't make a call. "}
          Every measure we can find counts at the final grade.
        </p>
      </details>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] tracking-[0.18em] text-white/55 uppercase">
      {children}
    </p>
  );
}

function Bar({
  label,
  value,
  note,
}: {
  label: string;
  value: number;
  note: string;
}) {
  return (
    <li className="text-xs">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-semibold text-white/85">{label}</span>
        <span className="tabular-nums text-white">
          {Math.round(value)}
          <span className="text-white/45">/100</span>
        </span>
      </div>
      <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-white/10">
        <span
          className="block h-full rounded-full bg-white/80"
          style={{ width: `${Math.max(2, Math.min(100, value))}%` }}
        />
      </span>
      <span className="mt-0.5 block text-[11px] text-white/50">{note}</span>
    </li>
  );
}

/**
 * Our Call, then How It's Landing (or the Final Result), then Your Call. The same four words are used everywhere,
 * so the call and the result read the same way: Hit, Solid, Mixed, Flop.
 */
export function CallStory(props: CallStoryProps) {
  const { stage, call, current, read, outcome } = props;
  if (stage === "cancelled") return null;
  const tracking =
    stage === "landing" && call && read
      ? shiftLabel(call.band, read.band, call.hindsight ? "hindsight" : "we")
      : null;
  const playerValue =
    props.steam?.pct ??
    (props.players && props.players.count >= 10 ? props.players.value : null);
  const split = splitNote(props.critic?.value ?? null, playerValue);

  return (
    <section
      aria-labelledby="call-story"
      className="rounded-md bg-card ring-1 ring-white/10"
    >
      <h2 id="call-story" className="sr-only">
        Our call and how it landed
      </h2>
      <div className="grid divide-white/10 md:grid-cols-3 md:divide-x max-md:divide-y">
        {/* 1. Our Call */}
        <div className="p-5">
          <Label>
            {call
              ? call.hindsight
                ? "Hindsight Score"
                : "Our Call"
              : "Our Call"}
          </Label>
          {!call && !current && stage !== "upcoming" ? (
            <span className="mt-2 inline-flex rounded-sm border border-white/25 px-2 py-0.5 font-mono text-[11px] font-bold tracking-[0.14em] text-white/80 uppercase">
              Not Graded Yet
            </span>
          ) : (
            <BandWord band={call?.band ?? current?.band ?? null} />
          )}
          <p className="mt-1 text-sm text-white/70">
            {BAND_MEANING[(call?.band ?? current?.band) as Band] ??
              (stage === "upcoming"
                ? "Not scored yet"
                : "No call before launch")}
          </p>
          {call?.hindsight ? (
            <p className="mt-3 text-xs leading-5 text-white/55">
              Scored {call.dateLabel}
              {call.daysBefore != null && call.daysBefore < 0
                ? `, ${-call.daysBefore} days after launch`
                : ", after launch"}
              , from the studio&apos;s record at the time. Flop Risk{" "}
              {call.flopRisk ?? "—"}/100, where lower is safer. It isn&apos;t a
              pre-launch call, so it doesn&apos;t count toward our
              called-before-launch record.
            </p>
          ) : call?.live ? (
            <p className="mt-3 text-xs leading-5 text-white/55">
              As of {call.dateLabel}. Flop Risk {call.flopRisk ?? "—"}/100,
              where lower is safer. It moves with confirmed news until launch
              day, then it locks, and that&apos;s the number we&apos;re graded
              on.
            </p>
          ) : call ? (
            <p className="mt-3 text-xs leading-5 text-white/55">
              Locked {call.dateLabel}
              {call.daysBefore != null && call.daysBefore > 0
                ? `, ${call.daysBefore} day${call.daysBefore === 1 ? "" : "s"} before launch`
                : ""}
              . Flop Risk {call.flopRisk ?? "—"}/100, where lower is safer. This
              is the call we&apos;re graded on.
            </p>
          ) : current ? (
            <p className="mt-3 text-xs leading-5 text-white/55">
              Flop Risk {current.flopRisk ?? "—"}/100, where lower is safer. It
              moves with confirmed news until launch day, then it locks.
            </p>
          ) : stage === "landing" ? (
            <p className="mt-3 text-xs leading-5 text-white/55">
              It was already out when we started tracking it. Our grade comes{" "}
              {props.lockLabel ? `on ${props.lockLabel}` : "60 days after launch"}.
            </p>
          ) : null}
        </div>

        {/* 2. How it's landing / final result */}
        <div className="p-5">
          {stage === "final" ? (
            <>
              <Label>Final Result</Label>
              {props.reveal && outcome && props.successScore != null ? (
                <GradeReveal
                  finalScore={finalFlopScore(props.successScore)}
                  band={outcome}
                />
              ) : (
                <div className="flex items-center gap-2">
                  <Lock className="size-4 text-white/70" aria-hidden />
                  <BandWord band={outcome} />
                </div>
              )}
              <p className="mt-1 text-sm text-white/70">
                {props.successScore != null
                  ? `${FINAL_SCORE_LABEL} ${finalFlopScore(props.successScore)}/100, lower is better, same as Flop Risk. `
                  : ""}
                {call ? "" : "We had no call on file before launch."}
              </p>
            </>
          ) : stage === "landing" ? (
            <>
              <Label>Landing So Far</Label>
              <BandWord band={read?.band ?? null} dashed />
              <p className="mt-1 text-sm text-white/70">
                {read?.band
                  ? tracking
                    ? `${tracking}, so far.`
                    : ""
                  : read?.missing.length
                    ? `Too early to call. ${Math.round(read.coverage * 100)}% of the grade is in; we need ${MIN_COVERAGE * 100}%.`
                    : "Reviews aren't in yet."}
              </p>
            </>
          ) : (
            <>
              <Label>The Result</Label>
              <div className="mt-1 text-2xl font-extrabold text-white/85">
                {props.releaseLabel
                  ? `Out ${props.releaseLabel}`
                  : "No date yet"}
              </div>
              <p className="mt-1 text-sm text-white/70">
                We grade every game{" "}
                {props.lockLabel
                  ? `60 days after launch, on ${props.lockLabel}`
                  : "60 days after launch"}
                , from reviews, players, sales and what happens to the studio.
              </p>
            </>
          )}
          {stage === "landing" && read ? (
            <Scorecard read={read} lockLabel={props.lockLabel} />
          ) : null}
          {stage === "final" && (props.critic || playerValue != null) ? (
            <ul className="mt-4 flex flex-col gap-2.5">
              {props.critic ? (
                <Bar
                  label="Critics"
                  value={props.critic.value}
                  note={`${props.critic.outlet ?? "Critic average"}${props.critic.count ? `, ${props.critic.count} reviews` : ""}`}
                />
              ) : null}
              {props.steam ? (
                <Bar
                  label="Players"
                  value={props.steam.pct}
                  note="Steam reviews, % positive"
                />
              ) : props.players && props.players.count >= 10 ? (
                <Bar
                  label="Players"
                  value={props.players.value}
                  note={`IGDB player ratings, ${props.players.count} ratings`}
                />
              ) : null}
            </ul>
          ) : null}
          {split && stage !== "upcoming" ? (
            <p className="mt-2 text-xs font-semibold text-[var(--mixed)]">
              {split}
            </p>
          ) : null}
          {stage === "landing" && !read ? (
            <p className="mt-3 text-xs leading-5 text-white/50">
              No early read yet. The final grade on{" "}
              {props.lockLabel ?? "lock day"} counts reviews, players, sales
              and what happens to the studio.
            </p>
          ) : null}
        </div>

        {/* 3. Your Call */}
        <div className="p-5">
          <YourCall slug={props.slug} title={props.title} />
        </div>
      </div>
    </section>
  );
}

/** The short version in the hero: the call, an arrow, and how it's landing or landed. */
export function HeroSummary({
  stage,
  callBand,
  callLabel,
  flopRisk,
  resultBand,
  verdict,
  lockLabel = null,
}: {
  stage: Stage;
  callBand: string | null;
  callLabel: string;
  flopRisk: number | null;
  resultBand: string | null;
  verdict: string | null;
  /** The final grade's date, shown while a game is still landing. */
  lockLabel?: string | null;
}) {
  const resultLabel =
    stage === "final" ? "Final" : stage === "landing" ? "So Far" : null;
  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
        <div>
          <p className="font-mono text-[10px] tracking-[0.18em] text-white/70 uppercase">
            {callLabel}
          </p>
          <div
            className="text-5xl font-extrabold tracking-tight uppercase sm:text-6xl"
            style={{ color: COLOR[callBand ?? ""] ?? "white" }}
          >
            {callBand ?? "—"}
          </div>
        </div>
        {resultLabel ? (
          <>
            <span className="pb-3 text-3xl text-white/50" aria-hidden>
              →
            </span>
            <div>
              <p className="flex items-center gap-1 font-mono text-[10px] tracking-[0.18em] text-white/70 uppercase">
                {stage === "final" ? (
                  <Lock className="size-3" aria-hidden />
                ) : null}
                {resultLabel}
              </p>
              <div
                className="text-5xl font-extrabold tracking-tight uppercase sm:text-6xl"
                style={{
                  color: COLOR[resultBand ?? ""] ?? "rgba(255,255,255,0.5)",
                }}
              >
                {resultBand ?? "—"}
              </div>
            </div>
          </>
        ) : null}
      </div>
      <p className="mt-2 text-sm text-white/80">
        {flopRisk != null
          ? `Flop Risk ${flopRisk}/100 (lower is safer)`
          : resultBand
            ? "No call before launch"
            : "Not scored yet"}
        {verdict ? ` · ${verdict}` : ""}
        {stage === "landing" && lockLabel ? (
          <>
            {" · "}
            <span className="font-semibold text-white">
              Final grade {lockLabel}
            </span>
          </>
        ) : null}
      </p>
    </div>
  );
}
