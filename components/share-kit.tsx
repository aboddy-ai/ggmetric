"use client";

import { useState } from "react";

type Kind = "post" | "link" | "html" | "markdown" | "bbcode";

const LABELS: Record<Kind, string> = {
  post: "Copy post",
  link: "Copy link",
  html: "Embed HTML",
  markdown: "Markdown",
  bbcode: "Forum BBCode",
};

/**
 * Everything someone needs to drop a GGMetric score into an argument: a ready post, the link, and a live badge
 * for sites, Reddit-style Markdown, and forum BBCode. The badge image always shows the current score.
 */
export function ShareKit({ path, title, post }: { path: string; title: string; post: string }) {
  const [note, setNote] = useState<string | null>(null);
  const slug = path.split("/").pop() ?? "";

  function text(kind: Kind): string {
    const origin = window.location.origin;
    const url = `${origin}${path}`;
    // Embeds carry campaign tags so Analytics can tell badge and forum visits apart from search.
    const embedUrl = `${url}?utm_source=${kind}&utm_medium=embed&utm_campaign=badge`;
    const badge = `${origin}/badge/${slug}`;
    const alt = `${title} GGMetric Flop Risk`;
    if (kind === "post") return post.replaceAll("{url}", url);
    if (kind === "link") return url;
    if (kind === "html") return `<a href="${embedUrl}"><img src="${badge}" alt="${alt}" height="20"></a>`;
    if (kind === "markdown") return `[![${alt}](${badge})](${embedUrl})`;
    return `[url=${embedUrl}][img]${badge}[/img][/url]`;
  }

  async function copy(kind: Kind) {
    try {
      await navigator.clipboard.writeText(text(kind));
      setNote(`${LABELS[kind]} copied`);
      // Google Analytics event: which game people take into arguments, and how.
      (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag?.("event", "share", {
        method: kind,
        content_type: "game",
        item_id: slug,
      });
    } catch {
      setNote("Copy failed. Select the text and copy it.");
    }
  }

  return (
    <section>
      <h2 className="text-2xl font-extrabold tracking-tight">Share and Embed</h2>
      <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
        Links show a score card. The badge updates itself whenever the score changes.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/badge/${slug}`} alt={`${title} GGMetric Flop Risk badge`} height={20} className="h-5 w-auto" />
        {(Object.keys(LABELS) as Kind[]).map((kind) => (
          <button
            key={kind}
            type="button"
            onClick={() => copy(kind)}
            className="rounded border border-white/15 px-2.5 py-1 text-xs font-semibold text-[#5ee08a] hover:border-[#5ee08a]"
          >
            {LABELS[kind]}
          </button>
        ))}
        {note ? <span className="text-xs text-white/50">{note}</span> : null}
      </div>
    </section>
  );
}
