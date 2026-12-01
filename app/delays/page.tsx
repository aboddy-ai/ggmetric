import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { formatPrecision } from "@/lib/format";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";
import { listDelays } from "@/lib/site-pages";

const DELAYS_DESCRIPTION = "Confirmed delay events stored for tracked studios. Not a prediction that a date will slip.";

export const metadata: Metadata = pageMeta({
  title: "Delays · GGMetric",
  description: DELAYS_DESCRIPTION,
  path: "/delays",
});

export default async function DelaysPage() {
  const delays = await listDelays();

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-6">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Delays", path: "/delays" },
        ])}
      />
      <header>
        <h1 className="text-4xl font-extrabold tracking-tight">Delays</h1>
        <p className="mt-3 text-base leading-7 text-white/85">
          {delays.length === 0
            ? "No confirmed delay is logged."
            : `${delays.length} confirmed delay ${delays.length === 1 ? "event is" : "events are"} logged.`}{" "}
          A row here is an event already on file. It is not a prediction that the date will slip again. Release dates are on{" "}
          <Link href="/calendar" className="text-[#5ee08a] hover:underline">
            the calendar
          </Link>
          .
        </p>
      </header>
      {delays.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing to list until a confirmed delay is stored.</p>
      ) : (
        <ul className="border-t border-white/10">
          {delays.map((delay) => (
            <li key={delay.id} className="border-b border-white/10 py-4">
              <p className="text-sm text-white/45">
                {delay.date ? formatPrecision(delay.date, delay.date_precision) : "Date not set"}
                {delay.studio_slug && delay.studio_name ? (
                  <>
                    {" · "}
                    <Link href={`/studios/${delay.studio_slug}`} className="hover:text-[#5ee08a]">
                      {delay.studio_name}
                    </Link>
                  </>
                ) : null}
                {delay.game_slug && delay.game_title ? (
                  <>
                    {" · "}
                    <Link href={`/games/${delay.game_slug}`} className="hover:text-[#5ee08a]">
                      {delay.game_title}
                    </Link>
                  </>
                ) : null}
              </p>
              <p className="mt-1 font-semibold leading-snug">{delay.headline}</p>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
