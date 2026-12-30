"use client";

import Link from "next/link";
import { SearchButton } from "@/components/site-search";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { giftGuideOpen } from "@/lib/gift-guide";
import {
  BookOpen,
  CalendarDays,
  Grip,
  ListOrdered,
  Newspaper,
  Receipt,
  Trophy,
  type LucideIcon,
} from "lucide-react";

const GAME_PASS_LOGO = "https://cms-assets.xboxservices.com/assets/dc/a1/dca12e01-f367-4d86-a2c8-1ef23bfd593a.png";
const EPIC_LOGO = "https://cdn.simpleicons.org/epicgames/ffffff";
const PS_PLUS_LOGO = "https://gmedia.playstation.com/is/image/SIEPDC/ps-plus-white-badge-01-22sep20?$400px--t$";

type Mark = { icon: LucideIcon } | { logo: string; wide?: boolean };
type Item = {
  href: string;
  label: string;
  blurb: string;
  mark: Mark;
  subs?: { href: string; label: string }[];
};

/** Everything in the 9-square menu. Footer pages that belong to a main page sit under it as sub-links. */
const MENU: Item[] = [
  {
    href: "/rankings",
    label: "Rankings",
    blurb: "Every scored game, riskiest first",
    mark: { icon: ListOrdered },
  },
  {
    href: "/calendar",
    label: "Calendar",
    blurb: "Release dates and subscription drops",
    mark: { icon: CalendarDays },
  },
  {
    href: "/highlights",
    label: "Highlights",
    blurb: "The news that moved scores",
    mark: { icon: Newspaper },
    subs: [
      { href: "/articles", label: "Articles" },
      { href: "/hype-check", label: "Hype Check" },
      { href: "/highlights?type=delay", label: "Delays" },
    ],
  },
  {
    href: "/game-pass",
    label: "Game Pass",
    blurb: "What's coming, landing and leaving",
    mark: { logo: GAME_PASS_LOGO, wide: true },
  },
  {
    href: "/ps-plus",
    label: "PS Plus",
    blurb: "This month's lineup, graded",
    mark: { logo: PS_PLUS_LOGO },
  },
  {
    href: "/free-games",
    label: "Free Games",
    blurb: "This week's free Epic games, graded",
    mark: { logo: EPIC_LOGO },
    // Holiday Gift Guide is added here in season (Thanksgiving to Christmas), see menuItems().
  },
  {
    href: "/awards",
    label: "Awards",
    blurb: "Biggest flops and safest bets",
    mark: { icon: Trophy },
  },
  {
    href: "/receipts",
    label: "Receipts",
    blurb: "Every call we made, graded",
    mark: { icon: Receipt },
    subs: [
      { href: "/receipts#called-before-launch", label: "Called Before Launch" },
      { href: "/receipts#us-vs-crowd", label: "Us vs. the Crowd" },
    ],
  },
  {
    href: "/methodology",
    label: "Methodology",
    blurb: "How we score and grade",
    mark: { icon: BookOpen },
    subs: [
      { href: "/methodology#corrections", label: "Corrections" },
      { href: "/data-health", label: "Data Health" },
      { href: "/about", label: "About GGMetric" },
    ],
  },
];

/** The menu for today: the gift guide joins Free Games only in season. */
function menuItems(today: string): Item[] {
  if (!giftGuideOpen(today)) return MENU;
  return MENU.map((item) => (item.href === "/free-games" ? { ...item, subs: [{ href: "/gift-guide", label: "Holiday Gift Guide" }] } : item));
}

/** Pinned to the bar as icons. They're in the menu too. */
const PINNED = ["/calendar", "/highlights", "/awards", "/game-pass", "/ps-plus"];

