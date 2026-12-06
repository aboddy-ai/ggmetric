import Link from "next/link";
import { IndieBadge } from "@/components/indie-badge";
import { StudioMark } from "@/components/studio-mark";

const SHORT_MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function closedChip(date: string): string {
  const [year, month] = date.slice(0, 10).split("-").map(Number);
  const label = SHORT_MONTH[(month ?? 1) - 1] ?? "";
  return `Closed ${label} ${year}`.trim();
}

export function StudioHero({
  slug,
  name,
  location,
  owner,
  ownerSlug,
  founded,
  solidOrBetter,
  graded,
  pending,
  lowSample,
  closed,
  indie = false,
}: {
  slug: string;
  name: string;
  location: string | null;
  owner: string | null;
  ownerSlug: string | null;
  founded: string | null;
  solidOrBetter: number;
  graded: number;
  pending: number;
  lowSample: boolean;
  closed: string | null;
  indie?: boolean;
}) {
  const closedLabel = closed ? closedChip(closed) : null;
  const chips = [
    location,
    founded ? `Founded ${founded.slice(0, 4)}` : null,
    lowSample ? "Low sample" : null,
  ].filter((chip): chip is string => Boolean(chip));

  return (
    <section className="overflow-hidden rounded-md bg-black">
      <div className="flex flex-col justify-between gap-8 p-4 sm:p-8 lg:flex-row lg:items-end">
        <div className="min-w-0">
          <StudioMark slug={slug} name={name} presentation="title" className="h-16 w-full max-w-xl sm:h-20" />
          {chips.length || owner || indie ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {indie ? <IndieBadge /> : null}
              {closedLabel ? (
                <span className="rounded-sm bg-white/10 px-2 py-1 text-xs font-semibold text-white">{closedLabel}</span>
              ) : null}
              {owner ? (
                ownerSlug ? (
                  <Link href={`/publishers/${ownerSlug}`} className="rounded-sm bg-white/10 px-2 py-1 text-xs text-white/80 hover:text-white">
                    Owned by {owner}
                  </Link>
                ) : (
                  <span className="rounded-sm bg-white/10 px-2 py-1 text-xs text-white/80">Owned by {owner}</span>
                )
              ) : null}
              {chips.map((chip) => (
                <span key={chip} className="rounded-sm bg-white/10 px-2 py-1 text-xs text-white/80">
                  {chip}
                </span>
              ))}
            </div>
          ) : null}
        </div>
        <div className="flex flex-wrap items-end gap-8">
          <div>
            <div className="text-5xl font-extrabold tabular-nums text-white">
              {graded === 0 ? "—" : (
                <>
                  {solidOrBetter}
                  <span className="text-2xl text-white/40">/{graded}</span>
                </>
              )}
            </div>
            <div className="text-[11px] font-semibold tracking-[0.16em] text-white/60 uppercase">Hit or Solid</div>
          </div>
          <div className="border-l border-white/20 pl-8">
            <div className="text-5xl font-extrabold tabular-nums text-white">{pending}</div>
            <div className="text-[11px] font-semibold tracking-[0.16em] text-white/60 uppercase">Open</div>
          </div>
        </div>
      </div>
    </section>
  );
}
