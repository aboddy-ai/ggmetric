"use client";

import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * The one way GGMetric loads Motion: LazyMotion with the small domAnimation feature set (no layout or drag code),
 * and strict mode so a full `motion.*` component can't slip in. Reduced motion is honoured by every animation
 * component itself (they render the end state), and MotionConfig backs that up for anything else.
 */
export function MotionScope({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
