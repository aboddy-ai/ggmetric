"use client";

import { ExternalLink } from "lucide-react";
import type { StoreButton, StoreKey } from "@/lib/stores";

const STYLE: Record<StoreKey, string> = {
  xbox: "bg-[#107c10] hover:bg-[#138a13] text-white",
  playstation: "bg-[#0070d1] hover:bg-[#0a7ee0] text-white",
  steam: "bg-[#1b2838] hover:bg-[#2a3f5a] text-white ring-1 ring-white/15",
  epic: "bg-white hover:bg-white/90 text-black",
  nintendo: "bg-[#e60012] hover:bg-[#f2111f] text-white",
};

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
    <ul className={compact ? "flex flex-wrap gap-1.5" : "mt-3 flex flex-wrap gap-2"}>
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
                ? `inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-bold transition ${STYLE[button.store]}`
                : `inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition ${STYLE[button.store]}`
            }
          >
            {compact ? null : button.direct ? (released ? "Buy on " : "View on ") : "Find on "}
            {button.label}
            {button.note && !compact ? (
              <span className="rounded bg-black/25 px-1.5 py-0.5 text-[11px] font-semibold">{button.note}</span>
            ) : null}
            <ExternalLink className={compact ? "size-3 opacity-70" : "size-3.5 opacity-70"} aria-hidden />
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
    </section>
  );
}
