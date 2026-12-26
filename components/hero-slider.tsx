"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import cloudflareLoader from "@/lib/image-loader";
import { tinyArt } from "@/lib/tiny-art";
import { GameArt } from "@/components/game-art";
import { ScoreRing } from "@/components/score-ring";
import { StudioMark } from "@/components/studio-mark";
import type { HeroLineupItem, HeroSalePanel, HeroSlide } from "@/lib/hero-slides";

const EPIC_LOGO_DARK = "https://cdn.simpleicons.org/epicgames/000000";
const EPIC_LOGO_LIGHT = "https://cdn.simpleicons.org/epicgames/ffffff";

/** Subscription slides wear the service's colors: its logo scattered behind the art, a tinted wash, its own button. */
const SERVICE_BRAND = {
  gamepass: {
    name: "Xbox Game Pass",
    // Xbox's own Game Pass wordmark (green); the backdrop copies are turned white.
    logo: "https://cms-assets.xboxservices.com/assets/dc/a1/dca12e01-f367-4d86-a2c8-1ef23bfd593a.png",
    label: null,
    pillLogo: "h-3.5 md:h-4",
    marks: ["h-auto w-[22rem] md:w-[46rem]", "h-auto w-64", "h-auto w-80"],
    whiten: true,
    pill: "bg-white text-black shadow-[0_0_24px_rgba(16,124,16,0.6)]",
    kicker: "text-[#9be89b]",
    cta: "bg-[#107c10] text-white shadow-[0_0_24px_rgba(16,124,16,0.5)] hover:bg-[#149214]",
    glow: "radial-gradient(ellipse at 82% 18%, rgba(16,124,16,0.55), transparent 58%), radial-gradient(ellipse at 6% 100%, rgba(16,124,16,0.38), transparent 55%), linear-gradient(to bottom, transparent 62%, rgba(0,0,0,0.6))",
  },
  psplus: {
    name: "PlayStation Plus",
    logo: "https://cdn.simpleicons.org/playstation/ffffff",
    label: "PlayStation Plus",
    pillLogo: "h-4 md:h-5",
    marks: ["h-64 w-auto md:h-[30rem]", "h-28 w-auto", "h-44 w-auto"],
    whiten: false,
    pill: "bg-[#0070d1] text-white shadow-[0_0_24px_rgba(0,112,209,0.6)]",
    kicker: "text-[#ffc72c]",
    cta: "bg-[#ffc72c] text-black shadow-[0_0_24px_rgba(255,199,44,0.45)] hover:bg-[#ffd45c]",
    glow: "radial-gradient(ellipse at 82% 18%, rgba(0,112,209,0.6), transparent 58%), radial-gradient(ellipse at 8% 100%, rgba(0,55,145,0.55), transparent 55%), radial-gradient(ellipse at 55% 0%, rgba(255,199,44,0.14), transparent 45%), linear-gradient(to bottom, transparent 62%, rgba(0,0,0,0.6))",
  },
  // Store sale slides: each store's own colors. Xbox and Nintendo use their wordmark logos, so no text label.
  steam: {
    name: "Steam",
    logo: "https://cdn.simpleicons.org/steam/ffffff",
    label: "Steam Sale",
    pillLogo: "h-4 md:h-5",
    marks: ["h-64 w-auto md:h-[30rem]", "h-28 w-auto", "h-44 w-auto"],
    whiten: false,
    pill: "bg-[#1b2838] text-white shadow-[0_0_24px_rgba(102,192,244,0.5)]",
    kicker: "text-[#66c0f4]",
    cta: "bg-[#66c0f4] text-black shadow-[0_0_24px_rgba(102,192,244,0.45)] hover:bg-[#8fd2f8]",
    glow: "radial-gradient(ellipse at 82% 18%, rgba(42,71,94,0.75), transparent 58%), radial-gradient(ellipse at 6% 100%, rgba(102,192,244,0.3), transparent 55%), linear-gradient(to bottom, transparent 62%, rgba(0,0,0,0.6))",
  },
  playstation: {
    name: "PlayStation Store",
    logo: "https://cdn.simpleicons.org/playstation/ffffff",
    label: "PlayStation Store",
    pillLogo: "h-4 md:h-5",
    marks: ["h-64 w-auto md:h-[30rem]", "h-28 w-auto", "h-44 w-auto"],
    whiten: false,
    pill: "bg-[#0070d1] text-white shadow-[0_0_24px_rgba(0,112,209,0.6)]",
    kicker: "text-[#7fc0ff]",
    cta: "bg-[#0070d1] text-white shadow-[0_0_24px_rgba(0,112,209,0.5)] hover:bg-[#1a86e6]",
    glow: "radial-gradient(ellipse at 82% 18%, rgba(0,112,209,0.6), transparent 58%), radial-gradient(ellipse at 8% 100%, rgba(0,55,145,0.55), transparent 55%), linear-gradient(to bottom, transparent 62%, rgba(0,0,0,0.6))",
  },
  xbox: {
    name: "Xbox Store",
    // Xbox's own white sphere-and-wordmark, from xbox.com's header.
    logo: "https://cms-assets.xboxservices.com/assets/3f/68/3f68325f-da5c-4091-94b7-6c3c967db98c.png",
    label: null,
    pillLogo: "h-3.5 md:h-4",
    marks: ["h-auto w-[22rem] md:w-[40rem]", "h-auto w-56", "h-auto w-72"],
    whiten: false,
    pill: "bg-[#107c10] text-white shadow-[0_0_24px_rgba(16,124,16,0.6)]",
    kicker: "text-[#9be89b]",
    cta: "bg-[#107c10] text-white shadow-[0_0_24px_rgba(16,124,16,0.5)] hover:bg-[#149214]",
    glow: "radial-gradient(ellipse at 82% 18%, rgba(16,124,16,0.55), transparent 58%), radial-gradient(ellipse at 6% 100%, rgba(16,124,16,0.38), transparent 55%), linear-gradient(to bottom, transparent 62%, rgba(0,0,0,0.6))",
  },
  nintendo: {
    name: "Nintendo eShop",
    // Nintendo's racetrack logo, taken from nintendo.com's header and turned white.
    logo: "/brand/nintendo-white.svg",
    label: null,
    pillLogo: "h-4 md:h-5",
    marks: ["h-auto w-[22rem] md:w-[40rem]", "h-auto w-56", "h-auto w-72"],
    whiten: false,
    pill: "bg-[#e60012] text-white shadow-[0_0_24px_rgba(230,0,18,0.55)]",
    kicker: "text-[#ff8a8a]",
    cta: "bg-[#e60012] text-white shadow-[0_0_24px_rgba(230,0,18,0.5)] hover:bg-[#ff1a2c]",
    glow: "radial-gradient(ellipse at 82% 18%, rgba(230,0,18,0.5), transparent 58%), radial-gradient(ellipse at 6% 100%, rgba(140,0,10,0.45), transparent 55%), linear-gradient(to bottom, transparent 62%, rgba(0,0,0,0.6))",
  },
} as const;

