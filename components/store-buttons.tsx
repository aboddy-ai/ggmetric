"use client";

import { ExternalLink } from "lucide-react";
import { STEAM_CURATOR_URL } from "@/lib/search";
import type { StoreButton, StoreKey } from "@/lib/stores";

const STYLE: Record<StoreKey, string> = {
  xbox: "bg-[#107c10] hover:bg-[#138a13] text-white",
  playstation: "bg-[#0070d1] hover:bg-[#0a7ee0] text-white",
  steam: "bg-[#1b2838] hover:bg-[#2a3f5a] text-white ring-1 ring-white/15",
  epic: "bg-white hover:bg-white/90 text-black",
  nintendo: "bg-[#e60012] hover:bg-[#f2111f] text-white",
};

/** Favicon host for Google's service. PlayStation's domain 404s there, so it uses a local mark. */
const STORE_DOMAIN: Partial<Record<StoreKey, string>> = {
  xbox: "www.xbox.com",
  steam: "store.steampowered.com",
  epic: "epicgames.com",
  nintendo: "www.nintendo.com",
};

const STORE_ICON: Partial<Record<StoreKey, string>> = {
  playstation: "/stores/playstation.svg",
};

function StoreIcon({ store, size }: { store: StoreKey; size: string }) {
  const src =
    STORE_ICON[store] ??
    `https://www.google.com/s2/favicons?domain=${STORE_DOMAIN[store]}&sz=32`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={32}
      height={32}
      loading="lazy"
      className={`${size} shrink-0 rounded-sm`}
      onError={(event) => {
        event.currentTarget.style.display = "none";
      }}
    />
  );
}

type Gtag = (...args: unknown[]) => void;

/** The row of store buttons. Compact = small pills with just the store name, for cards. */
export function StoreLinks({
  buttons,
  title,
  released,
  compact = false,
}: {
  buttons: StoreButton[];
  title: string;
  released: boolean;
  compact?: boolean;
}) {
  if (buttons.length === 0) return null;
  const track = (store: StoreKey) => {
    const gtag = (window as unknown as { gtag?: Gtag }).gtag;
    if (gtag) gtag("event", "store_click", { store, game: title });
  };
  return (
    <ul
      className={
        compact
          ? "flex flex-wrap gap-1.5"
          : buttons.length > 1
            ? "mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
            : "mt-3 flex flex-wrap gap-2"
      }
    >
      {buttons.map((button) => (
        <li key={button.store}>
          <a
            href={button.href}
            target="_blank"
            rel="noopener sponsored nofollow"
            onClick={() => track(button.store)}
            aria-label={`${button.direct ? (released ? "Buy" : "View") : "Find"} ${title} on ${button.label}`}
            className={
              compact
                ? `inline-flex items-center gap-1.5 rounded px-2 py-1 text-[11px] font-bold transition ${STYLE[button.store]}`
                : `flex h-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-bold transition sm:inline-flex sm:justify-start sm:px-4 ${STYLE[button.store]}`
            }
          >
            <StoreIcon store={button.store} size={compact ? "size-3.5" : "size-4"} />
            {compact ? null : (
              <span className={buttons.length > 1 ? "hidden sm:inline" : undefined}>
                {button.direct ? (released ? "Buy on " : "View on ") : "Find on "}
              </span>
            )}
            {button.label}
            {button.note && !compact ? (
              <span className="rounded bg-black/25 px-1.5 py-0.5 text-[11px] font-semibold">{button.note}</span>
            ) : null}
            {compact ? null : <ExternalLink className="size-3.5 shrink-0 opacity-70" aria-hidden />}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Affiliate disclosure, fine-print size. */
export function StoreFinePrint({ className = "" }: { className?: string }) {
  return (
    <p className={`text-[11px] leading-snug text-white/40 ${className}`}>
      Store links may earn GGMetric a commission. It never affects our scores.
    </p>
  );
}

/** "Where to Get It": one button per store the game is on. Clicks go through /go/buy for counting and tags. */
export function StoreButtons({ buttons, title, released }: { buttons: StoreButton[]; title: string; released: boolean }) {
  if (buttons.length === 0) return null;
  return (
    <section aria-labelledby="where-to-get-it">
      <h2 id="where-to-get-it" className="text-2xl font-extrabold tracking-tight">
        Where to Get It
      </h2>
      <StoreLinks buttons={buttons} title={title} released={released} />
      <StoreFinePrint className="mt-2" />
      {buttons.some((button) => button.store === "steam") ? (
        <p className="mt-1 text-[11px] leading-snug text-white/55">
          On Steam?{" "}
          <a href={STEAM_CURATOR_URL} target="_blank" rel="noopener" className="text-[#5ee08a] hover:underline">
            Follow GGMetric&apos;s Steam Curator page
          </a>{" "}
          to see our grades right on store pages.
        </p>
      ) : null}
    </section>
  );
}
