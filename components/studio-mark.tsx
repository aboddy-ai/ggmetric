"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { dbLogo } from "@/lib/artwork";

const LOGOS: Record<string, { src: string; wordmark: boolean }> = {
  dice: { src: "/logos/dice.webp", wordmark: true },
  guerrilla: { src: "/logos/guerrilla.svg", wordmark: false },
  larian: { src: "/logos/larian.png", wordmark: true },
  massive: { src: "/logos/massive.svg", wordmark: true },
  remedy: { src: "/logos/remedy.svg", wordmark: false },
  rocksteady: { src: "/logos/rocksteady.png", wordmark: true },
  "santa-monica": { src: "/logos/santa-monica.svg", wordmark: true },
  treyarch: { src: "/logos/treyarch.png", wordmark: true },
  arrowhead: { src: "/logos/arrowhead.svg", wordmark: true },
  arkane: { src: "/logos/arkane.png", wordmark: true },
  capcom: { src: "/logos/capcom.png", wordmark: true },
  bethesda: { src: "/logos/bethesda.svg", wordmark: true },
  bioware: { src: "/logos/bioware.svg", wordmark: true },
  blizzard: { src: "/logos/blizzard.svg", wordmark: true },
  bungie: { src: "/logos/bungie.svg", wordmark: true },
  "cd-projekt-red": { src: "/logos/cd-projekt-red.svg", wordmark: true },
  fromsoftware: { src: "/logos/fromsoftware.svg", wordmark: true },
  "infinity-ward": { src: "/logos/infinity-ward.svg", wordmark: true },
  insomniac: { src: "/logos/insomniac.svg", wordmark: true },
  "naughty-dog": { src: "/logos/naughty-dog.png", wordmark: true },
  playground: { src: "/logos/playground.svg", wordmark: true },
  respawn: { src: "/logos/respawn.svg", wordmark: true },
  rockstar: { src: "/logos/rockstar.svg", wordmark: false },
  "sucker-punch": { src: "/logos/sucker-punch.svg", wordmark: true },
  "the-coalition": { src: "/logos/the-coalition.svg", wordmark: true },
  "ubisoft-quebec": { src: "/logos/ubisoft-quebec.png", wordmark: true },
  "square-enix-ff": { src: "/logos/square-enix-ff.svg", wordmark: true },
  "halo-studios": { src: "/logos/halo-studios.svg", wordmark: true },
  "kojima-productions": { src: "/logos/kojima-productions.png", wordmark: true },
  sledgehammer: { src: "/logos/sledgehammer.png", wordmark: true },
  "ubisoft-montreal": { src: "/logos/ubisoft-montreal.png", wordmark: true },
  "avalanche-software": { src: "/logos/avalanche-software.svg", wordmark: true },
  "crystal-dynamics": { src: "/logos/crystal-dynamics.svg", wordmark: true },
  machinegames: { src: "/logos/machinegames.svg", wordmark: true },
  monolith: { src: "/logos/monolith.svg", wordmark: true },
  obsidian: { src: "/logos/obsidian.svg", wordmark: true },
  firaxis: { src: "/logos/firaxis.svg", wordmark: true },
  "hangar-13": { src: "/logos/hangar-13.svg", wordmark: true },
  "cloud-imperium": { src: "/logos/cloud-imperium.svg", wordmark: true },
  "ninja-theory": { src: "/logos/ninja-theory.svg", wordmark: true },
  bend: { src: "/logos/bend.svg", wordmark: true },
  konami: { src: "/logos/konami.svg", wordmark: true },
  "ea-motive": { src: "/logos/ea-motive.svg", wordmark: true },
  gearbox: { src: "/logos/gearbox.svg", wordmark: true },
  "epic-games": { src: "/logos/epic-games.svg", wordmark: true },
  polyphony: { src: "/logos/polyphony.svg", wordmark: true },
  retro: { src: "/logos/retro.png", wordmark: true },
  criterion: { src: "/logos/criterion.svg", wordmark: true },
  raven: { src: "/logos/raven.svg", wordmark: true },
  krafton: { src: "/logos/krafton.svg", wordmark: true },
  atlus: { src: "/logos/atlus.svg", wordmark: true },
  "ryu-ga-gotoku": { src: "/logos/ryu-ga-gotoku.svg", wordmark: true },
  "team-ninja": { src: "/logos/team-ninja.svg", wordmark: true },
  "pearl-abyss": { src: "/logos/pearl-abyss.png", wordmark: true },
  embark: { src: "/logos/embark.svg", wordmark: true },
};

/** One slot for studio cards and the studio page header. 192×48. */
const SLOT = "h-12 w-48";

const trimmedLogos = new Map<string, string>();

function markHeight(className: string) {
  return className.match(/\bh-\[[^\]]+\]|\bh-\d+|\bh-full/)?.[0] ?? "h-5";
}