type BrandKey = keyof typeof SERVICE_BRAND;
const isBrand = (theme: string | undefined): theme is BrandKey =>
  !!theme && theme in SERVICE_BRAND;

/** Internal links route in-app; a store's sale page opens in a new tab. */
function CtaLink({
  href,
  external,
  className,
  children,
}: {
  href: string;
  external: boolean;
  className: string;
  children: ReactNode;
}) {
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="nofollow noopener"
        className={className}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

const BAND_COLOR: Record<string, string> = {
  Hit: "var(--hit)",
  Solid: "var(--solid)",
  Mixed: "var(--mixed)",
  Flop: "var(--flop)",
};

/** One game in a multi-game slide: cover, rank, our score, and a short tag. */
function LineupCard({
  item,
  rank,
  gift = false,
  eager = false,
  large = false,
}: {
  item: HeroLineupItem;
  rank: number | null;
  gift?: boolean;
  /** Only the slide on screen loads its posters right away. */
  eager?: boolean;
  /** Two-game slides show bigger posters, so ask for a sharper image. */
  large?: boolean;
}) {
  const [broken, setBroken] = useState(false);
  const scored = item.flopRisk != null || item.band != null;
  const color = (item.band && BAND_COLOR[item.band]) || "rgba(255,255,255,0.7)";
  const body = (
    <>
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-white/10 shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
        {item.poster && !broken ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cloudflareLoader({ src: item.poster, width: large ? 512 : 256 })}
            alt={`${item.title} cover`}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            onError={() => setBroken(true)}
            className="size-full object-cover transition group-hover:scale-[1.03]"
          />
        ) : (
          <div className="grid size-full place-items-center p-2 text-center text-[11px] font-bold text-white/70">
            {item.title}
          </div>
        )}
        {gift ? (
          <>
            <span
              aria-hidden
              className="absolute inset-y-0 right-5 w-1.5 bg-[#c8102e]/90"
            />
            <span
              aria-hidden
              className="absolute inset-x-0 top-5 h-1.5 bg-[#c8102e]/90"
            />
            <span
              aria-hidden
              className="absolute top-5 right-5 translate-x-1/2 -translate-y-1/2 text-lg drop-shadow md:text-2xl"
            >
              🎀
            </span>
          </>
        ) : null}
        {rank != null && scored ? (
          <span className="absolute top-1 left-1 rounded-sm bg-black/80 px-1.5 py-0.5 text-[10px] font-extrabold text-[#5ee08a] md:text-xs">
            #{rank}
          </span>
        ) : null}
        {item.flopRisk != null || item.band ? (
          <span
            className="absolute right-1 bottom-1 rounded-sm bg-black/85 px-1.5 py-0.5 text-xs font-extrabold tabular-nums md:text-sm"
            style={{ color }}
            title={
              item.flopRisk != null
                ? `Flop Risk ${item.flopRisk}${item.band ? ` (${item.band})` : ""}`
                : `Graded ${item.band}`
            }
          >
            {item.flopRisk != null ? item.flopRisk : item.band}
          </span>
        ) : null}
      </div>
      <div className="mt-1 truncate text-[11px] font-semibold text-white md:text-xs">
        {item.title}
      </div>
      {item.tag ? (
        <div className="truncate text-[10px] text-white/60 md:text-[11px]">
          {item.tag}
        </div>
      ) : null}
    </>
  );
  if (item.href) {
    // Plain link: /go/ redirects must not be prefetched (that would count a click nobody made).
    const outbound = item.href.startsWith("/go/");
    return (
      <a
        href={item.href}
        className="group block min-w-0"
        {...(outbound ? { target: "_blank", rel: "nofollow noopener" } : {})}
      >
        {body}
      </a>
    );
  }
  return item.slug ? (
    <Link href={`/games/${item.slug}`} className="group block min-w-0">
      {body}
    </Link>
  ) : (
    <div className="group min-w-0">{body}</div>
  );
}

