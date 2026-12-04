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

/** "Where to Get It": one button per store the game is on. Clicks go through /go/buy for counting and tags. */
export function StoreButtons({ buttons, title, released }: { buttons: StoreButton[]; title: string; released: boolean }) {
  if (buttons.length === 0) return null;
  const track = (store: StoreKey) => {
    const gtag = (window as unknown as { gtag?: Gtag }).gtag;
    if (gtag) gtag("event", "store_click", { store, game: title });
  };
  return (
    <section aria-labelledby="where-to-get-it">
      <h2 id="where-to-get-it" className="text-2xl font-extrabold tracking-tight">
        Where to Get It
      </h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {buttons.map((button) => (
          <li key={button.store}>
            <a
              href={button.href}
              target="_blank"
              rel="noopener sponsored nofollow"
              onClick={() => track(button.store)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition ${STYLE[button.store]}`}
            >
              {button.direct ? (released ? "Buy on " : "View on ") : "Find on "}
              {button.label}
              {button.note ? <span className="rounded bg-black/25 px-1.5 py-0.5 text-[11px] font-semibold">{button.note}</span> : null}
              <ExternalLink className="size-3.5 opacity-70" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-2 max-w-3xl text-sm text-white/55">
        Links go to official stores. We may earn a commission from some store links. This never affects GGMetric scores.
      </p>
    </section>
  );
}
