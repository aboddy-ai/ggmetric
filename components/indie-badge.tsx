import { Sparkles } from "lucide-react";

/**
 * Indie tag. Small teams get less budget and less hype, so a good result is a bigger deal: an indie game that grades
 * Solid or Hit gets the "Indie Win" version.
 */
export function IndieBadge({ win = false, className = "" }: { win?: boolean; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-sm px-2 py-1 text-xs font-bold ${
        win ? "bg-[#ffb547] text-black shadow-[0_0_18px_rgba(255,181,71,0.45)]" : "bg-[#ffb547]/15 text-[#ffb547] ring-1 ring-[#ffb547]/40"
      } ${className}`}
      title={
        win
          ? "Indie Win: a small independent team beat the odds and landed a Solid or better."
          : "Indie: made by a small independent team without big-publisher money behind it."
      }
    >
      {win ? <Sparkles className="size-3" aria-hidden /> : null}
      {win ? "Indie Win" : "Indie"}
    </span>
  );
}

/** Grades that count as an indie beating expectations. */
export function isIndieWin(indie: boolean, result: string | null): boolean {
  return indie && (result === "Hit" || result === "Solid");
}
