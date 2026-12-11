"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { MethodLab } from "@/components/method-lab";

const HASH = "#try-it";

/**
 * The scoring sandbox as a popup. It opens for any link to #try-it (on this page or arriving from another one),
 * so "Try the sandbox" links work anywhere without the sandbox taking up the methodology page.
 */
export function SandboxModal() {
  const [open, setOpen] = useState(false);

  const close = useCallback(() => {
    setOpen(false);
    if (window.location.hash === HASH) history.replaceState(null, "", window.location.pathname + window.location.search);
  }, []);

  useEffect(() => {
    const sync = () => setOpen(window.location.hash === HASH);
    sync();
    window.addEventListener("hashchange", sync);
    const onClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement | null)?.closest?.("a");
      if (link && link.getAttribute("href")?.endsWith(HASH) && link.pathname === window.location.pathname) {
        event.preventDefault();
        history.replaceState(null, "", HASH);
        setOpen(true);
      }
    };
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", sync);
      document.removeEventListener("click", onClick);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, close]);

  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Scoring sandbox"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm"
      onClick={close}
    >
      <div
        className="relative mx-auto my-6 w-[min(96vw,72rem)] rounded-xl border border-[#5ee08a]/30 bg-[#0d0d0d] px-5 py-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close the sandbox"
          className="absolute top-3 right-3 grid size-9 place-items-center rounded-md text-white/70 hover:bg-white/10 hover:text-white"
        >
          <X className="size-5" />
        </button>
        <p className="font-mono text-[11px] tracking-[0.16em] text-[#5ee08a] uppercase">Sandbox</p>
        <h2 className="text-2xl font-extrabold tracking-tight">Try It: Score a Made-Up Game</h2>
        <p className="mt-1 mb-5 max-w-3xl text-sm text-white/60">
          Pick a fake game, move the signals, throw headlines at it, then launch it and see whether the call holds up. This
          runs the same formulas the site uses.
        </p>
        <MethodLab />
      </div>
    </div>
  );
}
