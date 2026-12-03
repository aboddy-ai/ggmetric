import type { FaqItem } from "@/lib/search";

/** The questions people search before a game ships, answered from the live score. */
export function GameFaq({ items }: { items: FaqItem[] }) {
  if (!items.length) return null;
  return (
    <section>
      <h2 className="text-2xl font-extrabold tracking-tight">Questions</h2>
      <dl className="mt-3 flex max-w-3xl flex-col divide-y divide-white/10 border-y border-white/10">
        {items.map((item) => (
          <div key={item.q} className="py-3">
            <dt className="font-semibold">{item.q}</dt>
            <dd className="mt-1 text-sm leading-6 text-white/75">{item.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
