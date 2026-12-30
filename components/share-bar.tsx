"use client";

import { useEffect, useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";

type Network = "x" | "reddit" | "facebook" | "bluesky";

const LABEL: Record<Network, string> = { x: "Share on X", reddit: "Share on Reddit", facebook: "Share on Facebook", bluesky: "Share on Bluesky" };

function Glyph({ network }: { network: Network }) {
  if (network === "x") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-current">
        <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78L17.75 3Zm-1.08 16.2h1.7L7.4 4.72H5.58L16.67 19.2Z" />
      </svg>
    );
  }
  if (network === "reddit") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-current">
        <path d="M22 12.1a2.2 2.2 0 0 0-3.72-1.58A10.8 10.8 0 0 0 12.5 8.7l1-4.6 3.2.68a1.55 1.55 0 1 0 .16-.76l-3.58-.76a.4.4 0 0 0-.47.3l-1.1 5.14a10.8 10.8 0 0 0-5.86 1.82A2.2 2.2 0 1 0 3.4 14.1a4.3 4.3 0 0 0-.05.66c0 3.37 3.92 6.1 8.75 6.1s8.75-2.73 8.75-6.1a4.3 4.3 0 0 0-.05-.65A2.2 2.2 0 0 0 22 12.1ZM7.25 13.66a1.55 1.55 0 1 1 1.55 1.55 1.55 1.55 0 0 1-1.55-1.55Zm8.67 4.1a5.7 5.7 0 0 1-3.82 1.18 5.7 5.7 0 0 1-3.82-1.18.4.4 0 0 1 .57-.57 4.9 4.9 0 0 0 3.25.95 4.9 4.9 0 0 0 3.25-.95.4.4 0 0 1 .57.57Zm-.28-2.55a1.55 1.55 0 1 1 1.55-1.55 1.55 1.55 0 0 1-1.55 1.55Z" />
      </svg>
    );
  }
  if (network === "facebook") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-current">
        <path d="M13.5 21v-7.6h2.56l.38-2.97H13.5V8.53c0-.86.24-1.45 1.47-1.45h1.57V4.43a21 21 0 0 0-2.29-.12c-2.27 0-3.82 1.38-3.82 3.93v2.19H7.86v2.97h2.57V21h3.07Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-current">
      <path d="M6.33 4.6C8.62 6.32 11.1 9.8 12 11.68c.9-1.88 3.38-5.36 5.67-7.08C19.33 3.36 22 2.4 22 5.46c0 .61-.35 5.13-.56 5.86-.71 2.55-3.31 3.2-5.63 2.8 4.05.7 5.08 2.98 2.86 5.26-4.23 4.33-6.08-1.09-6.55-2.48l-.12-.36-.12.36c-.47 1.39-2.32 6.81-6.55 2.48-2.22-2.28-1.19-4.57 2.86-5.26-2.32.4-4.92-.25-5.63-2.8C2.35 10.6 2 6.07 2 5.46 2 2.4 4.67 3.36 6.33 4.6Z" />
    </svg>
  );
}

function shareUrl(network: Network, url: string, title: string): string {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  if (network === "x") return `https://x.com/intent/post?text=${t}&url=${u}`;
  if (network === "reddit") return `https://www.reddit.com/submit?url=${u}&title=${t}`;
  if (network === "facebook") return `https://www.facebook.com/sharer/sharer.php?u=${u}`;
  return `https://bsky.app/intent/compose?text=${encodeURIComponent(`${title} ${url}`)}`;
}

function track(method: string, path: string) {
  (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag?.("event", "share", {
    method,
    content_type: "article",
    item_id: path,
  });
}

/** Quick share: X, Reddit, Facebook, Bluesky, copy link, and the phone's share sheet when there is one. Compact (cards): X, Facebook and one share button (share sheet, or copy link where there is none). */
export function ShareBar({ path, title, compact = false }: { path: string; title: string; compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  const [canNative, setCanNative] = useState(false);
  useEffect(() => {
    setCanNative(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  const fullUrl = (network: string) => {
    const origin = typeof window === "undefined" ? "https://ggmetric.com" : window.location.origin;
    return `${origin}${path}?utm_source=${network}&utm_medium=share&utm_campaign=article`;
  };
  const button = `grid ${compact ? "size-7" : "size-9"} place-items-center rounded-full bg-white/5 text-white/70 ring-1 ring-white/10 transition hover:bg-[#5ee08a]/15 hover:text-[#5ee08a] hover:ring-[#5ee08a]/50`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(fullUrl("copy"));
      setCopied(true);
      track("copy", path);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked: nothing else to do.
    }
  }

  async function native() {
    try {
      await navigator.share({ title, url: fullUrl("native") });
      track("native", path);
    } catch {
      // Cancelled.
    }
  }

  return (
    <div className="flex items-center gap-2" role="group" aria-label="Share this article">
      {compact ? null : <span className="mr-1 text-[11px] font-bold tracking-[0.14em] text-white/45 uppercase">Share</span>}
      {((compact ? ["x", "facebook"] : ["x", "reddit", "facebook", "bluesky"]) as Network[]).map((network) => (
        <a
          key={network}
          href={shareUrl(network, fullUrl(network), title)}
          target="_blank"
          rel="noopener"
          className={button}
          aria-label={LABEL[network]}
          title={LABEL[network]}
          onClick={() => track(network, path)}
        >
          <Glyph network={network} />
        </a>
      ))}
      {compact ? (
        <button
          type="button"
          onClick={canNative ? native : copy}
          className={button}
          aria-label={canNative ? "More ways to share" : "Copy link"}
          title={copied ? "Link copied" : canNative ? "More ways to share" : "Copy link"}
        >
          {copied ? <Check className="size-4 text-[#5ee08a]" aria-hidden /> : <Share2 className="size-4" aria-hidden />}
        </button>
      ) : (
        <>
          <button type="button" onClick={copy} className={button} aria-label="Copy link" title={copied ? "Copied" : "Copy link"}>
            {copied ? <Check className="size-4 text-[#5ee08a]" aria-hidden /> : <Link2 className="size-4" aria-hidden />}
          </button>
          {canNative ? (
            <button type="button" onClick={native} className={button} aria-label="More ways to share" title="More ways to share">
              <Share2 className="size-4" aria-hidden />
            </button>
          ) : null}
        </>
      )}
      {copied && !compact ? <span className="text-xs text-[#5ee08a]">Link copied</span> : null}
    </div>
  );
}

/** For other share rows (Hype Check): the same glyphs and intent links. */
export { Glyph as ShareGlyph, shareUrl as shareLink, type Network as ShareNetwork };
