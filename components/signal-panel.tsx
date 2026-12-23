import type { StoredWeights } from "@/lib/queries";

function riskColor(value: number) {
  if (value >= 7) return "var(--flop)";
  if (value >= 4) return "var(--mixed)";
  return "var(--hit)";
}

export function SignalPanel({
  signals,
  used,
  latest,
  note,
  heading = "Signals",
  stacked = false,
  ranked = false,
}: {
  signals: { signal: string; value: number; reason: string | null }[];
  used: StoredWeights | null;
  latest: StoredWeights | null;
  note: string | null;
  heading?: string | null;
  stacked?: boolean;
  ranked?: boolean;
}) {
  const byKey = new Map(signals.map((signal) => [signal.signal, signal]));
  const baseOrder = latest?.signalOrder ?? used?.signalOrder ?? signals.map((signal) => signal.signal);
  const order = ranked
    ? [...baseOrder].sort((a, b) => (byKey.get(b)?.value ?? -1) - (byKey.get(a)?.value ?? -1))
    : baseOrder;
  const meta = { ...used?.signalMeta, ...latest?.signalMeta };

  return (
    <section className="rounded-md bg-card p-4 ring-1 ring-white/10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        {heading ? <h3 className="text-sm font-bold tracking-wide uppercase">{heading}</h3> : <span />}
        <span className="font-mono text-[11px] text-muted-foreground">0 safe · 100 risk</span>
      </div>
      <ul className={stacked ? "mt-4 flex flex-col gap-4" : "mt-4 grid gap-x-8 gap-y-4 md:grid-cols-2"}>
        {order.map((key, index) => {
          const row = byKey.get(key);
          const info = meta[key as keyof typeof meta];
          const weight = used?.signals[key as keyof typeof used.signals];
          const latestWeight = latest?.signals[key as keyof typeof latest.signals];
          const shownWeight = weight ?? latestWeight;
          return (
            <li key={key}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span>
                  {ranked ? (
                    <span className="mr-2 font-mono text-xs text-muted-foreground">{index + 1}</span>
                  ) : null}
                  {info?.name ?? key}
                  {shownWeight != null ? (
                    <span
                      className="ml-2 font-mono text-[11px] text-[#5ee08a]"
                      title="How much this signal counts toward Flop Risk"
                    >
                      {Math.round(shownWeight * 100)}%
                    </span>
                  ) : null}
                </span>
                <span
                  className="font-mono text-lg font-bold tabular-nums"
                  style={{ color: row ? riskColor(row.value) : undefined }}
                >
                  {/* Stored 0–10; shown 0–100 to match Flop Risk. */}
                  {row ? Math.round(row.value * 10) : "Not scored"}
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full"
                  style={{
                    width: row ? `${(row.value / 10) * 100}%` : "0%",
                    background: row ? riskColor(row.value) : "transparent",
                  }}
                />
              </div>
              {!row ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  The case file has no {info?.name ?? key} input. Version 1 does not rescore the game without it.
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
      {note ? <p className="mt-4 text-sm text-muted-foreground">{note}</p> : null}
    </section>
  );
}
