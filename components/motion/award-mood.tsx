"use client";

import * as m from "motion/react-m";
import { useReducedMotion } from "motion/react";
import { MotionScope } from "./scope";

/**
 * Background mood for the awards page, behind the winner's cover. Decoration only (aria-hidden, no text moves,
 * transform and opacity only). Reduced motion: the same picture, standing still.
 *
 * Best Game: gold and green light rays turning slowly, with sparkles that twinkle.
 * Worst Game: a cold drizzle falling slowly through a dim red haze.
 */
export function AwardMood({ kind }: { kind: "best" | "worst" }) {
  const reduce = useReducedMotion();
  return kind === "best" ? (
    <Celebration still={Boolean(reduce)} />
  ) : (
    <Despair still={Boolean(reduce)} />
  );
}

const SPARKLES = [
  { left: "12%", top: "18%", size: 10, delay: 0 },
  { left: "84%", top: "14%", size: 8, delay: 0.6 },
  { left: "22%", top: "62%", size: 7, delay: 1.2 },
  { left: "78%", top: "58%", size: 11, delay: 0.3 },
  { left: "50%", top: "8%", size: 6, delay: 0.9 },
  { left: "6%", top: "40%", size: 6, delay: 1.5 },
  { left: "93%", top: "36%", size: 7, delay: 1.8 },
];

function Sparkle({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className="text-[#ffe27a] drop-shadow-[0_0_6px_rgba(255,226,122,0.9)]"
    >
      <path
        fill="currentColor"
        d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z"
      />
    </svg>
  );
}

function Celebration({ still }: { still: boolean }) {
  const rays = (
    <div
      className="size-[34rem] rounded-full opacity-60"
      style={{
        background:
          "repeating-conic-gradient(from 0deg, rgba(255,214,90,0.22) 0deg 7deg, transparent 7deg 22deg, rgba(94,224,138,0.18) 22deg 29deg, transparent 29deg 45deg)",
        maskImage: "radial-gradient(circle, black 18%, transparent 62%)",
        WebkitMaskImage: "radial-gradient(circle, black 18%, transparent 62%)",
      }}
    />
  );
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2">
        {still ? (
          rays
        ) : (
          <MotionScope>
            <m.div
              animate={{ rotate: 360 }}
              transition={{ duration: 60, ease: "linear", repeat: Infinity }}
            >
              {rays}
            </m.div>
          </MotionScope>
        )}
      </div>
      {SPARKLES.map((spark) => (
        <span
          key={`${spark.left}-${spark.top}`}
          className="absolute"
          style={{ left: spark.left, top: spark.top }}
        >
          {still ? (
            <Sparkle size={spark.size} />
          ) : (
            <MotionScope>
              <m.span
                className="block"
                animate={{ opacity: [0.15, 1, 0.15], scale: [0.7, 1.15, 0.7] }}
                transition={{
                  duration: 2.4,
                  delay: spark.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <Sparkle size={spark.size} />
              </m.span>
            </MotionScope>
          )}
        </span>
      ))}
    </div>
  );
}

function Despair({ still }: { still: boolean }) {
  const rain = (
    <div
      className="h-[200%] w-full opacity-30"
      style={{
        background:
          "repeating-linear-gradient(104deg, transparent 0 14px, rgba(160,175,190,0.35) 14px 15px, transparent 15px 38px)",
      }}
    />
  );
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(140,20,20,0.35),transparent_70%)]" />
      <div className="absolute inset-x-0 -top-full h-[200%]">
        {still ? (
          rain
        ) : (
          <MotionScope>
            <m.div
              className="h-full"
              animate={{ y: ["0%", "50%"] }}
              transition={{ duration: 9, ease: "linear", repeat: Infinity }}
            >
              {rain}
            </m.div>
          </MotionScope>
        )}
      </div>
      <div className="absolute inset-0 shadow-[inset_0_0_80px_rgba(0,0,0,0.95)]" />
    </div>
  );
}
