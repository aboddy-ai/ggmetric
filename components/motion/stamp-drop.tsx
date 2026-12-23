"use client";

import * as m from "motion/react-m";
import { useAnimate, useInView, useReducedMotion } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { MotionScope } from "./scope";

/**
 * Game page cover for a cancelled game: the CANCELLED stamp drops onto the cover (from about 2.4x with a tilt),
 * then the cover shakes once. Transform and opacity only, about 0.75 s, once per visit. The stamp sits on top of the
 * cover in the same box, so nothing around it moves. Reduced motion: the stamp is simply there.
 */
export function StampDrop({ cover, stamp }: { cover: ReactNode; stamp: ReactNode }) {
  const reduce = useReducedMotion();
  if (reduce) {
    return (
      <>
        {cover}
        {stamp}
      </>
    );
  }
  return (
    <MotionScope>
      <Animated cover={cover} stamp={stamp} />
    </MotionScope>
  );
}

function Animated({ cover, stamp }: { cover: ReactNode; stamp: ReactNode }) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const inView = useInView(scope, { once: true, amount: 0.5 });
  useEffect(() => {
    if (!inView) return;
    let stopped = false;
    (async () => {
      await animate(
        "[data-stamp]",
        { opacity: [0, 1], scale: [2.4, 1], rotate: [-14, 0] },
        { duration: 0.42, ease: [0.2, 0.9, 0.3, 1.25] },
      );
      if (stopped) return;
      await animate(scope.current, { x: [0, -7, 6, -3, 0] }, { duration: 0.32, ease: "easeOut" });
    })();
    return () => {
      stopped = true;
    };
  }, [inView, animate, scope]);
  return (
    <div ref={scope} className="relative">
      {cover}
      <m.div data-stamp className="pointer-events-none absolute inset-0" style={{ opacity: 0 }}>
        {stamp}
      </m.div>
    </div>
  );
}
