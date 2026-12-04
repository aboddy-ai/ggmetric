import { FINAL_SCORE_LABEL, finalFlopScore } from "@/lib/format";
import { LOCK_AFTER_DAYS, SUCCESS_WEIGHTS, WEIGHT_VERSIONS, type SuccessKey } from "@/lib/scoring";
import type { SuccessComponentRow } from "@/lib/queries";

const ORDER = Object.keys(SUCCESS_WEIGHTS) as SuccessKey[];

/** How a locked game was graded: each Success Score part, its weight, where it came from, and why. */
export function SuccessBreakdown({
  score,
  band,
  rows,
}: {
  score: number;
  band: string | null;
  rows: SuccessComponentRow[];
}) {
  const meta = WEIGHT_VERSIONS.find((version) => version.id === "v1")?.weights.successMeta;
  const byKey = new Map(rows.map((row) => [row.component, row]));
  const used = ORDER.filter((key) => byKey.has(key));
  const usedWeight = used.reduce((sum, key) => sum + SUCCESS_WEIGHTS[key], 0);
  const missing = ORDER.filter((key) => !byKey.has(key));

  return (
    <section className="mt-4 rounded-md bg-card px-5 py-5 ring-1 ring-white/10">
      <h3 className="text-lg font-extrabold tracking-tight">How It Was Graded</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        {FINAL_SCORE_LABEL} {finalFlopScore(score)} out of 100{band ? ` (${band})` : ""}: the points it fell short of a
        perfect game, so lower is better, same as Flop Risk. Graded {LOCK_AFTER_DAYS} days after release. Each part below is
        what it earned.
      </p>
      <ul className="mt-4 flex flex-col gap-4">
        {used.map((key) => {
          const row = byKey.get(key)!;
          const share = Math.round((SUCCESS_WEIGHTS[key] / usedWeight) * 100);
          return (
            <li key={key}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-semibold">{meta?.[key]?.name ?? key}</span>
                <span className="font-mono text-lg font-bold tabular-nums">{Math.round(row.value)}</span>
              </div>
              <div className="mt-1 h-1.5 w-full rounded-full bg-white/10" aria-hidden>
                <div className="h-1.5 rounded-full bg-[#5ee08a]" style={{ width: `${Math.max(0, Math.min(100, row.value))}%` }} />
              </div>
              <p className="mt-1.5 text-xs text-white/55">
                <span
                  className={`mr-2 rounded-sm px-1.5 py-0.5 font-semibold ${
                    row.basis === "measured" ? "bg-white/10 text-white/80" : "bg-[#5ee08a]/15 text-[#5ee08a]"
                  }`}
                >
                  {row.basis === "measured" ? "Measured" : "Judged from the news"}
                </span>
                {share}% of the score
              </p>
              {row.reason ? (
                <p className="mt-1 text-sm text-white/75">{row.reason.replace(/^(AI-)?[Jj]udged from the news on file:\s*/, "")}</p>
              ) : null}
            </li>
          );
        })}
      </ul>
      {missing.length ? (
        <p className="mt-4 text-xs text-muted-foreground">
          Not available: {missing.map((key) => meta?.[key]?.name ?? key).join(", ")}. The other parts were re-weighted to
          fill their share.
        </p>
      ) : null}
    </section>
  );
}
