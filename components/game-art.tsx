"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";
import { CoverTile } from "@/components/cover-tile";
import { gameArt } from "@/lib/artwork";

// Loaded only where a cover animates (cancelled game pages), so Motion stays out of every other page's bundle.
const StampDrop = dynamic(() => import("@/components/motion/stamp-drop").then((mod) => mod.StampDrop));

export function GameArt({
  slug,
  title,
  window,
  band,
  className = "",
  alt,
  mark = false,
  sizes,
  priority = false,
  cancelled = false,
  animateStamp = false,
}: {
  slug: string;
  title: string;
  window?: string | null;
  band?: string | null;
  className?: string;
  alt?: string;
  /** When there is no official cover, show a letter instead of the title. */
  mark?: boolean;
  /** Responsive width hint. Home thumbnails pass a small size. */
  sizes?: string;
  priority?: boolean;
  /** True only when games.phase is stored as cancelled. */
  cancelled?: boolean;
  /** Game page only: the stamp drops onto the cover and the cover shakes once. */
  animateStamp?: boolean;
}) {
  const label = alt?.trim() ? alt : title;
  const art = gameArt(slug);
  const [failed, setFailed] = useState(false);
  // A cancelled cover sits in a wrapper that takes the caller's layout classes (width, grid area, alignment),
  // so the stamp lines up with the cover and the wrapper keeps the cover's place in grids. Shadows stay on the image.
  const tokens = className.split(/\s+/).filter(Boolean);
  const imageClass = cancelled
    ? ["block", "w-full", ...tokens.filter((t) => t.startsWith("shadow"))].join(" ")
    : className;
  const wrapperClass = tokens.filter((t) => !t.startsWith("shadow")).join(" ");
  const cover =
    !art || failed ? (
      <CoverTile title={title} window={window} band={band ?? null} className={imageClass} mark={mark} />
    ) : (
      <Image
        src={art.cover}
        alt={label}
        width={600}
        height={900}
        sizes={sizes}
        {...(priority ? { priority: true } : { loading: "lazy" as const })}
        onError={() => setFailed(true)}
        className={`aspect-[3/4] h-auto rounded-sm bg-black ${art.fit === "contain" ? "object-contain" : "object-cover"} shadow-[0_18px_40px_rgba(0,0,0,0.45)] ${imageClass}`}
      />
    );
  if (!cancelled) return cover;
  return (
    <div className={`relative ${wrapperClass}`}>
      {animateStamp ? (
        <StampDrop cover={cover} stamp={<CancelledStamp />} />
      ) : (
        <>
          {cover}
          <CancelledStamp />
        </>
      )}
      <span className="sr-only">Cancelled</span>
    </div>
  );
}

function CancelledStamp() {
  return (
    <svg viewBox="0 0 300 400" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      <line x1="22" y1="22" x2="278" y2="378" stroke="#ff2d2d" strokeWidth="16" />
      <line x1="278" y1="22" x2="22" y2="378" stroke="#ff2d2d" strokeWidth="16" />
      <g transform="rotate(-16 150 200)">
        <rect x="8" y="156" width="284" height="88" fill="rgba(0,0,0,0.62)" stroke="#ff2d2d" strokeWidth="8" />
        <text
          x="150"
          y="214"
          textAnchor="middle"
          fill="#ff2d2d"
          fontSize="34"
          fontWeight="800"
          letterSpacing="2"
          fontFamily="Arial Black, Impact, sans-serif"
        >
          CANCELLED
        </text>
      </g>
    </svg>
  );
}
