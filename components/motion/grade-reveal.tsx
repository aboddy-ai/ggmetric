"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { gradeRevealFrame, REVEAL_SECONDS } from "./grade-reveal-timing";

const COLOR: Record<string, string> = {
  Hit: "var(--hit)",
  Solid: "var(--solid)",
  Mixed: "var(--mixed)",
  Flop: "var(--flop)",
};

/**
 * Grade Day reveal: the Final Flop Score counts down from 100, then the band stamp slams on with a tilt. Only
 * rendered for games we called before launch that just reached their 90-day grade (the game page decides).
 * Runs once per visit when it scrolls into view. Fixed-size box and tabular numbers, so nothing jumps. Reduced
 * motion: the final score and stamp show straight away.
 */
export function GradeReveal({ finalScore, band }: { finalScore: number; band: string }) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { once: true, amount: 0.6 });
  const [t, setT] = useState(reduce ? REVEAL_SECONDS : 0);
  useEffect(() => {
    if (reduce) {
      setT(REVEAL_SECONDS);
      return;
    }
    if (!inView) return;
    const controls = animate(0, REVEAL_SECONDS, { duration: REVEAL_SECONDS, ease: "linear", onUpdate: setT });
    return () => controls.stop();
  }, [inView, reduce]);
  const frame = gradeRevealFrame(t, finalScore);
  return (
    <div ref={box} className="relative mt-2 flex h-24 items-center gap-5" aria-label={`Final Flop Score ${finalScore}, ${band}`}>
      <div aria-hidden>
        <div className="font-mono text-5xl font-extrabold tabular-nums text-white">{frame.score.toFixed(1)}</div>
        <div className="font-mono text-[10px] tracking-[0.16em] text-white/55 uppercase">Final Flop Score</div>
      </div>
      <div
        aria-hidden
        className="rounded-sm border-[5px] px-3 py-1 text-3xl font-black tracking-[0.08em] uppercase"
        style={{
          color: COLOR[band] ?? "#f4f4f5",
          borderColor: COLOR[band] ?? "#f4f4f5",
          fontFamily: "Arial Black, Impact, sans-serif",
          opacity: frame.stampOpacity,
          transform: `rotate(${frame.stampRotate}deg) scale(${frame.stampScale})`,
        }}
      >
        {band}
      </div>
    </div>
  );
}
