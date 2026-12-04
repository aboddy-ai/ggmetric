"use client";

import { useEffect, useState } from "react";

const CLAIMED_KEY = "ggmetric-epic-claimed";

type Gtag = (command: "event", name: string, params: Record<string, string>) => void;

/** "Get it free" link: tells GA4 which game, then goes through /go/epic (which counts it and adds UTMs). */
export function EpicGetButton({ slug, title, className, children }: { slug: string; title: string; className?: string; children: React.ReactNode }) {
  return (
    <a
      href={`/go/epic/${slug}`}
      rel="nofollow noopener"
      target="_blank"
      className={className}
      onClick={() => {
        try {
          (window as unknown as { gtag?: Gtag }).gtag?.("event", "epic_free_claim", { game: title, epic_slug: slug });
        } catch {
          // Analytics never blocks the link.
        }
      }}
    >
      {children}
    </a>
  );
}

function readClaimed(): Record<string, true> {
  try {
    return JSON.parse(localStorage.getItem(CLAIMED_KEY) ?? "{}") as Record<string, true>;
  } catch {
    return {};
  }
}

/** "Got it" tick, kept in this browser only. */
export function GotItToggle({ id }: { id: string }) {
  const [claimed, setClaimed] = useState(false);
  useEffect(() => setClaimed(Boolean(readClaimed()[id])), [id]);
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-white/75 select-none">
      <input
        type="checkbox"
        checked={claimed}
        onChange={(event) => {
          const next = readClaimed();
          if (event.target.checked) next[id] = true;
          else delete next[id];
          try {
            localStorage.setItem(CLAIMED_KEY, JSON.stringify(next));
          } catch {
            // Private mode: the tick just won't stick.
          }
          setClaimed(event.target.checked);
        }}
        className="size-4 accent-[#5ee08a]"
      />
      {claimed ? "Got it" : "Mark as claimed"}
    </label>
  );
}

function parts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(total / 86400), h: Math.floor((total % 86400) / 3600), m: Math.floor((total % 3600) / 60) };
}

/** Live "2d 14h 05m" countdown to a timestamp. */
export function Countdown({ to, done = "Any minute now" }: { to: string; done?: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const target = Date.parse(to);
  if (now == null) return <span className="tabular-nums">&nbsp;</span>;
  if (target <= now) return <span>{done}</span>;
  const { d, h, m } = parts(target - now);
  return (
    <span className="tabular-nums">
      {d > 0 ? `${d}d ` : ""}
      {h}h {String(m).padStart(2, "0")}m
    </span>
  );
}
