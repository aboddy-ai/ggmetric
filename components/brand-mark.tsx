"use client";

import { useEffect, useState } from "react";
import { tinyArt } from "@/lib/tiny-art";

/**
 * The GG mark: a black tile with see-through letters, over a blurred game image picked at random in the browser on
 * every page load (so it keeps changing even when the page itself comes from the edge cache). The letters take on
 * that game's colors, and the browser tab icon follows when the image host allows it.
 */
export function BrandMark({ heroes }: { heroes: string[] }) {
  const [hero, setHero] = useState<string | null>(null);
  useEffect(() => {
    if (heroes.length)
      setHero(tinyArt(heroes[Math.floor(Math.random() * heroes.length)]));
  }, [heroes]);
  useEffect(() => {
    if (!hero) return;
    let cancelled = false;
    const art = new Image();
    const mark = new Image();
    art.crossOrigin = "anonymous";
    let loaded = 0;
    const draw = () => {
      loaded += 1;
      if (loaded < 2 || cancelled) return;
      try {
        // Round and full-bleed: the circle is filled with this load's game art and the GG sits on top in black, so
        // the whole circle reads at tab size on light and dark browser tabs alike.
        const size = 64;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.filter = "blur(2px) saturate(1.7) brightness(1.3)";
        const scale = Math.max(size / art.width, size / art.height) * 1.4;
        const w = art.width * scale;
        const h = art.height * scale;
        ctx.drawImage(art, (size - w) / 2, (size - h) / 2, w, h);
        ctx.filter = "none";
        const inner = Math.round(size * 0.74);
        ctx.drawImage(
          mark,
          (size - inner) / 2,
          (size - inner) / 2 + 1,
          inner,
          inner,
        );
        const url = canvas.toDataURL("image/png");
        for (const link of document.querySelectorAll<HTMLLinkElement>(
          'link[rel~="icon"]',
        )) {
          if (!link.dataset.static) link.dataset.static = link.href;
          link.href = url;
        }
      } catch {
        // The image host didn't allow reading the pixels: keep the green favicon.
      }
    };
    art.onload = draw;
    mark.onload = draw;
    art.src = hero;
    mark.src = "/brand/gg-letters-128.png";
    return () => {
      cancelled = true;
    };
  }, [hero]);

  return (
    // The game image sits 1.5px inside the tile, so the rounded edge's soft pixels are only ever black: with both
    // layers clipped to the same corner, the colors behind used to leak out as a faint outline.
    <span className="relative block size-7 shrink-0 overflow-hidden rounded-md bg-black sm:size-8">
      <span className="absolute inset-[1.5px] overflow-hidden rounded-[5px] bg-primary">
        {hero ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={hero}
            alt=""
            aria-hidden
            width={32}
            height={32}
            onError={(event) => {
              // No small version for this game: fall back to its full image.
              const full = heroes.find((url) => tinyArt(url) === hero);
              if (full && event.currentTarget.src !== full)
                event.currentTarget.src = full;
            }}
            className="absolute inset-0 size-full scale-150 object-cover blur-[2px] brightness-125 saturate-150"
          />
        ) : null}
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/gg-mark-128.png"
        alt=""
        aria-hidden
        className="absolute inset-0 size-full"
      />
    </span>
  );
}
