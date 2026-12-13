"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

/**
 * Screenshot strip under the game hero. Clicking a shot opens a GGMetric lightbox: the shot itself, zoomed and
 * blurred, fills the background (the same look as the hero), with arrows, swipe, keyboard and a filmstrip to move
 * between shots.
 */
export function ScreenshotGallery({ title, shots, cover }: { title: string; shots: string[]; cover: string | null }) {
  const [open, setOpen] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);
  const count = shots.length;

  const go = useCallback(
    (step: number) => setOpen((current) => (current === null ? current : (current + step + count) % count)),
    [count],
  );

  useEffect(() => {
    if (open === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
      else if (event.key === "ArrowRight") go(1);
      else if (event.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, go]);

  if (count === 0) return null;
  const current = open === null ? null : shots[open];

  return (
    <>
      <div className="relative z-10 overflow-hidden">
        {cover ? (
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-24 scale-150 bg-cover bg-center blur-[20px] saturate-150"
            style={{ backgroundImage: `url("${cover}")` }}
          />
        ) : null}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-black/60" />
        <div className="relative flex max-w-full min-w-0 gap-2 overflow-x-auto px-4 py-3 sm:px-8">
          {shots.map((src, index) => (
            <button
              key={src}
              type="button"
              onClick={() => setOpen(index)}
              className="shrink-0 overflow-hidden rounded-sm ring-1 ring-white/10 transition hover:ring-2 hover:ring-[#5ee08a] focus-visible:ring-2 focus-visible:ring-[#5ee08a] focus-visible:outline-none"
              aria-label={`Open ${title} screenshot ${index + 1} of ${count}`}
            >
              <Image src={src} alt={`${title} screenshot ${index + 1}`} width={600} height={338} className="h-28 w-auto object-cover sm:h-36" />
            </button>
          ))}
        </div>
      </div>

      {current !== null && open !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} screenshots`}
          className="fixed inset-0 z-[100] flex flex-col overflow-hidden"
          onTouchStart={(event) => {
            touchX.current = event.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            const start = touchX.current;
            const end = event.changedTouches[0]?.clientX;
            touchX.current = null;
            if (start == null || end == null || Math.abs(end - start) < 40) return;
            go(end < start ? 1 : -1);
          }}
        >
          <div
            key={current}
            aria-hidden
            className="pointer-events-none absolute -inset-24 scale-150 bg-cover bg-center blur-[24px] saturate-150 brightness-110 transition-[background-image] duration-300"
            style={{ backgroundImage: `url("${current}")` }}
          />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-black/55" />
          <button type="button" aria-label="Close" tabIndex={-1} className="absolute inset-0 cursor-zoom-out" onClick={() => setOpen(null)} />

          <header className="relative z-10 flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/icon.png" alt="" width={28} height={28} className="size-7 shrink-0 rounded-full" />
              <span className="truncate text-sm font-extrabold">{title}</span>
              <span className="shrink-0 font-mono text-xs text-[#5ee08a]">
                {open + 1} / {count}
              </span>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(null)}
              aria-label="Close screenshots"
              className="grid size-10 place-items-center rounded-full bg-black/50 text-white ring-1 ring-white/15 transition hover:bg-[#5ee08a] hover:text-black"
            >
              <X className="size-5" aria-hidden />
            </button>
          </header>

          <div className="pointer-events-none relative z-10 flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16">
            {/* eslint-disable-next-line @next/next/no-img-element -- full-size remote screenshot */}
            <img
              src={current}
              alt={`${title} screenshot ${open + 1} of ${count}`}
              className="pointer-events-auto max-h-full max-w-full rounded-md object-contain shadow-[0_20px_80px_rgba(0,0,0,0.6)] ring-1 ring-white/15"
            />
            {count > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous screenshot"
                  className="pointer-events-auto absolute left-2 grid size-11 place-items-center rounded-full bg-black/55 text-white ring-1 ring-white/15 transition hover:bg-[#5ee08a] hover:text-black sm:left-4"
                >
                  <ChevronLeft className="size-6" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next screenshot"
                  className="pointer-events-auto absolute right-2 grid size-11 place-items-center rounded-full bg-black/55 text-white ring-1 ring-white/15 transition hover:bg-[#5ee08a] hover:text-black sm:right-4"
                >
                  <ChevronRight className="size-6" aria-hidden />
                </button>
              </>
            ) : null}
          </div>

          {count > 1 ? (
            <div className="relative z-10 flex justify-center gap-2 overflow-x-auto px-4 py-3">
              {shots.map((src, index) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setOpen(index)}
                  aria-label={`Show screenshot ${index + 1}`}
                  aria-current={index === open}
                  className={`shrink-0 overflow-hidden rounded-sm transition ${index === open ? "opacity-100 ring-2 ring-[#5ee08a]" : "opacity-55 ring-1 ring-white/15 hover:opacity-90"}`}
                >
                  <Image src={src} alt="" width={160} height={90} className="h-12 w-auto object-cover sm:h-14" />
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
