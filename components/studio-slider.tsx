"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Children, useEffect, useRef, useState, type ReactNode } from "react";

export function ArrowSlider({ children, label }: { children: ReactNode; label: string }) {
  const items = Children.toArray(children);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [per, setPer] = useState(1);
  const [step, setStep] = useState(300);
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef({ id: -1, x: 0, moved: false });
  const measured = useRef({ step: 300, per: 1 });

  useEffect(() => {
    const view = viewport.current;
    const row = track.current;
    if (!view || !row) return;
    const measure = () => {
      const first = row.firstElementChild as HTMLElement | null;
      const card = first?.getBoundingClientRect().width ?? 0;
      const gap = Number.parseFloat(getComputedStyle(row).columnGap) || 0;
      const stride = Math.round(card + gap);
      if (stride <= 0) return;
      const nextPer = Math.max(1, Math.floor((view.clientWidth + gap) / stride));
      const prev = measured.current;
      if (prev.step === stride && prev.per === nextPer) return;
      measured.current = { step: stride, per: nextPer };
      if (prev.step !== stride) setStep(stride);
      if (prev.per !== nextPer) setPer(nextPer);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(view);
    return () => observer.disconnect();
  }, [items.length]);

  const max = Math.max(0, items.length - per);
  const position = Math.min(index, max);

  function move(direction: -1 | 1) {
    setIndex((current) => {
      const base = Math.min(current, max);
      return Math.min(max, Math.max(0, base + direction));
    });
  }

  const button =
    "grid size-12 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_8px_24px_rgba(16,124,16,0.55)] ring-2 ring-white transition hover:brightness-110 disabled:bg-white/15 disabled:text-white/50 disabled:shadow-none disabled:ring-white/25";

  return (
    <div className="flex w-full min-w-0 items-center gap-3">
      <button type="button" aria-label={`Previous ${label}`} disabled={position === 0} onClick={() => move(-1)} className={button}>
        <ChevronLeft className="size-6" aria-hidden />
      </button>
      <div
        ref={viewport}
        className="min-w-0 flex-1 touch-pan-y overflow-x-clip overflow-y-clip py-3"
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          // Capture only once the pointer actually drags (see onPointerMove). Capturing here
          // would retarget the click to this wrapper, so links inside the cards never fire.
          drag.current = { id: event.pointerId, x: event.clientX, moved: false };
          setDragging(true);
        }}
        onPointerMove={(event) => {
          if (drag.current.id !== event.pointerId) return;
          const dx = event.clientX - drag.current.x;
          if (!drag.current.moved && Math.abs(dx) > 6) {
            drag.current.moved = true;
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          setOffset(dx);
        }}
        onPointerUp={(event) => {
          if (drag.current.id !== event.pointerId) return;
          const dx = event.clientX - drag.current.x;
          drag.current.id = -1;
          setDragging(false);
          setOffset(0);
          if (dx <= -48) move(1);
          else if (dx >= 48) move(-1);
        }}
        onPointerCancel={() => {
          drag.current.id = -1;
          setDragging(false);
          setOffset(0);
        }}
        onClickCapture={(event) => {
          if (!drag.current.moved) return;
          drag.current.moved = false;
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        <div
          ref={track}
          className={`flex w-max gap-3 ${dragging ? "" : "transition-transform duration-300"}`}
          style={{ transform: `translateX(${-position * step + offset}px)` }}
        >
          {items}
        </div>
      </div>
      <button type="button" aria-label={`Next ${label}`} disabled={position >= max} onClick={() => move(1)} className={button}>
        <ChevronRight className="size-6" aria-hidden />
      </button>
    </div>
  );
}
