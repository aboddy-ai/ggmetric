"use client";

import { m } from "motion/react";
import { Trophy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MotionScope } from "@/components/motion/scope";
import type { HypeBoard } from "@/lib/hype-queries";

/**
 * The card you get once every open Hype Check question is answered: a silly achievement, the anonymous arcade
 * leaderboard (three initials, old school), and a way to replay your answers.
 */
export function HypeDone({ onReplay, pending }: { onReplay: () => void; pending: Promise<unknown> }) {
  const [board, setBoard] = useState<HypeBoard | null>(null);
  const [letters, setLetters] = useState(["", "", ""]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    const load = () =>
      fetch("/api/hype?board=1", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((body) => live && body && setBoard(body as HypeBoard))
        .catch(() => undefined);
    // Wait for your last answer to save so it counts, then load. Load once more a moment later in case it lagged.
    pending.then(load, load);
    const again = window.setTimeout(load, 2500);
    return () => {
      live = false;
      window.clearTimeout(again);
    };
  }, [pending]);

  // The initials boxes show right away; they only hide once the board says you already have initials.
  const needsInitials = editing || (board?.me.initials ?? null) == null;

  function setLetter(i: number, raw: string) {
    const ch = raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(-1);
    const next = [...letters];
    next[i] = ch;
    setLetters(next);
    if (ch && i < 2) inputs.current[i + 1]?.focus();
  }

  async function save() {
    if (saving) return;
    const initials = letters.join("");
    if (initials.length !== 3) return setError("Three letters, like the arcade.");
    setSaving(true);
    // Show your row right away; the server's board replaces it when it lands.
    setBoard((prev) => {
      const answered = prev?.me.answered ?? 0;
      const top = [...(prev?.top ?? []).filter((row) => !row.me), { initials, answered, me: true }].sort(
        (a, b) => b.answered - a.answered,
      );
      return { top: top.slice(0, 10), me: { initials, answered, rank: prev?.me.rank ?? null } };
    });
    setEditing(false);
    setSaved(initials);
    setError(null);
    try {
      const response = await fetch("/api/hype", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ initials }),
      });
      const body = await response.json();
      if (!response.ok) {
        setError(body.error ?? "That didn't save.");
        setEditing(true);
        setSaved(null);
      } else setBoard(body as HypeBoard);
    } catch {
      setError("That didn't save.");
      setEditing(true);
      setSaved(null);
    } finally {
      setSaving(false);
    }
  }

  const answered = board?.me.answered ?? 0;
  const meInTop = board?.top.some((row) => row.me) ?? false;

  return (
    <MotionScope>
      <m.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 240, damping: 22 }}
        className="mx-auto w-full max-w-xl rounded-2xl bg-[#14161b]/95 p-5 text-center ring-1 ring-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.55)] sm:p-7"
      >
        <m.div
          initial={{ rotate: -14, scale: 0.6 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 12, delay: 0.1 }}
          className="mx-auto grid size-16 place-items-center rounded-full bg-[#5ee08a]/15 ring-2 ring-[#5ee08a]/60"
        >
          <Trophy className="size-8 text-[#5ee08a]" aria-hidden />
        </m.div>
        <div className="mx-auto mt-4 inline-flex items-center gap-3 rounded-full bg-black/60 py-1.5 pr-4 pl-1.5 text-left ring-1 ring-white/15">
          <span className="grid size-8 place-items-center rounded-full bg-[#107c10] text-sm font-extrabold text-white">G</span>
          <span>
            <span className="block font-mono text-[10px] tracking-[0.18em] text-white/60 uppercase">Achievement unlocked</span>
            <span className="block text-sm font-extrabold text-white">Hype Machine · 100G</span>
          </span>
        </div>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">YAY, You Answered Everything</h1>
        <p className="mt-2 text-sm leading-6 text-white/70">
          {answered ? `${answered} questions answered. ` : ""}That&apos;s every open question for now. New ones show up as
          more games get close to launch, so check back.
        </p>

        <div className="mt-5 rounded-xl bg-black/70 p-4 font-mono ring-1 ring-[#5ee08a]/30">
          <p className="text-[11px] tracking-[0.25em] text-[#5ee08a] uppercase">High Scores</p>
          {needsInitials ? (
            <div className="mt-3">
              <p className="text-xs text-white/70">Enter your initials</p>
              <div className="mt-2 flex justify-center gap-2">
                {letters.map((ch, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      inputs.current[i] = el;
                    }}
                    value={ch}
                    onChange={(e) => setLetter(i, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Backspace" && !letters[i] && i > 0) inputs.current[i - 1]?.focus();
                      if (e.key === "Enter") save();
                    }}
                    maxLength={2}
                    autoCapitalize="characters"
                    autoComplete="off"
                    aria-label={`Initial ${i + 1}`}
                    className="size-12 rounded-lg bg-white/[0.06] text-center text-2xl font-extrabold text-[#5ee08a] uppercase ring-1 ring-[#5ee08a]/40 outline-none focus:ring-2 focus:ring-[#5ee08a]"
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={save}
                disabled={saving}
                className="mt-3 rounded-lg bg-[#5ee08a] px-5 py-2 text-sm font-extrabold text-black disabled:opacity-60"
              >
                {saving ? "Saving…" : "Enter"}
              </button>
              {error ? <p className="mt-2 text-xs text-[var(--flop)]">{error}</p> : null}
            </div>
          ) : null}
          {board ? (
            <ol className="mt-3 flex flex-col gap-1 text-sm">
              {board.top.map((row, i) => (
                <li
                  key={`${row.initials}-${i}`}
                  className={`flex items-center justify-between rounded px-2 py-1 ${row.me ? "bg-[#5ee08a]/15 text-[#5ee08a]" : "text-white/80"}`}
                >
                  <span className="w-8 text-left tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex-1 text-left font-extrabold tracking-[0.3em]">
                    {row.initials}
                    {row.me ? <span className="ml-2 tracking-normal text-xs">YOU</span> : null}
                  </span>
                  <span className="tabular-nums">{row.answered}</span>
                </li>
              ))}
              {!meInTop && board.me.initials && board.me.rank ? (
                <li className="mt-1 flex items-center justify-between rounded bg-[#5ee08a]/15 px-2 py-1 text-[#5ee08a]">
                  <span className="w-8 text-left tabular-nums">{board.me.rank}</span>
                  <span className="flex-1 text-left font-extrabold tracking-[0.3em]">
                    {board.me.initials}
                    <span className="ml-2 tracking-normal text-xs">YOU</span>
                  </span>
                  <span className="tabular-nums">{board.me.answered}</span>
                </li>
              ) : null}
              {board.top.length === 0 && !needsInitials ? <li className="text-white/60">Nobody yet. You could be first.</li> : null}
            </ol>
          ) : (
            <p className="mt-3 text-xs text-white/60">Loading the board…</p>
          )}
          {saved && !needsInitials ? <p className="mt-2 text-[11px] text-[#5ee08a]">Saved as {saved}.</p> : null}
          {board?.me.initials && !editing ? (
            <button type="button" onClick={() => setEditing(true)} className="mt-2 text-[11px] text-white/50 hover:text-white">
              Change initials
            </button>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onReplay}
          className="mt-5 min-h-12 w-full rounded-xl bg-[#5ee08a] px-4 py-2.5 text-lg font-extrabold text-black transition hover:bg-[#7ff0a6]"
        >
          Replay My Answers →
        </button>
        <p className="mt-2 text-xs text-white/50">Flip back through every question you answered and see how the crowd is leaning.</p>
      </m.div>
    </MotionScope>
  );
}
