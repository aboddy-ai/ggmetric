import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { SiteNav } from "@/components/site-nav";
import { GAME_ART } from "@/lib/artwork";

/** A random hero image for the GG mark, picked each time the header renders fresh (not from cache). */
function randomHero(): string | null {
  const heroes = Object.values(GAME_ART)
    .map((art) => art.hero)
    .filter((url): url is string => Boolean(url));
  return heroes.length ? heroes[Math.floor(Math.random() * heroes.length)] : null;
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b-2 border-primary bg-black/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-2 px-3 py-2 sm:gap-4 sm:px-4">
        <Link href="/" aria-label="GGMetric home" className="mr-auto flex min-w-0 items-center gap-2">
          <BrandMark hero={randomHero()} />
          <span className="text-base font-extrabold tracking-wide sm:text-lg">GGMETRIC</span>
        </Link>
        <SiteNav />
      </div>
    </header>
  );
}
