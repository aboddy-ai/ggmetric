import type { RedFlag } from "@/lib/red-flags";

export function RedFlagList({
  flags,
  baselineLabel,
  added,
}: {
  flags: RedFlag[];
  baselineLabel: string | null;
  added: number;
}) {
  const active = flags.filter((flag) => flag.status === "active");
  const history = flags.filter((flag) => flag.status === "cleared");
  const when = baselineLabel ?? "the baseline snapshot";

  return (
    <section id="red-flags" className="rounded-md bg-card px-5 py-5 ring-1 ring-white/10">
      <h2 className="text-2xl font-extrabold tracking-tight">Red Flags</h2>
      <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
        Flags on or before {when} are already in the score. A flag after that date adds its points, up to +4 on a signal.
        {added > 0 ? ` This score includes +${added} from flags after the baseline.` : " Nothing after the baseline has moved this score."}
      </p>
      {active.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No red flags are active.</p>
      ) : (
        <ul className="mt-4 flex flex-col">
          {active.map((flag) => (
            <li key={`${flag.key}-${flag.effect}-${flag.detail}`} className="border-b border-white/10 py-3">
              <FlagLine flag={flag} />
            </li>
          ))}
        </ul>
      )}
      {history.length > 0 ? (
        <div className="mt-5">
          <h3 className="text-sm font-bold">History</h3>
          <ul className="mt-1 flex flex-col">
            {history.map((flag) => (
              <li key={`${flag.key}-${flag.detail}`} className="border-b border-white/10 py-3">
                <FlagLine flag={flag} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function FlagLine({ flag }: { flag: RedFlag }) {
  const points =
    flag.status === "cleared"
      ? "Cleared"
      : flag.effect === "in-score"
        ? "Already in the score"
        : flag.counted === flag.points
          ? `+${flag.counted} · Moved the score`
          : `+${flag.counted} of +${flag.points} · Moved the score`;
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-semibold">{flag.name}</span>
        <span className="font-mono text-sm tabular-nums text-[#5ee08a]">
          {points}
          <span className="ml-2 text-muted-foreground">{flag.parentName}</span>
        </span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{flag.detail}</p>
    </div>
  );
}
