import Link from "next/link";
import { FINAL_SCORE_LABEL, formatLongUtc } from "@/lib/format";

/** Shared look for the subscription trackers (Game Pass, PlayStation Plus). */

export const GAME_PASS_LOGO = "https://cms-assets.xboxservices.com/assets/dc/a1/dca12e01-f367-4d86-a2c8-1ef23bfd593a.png";
export const PS_PLUS_LOGO = "https://gmedia.playstation.com/is/image/SIEPDC/ps-plus-white-badge-01-22sep20?$400px--t$";

const BAND_COLOR: Record<string, string> = { Hit: "var(--hit)", Solid: "var(--solid)", Mixed: "var(--mixed)", Flop: "var(--flop)" };

export type ServiceScore =
  | { kind: "graded"; band: string; value: number | null }
  | { kind: "call"; band: string; value: number }
  | { kind: "pending"; until: string | null }
  | { kind: "awaiting" }
  | { kind: "none" };

export type ServiceItem = {
  id: string;
  title: string;
  maker: string | null;
  poster: string | null;
  href: string | null;
  tags: { label: string; tone: string }[];
  when: string;
  score: ServiceScore;
};

export const TAG_TONES = {
  green: "bg-[#107c10] text-white",
  blue: "bg-[#5aa9ff]/20 text-[#7cc4ff]",
  gray: "bg-white/10 text-white/80",
  red: "bg-[#ff5c5c]/20 text-[#ff8a8a]",
  ps: "bg-[#0070d1] text-white",
  gold: "bg-[#f5c451]/20 text-[#f5c451]",
};

export function TrackerTabs({ active }: { active: "game-pass" | "ps-plus" }) {
  const tab = (key: "game-pass" | "ps-plus", logo: string, alt: string, height: string) => (
    <Link
      href={`/${key}`}
      className={`flex h-12 items-center rounded-lg border px-4 transition ${
        active === key ? "border-[#5ee08a] bg-white/[0.06]" : "border-white/10 opacity-60 hover:opacity-100"
      }`}
    >
      <img src={logo} alt={alt} className={`${height} w-auto`} />
    </Link>
  );
  return (
    <div className="flex flex-wrap gap-2">
      {tab("game-pass", GAME_PASS_LOGO, "Xbox Game Pass", "h-5")}
      {tab("ps-plus", PS_PLUS_LOGO, "PlayStation Plus", "h-8")}
    </div>
  );
}

export function ServiceGrid({ items, ranked = false, empty }: { items: ServiceItem[]; ranked?: boolean; empty?: string }) {
  if (!items.length) return <p className="mt-3 text-sm text-white/50">{empty ?? "Nothing on file for this month yet."}</p>;
  return (
    <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item, index) => (
        <li key={item.id}>
          <ServiceCard item={item} rank={ranked ? index + 1 : null} />
        </li>
      ))}
    </ol>
  );
}

function ServiceCard({ item, rank }: { item: ServiceItem; rank: number | null }) {
  const body = (
    <div className="flex h-full gap-3 rounded-lg border border-white/10 p-2.5 transition hover:border-white/30">
      <div className="relative shrink-0">
        {item.poster ? (
          <img src={item.poster} alt="" loading="lazy" className="h-28 w-[75px] rounded object-cover" />
        ) : (
          <div className="grid h-28 w-[75px] place-items-center rounded bg-white/[0.06] text-[10px] text-white/40">No art</div>
        )}
        {rank ? (
          <span className="absolute -top-1.5 -left-1.5 grid size-6 place-items-center rounded-full bg-black text-[11px] font-extrabold ring-1 ring-white/30">
            {rank}
          </span>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap gap-1">
          {item.tags.map((tag) => (
            <span key={tag.label} className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${tag.tone}`}>
              {tag.label}
            </span>
          ))}
        </div>
        <span className="mt-1 line-clamp-2 font-extrabold leading-tight">{item.title}</span>
        {item.maker ? <span className="truncate text-xs text-white/50">{item.maker}</span> : null}
        <span className="text-xs text-white/45">{item.when}</span>
        <div className="mt-auto pt-1.5 text-xs">
          <ScoreLine score={item.score} />
        </div>
      </div>
    </div>
  );
  return item.href ? (
    <Link href={item.href} className="block h-full">
      {body}
    </Link>
  ) : (
    body
  );
}

export function ScoreLine({ score }: { score: ServiceScore }) {
  if (score.kind === "graded") {
    return (
      <span className="font-bold" style={{ color: BAND_COLOR[score.band] }}>
        Graded {score.band}
        {score.value != null ? ` · ${FINAL_SCORE_LABEL} ${Math.round(100 - score.value)}` : ""}
      </span>
    );
  }
  if (score.kind === "call") {
    return (
      <span className="font-bold" style={{ color: BAND_COLOR[score.band] }}>
        Our call: {score.band} · Flop Risk {Math.round(score.value)}
      </span>
    );
  }
  if (score.kind === "pending") {
    return <span className="text-white/50">{score.until ? `Graded ${formatLongUtc(score.until)}` : "Grade coming on the next run"}</span>;
  }
  if (score.kind === "awaiting") return <span className="text-white/50">Our call is coming</span>;
  return <span className="text-white/40">Being added to GGMetric</span>;
}

/** Best first: graded games by Success Score, then calls by lowest Flop Risk, then everything still waiting. */
export function rankByScore<T extends { title: string; score: ServiceScore }>(items: T[]): T[] {
  const weight = (item: T) =>
    item.score.kind === "graded"
      ? 300 + (item.score.value ?? 0)
      : item.score.kind === "call"
        ? 200 - item.score.value
        : item.score.kind === "pending" || item.score.kind === "awaiting"
          ? 50
          : 0;
  return [...items].sort((a, b) => weight(b) - weight(a) || a.title.localeCompare(b.title));
}

export function MonthTabs({ months, selected, base, counts }: { months: string[]; selected: string; base: string; counts: Map<string, number> }) {
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return (
    <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
      {months.map((key) => (
        <Link
          key={key}
          href={`${base}?month=${key}#month`}
          scroll={false}
          className={`flex min-w-16 shrink-0 flex-col items-center rounded-md border px-2 py-1.5 text-xs transition ${
            key === selected ? "border-[#5ee08a] bg-[#5ee08a]/15 text-white" : "border-white/10 text-white/60 hover:border-white/30"
          }`}
        >
          <span className="font-semibold">
            {names[Number(key.slice(5)) - 1]} {key.slice(2, 4)}
          </span>
          <span className="text-[10px] font-bold text-[#5ee08a]">{counts.get(key) ?? 0}</span>
        </Link>
      ))}
    </div>
  );
}

export function monthName(key: string): string {
  const full = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${full[Number(key.slice(5)) - 1]} ${key.slice(0, 4)}`;
}
