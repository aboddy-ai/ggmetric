import { Dices, Ghost } from "lucide-react";
import { emptyAwardLine } from "@/lib/awards";

/** Shown when no closed game qualifies for an award in a period. */
export function EmptyAward({ kind, periodKey }: { kind: "flop" | "safe"; periodKey: string }) {
  const Icon = kind === "flop" ? Ghost : Dices;
  return (
    <div className="flex flex-col items-center gap-2 py-2 text-center">
      <Icon aria-hidden className="size-10 text-white/35" strokeWidth={1.5} />
      <p className="max-w-xs text-sm leading-6 text-white/60">{emptyAwardLine(kind, periodKey)}</p>
    </div>
  );
}
