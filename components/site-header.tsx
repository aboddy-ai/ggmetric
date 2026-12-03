import Link from "next/link";

const links = [
  { href: "/", label: "Scoreboard" },
  { href: "/rankings", label: "Rankings" },
  { href: "/calendar", label: "Calendar" },
  { href: "/highlights", label: "Highlights" },
  { href: "/receipts", label: "Receipts" },
  { href: "/awards", label: "Awards" },
  { href: "/methodology", label: "Methodology" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b-2 border-primary bg-black/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2 sm:gap-4 sm:px-4">
        <Link href="/" className="mr-auto flex min-w-0 items-center gap-2">
          <span className="grid size-6 place-items-center rounded-full bg-primary text-[11px] font-extrabold text-primary-foreground">
            G
          </span>
          <span className="text-base font-extrabold tracking-wide sm:text-lg">GGMETRIC</span>
        </Link>
        <nav className="flex w-full flex-wrap items-center text-xs sm:w-auto sm:text-sm">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-sm px-1 py-1 text-white/70 hover:bg-white/10 hover:text-white sm:px-3"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
