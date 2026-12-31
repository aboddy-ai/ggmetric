"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { m } from "motion/react";
import { Check, Link2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MotionScope } from "@/components/motion/scope";
import { ShareGlyph, shareLink, type ShareNetwork } from "@/components/share-bar";
import {
  type HypeAnswer,
  type HypeCandidate,
  type HypeKind,
  hypeGameOrder,
  hypeSlug,
  MIN_ANSWERS,
  nextQuestion,
  shareText,
} from "@/lib/hype-check";
import { HypeDone } from "@/components/hype-done";

type State = { open: boolean; counts: Record<string, number>; total: number; mine: string | null; answered?: string[] };

const SEEN_KEY = "gg_hype_seen";
const ORDER_KEY = "gg_hype_order";
const REPLAY_KEY = "gg_hype_replay";
// Questions answered on this device. The server list can lag a fast run of answers (a save still in flight when the
// next card loads), so this keeps an answer from being dealt again.
const ANSWERED_KEY = "gg_hype_answered";

function readAnswered(): string[] {
  try {
    return JSON.parse(localStorage.getItem(ANSWERED_KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}

function rememberAnswered(slug: string) {
  try {
    const list = readAnswered().filter((s) => s !== slug);
    list.push(slug);
    localStorage.setItem(ANSWERED_KEY, JSON.stringify(list.slice(-500)));
  } catch {
    // Private mode: the server list still covers it once saves land.
  }
}

/** One shuffle seed per visit: games come in a random order, but the same order while you keep going. */
function visitSeed(): number {
  try {
    const saved = Number(sessionStorage.getItem(ORDER_KEY));
    if (saved) return saved;
    const seed = Math.floor(Math.random() * 1e9) + 1;
    sessionStorage.setItem(ORDER_KEY, String(seed));
    return seed;
  } catch {
    return 1;
  }
}

function replaying(): boolean {
  try {
    return sessionStorage.getItem(REPLAY_KEY) === "1";
  } catch {
    return false;
  }
}

function setReplaying(on: boolean) {
  try {
    if (on) sessionStorage.setItem(REPLAY_KEY, "1");
    else sessionStorage.removeItem(REPLAY_KEY);
  } catch {
    // Private mode: replay just ends sooner.
  }
}
const NETWORKS: ShareNetwork[] = ["x", "facebook", "reddit", "bluesky"];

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
    sessionStorage.setItem(SEEN_KEY, JSON.stringify(seen.slice(-200)));
  } catch {
    // Private mode: the loop just may repeat a card.
  }
}

/**
 * One Hype Check card: the game's box, the question, four answers. Tap one and the card flips over to the crowd's
 * split; Next Question throws the card off to the side and deals the next one (its own page). The next card is
 * picked in the browser from the list the page hands over, so it never waits on a request.
 */
export function HypeCard({
  q,
  kind,
  gameSlug,
  question,
  title,
  subline,
  cover,
  answers,
  candidates,
  breakdownHref,
}: {
  q: string;
  kind: HypeKind;
  gameSlug: string;
  question: string;
  title: string;
  subline: string;
  cover: string | null;
  answers: HypeAnswer[];
  candidates: HypeCandidate[];
  breakdownHref: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState<State | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [copied, setCopied] = useState(false);
  // "Skip, see results": flip to the crowd's answers without casting a vote.
  const [peeked, setPeeked] = useState(false);
  const [done, setDone] = useState(false);
  // Questions you've answered (from the server, plus anything answered on this page).
  const answeredRef = useRef<Set<string>>(new Set());
  // The last answer's save. The trophy card waits for it so the leaderboard counts that answer.
  const saveRef = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    for (const slug of readAnswered()) answeredRef.current.add(slug);
  }, []);
  const startPath = useRef(pathname);
  // Set once you tap: a slow first tally must not land on top of your answer.
  const touched = useRef(false);

  useEffect(() => {
    let live = true;
    fetch(`/api/hype?q=${encodeURIComponent(q)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => {
        if (!live || !body) return;
        for (const slug of (body as State).answered ?? []) answeredRef.current.add(slug);
        if (!touched.current) setState(body as State);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [q]);

  async function answer(key: string) {
    // Flip right away with your answer counted; the server's numbers replace these when they land.
    touched.current = true;
    const prev = state;
    const counts = { ...(prev?.counts ?? {}) };
    let total = prev?.total ?? 0;
    if (prev?.mine) counts[prev.mine] = Math.max(0, (counts[prev.mine] ?? 1) - 1);
    else total += 1;
    counts[key] = (counts[key] ?? 0) + 1;
    setState({ open: true, counts, total, mine: key });
    answeredRef.current.add(q);
    rememberAnswered(q);
    setBusy(key);
    setError(null);
    markSeen(q);
    try {
      const request = fetch("/api/hype", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ q, answer: key }),
      });
      saveRef.current = request.catch(() => undefined);
      const response = await request;
      const body = await response.json();
      if (!response.ok) {
        setState(prev ? { ...prev } : { open: true, counts: {}, total: 0, mine: null });
        setError(body.error ?? "That didn't save. Try again.");
      } else setState({ ...(body as State), mine: (body as State).mine ?? key });
    } catch {
      setState(prev ? { ...prev } : { open: true, counts: {}, total: 0, mine: null });
      setError("That didn't save. Try again.");
    } finally {
      setBusy(null);
    }
  }

  function go(slug: string) {
    const href = `/hype-check/${slug}`;
    setLeaving(true);
    // Let the card fly off, then deal the next one. If the app router stalls, fall back to a plain page load.
    window.setTimeout(() => router.push(href), 220);
    window.setTimeout(() => {
      if (window.location.pathname === startPath.current) window.location.assign(href);
    }, 2500);
  }

  /**
   * Unanswered questions first: the rest of this game's questions, then the next game in this visit's order.
   * Skipped ones wait until the unanswered ones run out. When everything is answered, the trophy card shows,
   * and Replay walks back through your answers the same way.
   */
  function next() {
    if (leaving) return;
    markSeen(q);
    const order = hypeGameOrder(candidates, visitSeed());
    const from = { kind, gameSlug };
    const answered = new Set([...answeredRef.current, ...readAnswered(), q]);
    const slug =
      nextQuestion(from, candidates, order, new Set([...answered, ...readSeen()])) ??
      nextQuestion(from, candidates, order, answered);
    if (slug) return go(slug);
    if (replaying()) {
      const again = nextQuestion(from, candidates, order, new Set([q]));
      if (again) return go(again);
    }
    setDone(true);
  }

  function replay() {
    setReplaying(true);
    try {
      sessionStorage.removeItem(SEEN_KEY);
    } catch {
      // Ignore.
    }
    const order = hypeGameOrder(candidates, visitSeed());
    const first = candidates.find((c) => c.slug === order[0]);
    if (first && first.kinds[0]) go(hypeSlug(first.kinds[0], first.slug));
  }

  const shareUrl = () => `${window.location.origin}/hype-check/${q}`;
  const myAnswer = answers.find((a) => a.key === state?.mine) ?? null;
  const message = () => (myAnswer && state ? shareText(question, myAnswer, state) : question);

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${message()} ${shareUrl()}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Copy this link", shareUrl());
    }
  }

  const answered = peeked || (state != null && (state.mine != null || !state.open));

  const enough = (state?.total ?? 0) >= MIN_ANSWERS;

  const face = "col-start-1 row-start-1 rounded-2xl bg-[#14161b]/95 p-4 ring-1 ring-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.55)] [backface-visibility:hidden] [-webkit-backface-visibility:hidden] sm:p-7";
  const coverImg = (size: string) =>
    cover ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={cover}
        alt={`${title} cover`}
        className={`${size} rounded-lg object-cover shadow-[0_18px_40px_rgba(0,0,0,0.6)] ring-1 ring-white/15`}
        style={{ aspectRatio: "3 / 4" }}
      />
    ) : null;

  if (done) return <HypeDone onReplay={replay} pending={saveRef.current} />;

  return (
    <MotionScope>
      <m.div
        initial={{ opacity: 0, x: 60, rotate: 3 }}
        animate={leaving ? { opacity: 0, x: -160, rotate: -10 } : { opacity: 1, x: 0, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        className="mx-auto w-full max-w-xl [perspective:1400px]"
      >
        <m.div
          animate={{ rotateY: answered ? 180 : 0 }}
          transition={{ duration: 0.55, ease: [0.3, 0.9, 0.3, 1] }}
          className="relative grid [transform-style:preserve-3d]"
        >
          {/* Front: the question. */}
          <div className={`${face} !pt-3 sm:!pt-4 [transform:translateZ(1px)]`} aria-hidden={answered}>
            <div className="flex flex-col items-center text-center">
              {cover ? (
                <div className="relative">
                  {coverImg("w-40 sm:w-52")}
                  {/* Darken the bottom of the art so the question can sit over it. */}
                  <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 rounded-b-lg bg-gradient-to-t from-[#14161b] via-[#14161b]/70 to-transparent" />
                </div>
              ) : null}
              {/* The question overlaps the bottom of the box art. */}
              <div className={`relative z-10 w-full px-2 ${cover ? "-mt-12 sm:-mt-14" : ""}`}>
                <h1 className="text-xl leading-tight font-extrabold tracking-tight text-white text-balance [text-shadow:0_2px_14px_rgba(0,0,0,0.95)] sm:text-3xl">{question}</h1>
                <p className="mt-1 text-sm text-white/70 [text-shadow:0_1px_8px_rgba(0,0,0,0.9)]">{subline}</p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-4">
              {answers.map((a) => (
                <m.button
                  key={a.key}
                  type="button"
                  disabled={busy != null || answered}
                  onClick={() => answer(a.key)}
                  whileTap={{ scale: 0.95 }}
                  className="min-h-12 rounded-xl px-3 py-2 sm:min-h-16 sm:py-3 text-center text-base leading-tight font-extrabold transition hover:-translate-y-0.5 disabled:opacity-60 sm:text-lg"
                  style={{ color: a.color, background: `${a.color}14`, boxShadow: `inset 0 0 0 1.5px ${a.color}66` }}
                >
                  {busy === a.key ? "Saving…" : a.label}
                </m.button>
              ))}
            </div>
            <button
              type="button"
              disabled={busy != null || answered}
              onClick={() => setPeeked(true)}
              className="mt-3 block w-full text-center text-sm font-semibold text-white/55 underline-offset-4 hover:text-white hover:underline disabled:opacity-60"
            >
              Skip, see results
            </button>
            {error ? <p className="mt-3 text-center text-sm text-[var(--flop)]">{error}</p> : null}
          </div>

          {/* Back: what everyone said. */}
          <div className={`${face} [transform:rotateY(180deg)_translateZ(1px)]`} aria-hidden={!answered}>
            {state ? (
              <div className="flex h-full flex-col">
                <div className="flex items-center gap-4">
                  {coverImg("w-10 shrink-0 sm:w-20")}
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] tracking-[0.22em] text-[#5ee08a] uppercase">
                      {state.open ? "What gamers said" : "Final answers"}
                    </p>
                    <p className="mt-1 text-lg leading-tight font-extrabold text-white">{question}</p>
                  </div>
                </div>
                <div className="flex flex-1 flex-col justify-center">
                {myAnswer ? (
                  <p className="mt-3 text-center text-base text-white/85 sm:mt-5">
                    You said{" "}
                    <span className="font-extrabold" style={{ color: myAnswer.color }}>
                      {myAnswer.label}
                    </span>
                  </p>
                ) : (
                  <p className="mt-5 text-center text-sm text-white/65">You skipped this one. Here&apos;s how everyone else answered.</p>
                )}
                {enough ? (
                  <ul className="mt-3 flex flex-col gap-2 sm:mt-4 sm:gap-3">
                    {answers.map((a) => {
                      const pct = Math.round(((state.counts[a.key] ?? 0) / state.total) * 100);
                      return (
                        <li key={a.key}>
                          <div className="flex items-baseline justify-between text-sm">
                            <span className="font-bold" style={{ color: a.color }}>
                              {a.label}
                              {state.mine === a.key ? <span className="ml-1.5 text-xs text-white/60">(you)</span> : null}
                            </span>
                            <span className="font-extrabold tabular-nums text-white">{pct}%</span>
                          </div>
                          <span className="mt-1 block h-2.5 overflow-hidden rounded-full bg-white/10">
                            <m.span
                              className="block h-full origin-left rounded-full"
                              style={{ width: `${Math.max(2, pct)}%`, background: a.color }}
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: answered ? 1 : 0 }}
                              transition={{ delay: 0.45, duration: 0.6, ease: "easeOut" }}
                            />
                          </span>
                        </li>
                      );
                    })}
                    <li className="text-center text-xs text-white/50">
                      {state.total} {state.total === 1 ? "answer" : "answers"}, all from real visitors.
                    </li>
                  </ul>
                ) : (
                  <div className="mt-4 rounded-xl bg-white/[0.06] px-4 py-4 text-center">
                    <p className="text-3xl font-extrabold text-white tabular-nums">
                      {state.total}
                      <span className="text-white/40">/{MIN_ANSWERS}</span>
                    </p>
                    <p className="mt-1 text-sm text-white/75">
                      {myAnswer
                        ? `You're one of the first ${MIN_ANSWERS}. The crowd's split shows once ${MIN_ANSWERS} people answer. Send it to someone and get it there.`
                        : `The crowd's split shows once ${MIN_ANSWERS} people answer. Yours would count toward it.`}
                    </p>
                  </div>
                )}
                </div>
                {state.open ? (
                  <button
                    type="button"
                    onClick={() => {
                      setPeeked(false);
                      setState({ ...state, mine: null });
                    }}
                    className="mt-auto self-center pt-4 text-xs font-semibold text-white/55 hover:text-white"
                  >
                    {myAnswer ? "Change my answer" : "Answer it after all"}
                  </button>
                ) : null}
              </div>
            ) : (
              <p className="py-10 text-center text-sm text-white/60">Loading the results…</p>
            )}
          </div>
        </m.div>

        {answered ? (
          <m.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.3 }}
            className="mt-3 flex scroll-mb-3 flex-col gap-2.5 sm:mt-4"
          >
            <button
              type="button"
              onClick={next}
              className="min-h-12 rounded-xl bg-[#5ee08a] px-4 py-2.5 text-lg sm:min-h-14 sm:py-3 font-extrabold text-black transition hover:bg-[#7ff0a6]"
            >
              {leaving ? "Dealing the next one…" : "Next Question →"}
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={copy}
                className="flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-white/[0.06] px-3 py-2.5 whitespace-nowrap sm:min-h-14 sm:px-4 sm:py-3 text-sm sm:text-base font-extrabold text-white ring-1 ring-white/20 transition hover:bg-white/10"
              >
                {copied ? <Check className="size-5 text-[#5ee08a]" aria-hidden /> : <Link2 className="size-5" aria-hidden />}
                {copied ? "Copied!" : myAnswer ? "Copy My Answer" : "Copy Link"}
              </button>
              {NETWORKS.map((network) => (
                <a
                  key={network}
                  href={shareLink(network, shareUrl(), message())}
                  target="_blank"
                  rel="noopener"
                  aria-label={`Share on ${network === "x" ? "X" : network[0].toUpperCase() + network.slice(1)}`}
                  className={`${network === "bluesky" ? "hidden sm:grid" : "grid"} min-h-12 w-12 shrink-0 sm:min-h-14 place-items-center rounded-xl bg-white/[0.06] text-white/80 ring-1 ring-white/20 transition hover:bg-[#5ee08a]/15 hover:text-[#5ee08a] sm:w-14 [&_svg]:size-5`}
                >
                  <ShareGlyph network={network} />
                </a>
              ))}
            </div>
            <Link href={breakdownHref} className="mt-1 text-center text-sm font-semibold text-white/60 hover:text-white">
              See the full breakdown →
            </Link>
          </m.div>
        ) : null}
      </m.div>
    </MotionScope>
  );
}
