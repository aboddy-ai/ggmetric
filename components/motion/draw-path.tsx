"use client";

import * as m from "motion/react-m";
import { useReducedMotion } from "motion/react";
import type { ReactNode, SVGProps } from "react";
import { MotionScope } from "./scope";

const DRAW_SECONDS = 1.4;

/** The score history line, drawn left to right (stroke-dashoffset) the first time the chart scrolls into view. */
export function DrawPath(props: Omit<SVGProps<SVGPathElement>, "ref" | "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd">) {
  const reduce = useReducedMotion();
  if (reduce) return <path {...props} />;
  return (
    <MotionScope>
      <m.path
        {...(props as object)}
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: DRAW_SECONDS, ease: "easeInOut" }}
      />
    </MotionScope>
  );
}

/** The latest point on the chart: appears once the line has finished drawing. */
export function AppearAfterDraw({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  if (reduce) return <g>{children}</g>;
  return (
    <MotionScope>
      <m.g
        initial={{ opacity: 0, scale: 0.6 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ delay: DRAW_SECONDS, duration: 0.25, ease: "easeOut" }}
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
      >
        {children}
      </m.g>
    </MotionScope>
  );
}
