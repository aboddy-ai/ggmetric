"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * US-style privacy notice: analytics are on unless you opt out. The banner shows once, small, at the bottom. It goes
 * away when you pick, scroll, or change page (that counts as "seen", analytics stay on). "Privacy Choices" in the
 * footer brings it back. A browser sending Global Privacy Control is treated as an opt-out.
 */

export const CONSENT_COOKIE = "gg_consent";
export const PRIVACY_EVENT = "gg:privacy-choices";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const YEAR = 60 * 60 * 24 * 365;

type Choice = "yes" | "out" | "seen" | null;

function readChoice(): Choice {
  const match = document.cookie.match(/(?:^|; )gg_consent=([^;]+)/);
  const value = match?.[1];
  return value === "yes" || value === "out" || value === "seen" ? value : null;
}

function writeChoice(choice: Exclude<Choice, null>) {
  document.cookie = `${CONSENT_COOKIE}=${choice}; Max-Age=${YEAR}; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
}

function gpc(): boolean {
  return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

type Gtag = (...args: unknown[]) => void;

/** Stop analytics now and clear Google Analytics cookies. */
function stopAnalytics() {
  const w = window as unknown as Record<string, unknown> & { gtag?: Gtag; __GG_GA_ID?: string };
  const id = GA_ID || w.__GG_GA_ID;
  if (id) w[`ga-disable-${id}`] = true;
  try {
    w.gtag?.("consent", "update", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  } catch {
    // ignore
  }
  const host = location.hostname;
  const domains = ["", host, `.${host.replace(/^www\./, "")}`];
  for (const name of document.cookie.split("; ").map((part) => part.split("=")[0])) {
    if (!/^_ga|^_gid$|^_gat/.test(name)) continue;
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/${domain ? `; Domain=${domain}` : ""}`;
    }
  }
}

export function ConsentBanner() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [manual, setManual] = useState(false);
  const [choice, setChoice] = useState<Choice>(null);
  const firstPath = useRef<string | null>(null);

  // First visit: show unless they've already chosen. GPC counts as opting out.
  useEffect(() => {
    let current = readChoice();
    if (gpc() && current !== "out") {
      writeChoice("out");
      stopAnalytics();
      current = "out";
    }
    setChoice(current);
    if (current == null) setOpen(true);
  }, []);

  // Reopen from the footer link.
  useEffect(() => {
    const reopen = () => {
      setChoice(readChoice());
      setManual(true);
      setOpen(true);
    };
    window.addEventListener(PRIVACY_EVENT, reopen);
    return () => window.removeEventListener(PRIVACY_EVENT, reopen);
  }, []);

  // Scrolling or moving to another page dismisses the first-visit banner (analytics stay on).
  useEffect(() => {
    if (!open || manual) return;
    const dismiss = () => {
      if (window.scrollY > 120) {
        writeChoice("seen");
        setOpen(false);
      }
    };
    window.addEventListener("scroll", dismiss, { passive: true });
    return () => window.removeEventListener("scroll", dismiss);
  }, [open, manual]);

  useEffect(() => {
    if (firstPath.current == null) {
      firstPath.current = pathname;
      return;
    }
    if (pathname !== firstPath.current && open && !manual) {
      writeChoice("seen");
      setOpen(false);
    }
    firstPath.current = pathname;
  }, [pathname, open, manual]);

  if (!open) return null;
  const optedOut = choice === "out";

  return (
    <div
      role="region"
      aria-label="Privacy choices"
      className="fixed inset-x-2 bottom-2 z-50 mx-auto flex max-w-3xl flex-wrap items-center gap-x-4 gap-y-2 rounded-md bg-[#161616]/95 px-4 py-3 text-xs text-white/80 shadow-[0_8px_32px_rgba(0,0,0,0.6)] ring-1 ring-white/15 backdrop-blur sm:bottom-4"
    >
      <p className="min-w-0 flex-1 basis-64 leading-5">
        {manual ? (
          <>
            Analytics are <strong className={optedOut ? "text-[#ff8a8a]" : "text-[#5ee08a]"}>{optedOut ? "off" : "on"}</strong>{" "}
            for this browser.{" "}
          </>
        ) : (
          <>We use cookies and Google Analytics to see what&apos;s working. Don&apos;t want that? Opt out anytime. </>
        )}
        <Link href="/privacy" className="font-semibold text-[#5ee08a] hover:underline">
          Privacy Policy
        </Link>
      </p>
      <div className="flex shrink-0 gap-2">
        {optedOut ? (
          <button
            type="button"
            onClick={() => {
              writeChoice("yes");
              location.reload();
            }}
            className="rounded-sm bg-[#5ee08a] px-3 py-1.5 font-bold text-black hover:bg-[#7cf0a3]"
          >
            Turn Analytics On
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                writeChoice("out");
                stopAnalytics();
                setChoice("out");
                setOpen(false);
              }}
              className="rounded-sm px-3 py-1.5 font-semibold text-white/80 ring-1 ring-white/25 hover:bg-white/10"
            >
              Opt Out
            </button>
            <button
              type="button"
              onClick={() => {
                writeChoice("yes");
                setChoice("yes");
                setOpen(false);
              }}
              className="rounded-sm bg-[#5ee08a] px-3 py-1.5 font-bold text-black hover:bg-[#7cf0a3]"
            >
              Got It
            </button>
          </>
        )}
        {manual ? (
          <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="px-2 text-white/60 hover:text-white">
            ✕
          </button>
        ) : null}
      </div>
    </div>
  );
}

/** Footer link that reopens the banner. */
export function PrivacyChoicesLink({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(PRIVACY_EVENT))}>
      Privacy Choices
    </button>
  );
}
