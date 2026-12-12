/**
 * Shown while a page's data streams in: a wall of flickering digits (Black Ops "numbers" style) in GGMetric green,
 * with an old-school block loading bar in the middle. CSS only, so it costs nothing on slow phones; it holds still
 * for readers who turn off motion.
 */
const COLS = 18;
const ROWS = 10;

// Deterministic "random" digits and timings, so server and browser render the same thing.
function scramble(i: number, salt: number): number {
  let x = Math.imul(i + 1, 2654435761) ^ Math.imul(salt + 7, 40503);
  x = Math.imul(x ^ (x >>> 15), 2246822519);
  return (x ^ (x >>> 13)) >>> 0;
}

export default function Loading() {
  const cells = Array.from({ length: COLS * ROWS }, (_, i) => i);
  return (
    <div
      role="status"
      aria-live="polite"
      className="gg-loader relative mx-auto flex min-h-[70svh] w-full items-center justify-center overflow-hidden"
    >
      <div
        aria-hidden
        className="absolute -inset-4 grid place-content-center gap-x-2 gap-y-0 font-mono text-[clamp(2rem,6vw,4.5rem)] leading-[1.05] font-light"
        style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
      >
        {cells.map((i) => (
          <span
            key={i}
            className="gg-digit"
            style={{
              animationDelay: `${(scramble(i, 1) % 2500) / 1000}s`,
              animationDuration: `${0.9 + (scramble(i, 2) % 1600) / 1000}s`,
            }}
          >
            {scramble(i, 3) % 10}
          </span>
        ))}
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.85)_0%,rgba(0,0,0,0.55)_40%,transparent_75%)]" />
      <div className="relative w-[min(26rem,85vw)] font-mono text-[#5ee08a]">
        <p className="text-xs tracking-[0.3em] uppercase opacity-80">
          GGMetric // Loading Scores
        </p>
        <div className="mt-3 border border-[#5ee08a]/60 p-1 shadow-[0_0_24px_rgba(94,224,138,0.25)]">
          <div className="gg-bar h-4 bg-[repeating-linear-gradient(90deg,#5ee08a_0_10px,transparent_10px_13px)]" />
        </div>
        <p className="mt-2 flex justify-between text-xs opacity-70">
          <span className="gg-blink">Pulling studio records_</span>
          <span>Stand By</span>
        </p>
        <span className="sr-only">Loading scores…</span>
      </div>
    </div>
  );
}
