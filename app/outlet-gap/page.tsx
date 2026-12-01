import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";

const OUTLET_DESCRIPTION = "No outlet reviews are logged yet.";

export const metadata = pageMeta({
  title: "Outlet Gap · GGMetric",
  description: OUTLET_DESCRIPTION,
  path: "/outlet-gap",
});

export default function OutletGapPage() {
  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-4">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Outlet Gap", path: "/outlet-gap" },
        ])}
      />
      <h1 className="text-4xl font-extrabold tracking-tight">Outlet Gap</h1>
      <p className="text-base leading-7 text-white/85">
        None are logged yet. There is no stored outlet score to set next to a GGMetric call.
      </p>
      <p className="text-sm text-white/60">
        <Link href="/track-record" className="text-[#5ee08a] hover:underline">Track record</Link>
        {" · "}
        <Link href="/pundit-tracker" className="text-[#5ee08a] hover:underline">Pundit Tracker</Link>
      </p>
    </article>
  );
}