export type HeroSlideView = HeroSlide & {
  cover: string | null;
  wash: string;
};

export function HeroSlider({
  slides,
  startIndex,
}: {
  slides: HeroSlideView[];
  startIndex: number;
}) {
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
          if (
            event.target instanceof Element &&
            event.target.closest("a, button")
          )
            return;
          drag.current = {
            id: event.pointerId,
            x: event.clientX,
            moved: false,
          };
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
          style={{
            transform: `translate3d(calc(${-position * 100}% + ${offset}px), 0, 0)`,
          }}
        >
          {slides.map((slide, slideIndex) => (
            <div
              key={slide.id}
              className="w-full shrink-0"
              aria-hidden={slideIndex !== position}
              // Off-screen slides can't be tabbed into or clicked (screen readers and AI agents skip them too).
              inert={slideIndex !== position}
            >
              <HeroFrame slide={slide} active={slideIndex === position} />
            </div>
          ))}
        </div>
      </div>
      {count > 1 ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-1 z-20 md:bottom-2 flex justify-center">
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`${slide.kicker}: ${slide.title}`}
              aria-current={slideIndex === position ? "true" : undefined}
              onClick={() => setIndex(slideIndex)}
              // 44px tap area around the small dot.
              className="group pointer-events-auto grid h-11 min-w-6 place-items-center px-1"
            >
              <span
                aria-hidden
                className={`block h-2 rounded-full transition ${slideIndex === position ? "w-6 bg-primary" : "w-2 bg-white/40 group-hover:bg-white/70"}`}
              />
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}

/** Each store's band on the all-stores sale slide: its color top to bottom, its logo, its button style. */
const SALE_BAND: Record<HeroSalePanel["store"], string> = {
  nintendo: "linear-gradient(to bottom, #e60012 0%, #a3000d 45%, #3d0005 100%)",
  playstation: "linear-gradient(to bottom, #0070d1 0%, #00439c 45%, #001a40 100%)",
  xbox: "linear-gradient(to bottom, #107c10 0%, #0b5a0b 45%, #032103 100%)",
  steam: "linear-gradient(to bottom, #2a475e 0%, #1b2838 45%, #0b1118 100%)",
  epic: "linear-gradient(to bottom, #3a3a3a 0%, #1e1e1e 45%, #080808 100%)",
};

