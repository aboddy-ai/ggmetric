import { FINAL_SCORE_LABEL, finalFlopScore } from "@/lib/format";
import {
  LOCK_AFTER_DAYS,
  SUCCESS_WEIGHTS,
  WEIGHT_VERSIONS,
  type SuccessKey,
} from "@/lib/scoring";
import type { SuccessComponentRow } from "@/lib/queries";

const ORDER = Object.keys(SUCCESS_WEIGHTS) as SuccessKey[];

/**
 * How a locked game was graded, kept short: each Success Score part as one line (name, share, score, bar). The
 * reasons and where each number came from sit behind one "Why" toggle so a first-time visitor sees the result first.
 */
export function SuccessBreakdown({
  score,
  band,
  rows,
  gradeDays = LOCK_AFTER_DAYS,
}: {
  score: number;
  band: string | null;
  rows: SuccessComponentRow[];
  /** Days after release the game was graded (60, or 90 for games graded before Dec 23, 2026). */
  gradeDays?: number;
}) {
  const meta = WEIGHT_VERSIONS.find((version) => version.id === "v1")?.weights
    .successMeta;
  const byKey = new Map(rows.map((row) => [row.component, row]));
  const used = ORDER.filter((key) => byKey.has(key));
  const usedWeight = used.reduce((sum, key) => sum + SUCCESS_WEIGHTS[key], 0);
  const missing = ORDER.filter((key) => !byKey.has(key));
  const share = (key: SuccessKey) =>
    Math.round((SUCCESS_WEIGHTS[key] / usedWeight) * 100);

  return (
    <section className="mt-4 rounded-md bg-card px-5 py-4 ring-1 ring-white/10">
      <h3 className="text-base font-extrabold tracking-tight">
        How It Was Graded
      </h3>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">
        {FINAL_SCORE_LABEL} {finalFlopScore(score)}/100
        {band ? ` (${band})` : ""}, lower is better. Graded {gradeDays} days
        after release from these parts:
      </p>
      <ul className="mt-3 flex flex-col gap-2.5">
        {used.map((key) => {
          const row = byKey.get(key)!;
          return (
            <li key={key}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span>
                  <span className="font-semibold">
                    {meta?.[key]?.name ?? key}
                  </span>{" "}
                  <span className="text-xs text-white/50">{share(key)}%</span>
                </span>
                <span className="font-mono font-bold tabular-nums">
                  {Math.round(row.value)}
                </span>
              </div>
              <div
                className="mt-1 h-1.5 w-full rounded-full bg-white/10"
                aria-hidden
              >
                <div
                  className="h-1.5 rounded-full bg-[#5ee08a]"
                  style={{ width: `${Math.max(0, Math.min(100, row.value))}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <details className="group mt-3">
        <summary className="cursor-pointer text-xs font-semibold text-[#5ee08a]">
          <span className="group-open:hidden">
            Why each part scored that way
          </span>
          <span className="hidden group-open:inline">Hide the reasons</span>
        </summary>
        <ul className="mt-3 flex flex-col gap-3">
          {used.map((key) => {
            const row = byKey.get(key)!;
            return (
              <li key={key} className="text-sm">
                <p className="font-semibold">
                  {meta?.[key]?.name ?? key}{" "}
                  <span
                    className={`ml-1 rounded-sm px-1.5 py-0.5 text-[11px] font-semibold ${
                      row.basis === "measured"
                        ? "bg-white/10 text-white/80"
                        : "bg-[#5ee08a]/15 text-[#5ee08a]"
                    }`}
                  >
                    {row.basis === "measured"
                      ? "Measured"
                      : "Judged from the news"}
                  </span>
                </p>
                {row.reason ? (
                  <p className="mt-1 text-white/75">
                    {row.reason.replace(
                      /^(AI-)?[Jj]udged from the news on file:\s*/,
                      "",
                    )}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
        {missing.length ? (
          <p className="mt-3 text-xs text-muted-foreground">
            Not available:{" "}
            {missing.map((key) => meta?.[key]?.name ?? key).join(", ")}. The
            other parts were re-weighted to fill their share.
          </p>
        ) : null}
      </details>
    </section>
  );
}