function trimLogo(src: string): Promise<string> {
  const cached = trimmedLogos.get(src);
  if (cached) return Promise.resolve(cached);
  return new Promise((resolve) => {
    const image = new window.Image();
    image.onload = () => {
      const width = image.naturalWidth;
      const height = image.naturalHeight;
      if (!width || !height) {
        trimmedLogos.set(src, src);
        resolve(src);
        return;
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) {
        resolve(src);
        return;
      }
      context.drawImage(image, 0, 0);
      let pixels: Uint8ClampedArray;
      try {
        pixels = context.getImageData(0, 0, width, height).data;
      } catch {
        trimmedLogos.set(src, src);
        resolve(src);
        return;
      }
      let minX = width;
      let minY = height;
      let maxX = -1;
      let maxY = -1;
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          if (pixels[(y * width + x) * 4 + 3] <= 16) continue;
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
      if (maxX < minX || maxY < minY) {
        trimmedLogos.set(src, src);
        resolve(src);
        return;
      }
      const cropWidth = maxX - minX + 1;
      const cropHeight = maxY - minY + 1;
      if (cropWidth === width && cropHeight === height) {
        trimmedLogos.set(src, src);
        resolve(src);
        return;
      }
      const cropped = document.createElement("canvas");
      cropped.width = cropWidth;
      cropped.height = cropHeight;
      cropped.getContext("2d")?.drawImage(canvas, minX, minY, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);
      const url = cropped.toDataURL("image/png");
      trimmedLogos.set(src, url);
      resolve(url);
    };
    image.onerror = () => resolve(src);
    image.src = src;
  });
}

function FittedLogo({ src, alt, onError }: { src: string; alt: string; onError: () => void }) {
  const [fitted, setFitted] = useState(src);
  useEffect(() => {
    let active = true;
    trimLogo(src).then((url) => {
      if (active) setFitted(url);
    });
    return () => {
      active = false;
    };
  }, [src]);
  return (
    // Trimmed artwork keeps its shape, fills the slot height, and starts at the left edge.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={fitted} alt={alt} onError={onError} className="h-full w-full object-contain object-left" />
  );
}

function markLetter(name: string) {
  const trimmed = name.replace(/^the\s+/i, "").trim();
  return (trimmed.slice(0, 1) || "?").toUpperCase();
}

function LetterTile({ name, className }: { name: string; className: string }) {
  return (
    <span
      className={`inline-grid aspect-square h-full w-auto place-items-center rounded-sm bg-primary text-[0.7rem] font-bold text-primary-foreground ${className}`}
      aria-hidden
    >
      {markLetter(name)}
    </span>
  );
}

export function StudioMark({
  slug,
  name,
  className = "h-4",
  presentation = "inline",
}: {
  slug: string | null;
  name: string | null;
  className?: string;
  presentation?: "inline" | "card" | "title";
}) {
  const [failed, setFailed] = useState(false);
  const fallback = slug ? dbLogo(slug) : null;
  const logo = slug ? (LOGOS[slug] ?? (fallback ? { src: fallback, wordmark: true } : undefined)) : undefined;
  const showWordmark = Boolean(logo?.wordmark && !failed);
  const showBadge = Boolean(logo && !logo.wordmark && !failed);
  const label = (name ?? "Studio").trim() || "Studio";

  const mark = showWordmark || showBadge ? (
    <Image
      src={logo!.src}
      alt={label}
      width={showWordmark ? 220 : 64}
      height={showWordmark ? 48 : 64}
      unoptimized
      onError={() => setFailed(true)}
      className="h-full w-full object-contain object-left"
      style={{ width: "100%", height: "100%" }}
    />
  ) : (
    <LetterTile name={label} className="h-full w-full" />
  );

  if (presentation === "card" || presentation === "title") {
    const art = showWordmark || showBadge ? (
      <FittedLogo src={logo!.src} alt={label} onError={() => setFailed(true)} />
    ) : (
      <span className="flex h-full w-full items-center justify-center gap-2 rounded-sm bg-primary px-3 text-primary-foreground">
        <span className="text-2xl leading-none font-extrabold">{markLetter(label)}</span>
        {presentation === "card" ? <span className="truncate text-base font-extrabold">{label}</span> : null}
      </span>
    );
    const slot = <span className={`relative block shrink-0 overflow-hidden ${SLOT}`}>{art}</span>;
    if (presentation === "title") {
      return (
        <span className="flex min-w-0 items-center gap-4">
          {slot}
          {showWordmark ? <h1 className="sr-only">{label}</h1> : (
            <h1 className="min-w-0 text-4xl font-extrabold tracking-tight text-balance text-white sm:text-6xl">{label}</h1>
          )}
        </span>
      );
    }
    return slot;
  }

  if (showWordmark) {
    return (
      <Image
        src={logo!.src}
        alt={label}
        width={220}
        height={40}
        unoptimized
        onError={() => setFailed(true)}
        className={`block w-auto max-w-full object-contain object-left ${className}`}
      />
    );
  }

  return (
    <span className="inline-flex min-w-0 max-w-full items-center gap-2 overflow-hidden">
      <span className={`inline-flex aspect-square shrink-0 items-center ${markHeight(className)}`}>{mark}</span>
      <span className="truncate">{label}</span>
    </span>
  );
}