function saleLook(store: HeroSalePanel["store"]) {
  if (store === "epic")
    return {
      logo: EPIC_LOGO_LIGHT,
      label: "Epic" as string | null,
      name: "Epic Games Store",
      cta: "bg-white text-black hover:bg-white/85",
    };
  const brand = SERVICE_BRAND[store];
  return {
    logo: brand.logo,
    // "Steam Sale" is the slide pill's wording; the band just names the store. Wordmark logos (Xbox, Nintendo)
    // have no label and stand alone.
    label: (brand.label === "Steam Sale" ? "Steam" : brand.label) as string | null,
    name: brand.name as string,
    // Bands are already the store's color, so the button flips to white with the store's color as text.
    cta:
      store === "steam"
        ? "bg-[#66c0f4] text-black hover:bg-[#8fd2f8]"
        : "bg-white text-black hover:bg-white/85",
  };
}

function SalePanel({ panel, active }: { panel: HeroSalePanel; active: boolean }) {
  const look = saleLook(panel.store);
  const pick = panel.picks[0] ?? null;
  const [broken, setBroken] = useState(false);
  return (
    // Phones: a full-width row per store (Epic is left off to keep the hero short). Desktop: a full-height band
    // edge to edge, its content sitting under the shared heading.
    <div
      className={`min-w-0 items-center gap-3 px-4 py-3 sm:px-8 md:h-full md:flex-col md:items-center md:justify-end md:gap-2.5 md:px-4 md:pb-12 md:text-center lg:px-6 ${panel.store === "epic" ? "hidden md:flex" : "flex"}`}
      style={{ background: SALE_BAND[panel.store] }}
    >
      <div className="min-w-0 flex-1 md:flex-none">
        <div className="flex items-center gap-2 text-sm font-extrabold text-white md:justify-center md:text-lg">
          {look.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={look.logo}
              alt={look.label ? "" : look.name}
              aria-hidden={look.label ? true : undefined}
              className="h-4 w-auto shrink-0 md:h-6"
            />
          ) : null}
          {look.label ? <span className="truncate">{look.label}</span> : null}
        </div>
        <div className="mt-1 text-xs font-semibold text-white/85 md:text-sm" title={panel.saleName}>
          {panel.ends}
        </div>
        {pick ? (
          <div className="mt-0.5 truncate text-[11px] text-white/70 md:hidden">
            Pick: {pick.title}
          </div>
        ) : null}
      </div>
      {pick?.poster && !broken ? (
        <Link
          href={pick.slug ? `/games/${pick.slug}` : panel.href}
          className="group order-first block w-12 shrink-0 md:order-none md:w-full md:max-w-[10.5rem] lg:max-w-[11.5rem]"
        >
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-black/20 shadow-[0_16px_40px_rgba(0,0,0,0.55)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cloudflareLoader({ src: pick.poster, width: 384 })}
              alt={`${pick.title} cover`}
              loading={active ? "eager" : "lazy"}
              decoding="async"
              onError={() => setBroken(true)}
              className="size-full object-cover transition group-hover:scale-[1.03]"
            />
          </div>
          <div className="mt-1.5 hidden md:block">
            <div className="truncate text-xs font-bold text-white">{pick.title}</div>
            {pick.tag ? <div className="text-[11px] text-white/75">{pick.tag}</div> : null}
          </div>
        </Link>
      ) : null}
      <div className="flex w-28 shrink-0 flex-col gap-1.5 md:w-full md:max-w-[11.5rem]">
        <a
          href={panel.href}
          target="_blank"
          rel="nofollow noopener"
          className={`inline-flex items-center justify-center gap-1 rounded-sm px-2 py-1.5 text-xs font-extrabold transition md:px-3 md:py-2 md:text-sm ${look.cta}`}
        >
          Shop<span className="hidden md:inline"> the sale</span>
          <span aria-hidden>&#8599;</span>
        </a>
        {panel.article ? (
          <Link
            href={`/articles/${panel.article}`}
            className="inline-flex items-center justify-center gap-1 rounded-sm border border-white/40 bg-black/25 px-2 py-1.5 text-xs font-bold text-white transition hover:border-white/80 hover:bg-black/40 md:px-3 md:py-2 md:text-sm"
          >
            What We&apos;d Buy<span aria-hidden className="hidden md:inline">&rarr;</span>
          </Link>
        ) : null}
      </div>
    </div>
  );
}

