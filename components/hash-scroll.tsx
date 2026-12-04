"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Jumps to #anchors after moving to another page (/methodology#corrections from the menu). Next only scrolls to a
 * hash on the same page; across pages the target often isn't on screen yet while the page loads, so this waits for it.
 */
export function HashScroll() {
  const pathname = usePathname();
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    let frame = 0;
    const started = performance.now();
    const seek = () => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ block: "start" });
        return;
      }
      if (performance.now() - started < 5000) frame = requestAnimationFrame(seek);
    };
    frame = requestAnimationFrame(seek);
    return () => cancelAnimationFrame(frame);
  }, [pathname]);
  return null;
}
