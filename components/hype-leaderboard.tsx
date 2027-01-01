"use client";

import type { HypeBoard } from "@/lib/hype-queries";

/**
 * Put your initials on the board as soon as you've chosen them, even if the server's copy hasn't caught up yet.
 */
export function mergeMine(board: HypeBoard, initials: string | null): HypeBoard {
  if (!initials) return board;
  const answered = board.me.answered;
  const top = board.top.some((row) => row.me)
    ? board.top.map((row) => (row.me ? { ...row, initials } : row))
    : board.me.initials
      ? board.top
      : [...board.top, { initials, answered, me: true }].sort((a, b) => b.answered - a.answered).slice(0, 10);
  return { top, me: { ...board.me, initials } };
}

/** The arcade high-score list: top 10 by questions answered, with your row lit up. */
export function HypeLeaderboard({ board, limit = 10 }: { board: HypeBoard | null; limit?: number }) {
  if (!board) return <p className="mt-3 text-xs text-white/60">Loading the board…</p>;
  const rows = board.top.slice(0, limit);
  const meShown = rows.some((row) => row.me);
  return (
    <ol className="mt-3 flex flex-col gap-1 text-sm">
      {rows.map((row, i) => (
        <li
          key={`${row.initials}-${i}`}
          className={`flex items-center justify-between rounded px-2 py-1 ${row.me ? "bg-[#5ee08a]/15 text-[#5ee08a]" : "text-white/80"}`}
        >
          <span className="w-8 text-left tabular-nums">{String(i + 1).padStart(2, "0")}</span>
          <span className="flex-1 text-left font-extrabold tracking-[0.3em]">
            {row.initials}
            {row.me ? <span className="ml-2 text-xs tracking-normal">YOU</span> : null}
          </span>
          <span className="tabular-nums">{row.answered}</span>
        </li>
      ))}
      {!meShown && board.me.initials && board.me.rank ? (
        <li className="mt-1 flex items-center justify-between rounded bg-[#5ee08a]/15 px-2 py-1 text-[#5ee08a]">
          <span className="w-8 text-left tabular-nums">{board.me.rank}</span>
          <span className="flex-1 text-left font-extrabold tracking-[0.3em]">
            {board.me.initials}
            <span className="ml-2 text-xs tracking-normal">YOU</span>
          </span>
          <span className="tabular-nums">{board.me.answered}</span>
        </li>
      ) : null}
      {rows.length === 0 ? <li className="text-white/60">Nobody on the board yet. You could be first.</li> : null}
    </ol>
  );
}
