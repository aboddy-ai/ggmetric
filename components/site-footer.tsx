import Link from "next/link";
import { PrivacyChoicesLink } from "@/components/consent-banner";
import { STEAM_CURATOR_URL } from "@/lib/search";

type FooterLink = { href: string; label: string; external?: boolean };

/** Grouped the same way as the menu: scores, news, deals, then who we are and where to follow. */
const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Scores",
    links: [
      { href: "/rankings", label: "Rankings" },
      { href: "/calendar", label: "Calendar" },
      { href: "/awards", label: "Awards" },
      { href: "/receipts", label: "Receipts" },
    ],
  },
  {
    title: "Highlights",
    links: [
      { href: "/highlights", label: "Highlights" },
      { href: "/articles", label: "Articles" },
      { href: "/hype-check", label: "Hype Check" },
      { href: "/highlights?type=delay", label: "Delays" },
    ],
  },
  {
    title: "Play for Less",
    links: [
      { href: "/game-pass", label: "Game Pass" },
      { href: "/ps-plus", label: "PS Plus" },
      { href: "/free-games", label: "Free Games" },
    ],
  },
  {
    title: "How It Works",
    links: [
      { href: "/about", label: "About GGMetric" },
      { href: "/methodology", label: "Methodology" },
      { href: "/methodology#corrections", label: "Corrections" },
      { href: "/data-health", label: "Data Health" },
    ],
  },
  {
    title: "Follow",
    links: [
      { href: "https://x.com/GGMetric", label: "X (@GGMetric)", external: true },
      { href: STEAM_CURATOR_URL, label: "Steam Curator", external: true },
      { href: "/feed.xml", label: "RSS Feed" },
    ],
  },
];

const linkClass = "text-white/70 transition hover:text-[#5ee08a]";

function FooterAnchor({ link }: { link: FooterLink }) {
  if (link.external)
    return (
      <a href={link.href} target="_blank" rel="noopener" className={linkClass}>
        {link.label}
      </a>
    );
  return (
    <Link href={link.href} prefetch={false} className={linkClass}>
      {link.label}
    </Link>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border bg-black/30">
      <div className="mx-auto w-full max-w-6xl px-4 pt-10 pb-6">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Link href="/" prefetch={false} className="text-lg font-extrabold tracking-tight text-white">
              GGMetric
            </Link>
            <p className="mt-2 max-w-xs text-sm leading-6 text-white/60">
              We grade games before they launch, then grade our own calls. Misses stay on the page.
            </p>
          </div>
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="font-mono text-[11px] tracking-[0.18em] text-[#5ee08a] uppercase">{column.title}</h2>
              <ul className="mt-3 flex flex-col gap-2 text-sm">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <FooterAnchor link={link} />
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-5 font-mono text-[11px] text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <span>© {year} GGMetric. We never edit a score after the fact.</span>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-4 gap-y-1">
            <Link href="/privacy" prefetch={false} className="hover:text-[#5ee08a]">
              Privacy
            </Link>
            <Link href="/terms" prefetch={false} className="hover:text-[#5ee08a]">
              Terms
            </Link>
            <PrivacyChoicesLink className="hover:text-[#5ee08a]" />
          </nav>
        </div>
      </div>
    </footer>
  );
}
