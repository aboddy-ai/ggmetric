import Link from "next/link";
import { PrivacyChoicesLink } from "@/components/consent-banner";
import { STEAM_CURATOR_URL } from "@/lib/search";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 font-mono text-[11px] text-muted-foreground">
        <span>We never edit a score after the fact. Misses stay on the page.</span>
        <nav className="flex flex-wrap gap-x-4 gap-y-1">
          <Link href="/about" className="text-[#5ee08a] hover:underline">
            About
          </Link>
          <Link href="/methodology" className="text-[#5ee08a] hover:underline">
            Methodology
          </Link>
          <Link href="/game-pass" className="text-[#5ee08a] hover:underline">
            Game Pass
          </Link>
          <Link href="/ps-plus" className="text-[#5ee08a] hover:underline">
            PS Plus
          </Link>
          <Link href="/receipts" className="text-[#5ee08a] hover:underline">
            Receipts
          </Link>
          <Link href="/feed.xml" className="text-[#5ee08a] hover:underline">
            RSS
          </Link>
          <a href={STEAM_CURATOR_URL} target="_blank" rel="noopener" className="text-[#5ee08a] hover:underline">
            Steam Curator
          </a>
          <a href="https://x.com/GGMetric" target="_blank" rel="noopener" className="text-[#5ee08a] hover:underline">
            X
          </a>
          <Link href="/methodology#corrections" className="text-[#5ee08a] hover:underline">
            Corrections
          </Link>
          <Link href="/data-health" className="text-[#5ee08a] hover:underline">
            Data
          </Link>
          <Link href="/privacy" className="text-[#5ee08a] hover:underline">
            Privacy
          </Link>
          <Link href="/terms" className="text-[#5ee08a] hover:underline">
            Terms
          </Link>
          <PrivacyChoicesLink className="text-[#5ee08a] hover:underline" />
        </nav>
      </div>
    </footer>
  );
}
