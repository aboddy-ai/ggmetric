"use client";

import { useEffect } from "react";

/**
 * The GG mark: a black tile with see-through letters, over a blurred hero image chosen at random on each uncached
 * render, so the letters take on that game's colors. The browser tab icon follows the same image when the image host
 * allows it (otherwise the fixed green favicon stays).
 */
export function BrandMark({ hero }: { hero: string | null }) {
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
        const size = 64;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.filter = "blur(2px) saturate(1.6) brightness(1.25)";
        const scale = Math.max(size / art.width, size / art.height) * 1.6;
        const w = art.width * scale;
        const h = art.height * scale;
        ctx.drawImage(art, (size - w) / 2, (size - h) / 2, w, h);
        ctx.filter = "none";
        ctx.drawImage(mark, 0, 0, size, size);
        const url = canvas.toDataURL("image/png");
        for (const link of document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]')) {
          if (!link.dataset.static) link.dataset.static = link.href;
          link.href = url;
        }
      } catch {
        // The image host didn't allow reading the pixels: keep the fixed green favicon.
      }
    };
    art.onload = draw;
    mark.onload = draw;
    art.src = hero;
    mark.src = "/brand/gg-mark-64.png";
    return () => {
      cancelled = true;
    };
  }, [hero]);

  return (
    <span className="relative block size-7 shrink-0 overflow-hidden rounded-md bg-primary sm:size-8">
      {hero ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={hero}
          alt=""
          aria-hidden
          className="absolute inset-0 size-full scale-150 object-cover blur-[2px] brightness-125 saturate-150"
        />
      ) : null}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/gg-mark-128.png" alt="" aria-hidden className="absolute inset-0 size-full" />
    </span>
  );
}
