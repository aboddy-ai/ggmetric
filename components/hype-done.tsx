"use client";

import { m } from "motion/react";
import { Trophy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MotionScope } from "@/components/motion/scope";
import { HypeLeaderboard, mergeMine } from "@/components/hype-leaderboard";
import type { HypeBoard } from "@/lib/hype-queries";

const INITIALS_KEY = "gg_hype_initials";
const TROPHY_KEY = "gg_hype_trophy";

function readLocal(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocal(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private mode: nothing to remember.
  }
}

/**
 * The card you get once every open Hype Check question is answered. The achievement fanfare plays once; after that
 * it's a quiet "all caught up" card. Either way: the anonymous arcade leaderboard and a way to replay your answers.
 */
export function HypeDone({ onReplay, pending }: { onReplay: () => void; pending: Promise<unknown> }) {
  const [board, setBoard] = useState<HypeBoard | null>(null);
  const [letters, setLetters] = useState(["", "", ""]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [mine, setMine] = useState<string | null>(null);
  const [firstTime, setFirstTime] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  // Once you save initials, later board loads can't take them back off the screen.
  const mineRef = useRef<string | null>(null);

  useEffect(() => {
    const local = readLocal(INITIALS_KEY);
    if (local) {
      mineRef.current = local;
      setMine(local);
    }
    setFirstTime(!readLocal(TROPHY_KEY));
    writeLocal(TROPHY_KEY, new Date().toISOString().slice(0, 10));
  }, []);

  useEffect(() => {
    let live = true;
    const load = () =>
      fetch("/api/hype?board=1", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((body) => {
          if (!live || !body) return;
          const next = mergeMine(body as HypeBoard, mineRef.current);
          if (next.me.initials && !mineRef.current) {
            mineRef.current = next.me.initials;
            setMine(next.me.initials);
            writeLocal(INITIALS_KEY, next.me.initials);
          }
          setBoard(next);
        })
        .catch(() => undefined);
    // Wait for your last answer to save so it counts, then load. Once more a moment later in case it lagged.
    pending.then(load, load);
    const again = window.setTimeout(load, 2500);
    return () => {
      live = false;
      window.clearTimeout(again);
    };
  }, [pending]);

  const needsInitials = editing || mine == null;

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
    const before = mineRef.current;
    mineRef.current = initials;
    setMine(initials);
    setEditing(false);
    setSaving(true);
    setError(null);
    setBoard((prev) => (prev ? mergeMine(prev, initials) : prev));
    try {
      const response = await fetch("/api/hype", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ initials }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "That didn't save.");
      writeLocal(INITIALS_KEY, initials);
      setBoard(mergeMine(body as HypeBoard, initials));
    } catch (e) {
      mineRef.current = before;
      setMine(before);
      setEditing(true);
      setError(e instanceof Error && e.message ? e.message : "That didn't save.");
    } finally {
      setSaving(false);
    }
  }

  const answered = board?.me.answered ?? 0;

  return (
    <MotionScope>
      <m.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 240, damping: 24 }}
        className="mx-auto w-full max-w-xl rounded-2xl bg-[#14161b]/95 p-5 text-center ring-1 ring-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.55)] sm:p-7"
      >
        {firstTime ? (
          <>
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
          </>
        ) : (
          <h1 className="flex items-center justify-center gap-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            <Trophy className="size-6 text-[#5ee08a]" aria-hidden /> All Caught Up
          </h1>
        )}
        <p className="mt-2 text-sm leading-6 text-white/70">
          {answered ? `${answered} questions answered. ` : ""}That&apos;s every open question for now. New ones show up as
          more games get close to launch.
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
          <HypeLeaderboard board={board} />
          {mine && !editing ? (
            <button type="button" onClick={() => setEditing(true)} className="mt-2 text-[11px] text-white/50 hover:text-white">
              Playing as {mine} · change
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
