import { formatNumber } from "@/lib/format";
import type { StoreLink, ViewerCount } from "@/lib/site-pages";

const VIEWER_LABEL: Record<string, string> = {
  twitch_viewers: "Twitch viewers",
  yt_views: "YouTube views",
  followers: "Followers",
};

export function EverywhereHub({ buy, viewers }: { buy: StoreLink[]; viewers: ViewerCount[] }) {
  if (buy.length === 0 && viewers.length === 0) return null;
  return (
    <section>
      <h2 className="text-2xl font-extrabold tracking-tight">Everywhere</h2>
      {buy.length > 0 ? (
        <>
          <ul className="mt-3 flex flex-col gap-2">
            {buy.map((link) => (
              <li key={link.id}>
                <a href={link.url} target="_blank" rel="noopener sponsored" className="font-semibold text-[#5ee08a] hover:underline">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-2 max-w-3xl text-sm text-white/55">
            We may earn a commission from store links. This never affects GGMetric scores.
          </p>
        </>
      ) : null}
      {viewers.length > 0 ? (
        <ul className="mt-3 text-sm text-white/75">
          {viewers.map((row) => (
            <li key={row.metric}>
              {VIEWER_LABEL[row.metric] ?? row.metric}: {formatNumber(row.value)}. Display only. Not a score input.
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
