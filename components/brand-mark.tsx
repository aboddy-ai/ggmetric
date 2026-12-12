"use client";

import { useEffect, useState } from "react";

/** Steam keeps a small pre-blurred copy (192px) next to each hero; perfect for a 32px tile. Other hosts as-is. */
function smallArt(url: string): string {
  return /steamstatic\.com\/.*\/library_hero\.jpg$/.test(url) ? url.replace(/library_hero\.jpg$/, "library_hero_blur.jpg") : url;
}

/**
 * The GG mark: a black tile with see-through letters, over a blurred game image picked at random in the browser on
 * every page load (so it keeps changing even when the page itself comes from the edge cache). The letters take on
 * that game's colors, and the browser tab icon follows when the image host allows it.
 */
export function BrandMark({ heroes }: { heroes: string[] }) {
  const [hero, setHero] = useState<string | null>(null);
  useEffect(() => {
    if (heroes.length) setHero(smallArt(heroes[Math.floor(Math.random() * heroes.length)]));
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
        // Round, like the X profile picture: black circle, green ring, the GG letters filled with this load's game art.
        const size = 64;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const inner = Math.round(size * 0.7);
        const off = (size - inner) / 2;
        const layer = document.createElement("canvas");
        layer.width = size;
        layer.height = size;
        const art2 = layer.getContext("2d");
        if (!art2) return;
        art2.filter = "blur(2px) saturate(1.6) brightness(1.25)";
        const scale = Math.max(size / art.width, size / art.height) * 1.6;
        const w = art.width * scale;
        const h = art.height * scale;
        art2.drawImage(art, (size - w) / 2, (size - h) / 2, w, h);
        art2.filter = "none";
        art2.drawImage(mark, off, off, inner, inner);
        art2.fillStyle = "#000";
        art2.fillRect(0, 0, size, off);
        art2.fillRect(0, size - off, size, off);
        art2.fillRect(0, 0, off, size);
        art2.fillRect(size - off, 0, off, size);
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(layer, 0, 0);
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#107c10";
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2 - 1.5, 0, Math.PI * 2);
        ctx.stroke();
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
          width={32}
          height={32}
          onError={(event) => {
            // No small version for this game: fall back to its full image.
            const full = heroes.find((url) => smallArt(url) === hero);
            if (full && event.currentTarget.src !== full) event.currentTarget.src = full;
          }}
          className="absolute inset-0 size-full scale-150 object-cover blur-[2px] brightness-125 saturate-150"
        />
      ) : null}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/gg-mark-128.png" alt="" aria-hidden className="absolute inset-0 size-full" />
    </span>
  );
}