/** Every live store sale on one slide: edge-to-edge color bands per store, the heading floating across the top. */
function SalesBoard({ slide, active }: { slide: HeroSlideView; active: boolean }) {
  return (
    <div className="relative h-full overflow-hidden bg-black md:h-[42rem]">
      <div className="relative z-10 px-4 pt-5 pb-4 sm:px-8 md:pointer-events-none md:absolute md:inset-x-0 md:top-0 md:bg-gradient-to-b md:from-black/75 md:via-black/45 md:to-transparent md:px-0 md:pt-8 md:pb-16">
        <div className="mx-auto max-w-7xl md:px-8 md:text-center lg:px-10">
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#5ee08a] uppercase md:text-xs">
            {slide.kicker}
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.85)] sm:text-4xl md:text-5xl">
            {slide.title}
          </h2>
          <p className="mx-auto mt-1.5 max-w-2xl text-sm text-white/85 drop-shadow-[0_1px_8px_rgba(0,0,0,0.8)] md:max-w-4xl md:text-base">
            {slide.line}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 pb-10 md:h-full md:grid-cols-5 md:pb-0">
        {(slide.sales ?? []).map((panel) => (
          <SalePanel key={panel.href} panel={panel} active={active} />
        ))}
      </div>
    </div>
  );
}

