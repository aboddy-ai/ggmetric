export function ScoreRing({
  value,
  caption,
  band,
  size = "full",
}: {
  value: number | null;
  caption: string;
  band: string | null;
  /** Full keeps the ring. Compact is the number only, outlined in the band color. */
  size?: "full" | "compact";
}) {
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const pct = value == null ? 0 : Math.max(0, Math.min(100, value)) / 100;
  const color =
    band === "Hit"
      ? "var(--hit)"
      : band === "Solid"
        ? "var(--solid)"
        : band === "Mixed"
          ? "var(--mixed)"
          : band === "Flop"
            ? "var(--flop)"
            : "var(--muted-foreground)";

  const full = size !== "compact";

  if (!full) {
    return (
      <span
        className="font-display text-lg font-extrabold leading-none tabular-nums text-white"
        style={{ WebkitTextStroke: `1.5px ${color}`, paintOrder: "stroke fill" }}
      >
        {value ?? "—"}
      </span>
    );
  }

  return (
    <div className="relative grid size-32 shrink-0 place-items-center sm:size-36">
      <svg viewBox="0 0 120 120" className="size-full" aria-hidden>
        <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="8" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${circumference * pct} ${circumference}`}
          transform="rotate(-90 60 60)"
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-display text-4xl font-extrabold leading-none tabular-nums">
          {value ?? "—"}
        </div>
        <div className="mt-1 font-mono text-[9px] tracking-[0.16em] text-muted-foreground">
          {caption}
        </div>
      </div>
    </div>
  );
}
