"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HypeLeaderboard } from "@/components/hype-leaderboard";
import type { HypeBoard } from "@/lib/hype-queries";

export type HubQuestion = { slug: string; question: string; cover: string | null };

function localAnswered(): string[] {
  try {
    return JSON.parse(localStorage.getItem("gg_hype_answered") ?? "[]") as string[];
  } catch {
    return [];
  }
}

/**
 * Top of the Hype Check hub: what's new for you (questions you haven't answered yet, like a game just added) and the
 * arcade leaderboard. Filled in the browser, since both depend on who's looking.
 */
export function HypeHubPanel({ questions }: { questions: HubQuestion[] }) {
  const [answered, setAnswered] = useState<Set<string> | null>(null);
  const [board, setBoard] = useState<HypeBoard | null>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/hype?mine=1", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((body: { answered: string[]; board: HypeBoard } | null) => {
        if (!live) return;
        setAnswered(new Set([...(body?.answered ?? []), ...localAnswered()]));
        if (body?.board) setBoard(body.board);
      })
      .catch(() => live && setAnswered(new Set(localAnswered())));
    return () => {
      live = false;
    };
  }, []);

  const open = answered ? questions.filter((q) => !answered.has(q.slug)) : [];
  const done = answered ? questions.length - open.length : 0;
  const returning = answered != null && done > 0;

  return (
    <div className="mt-6 grid gap-3 md:grid-cols-[1.4fr_1fr]">
      <section className="rounded-lg bg-card p-4 ring-1 ring-white/10">
        {answered == null ? (
          <p className="text-sm text-white/60">Checking what&apos;s new for you…</p>
        ) : returning && open.length ? (
          <>
            <p className="font-mono text-[11px] tracking-[0.18em] text-[#5ee08a] uppercase">New for You</p>
            <h2 className="mt-1 text-xl font-extrabold text-white">
              {open.length} {open.length === 1 ? "question" : "questions"} you haven&apos;t answered
            </h2>
            <ul className="mt-3 flex flex-col gap-2">
              {open.slice(0, 4).map((q) => (
                <li key={q.slug}>
                  <Link href={`/hype-check/${q.slug}`} prefetch={false} className="flex items-center gap-3 rounded-md bg-white/[0.04] p-2 hover:bg-white/[0.08]">
                    {q.cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={q.cover} alt="" className="w-8 shrink-0 rounded-sm object-cover" style={{ aspectRatio: "3 / 4" }} />
                    ) : null}
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-white">{q.question}</span>
                    <span className="rounded bg-[#5ee08a] px-1.5 py-0.5 font-mono text-[10px] font-bold text-black">NEW</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={`/hype-check/${open[0].slug}`} prefetch={false} className="mt-3 inline-block rounded-lg bg-[#5ee08a] px-4 py-2 text-sm font-extrabold text-black hover:bg-[#7ff0a6]">
              Answer {open.length === 1 ? "It" : "Them"} →
            </Link>
          </>
        ) : returning ? (
          <>
            <p className="font-mono text-[11px] tracking-[0.18em] text-[#5ee08a] uppercase">All Caught Up</p>
            <h2 className="mt-1 text-xl font-extrabold text-white">You&apos;ve answered all {questions.length} open questions</h2>
            <p className="mt-2 text-sm text-white/70">New ones show up here as more games get close to launch.</p>
          </>
        ) : (
          <>
            <p className="font-mono text-[11px] tracking-[0.18em] text-[#5ee08a] uppercase">Start Here</p>
            <h2 className="mt-1 text-xl font-extrabold text-white">{questions.length} questions, one tap each</h2>
            <p className="mt-2 text-sm text-white/70">Answer them all to get your initials on the board.</p>
            {questions[0] ? (
              <Link href={`/hype-check/${questions[0].slug}`} prefetch={false} className="mt-3 inline-block rounded-lg bg-[#5ee08a] px-4 py-2 text-sm font-extrabold text-black hover:bg-[#7ff0a6]">
                Start Hype Check →
              </Link>
            ) : null}
          </>
        )}
      </section>
      <section className="rounded-lg bg-black/70 p-4 font-mono ring-1 ring-[#5ee08a]/30">
        <p className="text-[11px] tracking-[0.25em] text-[#5ee08a] uppercase">High Scores</p>
        <HypeLeaderboard board={board} limit={5} />
        {board && !board.me.initials ? (
          <p className="mt-2 text-[11px] text-white/55">Answer every question to put your initials here.</p>
        ) : null}
      </section>
    </div>
  );
}
