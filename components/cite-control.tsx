"use client";

import { Share2 } from "lucide-react";
import { useState } from "react";

export function CiteControl({
  path,
  citation,
  compact = false,
}: {
  path: string;
  citation: string;
  /** One small share button that opens Copy link / Copy citation, for long lists like highlights. */
  compact?: boolean;
}) {
  const [note, setNote] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  async function copy(kind: "link" | "citation") {
    const url = `${window.location.origin}${path}`;
    const text = kind === "link" ? url : citation.replaceAll("{url}", url);
    try {
      await navigator.clipboard.writeText(text);
      setNote(kind === "link" ? "Link copied" : "Citation copied");
    } catch {
      setNote("Select the line and copy it");
    }
  }

  const visible = citation.replaceAll("{url}", path);

  if (compact)
    return (
      <div className="mt-1.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-expanded={open}
          aria-label="Share or cite this"
          title="Share or cite"
          className="grid size-7 place-items-center rounded-full text-white/55 hover:bg-white/10 hover:text-white"
          onClick={() => setOpen((v) => !v)}
        >
          <Share2 className="size-3.5" aria-hidden />
        </button>
        {open ? (
          <>
            <button type="button" className="text-xs font-semibold text-[#5ee08a] hover:underline" onClick={() => copy("link")}>
              Copy link
            </button>
            <button type="button" className="text-xs font-semibold text-[#5ee08a] hover:underline" onClick={() => copy("citation")}>
              Copy citation
            </button>
          </>
        ) : null}
        {note ? <span className="text-xs text-white/45">{note}</span> : null}
      </div>
    );

  return (
    <div className="mt-2 min-w-0">
      <p className="truncate text-xs text-white/55" title={visible}>
        {visible}
      </p>
      <div className="mt-1 flex flex-wrap items-center gap-2">
        <button type="button" className="text-xs font-semibold text-[#5ee08a] hover:underline" onClick={() => copy("link")}>
          Copy link
        </button>
        <button type="button" className="text-xs font-semibold text-[#5ee08a] hover:underline" onClick={() => copy("citation")}>
          Copy citation
        </button>
        {note ? <span className="text-xs text-white/45">{note}</span> : null}
      </div>
    </div>
  );
}
