import type { Metadata } from "next";
import type { QueryResult, QueryResultRow } from "pg";
import { buildStatus, type DayState, type StatusBoard } from "@/ingest/status";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

// Not linked anywhere and kept out of search.
export const metadata: Metadata = {
  title: "Status · GGMetric",
  robots: { index: false, follow: false },
};

const db = {
  query: async <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) =>
    ({ rows: await query<T>(text, params ?? []) }) as unknown as QueryResult<T>,
};

const LABEL: Record<DayState, string> = {
  ok: "Operational",
  degraded: "Degraded Performance",
  down: "Major Outage",
  none: "No Data",
};

const BAR: Record<DayState, string> = {
  ok: "bg-[#3bd671]",
  degraded: "bg-[#f5c451]",
  down: "bg-[#ff5c5c]",
  none: "bg-white/12",
};

const TEXT: Record<DayState, string> = {
  ok: "text-[#3bd671]",
  degraded: "text-[#f5c451]",
  down: "text-[#ff5c5c]",
  none: "text-white/45",
};

function day(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

function time(at: string): string {
  return new Date(at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Chicago", timeZoneName: "short" });
}

function overall(board: StatusBoard): { state: DayState; text: string } {
  const live = board.components.map((component) => component.current).filter((state) => state !== "none");
  if (live.includes("down")) return { state: "down", text: "Major Outage" };
  if (live.includes("degraded")) return { state: "degraded", text: "Partial System Degradation" };
  if (!live.length) return { state: "none", text: "Collecting Data" };
  return { state: "ok", text: "All Systems Operational" };
}

export default async function StatusPage() {
  let board: StatusBoard | null = null;
  try {
    board = await buildStatus(db);
  } catch {
    board = null;
  }
  if (!board) {
    return (
      <article className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight">GGMetric Status</h1>
        <div className="mt-6 rounded-lg bg-[#ff5c5c] px-5 py-4 text-lg font-bold text-black">Major Outage: GATE</div>
      </article>
    );
  }
  const head = overall(board);
  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8">
      <header className="flex items-end justify-between gap-4">
        <h1 className="text-3xl font-extrabold tracking-tight">GGMetric Status</h1>
        <p className="text-xs text-white/50">Updated {time(board.updatedAt)}</p>
      </header>

      <div
        className={`rounded-lg px-5 py-4 text-lg font-bold ${
          head.state === "ok" ? "bg-[#3bd671] text-black" : head.state === "degraded" ? "bg-[#f5c451] text-black" : head.state === "down" ? "bg-[#ff5c5c] text-black" : "bg-white/10"
        }`}
      >
        {head.text}
      </div>

      <section className="rounded-lg border border-white/10">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-sm text-white/60">
          <span>Uptime over the past 90 days</span>
          <span className="hidden gap-3 sm:flex">
            {(["ok", "degraded", "down", "none"] as DayState[]).map((state) => (
              <span key={state} className="flex items-center gap-1.5">
                <span className={`inline-block size-2.5 rounded-sm ${BAR[state]}`} />
                {LABEL[state]}
              </span>
            ))}
          </span>
        </div>
        <ul className="divide-y divide-white/10">
          {board.components.map((component) => (
            <li key={component.code} className="px-5 py-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-bold tracking-[0.2em]">{component.code}</span>
                <span className={`text-sm font-semibold ${TEXT[component.current]}`}>{LABEL[component.current]}</span>
              </div>
              <div className="mt-3 flex h-8 items-stretch gap-[2px]" aria-label={`${component.code}, last 90 days`}>
                {component.days.map((row, i) => (
                  <span
                    key={row.date}
                    title={`${day(row.date)}: ${LABEL[row.state]}`}
                    className={`flex-1 rounded-[2px] ${BAR[row.state]} ${i < 60 ? "hidden md:block" : ""}`}
                  />
                ))}
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] text-white/45">
                <span>
                  <span className="hidden md:inline">90 days ago</span>
                  <span className="md:hidden">30 days ago</span>
                </span>
                <span>{component.uptime == null ? "No data yet" : `${component.uptime}% uptime`}</span>
                <span>Today</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-extrabold tracking-tight">Past Incidents</h2>
        <div className="mt-3 flex flex-col divide-y divide-white/10 border-y border-white/10">
          {board.incidents.map((group) => (
            <div key={group.date} className="py-3">
              <h3 className="text-sm font-bold">{day(group.date)}</h3>
              {group.items.length === 0 ? (
                <p className="mt-1 text-sm text-white/50">No incidents reported.</p>
              ) : (
                <ul className="mt-1 flex flex-col gap-1.5">
                  {group.items.map((item) => (
                    <li key={`${item.code}-${item.at}`} className="text-sm">
                      <span className={`font-mono font-bold tracking-[0.15em] ${TEXT[item.state]}`}>{item.code}</span>{" "}
                      <span className="text-white/80">{LABEL[item.state]}</span>
                      <span className="text-white/45">
                        {" "}
                        · {time(item.at)} · {item.resolved ? "Resolved" : "Investigating"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}
