"use client";

import { useEffect, useState } from "react";

type Band = "Hit" | "Solid" | "Mixed" | "Flop";
const BANDS: Band[] = ["Hit", "Solid", "Mixed", "Flop"];
const MEANING: Record<Band, string> = {
  Hit: "Loved, sells, keeps players",
  Solid: "Good, does well",
  Mixed: "Divisive or underwhelming",
  Flop: "Misses badly",
};
const COLOR: Record<Band, string> = { Hit: "var(--hit)", Solid: "var(--solid)", Mixed: "var(--mixed)", Flop: "var(--flop)" };

type State = {
  open: boolean;
  counts: Record<Band, number>;
  total: number;
  crowdBand: Band | null;
  mine: Band | null;
  ourCall: string | null;
  outcome: string | null;
};

function shift(called: string | null, landed: string | null): string | null {
  const c = BANDS.indexOf(called as Band);
  const l = BANDS.indexOf(landed as Band);
  if (c < 0 || l < 0) return null;
  if (c === l) return "right on";
  const n = Math.abs(c - l);
  return `off by ${n === 1 ? "one band" : `${n} bands`}`;
}

/** Your Call: pick a band before the final grade, see the crowd after you vote, get graded with us after the lock. */
export function YourCall({ slug, title }: { slug: string; title: string }) {
  const [state, setState] = useState<State | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    fetch(`/api/vote?game=${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => live && body && setState(body as State))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [slug]);

  async function vote(pick: Band) {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/vote", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ game: slug, pick }),
      });
      const body = await response.json();
      if (!response.ok) setError(body.error ?? "That didn't save. Try again.");
      else setState(body as State);
    } catch {
      setError("That didn't save. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const showResults = state != null && (state.mine != null || !state.open);

  return (
    <div className="flex h-full flex-col">
      <p className="font-mono text-[10px] tracking-[0.18em] text-white/55 uppercase">Your Call</p>
      {state == null ? (
        <p className="mt-3 text-sm text-white/50">Loading…</p>
      ) : state.open ? (
        <>
          <p className="mt-2 text-sm text-white/75">
            {state.mine ? `You picked ${state.mine}. You can change it until the final grade.` : `How will ${title} land?`}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {BANDS.map((band) => (
              <button
                key={band}
                type="button"
                disabled={busy}
                onClick={() => vote(band)}
                className={`rounded-md px-3 py-2 text-left ring-1 transition hover:bg-white/10 disabled:opacity-60 ${
                  state.mine === band ? "bg-white/10 ring-2" : "ring-white/15"
                }`}
                style={state.mine === band ? { boxShadow: `inset 0 0 0 2px ${COLOR[band]}` } : undefined}
                aria-pressed={state.mine === band}
              >
                <span className="block text-sm font-extrabold uppercase" style={{ color: COLOR[band] }}>
                  {band}
                </span>
                <span className="block text-[11px] leading-4 text-white/60">{MEANING[band]}</span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <p className="mt-2 text-sm text-white/75">
          Voting closed at the final grade.
          {state.mine ? ` You picked ${state.mine}${state.outcome ? `, ${shift(state.mine, state.outcome)}` : ""}.` : ""}
        </p>
      )}
      {error ? <p className="mt-2 text-xs text-[var(--flop)]">{error}</p> : null}
      {showResults && !state.open && state.total === 0 ? (
        <p className="mt-2 text-xs text-white/55">
          Your Call is new, so nobody voted on this one before the final grade.{" "}
          <a href="/calendar" className="text-[#5ee08a] hover:underline">Pick an upcoming game</a> and get graded with us.
        </p>
      ) : showResults ? (
        <div className="mt-3">
          {state.total === 0 ? (
            <p className="text-xs text-white/50">No votes yet.</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {BANDS.map((band) => {
                const pct = Math.round((state.counts[band] / state.total) * 100);
                return (
                  <li key={band} className="grid grid-cols-[3.25rem_1fr_2.5rem] items-center gap-2 text-xs">
                    <span className="font-semibold" style={{ color: COLOR[band] }}>{band}</span>
                    <span className="h-2 overflow-hidden rounded-full bg-white/10">
                      <span className="block h-full rounded-full" style={{ width: `${pct}%`, background: COLOR[band] }} />
                    </span>
                    <span className="text-right tabular-nums text-white/70">{pct}%</span>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-2 text-xs text-white/55">
            {state.total} {state.total === 1 ? "vote" : "votes"}
            {state.crowdBand ? ` · The crowd says ${state.crowdBand}` : state.total > 0 ? " · The crowd's call shows at 5 votes" : ""}
            {state.crowdBand && state.outcome ? ` (${shift(state.crowdBand, state.outcome)})` : ""}
          </p>
        </div>
      ) : state?.open ? (
        <p className="mt-3 text-xs text-white/45">The crowd&apos;s picks show after you vote. We grade everyone the same way we grade ourselves.</p>
      ) : null}
    </div>
  );
}

/** Your record across games, from the voter cookie. */
export function YourRecord() {
  const [record, setRecord] = useState<{ graded: number; right: number; picks: { slug: string; title: string; pick: Band; outcome: string | null }[] } | null>(null);
  useEffect(() => {
    fetch("/api/vote?me=1", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => body && setRecord(body))
      .catch(() => undefined);
  }, []);
  if (!record) return null;
  if (!record.picks.length) {
    return <p className="text-sm text-white/60">You haven&apos;t made a call yet. Pick a band on any upcoming game&apos;s page.</p>;
  }
  return (
    <div>
      <p className="text-sm text-white/80">
        {record.graded
          ? `You've been right on ${record.right} of ${record.graded} graded ${record.graded === 1 ? "game" : "games"}.`
          : "None of your games are graded yet."}{" "}
        {record.picks.length - record.graded > 0 ? `${record.picks.length - record.graded} still open.` : ""}
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {record.picks.slice(0, 12).map((p) => (
          <li key={p.slug}>
            <a href={`/games/${p.slug}`} className="inline-flex items-center gap-1 rounded-sm bg-white/5 px-2 py-1 text-xs ring-1 ring-white/10 hover:bg-white/10">
              {p.title}: <span style={{ color: COLOR[p.pick] }}>{p.pick}</span>
              {p.outcome && BANDS.includes(p.outcome as Band) ? <span className="text-white/50">→ {p.outcome}</span> : null}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
