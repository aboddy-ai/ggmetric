"use client";

import { useState } from "react";

export function CiteControl({ path, citation }: { path: string; citation: string }) {
  const [note, setNote] = useState<string | null>(null);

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