function isActive(pathname: string, href: string) {
  const path = href.split(/[?#]/)[0];
  return pathname === path || pathname.startsWith(`${path}/`);
}

function MarkIcon({ mark, className }: { mark: Mark; className?: string }) {
  if ("icon" in mark) {
    const Icon = mark.icon;
    return <Icon className={className ?? "size-5"} aria-hidden />;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={mark.logo} alt="" className={mark.wide ? "h-4 w-auto" : "h-5 w-auto"} loading="lazy" />;
}

export function SiteNav() {
  const pathname = usePathname() ?? "/";
  const menu = menuItems(new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" }));
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pinned = PINNED.map((href) => menu.find((item) => item.href === href)!);

  return (
    <div ref={root} className="relative flex items-center gap-0.5 sm:gap-1">
      <nav aria-label="Main" className="flex items-center gap-0.5 sm:gap-1">
        <SearchButton />
        {pinned.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className={`group relative h-9 place-items-center rounded-md px-2 transition hover:bg-white/10 ${
                active ? "bg-white/10 text-[#5ee08a]" : "text-white/70 hover:text-white"
              } ${"logo" in item.mark ? "hidden opacity-80 hover:opacity-100 sm:grid" : "grid"}`}
            >
              <MarkIcon mark={item.mark} />
              {active ? <span className="absolute inset-x-2 -bottom-[9px] h-0.5 rounded-full bg-[#5ee08a]" aria-hidden /> : null}
              <span className="pointer-events-none absolute top-full left-1/2 z-40 mt-2 -translate-x-1/2 rounded-sm bg-white px-2 py-1 text-[11px] font-semibold whitespace-nowrap text-black opacity-0 shadow-lg transition group-hover:opacity-100 group-focus-visible:opacity-100">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      <span className="mx-1 h-6 w-px bg-white/15" aria-hidden />

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="All pages"
        aria-expanded={open}
        aria-haspopup="true"
        className={`grid size-9 place-items-center rounded-md transition hover:bg-white/10 ${
          open ? "bg-white/10 text-[#5ee08a]" : "text-white/80 hover:text-white"
        }`}
      >
        <Grip className="size-5" aria-hidden />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute top-full right-0 z-40 mt-3 max-h-[calc(100dvh-5rem)] w-[min(92vw,44rem)] overflow-y-auto overscroll-contain rounded-lg bg-[#141414] p-2 shadow-2xl ring-1 ring-white/10"
        >
          <ul className="grid grid-cols-2 gap-1 sm:grid-cols-3">
            {menu.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href} className={`rounded-md p-1 ${active ? "bg-white/[0.06]" : ""}`}>
                  <Link
                    href={item.href}
                    role="menuitem"
                    onClick={() => setOpen(false)}
                    className="group flex flex-col gap-2 rounded-md p-3 transition hover:bg-white/[0.07]"
                  >
                    <span
                      className={`grid h-10 w-fit min-w-10 place-items-center rounded-md px-2 ring-1 transition ${
                        active
                          ? "bg-[#5ee08a]/15 text-[#5ee08a] ring-[#5ee08a]/40"
                          : "bg-white/5 text-white/80 ring-white/10 group-hover:text-[#5ee08a] group-hover:ring-[#5ee08a]/40"
                      }`}
                    >
                      <MarkIcon mark={item.mark} className="size-5" />
                    </span>
                    <span>
                      <span className={`block text-sm font-bold ${active ? "text-[#5ee08a]" : "text-white"}`}>{item.label}</span>
                      <span className="mt-0.5 block text-xs leading-4 text-white/55">{item.blurb}</span>
                    </span>
                  </Link>
                  {item.subs ? (
                    <ul className="flex flex-col gap-0.5 px-3 pb-2">
                      {item.subs.map((sub) => (
                        <li key={sub.href}>
                          <Link
                            href={sub.href}
                            role="menuitem"
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-1.5 text-xs text-white/60 hover:text-[#5ee08a]"
                          >
                            <span className="h-px w-2 bg-white/25" aria-hidden />
                            {sub.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
