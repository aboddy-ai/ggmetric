"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { m } from "motion/react";
import { useEffect, useState } from "react";
import { MotionScope } from "@/components/motion/scope";
import { type HypeAnswer, MIN_ANSWERS, shareText } from "@/lib/hype-check";

type State = { open: boolean; counts: Record<string, number>; total: number; mine: string | null };

const SEEN_KEY = "gg_hype_seen";

function readSeen(): string[] {
  try {
    return JSON.parse(sessionStorage.getItem(SEEN_KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}

function markSeen(slug: string) {
  try {
    const seen = readSeen().filter((s) => s !== slug);
    seen.push(slug);
    sessionStorage.setItem(SEEN_KEY, JSON.stringify(seen.slice(-60)));
  } catch {
    // Private mode: the loop just may repeat a card.
  }
}

/**
 * One Hype Check card: tap an answer, the card flips to the crowd's split, then Next Question loads another card's
 * own page. Answers save to the same voter cookie as Your Call.
 */
export function HypeCard({
  q,
  question,
  answers,
  breakdownHref,
  breakdownLabel,
}: {
  q: string;
  question: string;
  answers: HypeAnswer[];
  breakdownHref: string;
  breakdownLabel: string;
}) {
  const router = useRouter();
  const [state, setState] = useState<State | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loadingNext, setLoadingNext] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let live = true;
    fetch(`/api/hype?q=${encodeURIComponent(q)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => live && body && setState(body as State))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [q]);

  async function answer(key: string) {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/hype", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ q, answer: key }),
      });
      const body = await response.json();
      if (!response.ok) setError(body.error ?? "That didn't save. Try again.");
      else {
        setState(body as State);
        markSeen(q);
      }
    } catch {
      setError("That didn't save. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function next() {
    setLoadingNext(true);
    markSeen(q);
    try {
      const seen = readSeen().join(",");
      const body = (await (await fetch(`/api/hype?next=${encodeURIComponent(q)}&seen=${encodeURIComponent(seen)}`)).json()) as {
        slug: string | null;
      };
      router.push(body.slug ? `/hype-check/${body.slug}` : "/hype-check");
    } catch {
      router.push("/hype-check");
    }
  }

  async function share() {
    const mine = answers.find((a) => a.key === state?.mine);
    if (!mine || !state) return;
    const text = shareText(question, mine, state);
    const url = `${window.location.origin}/hype-check/${q}`;
    if (navigator.share) {
      try {
        await navigator.share({ text, url });
        return;
      } catch {
        // Closed the share sheet: fall through to copy.
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.open(`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, "_blank", "noopener");
    }
  }

  const answered = state != null && (state.mine != null || !state.open);
  const enough = (state?.total ?? 0) >= MIN_ANSWERS;

  return (
    <MotionScope>
      <div className="[perspective:1200px]">
        <m.div
          key={answered ? "results" : "question"}
          initial={{ rotateY: answered ? -90 : 0, opacity: answered ? 0 : 1 }}
          animate={{ rotateY: 0, opacity: 1 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="rounded-lg bg-card p-5 ring-1 ring-white/10 sm:p-6"
        >
          {state == null ? (
            <div className="grid gap-2 sm:grid-cols-2" aria-busy>
              {answers.map((a) => (
                <div key={a.key} className="h-16 rounded-md bg-white/5" />
              ))}
            </div>
          ) : !answered ? (
            <>
              <p className="font-mono text-[10px] tracking-[0.18em] text-white/55 uppercase">Tap your answer</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {answers.map((a) => (
                  <button
                    key={a.key}
                    type="button"
                    disabled={busy}
                    onClick={() => answer(a.key)}
                    className="min-h-16 rounded-md px-4 py-3 text-left text-lg font-extrabold ring-1 ring-white/15 transition hover:bg-white/10 disabled:opacity-60"
                    style={{ color: a.color }}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <p className="font-mono text-[10px] tracking-[0.18em] text-white/55 uppercase">
                {state.open ? "What gamers said" : "Final answers"}
              </p>
              {state.mine ? (
                <p className="mt-2 text-sm text-white/80">
                  You said{" "}
                  <span className="font-extrabold" style={{ color: answers.find((a) => a.key === state.mine)?.color }}>
                    {answers.find((a) => a.key === state.mine)?.label}
                  </span>
                  .{state.open ? " You can change it anytime before it closes." : ""}
                </p>
              ) : null}
              {enough ? (
                <ul className="mt-3 flex flex-col gap-2">
                  {answers.map((a) => {
                    const pct = Math.round(((state.counts[a.key] ?? 0) / state.total) * 100);
                    return (
                      <li key={a.key}>
                        <div className="flex items-baseline justify-between text-sm">
                          <span className="font-bold" style={{ color: a.color }}>
                            {a.label}
                            {state.mine === a.key ? <span className="ml-1.5 text-xs text-white/60">(you)</span> : null}
                          </span>
                          <span className="tabular-nums text-white">{pct}%</span>
                        </div>
                        <span className="mt-1 block h-2 overflow-hidden rounded-full bg-white/10">
                          <span className="block h-full rounded-full" style={{ width: `${Math.max(2, pct)}%`, background: a.color }} />
                        </span>
                      </li>
                    );
                  })}
                  <li className="text-xs text-white/50">
                    {state.total} {state.total === 1 ? "answer" : "answers"}, all from real visitors.
                  </li>
                </ul>
              ) : (
                <p className="mt-3 rounded-md bg-white/[0.05] px-3 py-2 text-sm text-white/80">
                  You&apos;re one of the first {MIN_ANSWERS}. The crowd&apos;s split shows once {MIN_ANSWERS} people answer
                  ({state.total} so far). Share it and get it there.
                </p>
              )}
              {state.open ? (
                <button
                  type="button"
                  onClick={() => setState({ ...state, mine: null })}
                  className="mt-2 text-xs font-semibold text-white/55 hover:text-white"
                >
                  Change my answer
                </button>
              ) : null}
            </>
          )}
          {error ? <p className="mt-2 text-xs text-[var(--flop)]">{error}</p> : null}
        </m.div>
      </div>
      {answered ? (
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={next}
            disabled={loadingNext}
            className="rounded-md bg-[#5ee08a] px-4 py-3 text-base font-extrabold text-black transition hover:bg-[#7ff0a6] disabled:opacity-70 sm:col-span-1"
          >
            {loadingNext ? "Loading…" : "Next Question →"}
          </button>
          {state?.mine ? (
            <button
              type="button"
              onClick={share}
              className="rounded-md px-4 py-3 text-base font-bold text-white ring-1 ring-white/25 transition hover:bg-white/10"
            >
              {copied ? "Copied, Go Paste It" : "Share My Answer"}
            </button>
          ) : null}
          <Link
            href={breakdownHref}
            className="rounded-md px-4 py-3 text-center text-base font-bold text-white ring-1 ring-white/25 transition hover:bg-white/10"
          >
            {breakdownLabel}
          </Link>
        </div>
      ) : null}
    </MotionScope>
  );
}
