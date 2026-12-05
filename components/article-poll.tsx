"use client";

import { useEffect, useState } from "react";

const storeKey = (id: string) => `ggmetric-poll-${id}`;

type Gtag = (...args: unknown[]) => void;

/** Article poll: vote once (remembered in this browser), then see the split. */
export function ArticlePoll({ id, question, options, initial }: { id: string; question: string; options: string[]; initial: number[] }) {
  const [counts, setCounts] = useState<number[]>(initial);
  const [choice, setChoice] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storeKey(id));
      if (saved != null && /^\d+$/.test(saved)) setChoice(Number(saved));
    } catch {
      // Storage blocked: the reader just sees the vote buttons.
    }
  }, [id]);

  const vote = async (index: number) => {
    if (busy || choice != null) return;
    setBusy(true);
    setError(false);
    try {
      const response = await fetch("/api/articles/poll", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ poll: id, option: index }),
      });
      if (!response.ok) throw new Error(String(response.status));
      const data = (await response.json()) as { counts: number[] };
      setCounts(data.counts);
      setChoice(index);
      try {
        window.localStorage.setItem(storeKey(id), String(index));
      } catch {
        // ignore
      }
      const gtag = (window as unknown as { gtag?: Gtag }).gtag;
      if (gtag) gtag("event", "article_poll_vote", { poll: id, option: options[index] });
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  const total = counts.reduce((sum, value) => sum + value, 0);
  const voted = choice != null;

  return (
    <section className="rounded-lg border border-white/10 bg-[#141414] p-5">
      <p className="font-mono text-[10px] tracking-[0.16em] text-[#5ee08a] uppercase">Your call</p>
      <h3 className="mt-1 text-lg font-extrabold">{question}</h3>
      <ul className="mt-3 flex flex-col gap-2">
        {options.map((option, index) => {
          const share = total > 0 ? Math.round((counts[index] / total) * 100) : 0;
          return (
            <li key={option}>
              {voted ? (
                <div className="relative overflow-hidden rounded-md bg-white/5 px-3 py-2 text-sm">
                  <span
                    aria-hidden
                    className={`absolute inset-y-0 left-0 ${index === choice ? "bg-[#5ee08a]/30" : "bg-white/10"}`}
                    style={{ width: `${share}%` }}
                  />
                  <span className="relative flex justify-between gap-3">
                    <span className={index === choice ? "font-bold" : ""}>{option}</span>
                    <span className="font-mono text-white/70">{share}%</span>
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => vote(index)}
                  className="w-full rounded-md bg-white/5 px-3 py-2 text-left text-sm font-semibold ring-1 ring-white/10 transition hover:bg-[#5ee08a]/15 hover:ring-[#5ee08a]/50 disabled:opacity-60"
                >
                  {option}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-[11px] text-white/45">
        {voted ? `${total.toLocaleString()} vote${total === 1 ? "" : "s"} so far.` : "Pick one to see how everyone else voted."}
        {error ? " That vote didn't save. Try again in a bit." : ""}
      </p>
    </section>
  );
}
