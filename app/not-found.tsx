import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl py-16">
      <p className="font-mono text-[11px] tracking-[0.16em] text-[#5ee08a] uppercase">Not found</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold">This page is not on GGMetric</h1>
      <p className="mt-3 text-muted-foreground">
        The address does not match a game, studio, person, publisher, or article we track.
      </p>
      <div className="mt-6 flex gap-2">
        <Link href="/" className={buttonVariants()}>
          Tracked games
        </Link>
        <Link href="/highlights" className={buttonVariants({ variant: "outline" })}>
          Highlights
        </Link>
      </div>
    </section>
  );
}