function HeroFrame({
  slide,
  active,
}: {
  slide: HeroSlideView;
  active: boolean;
}) {
  if (slide.sales?.length) return <SalesBoard slide={slide} active={active} />;
  const long = slide.title.length > 48;
  const titleClass = `mt-1 max-w-3xl font-extrabold tracking-tight text-balance text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.85)] md:mt-2 ${
    long
      ? "text-xl sm:text-3xl md:text-5xl"
      : "text-2xl sm:text-4xl md:text-6xl"
  }`;
  const shownMarks = slide.marks.slice(0, 3);
  const extraStudios = slide.marks.length - shownMarks.length;
  const markClass =
    shownMarks.length > 1 ? "h-8 max-w-full" : "h-12 max-w-full";
  const slideTitle = slide.href ? (
    <CtaLink
      href={slide.href}
      external={slide.external === true}
      className="hover:text-white"
    >
      {slide.title}
    </CtaLink>
  ) : (
    slide.title
  );
  const hasArt = Boolean(slide.artSlug && slide.artTitle);
  // Two games in a 2-wide grid sized for four came out tiny; give the pair a wider art column instead.
  const duo = !hasArt && slide.lineup.length === 2;
  const christmas = slide.theme === "christmas";
  const celebration = slide.theme === "celebration";
  const epicTheme = slide.theme === "epic";
  const brand = isBrand(slide.theme) ? SERVICE_BRAND[slide.theme] : null;
  const kickerClass =
    christmas || celebration
      ? "text-[#f5c451]"
      : epicTheme
        ? "text-white/80"
        : brand
          ? brand.kicker
          : "text-[#5ee08a]";
  const secondary = slide.secondary ? (
    <div className="border-l border-white/25 pl-4 md:pl-6">
      <div
        className="text-3xl font-extrabold tabular-nums sm:text-4xl md:text-5xl"
        style={{ color: slide.secondaryColor ?? "white" }}
      >
        {slide.secondary}
      </div>
      <div className="text-[10px] font-semibold tracking-[0.16em] text-white/70 uppercase md:text-[11px]">
        {slide.secondaryLabel}
      </div>
    </div>
  ) : null;

  // Phones: small cover beside the title, stats in one row under it, full-width button. Desktop: big cover on the right.
  return (
    <div className="relative h-full overflow-hidden md:min-h-[42rem]">
      {slide.cover && active ? (
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-24 scale-150 bg-cover bg-center blur-[18px] saturate-150"
          style={{ backgroundImage: `url("${tinyArt(slide.cover)}")` }}
        />
      ) : null}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: slide.wash }}
      />
      {christmas ? (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at 20% 0%, rgba(200,16,46,0.55), transparent 60%), radial-gradient(ellipse at 90% 100%, rgba(16,124,16,0.5), transparent 55%), rgba(10,4,6,0.35)",
            }}
          />
          <div
            aria-hidden
            className="hero-snow pointer-events-none absolute inset-0 opacity-70"
          />
          <div
            aria-hidden
            className="hero-candy pointer-events-none absolute inset-x-0 top-0 h-2"
          />
          <div
            aria-hidden
            className="hero-candy pointer-events-none absolute inset-x-0 bottom-0 h-2"
          />
        </>
      ) : null}
      {epicTheme ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 78% 18%, rgba(255,255,255,0.12), transparent 50%), linear-gradient(to bottom, transparent 65%, rgba(0,0,0,0.55))",
          }}
        />
      ) : null}
      {epicTheme ? (
        // Big Epic shield fading into the art: the brand reads before the text does.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          aria-hidden
          src={EPIC_LOGO_LIGHT}
          alt=""
          className="pointer-events-none absolute -right-10 -bottom-16 hidden h-[30rem] w-auto opacity-[0.07] md:block"
        />
      ) : null}
      {brand ? (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: brand.glow }}
          />
          {/* The service's logo, scattered at different sizes and angles behind everything. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {brand.logo ? (
            <img
              aria-hidden
              src={brand.logo}
              alt=""
              className={`pointer-events-none absolute -right-16 -bottom-20 max-w-none rotate-[-8deg] opacity-[0.08] ${brand.whiten ? "brightness-0 invert" : ""} ${brand.marks[0]}`}
            />
          ) : null}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {brand.logo ? (
            <img
              aria-hidden
              src={brand.logo}
              alt=""
              className={`pointer-events-none absolute top-10 left-[44%] hidden max-w-none rotate-[14deg] opacity-[0.06] md:block ${brand.whiten ? "brightness-0 invert" : ""} ${brand.marks[1]}`}
            />
          ) : null}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {brand.logo ? (
            <img
              aria-hidden
              src={brand.logo}
              alt=""
              className={`pointer-events-none absolute -bottom-6 left-[-2rem] hidden max-w-none rotate-[-18deg] opacity-[0.05] md:block ${brand.whiten ? "brightness-0 invert" : ""} ${brand.marks[2]}`}
            />
          ) : null}
        </>
      ) : null}
      {celebration ? (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at 50% -10%, rgba(245,196,81,0.35), transparent 60%)",
            }}
          />
          <div
            aria-hidden
            className="hero-confetti pointer-events-none absolute inset-0 opacity-80"
          />
        </>
      ) : null}
      <div
        className={`relative mx-auto grid w-full max-w-7xl items-center gap-x-4 gap-y-4 px-4 pt-6 pb-12 sm:px-8 md:min-h-[42rem] md:content-center md:gap-x-12 md:gap-y-0 md:py-12 md:pr-16 lg:pr-24 lg:pl-10 ${duo ? "md:grid-cols-[minmax(0,1fr)_26rem] lg:grid-cols-[minmax(0,1fr)_34rem]" : "md:grid-cols-[minmax(0,1fr)_21.15rem]"} md:[grid-template-areas:'head_art'_'stats_art'_'line_art'_'cta_art'] ${
          hasArt
            ? "grid-cols-[6.5rem_minmax(0,1fr)] [grid-template-areas:'art_head'_'stats_stats'_'line_line'_'cta_cta'] sm:grid-cols-[9rem_minmax(0,1fr)]"
            : "grid-cols-1 [grid-template-areas:'head'_'art'_'stats'_'line'_'cta']"
        }`}
      >
        {hasArt ? (
          <GameArt
            slug={slide.artSlug!}
            title={slide.artTitle!}
            window={slide.releaseWindow}
            band={null}
            alt={`${slide.artTitle} cover`}
            priority={active}
            sizes="(min-width: 768px) 338px, 144px"
            className="w-full self-start shadow-[0_24px_60px_rgba(0,0,0,0.55)] [grid-area:art] md:w-[21.15rem] md:self-center md:justify-self-center"
            cancelled={slide.artCancelled}
          />
        ) : slide.lineup.length ? (
          <div
            className={
              duo
                ? "mx-auto grid w-full max-w-[22rem] grid-cols-2 gap-3 [grid-area:art] md:max-w-none md:w-[26rem] md:gap-4 md:justify-self-center lg:w-[34rem] lg:gap-5"
                : "grid w-full grid-cols-4 gap-2 [grid-area:art] md:w-[21.15rem] md:grid-cols-2 md:gap-x-4 md:gap-y-3 md:justify-self-center"
            }
          >
            {slide.lineup.map((item, itemIndex) => (
              <LineupCard
                key={`${item.slug ?? item.title}-${itemIndex}`}
                item={item}
                rank={slide.type === "service-month" ? itemIndex + 1 : null}
                gift={christmas}
                eager={active}
                large={duo}
              />
            ))}
          </div>
        ) : (
          <div className="flex w-full max-w-72 flex-col justify-center gap-2 [grid-area:art] md:w-72 md:justify-self-center">
            {shownMarks.map((mark) => (
              <Link
                key={mark.slug}
                href={`/studios/${mark.slug}`}
                className="block w-full min-w-0"
              >
                <StudioMark
                  slug={mark.slug}
                  name={mark.name}
                  className={markClass}
                />
              </Link>
            ))}
          </div>
        )}

        <div className="min-w-0 self-start [grid-area:head] md:self-end">
          {christmas ? (
            <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#c8102e] px-3 py-1 text-[10px] font-extrabold tracking-[0.18em] text-white uppercase shadow-[0_0_24px_rgba(200,16,46,0.6)] md:text-[11px]">
              <span aria-hidden>🎄</span> Merry Christmas from GGMetric
            </p>
          ) : null}
          {epicTheme ? (
            <p className="mb-3 inline-flex items-center gap-2.5 rounded-full bg-white py-1.5 pr-3.5 pl-2 text-[10px] font-extrabold tracking-[0.18em] text-black uppercase shadow-[0_0_24px_rgba(255,255,255,0.25)] md:text-[11px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={EPIC_LOGO_DARK}
                alt="Epic Games"
                className="h-5 w-auto md:h-6"
              />
              <span className="h-4 w-px bg-black/20" aria-hidden />
              {slide.type === "store-sale" ? "Store sale" : "Free to keep"}
            </p>
          ) : null}
          {brand ? (
            <p
              className={`mb-3 inline-flex items-center gap-2 rounded-full py-1.5 pr-3.5 pl-2.5 text-[10px] font-extrabold tracking-[0.18em] uppercase md:text-[11px] ${brand.pill}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {brand.logo ? (
                <img
                  src={brand.logo}
                  alt={brand.label ? "" : brand.name}
                  className={`w-auto ${brand.pillLogo}`}
                />
              ) : null}
              {brand.label}
            </p>
          ) : null}
          {celebration ? (
            <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#f5c451] px-3 py-1 text-[10px] font-extrabold tracking-[0.18em] text-black uppercase shadow-[0_0_24px_rgba(245,196,81,0.6)] md:text-[11px]">
              <span aria-hidden>🎉</span> Final score day
            </p>
          ) : null}
          <p
            className={`text-[10px] font-semibold tracking-[0.18em] uppercase md:text-[11px] ${kickerClass}`}
          >
            {slide.kicker}
          </p>
          {slide.studioSlug && (slide.marks.length === 0 || hasArt) ? (
            <Link
              href={`/studios/${slide.studioSlug}`}
              className="mt-2 inline-flex max-w-full items-center gap-2 text-xs text-white/80 hover:text-white md:mt-4 md:text-sm"
            >
              <StudioMark
                slug={slide.studioSlug}
                name={slide.studioName}
                className="h-4 max-w-full md:h-5"
              />
            </Link>
          ) : null}
          {active ? (
            <h1 className={titleClass}>{slideTitle}</h1>
          ) : (
            <p className={titleClass}>{slideTitle}</p>
          )}
          {christmas ? (
            <p className="mt-3 inline-block -rotate-2 rounded-sm border border-dashed border-[#f5c451]/70 bg-[#fdf6e3] px-3 py-1.5 font-mono text-xs text-[#7a1020] shadow-lg">
              To: your gamer · From: you (we won&apos;t tell)
            </p>
          ) : null}
          {slide.nameList ? (
            <p className="mt-2 max-w-3xl text-xs text-white/70 md:mt-3 md:text-sm">
              {slide.nameList}
              {extraStudios > 0 ? (
                <>
                  {", "}
                  <Link
                    href="/#studios"
                    className="font-semibold text-[#5ee08a] hover:underline"
                  >
                    and {extraStudios} more
                  </Link>
                </>
              ) : null}
            </p>
          ) : null}
          {slide.platforms.length || slide.releaseWindow ? (
            <div className="mt-2 flex flex-wrap gap-1.5 md:mt-3 md:gap-2">
              {slide.platforms.slice(0, 4).map((platform) => (
                <span
                  key={platform}
                  className="rounded-sm bg-white/10 px-1.5 py-0.5 text-[11px] text-white/80 md:px-2 md:py-1 md:text-xs"
                >
                  {platform}
                </span>
              ))}
              {slide.releaseWindow ? (
                <span className="rounded-sm bg-white/10 px-1.5 py-0.5 text-[11px] text-white/80 md:px-2 md:py-1 md:text-xs">
                  {slide.releaseWindow}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="[grid-area:stats] md:mt-6">
          {slide.statLabel === "Flop Risk" ||
          slide.statLabel === "Final Flop Score" ? (
            <div className="flex flex-wrap items-center gap-4 md:items-end md:gap-6">
              <div className="shrink-0 [&>div]:size-28 md:[&>div]:size-36">
                <ScoreRing
                  value={
                    Number.isFinite(Number(slide.stat))
                      ? Number(slide.stat)
                      : null
                  }
                  caption={
                    slide.statLabel === "Flop Risk"
                      ? "FLOP RISK"
                      : "FINAL SCORE"
                  }
                  band={slide.statBand}
                />
              </div>
              {secondary}
              <p className="min-w-0 flex-1 basis-40 text-sm text-white/85 md:hidden">
                {slide.line}
              </p>
            </div>
          ) : slide.stat ? (
            <div className="flex flex-wrap items-end gap-4 md:gap-6">
              <div>
                <div
                  className="text-5xl font-extrabold tabular-nums text-white sm:text-6xl md:text-7xl"
                  style={
                    slide.secondaryColor && !slide.secondary
                      ? { color: slide.secondaryColor }
                      : undefined
                  }
                >
                  {slide.stat}
                </div>
                <div className="text-[10px] font-semibold tracking-[0.16em] text-white/70 uppercase md:text-[11px]">
                  {slide.statLabel}
                </div>
              </div>
              {secondary}
              <p className="min-w-0 flex-1 basis-40 text-sm text-white/85 md:hidden">
                {slide.line}
              </p>
            </div>
          ) : null}
        </div>

        {/* On phones the line sits beside the score (above); it gets its own row only when there's no score. */}
        <p
          className={`max-w-xl text-sm text-white/85 [grid-area:line] md:mt-4 md:block md:text-base ${
            slide.statLabel === "Flop Risk" ||
            slide.statLabel === "Final Flop Score" ||
            slide.stat
              ? "hidden"
              : ""
          }`}
        >
          {slide.line}
        </p>

        {slide.href && slide.cta ? (
          <div className="[grid-area:cta] md:mt-6">
            <CtaLink
              href={slide.href}
              external={slide.external === true}
              className={`group inline-flex w-full items-center justify-center gap-2 rounded-sm px-5 py-2.5 text-sm font-extrabold transition sm:w-auto ${
                christmas
                  ? "bg-[#c8102e] text-white shadow-[0_0_24px_rgba(200,16,46,0.5)] hover:bg-[#e01a3a]"
                  : epicTheme
                    ? "bg-white text-black shadow-[0_0_24px_rgba(255,255,255,0.25)] hover:bg-white/85"
                    : brand
                      ? brand.cta
                      : celebration
                        ? "bg-[#f5c451] text-black shadow-[0_0_24px_rgba(245,196,81,0.45)] hover:bg-[#ffd36b]"
                        : "bg-[#5ee08a] text-black shadow-[0_0_24px_rgba(94,224,138,0.35)] hover:bg-[#7cf0a3] hover:shadow-[0_0_32px_rgba(94,224,138,0.55)]"
              }`}
            >
              {slide.cta}
              <span
                aria-hidden
                className="transition-transform group-hover:translate-x-1"
              >
                {slide.external ? <>&#8599;</> : <>&rarr;</>}
              </span>
            </CtaLink>
            {slide.ctaNote ? (
              <p className="mt-2 text-center text-xs text-white/70 sm:text-left">
                {slide.ctaNote}
              </p>
            ) : null}
            {slide.extraLink ? (
              <Link
                href={slide.extraLink.href}
                className="group mt-3 flex w-full items-center justify-center gap-1.5 rounded-sm border border-white/25 bg-black/30 px-4 py-2 text-sm font-bold text-white transition hover:border-white/60 hover:bg-black/45 sm:inline-flex sm:w-auto"
              >
                {slide.extraLink.label}
                <span
                  aria-hidden
                  className="transition-transform group-hover:translate-x-1"
                >
                  &rarr;
                </span>
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
