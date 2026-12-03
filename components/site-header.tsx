import Link from "next/link";
import { SiteNav } from "@/components/site-nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b-2 border-primary bg-black/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-2 px-3 py-2 sm:gap-4 sm:px-4">
        <Link href="/" aria-label="GGMetric home" className="mr-auto flex min-w-0 items-center gap-2">
          <span className="grid size-6 place-items-center rounded-full bg-primary text-[11px] font-extrabold text-primary-foreground">
            G
          </span>
          <span className="text-base font-extrabold tracking-wide sm:text-lg">GGMETRIC</span>
        </Link>
        <SiteNav />
      </div>
    </header>
  );
}
