"use client";

import { useEffect, useRef } from "react";

const COUNT = 220;

// Deterministic hash so server and browser render the same first frame.
function scramble(i: number, salt: number): number {
  let x = Math.imul(i + 1, 2654435761) ^ Math.imul(salt + 7, 40503);
  x = Math.imul(x ^ (x >>> 15), 2246822519);
  return (x ^ (x >>> 13)) >>> 0;
}

const DIGITS = Array.from({ length: COUNT }, (_, i) => {
  const big = scramble(i, 4) % 9 === 0; // a few huge numbers up front
  const size = big
    ? 4 + (scramble(i, 5) % 300) / 100
    : 0.8 + (scramble(i, 5) % 260) / 100;
  const blur = !big && scramble(i, 6) % 4 === 0;
  return {
    left: (scramble(i, 7) % 1000) / 10,
    top: (scramble(i, 8) % 1000) / 10,
    size,
    tilt: (scramble(i, 9) % 17) - 8,
    blur,
    delay: (scramble(i, 1) % 3000) / 1000,
    duration: 0.35 + (scramble(i, 2) % 1900) / 1000,
    text: String(scramble(i, 3) % (big ? 100 : 10)),
    z: big ? 2 : blur ? 0 : 1,
  };
});

export default function Loading() {
  const wall = useRef<HTMLDivElement>(null);

  // Keep the numbers churning: every tick, rewrite a random handful of cells.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cells = wall.current?.querySelectorAll<HTMLSpanElement>("span");
    if (!cells?.length) return;
    const id = window.setInterval(() => {
      for (let n = 0; n < 24; n++) {
        const cell = cells[Math.floor(Math.random() * cells.length)];
        const two = cell.dataset.big === "1" || Math.random() < 0.15;
        cell.textContent = String(Math.floor(Math.random() * (two ? 100 : 10)));
      }
    }, 55);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="gg-loader relative mx-auto flex min-h-[70svh] w-full items-center justify-center overflow-hidden"
    >
      <div
        ref={wall}
        aria-hidden
        className="absolute -inset-6 font-mono leading-none"
      >
        {DIGITS.map((d, i) => (
          <span
            key={i}
            data-big={d.z === 2 ? "1" : "0"}
            className="gg-digit absolute"
            style={{
              left: `${d.left}%`,
              top: `${d.top}%`,
              fontSize: `${d.size}rem`,
              fontWeight: d.z === 2 ? 200 : 400,
              transform: `translate(-50%, -50%) rotate(${d.tilt}deg)`,
              filter: d.blur ? "blur(2px)" : undefined,
              zIndex: d.z,
              animationDelay: `${d.delay}s`,
              animationDuration: `${d.duration}s`,
            }}
          >
            {d.text}
          </span>
        ))}
      </div>
      <div className="absolute inset-0 z-[3] bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.88)_0%,rgba(0,0,0,0.55)_38%,transparent_72%)]" />
      <div className="relative z-[4] w-[min(26rem,85vw)] font-mono text-[#5ee08a]">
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
