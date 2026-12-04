import type { ReactNode } from "react";

/** Shared look for the privacy policy and terms: readable column, numbered sections. */
export function LegalPage({ kicker, title, updated, intro, children }: { kicker: string; title: string; updated: string; intro: ReactNode; children: ReactNode }) {
  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-6 text-[15px] leading-7 text-white/80">
      <header>
        <p className="font-mono text-[11px] tracking-[0.16em] text-[#5ee08a] uppercase">{kicker}</p>
        <h1 className="text-4xl font-extrabold tracking-tight text-white">{title}</h1>
        <p className="mt-1 text-xs text-white/50">Last updated {updated}</p>
        <div className="mt-4">{intro}</div>
      </header>
      {children}
    </article>
  );
}

export function LegalSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="flex flex-col gap-3">
      <h2 className="text-xl font-extrabold tracking-tight text-white">{title}</h2>
      {children}
    </section>
  );
}
