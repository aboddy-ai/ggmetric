"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { GameArt } from "@/components/game-art";
import { ScoreRing } from "@/components/score-ring";
import { StudioMark } from "@/components/studio-mark";
import type { HeroSlide } from "@/lib/hero-slides";

export type HeroSlideView = HeroSlide & {
  cover: string | null;
  wash: string;
};

export function HeroSlider({ slides, startIndex }: { slides: HeroSlideView[]; startIndex: number }) {
  const [index, setIndex] = useState(startIndex);
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [hovering, setHovering] = useState(false);
  const drag = useRef({ id: -1, x: 0, moved: false });
  const count = slides.length;
  const position = ((index % count) + count) % count;

  useEffect(() => {
    if (count < 2 || dragging || hovering) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [count, dragging, hovering]);

  function move(direction: -1 | 1) {
    setIndex((current) => (current + direction + count) % count);
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Scoreboard hero"
      className="relative left-1/2 w-[100vw] max-w-[100vw] -translate-x-1/2 overflow-hidden bg-black -mt-6"
      onPointerEnter={() => setHovering(true)}
      onPointerLeave={() => setHovering(false)}
    >
      <div
        className="touch-pan-y overflow-hidden"
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          if (event.target instanceof Element && event.target.closest("a, button")) return;
          drag.current = { id: event.pointerId, x: event.clientX, moved: false };
          setDragging(true);
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (drag.current.id !== event.pointerId) return;
          const dx = event.clientX - drag.current.x;
          if (Math.abs(dx) > 6) drag.current.moved = true;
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
          className={`flex w-full ${dragging ? "" : "transition-transform duration-500 ease-out"}`}
          style={{ transform: `translate3d(calc(${-position * 100}% + ${offset}px), 0, 0)` }}
        >
          {slides.map((slide, slideIndex) => (
            <div
              key={slide.id}
              className="w-full shrink-0"
              aria-hidden={slideIndex !== position}
            >
              <HeroFrame slide={slide} active={slideIndex === position} />
            </div>
          ))}
        </div>
      </div>
      {count > 1 ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex justify-center gap-2">
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`${slide.kicker}: ${slide.title}`}
              aria-current={slideIndex === position ? "true" : undefined}
              onClick={() => setIndex(slideIndex)}
              className={`pointer-events-auto h-2 rounded-full transition ${slideIndex === position ? "w-6 bg-primary" : "w-2 bg-white/40 hover:bg-white/70"}`}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}

function HeroFrame({ slide, active }: { slide: HeroSlideView; active: boolean }) {
  const titleClass =
    slide.title.length > 48
      ? "mt-2 max-w-3xl text-3xl font-extrabold tracking-tight text-balance text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.85)] sm:text-5xl"
      : "mt-2 max-w-3xl text-4xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.85)] sm:text-6xl";
  const shownMarks = slide.marks.slice(0, 3);
  const extraStudios = slide.marks.length - shownMarks.length;
  const markClass = shownMarks.length > 1 ? "h-8 max-w-full" : "h-12 max-w-full";
  const slideTitle = slide.href ? (
    <Link href={slide.href} className="hover:text-white">
      {slide.title}
    </Link>
  ) : (
    slide.title
  );

  return (
    <div className="relative min-h-[36rem] overflow-hidden sm:min-h-[42rem]">
      {slide.cover && active ? (
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-24 scale-150 bg-cover bg-center blur-[18px] saturate-150"
          style={{ backgroundImage: `url("${slide.cover}")` }}
        />
      ) : null}
      <div className="pointer-events-none absolute inset-0" style={{ background: slide.wash }} />
      <div className="relative mx-auto grid min-h-[36rem] w-full max-w-7xl items-center justify-items-start gap-8 px-4 py-12 sm:min-h-[42rem] sm:px-8 md:grid-cols-[minmax(0,1fr)_21.15rem] md:gap-12 md:pr-16 lg:pr-24 lg:pl-10">
        {slide.artSlug && slide.artTitle ? (
          <GameArt
            slug={slide.artSlug}
            title={slide.artTitle}
            window={slide.releaseWindow}
            band={null}
            alt={`${slide.artTitle} cover`}
            priority={active}
            sizes="(min-width: 768px) 338px, 264px"
            className="w-[11.75rem] justify-self-start shadow-[0_24px_60px_rgba(0,0,0,0.55)] sm:w-[16.45rem] md:order-2 md:w-[21.15rem] md:justify-self-center"
            cancelled={slide.artCancelled}
          />
        ) : (
          <div className="flex w-full max-w-72 flex-col justify-center gap-2 md:order-2 md:w-72 md:justify-self-center">
            {shownMarks.map((mark) => (
              <Link key={mark.slug} href={`/studios/${mark.slug}`} className="block w-full min-w-0">
                <StudioMark slug={mark.slug} name={mark.name} className={markClass} />
              </Link>
            ))}
          </div>
        )}
        <div className="min-w-0 md:order-1">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#5ee08a] uppercase">{slide.kicker}</p>
          {slide.studioSlug && slide.marks.length === 0 ? (
            <Link href={`/studios/${slide.studioSlug}`} className="mt-4 inline-flex max-w-full items-center gap-2 text-sm text-white/80 hover:text-white">
              <StudioMark slug={slide.studioSlug} name={slide.studioName} className="h-5 max-w-full" />
            </Link>
          ) : null}
          {active ? (
            <h1 className={titleClass}>{slideTitle}</h1>
          ) : (
            <p className={titleClass}>{slideTitle}</p>
          )}
          {slide.nameList ? (
            <p className="mt-3 max-w-3xl text-sm text-white/70">
              {slide.nameList}
              {extraStudios > 0 ? (
                <>
                  {", "}
                  <Link href="/#studios" className="font-semibold text-[#5ee08a] hover:underline">
                    and {extraStudios} more
                  </Link>
                </>
              ) : null}
            </p>
          ) : null}
          {slide.platforms.length || slide.releaseWindow ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {slide.platforms.slice(0, 4).map((platform) => (
                <span key={platform} className="rounded-sm bg-white/10 px-2 py-1 text-xs text-white/80">
                  {platform}
                </span>
              ))}
              {slide.releaseWindow ? (
                <span className="rounded-sm bg-white/10 px-2 py-1 text-xs text-white/80">{slide.releaseWindow}</span>
              ) : null}
            </div>
          ) : null}
          {slide.statLabel === "Flop Risk" ? (
            <div className="mt-6 flex flex-wrap items-end gap-6">
              <ScoreRing
                value={Number.isFinite(Number(slide.stat)) ? Number(slide.stat) : null}
                caption="FLOP RISK"
                band={slide.statBand}
              />
              {slide.secondary ? (
                <div className="border-l border-white/25 pl-6">
                  <div className="text-4xl font-extrabold tabular-nums sm:text-5xl" style={{ color: slide.secondaryColor ?? "white" }}>
                    {slide.secondary}
                  </div>
                  <div className="text-[11px] font-semibold tracking-[0.16em] text-white/70 uppercase">{slide.secondaryLabel}</div>
                </div>
              ) : null}
            </div>
          ) : slide.stat ? (
            <div className="mt-6 flex flex-wrap items-end gap-6">
              <div>
                <div className="text-6xl font-extrabold tabular-nums text-white sm:text-7xl" style={slide.secondaryColor && !slide.secondary ? { color: slide.secondaryColor } : undefined}>
                  {slide.stat}
                </div>
                <div className="text-[11px] font-semibold tracking-[0.16em] text-white/70 uppercase">{slide.statLabel}</div>
              </div>
              {slide.secondary ? (
                <div className="border-l border-white/25 pl-6">
                  <div className="text-4xl font-extrabold tabular-nums sm:text-5xl" style={{ color: slide.secondaryColor ?? "white" }}>
                    {slide.secondary}
                  </div>
                  <div className="text-[11px] font-semibold tracking-[0.16em] text-white/70 uppercase">{slide.secondaryLabel}</div>
                </div>
              ) : null}
            </div>
          ) : null}
          <p className="mt-4 max-w-xl text-sm text-white/85 sm:text-base">{slide.line}</p>
          {slide.href && slide.cta ? (
            <Link
              href={slide.href}
              className="group mt-6 inline-flex items-center gap-2 rounded-sm bg-[#5ee08a] px-5 py-2.5 text-sm font-extrabold text-black shadow-[0_0_24px_rgba(94,224,138,0.35)] transition hover:bg-[#7cf0a3] hover:shadow-[0_0_32px_rgba(94,224,138,0.55)]"
            >
              {slide.cta}
              <span aria-hidden className="transition-transform group-hover:translate-x-1">
                &rarr;
              </span>
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
