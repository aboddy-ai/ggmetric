import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { SiteNav } from "@/components/site-nav";
import { GAME_ART } from "@/lib/artwork";

/** Game art the GG mark picks from in the browser (a fixed list, so a cached page still gets a new pick each load). */
const MARK_HEROES = Object.values(GAME_ART)
  .map((art) => art.hero)
  .filter((url): url is string => Boolean(url))
  // 48 spread across the whole set: plenty of variety without sending hundreds of URLs with every page.
  .filter((_, i, all) => i % Math.max(1, Math.floor(all.length / 48)) === 0)
  .slice(0, 48);

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b-2 border-primary bg-black/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-2 px-3 py-2 sm:gap-4 sm:px-4">
        <Link href="/" aria-label="GGMetric home" className="mr-auto flex min-w-0 items-center gap-2">
          <BrandMark heroes={MARK_HEROES} />
          <span className="text-base font-extrabold tracking-wide sm:text-lg">GGMETRIC</span>
        </Link>
        <SiteNav />
      </div>
    </header>
  );
}
