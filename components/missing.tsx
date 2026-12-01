import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export function MissingSlug({ kind, slug }: { kind: "game" | "studio" | "snapshot" | "person" | "publisher"; slug: string }) {
  return (
    <section className="mx-auto max-w-xl py-16">
      <p className="font-mono text-[11px] tracking-[0.16em] text-[#5ee08a] uppercase">Not in the database</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold">No {kind} uses “{slug}”</h1>
      <p className="mt-3 text-muted-foreground">
        GGMetric only renders rows that were entered. This address does not match a {kind} in the database.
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
