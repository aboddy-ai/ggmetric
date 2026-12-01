import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";

const PUNDIT_DESCRIPTION = "No pundit calls are logged yet.";

export const metadata = pageMeta({
  title: "Pundit Tracker · GGMetric",
  description: PUNDIT_DESCRIPTION,
  path: "/pundit-tracker",
});

export default function PunditTrackerPage() {
  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-4">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Pundit Tracker", path: "/pundit-tracker" },
        ])}
      />
      <h1 className="text-4xl font-extrabold tracking-tight">Pundit Tracker</h1>
      <p className="text-base leading-7 text-white/85">
        None are logged yet. A pundit call shows up here only after the quote is stored. GGMetric does not keep a
        worst-pundits list.
      </p>
      <p className="text-sm text-white/60">
        <Link href="/track-record" className="text-[#5ee08a] hover:underline">Track record</Link>
        {" · "}
        <Link href="/outlet-gap" className="text-[#5ee08a] hover:underline">Outlet Gap</Link>
      </p>
    </article>
  );
}
