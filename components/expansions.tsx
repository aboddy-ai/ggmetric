import Link from "next/link";
import { StoreLinks } from "@/components/store-buttons";
import type { Expansion } from "@/lib/queries";
import type { StoreButton } from "@/lib/stores";
import { formatPrecision } from "@/lib/format";

/**
 * "Expansions and DLC" on a full game's page: each add-on with a short overview, its reviews and where to buy it.
 * GGMetric grades full games only, so add-ons get no Flop Risk or grade.
 */
export function Expansions({
  items,
  buttons,
  today,
}: {
  items: Expansion[];
  buttons: Record<string, StoreButton[]>;
  today: string;
}) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="expansions" className="space-y-3">
      <div>
        <h2 id="expansions" className="text-xl font-extrabold">
          Expansions and DLC
        </h2>
        <p className="mt-1 text-sm text-white/60">
          Add-ons for this game. We review and grade full games only, so these
          have no Flop Risk.
        </p>
      </div>
      <ul className="grid gap-3 md:grid-cols-2">
        {items.map((item) => {
          const released =
            item.release_date != null &&
            item.release_date.slice(0, 10) <= today;
          const reviews = [
            item.critic != null
              ? `Critics ${Math.round(item.critic)}/100${item.critic_outlet && !/case file/i.test(item.critic_outlet) ? ` (${item.critic_outlet})` : ""}`
              : null,
            item.steam_pct != null
              ? `Steam ${Math.round(item.steam_pct)}% positive${
                  item.steam_count != null
                    ? ` of ${Math.round(item.steam_count).toLocaleString("en-US")} reviews`
                    : ""
                }`
              : null,
          ].filter(Boolean);
          return (
            <li
              key={item.slug}
              className="flex flex-col gap-2 rounded-md bg-card p-4 ring-1 ring-white/10"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <Link
                  href={`/games/${item.slug}`}
                  className="font-bold hover:text-[#5ee08a]"
                >
                  {item.title}
                </Link>
                <span className="text-xs text-white/55">
                  {item.release_date
                    ? formatPrecision(item.release_date.slice(0, 10), "day")
                    : "Date not announced"}
                </span>
              </div>
              {item.overview ? (
                <p className="text-sm leading-6 text-white/80">
                  {item.overview}
                </p>
              ) : null}
              <p className="text-xs text-white/60">
                {reviews.length
                  ? reviews.join(" · ")
                  : "No reviews on file yet."}
              </p>
              <div className="mt-auto pt-1">
                <StoreLinks
                  buttons={buttons[item.slug] ?? []}
                  title={item.title}
                  released={released}
                  compact
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
