import type { Band } from "./scoring";

/**
 * Hype Check: one-tap questions people already type into Google ("will fable be good"), each on its own page, that
 * flip to the crowd's answer and lead into the next question. Aaron's plan, Dec 30 2026. Rules:
 * - Only questions you can answer without playing the game. Anything that needs a playthrough goes to the game page.
 * - "Will it be good?" writes to the same crowd votes as Your Call on the game page, so the counts always match.
 * - Every number shown is real: no seeded votes. Until 5 people answer, the page says so and shows our call and
 *   what gamers are already saying elsewhere instead.
 */
export type HypeKind = "good" | "delay" | "broken" | "price";

export const HYPE_KINDS: HypeKind[] = ["good", "price", "delay", "broken"];

export type HypeAnswer = {
  key: string;
  label: string;
  /** Hex, for the buttons and the share card. */
  color: string;
  /** "Will it be good?" answers map onto our bands so they count in Your Call. */
  band?: Band;
};

const GREEN = "#5ee08a";
const LIME = "#b6e34a";
const YELLOW = "#f5c451";
const RED = "#ff6b6b";

/** Answers always run best to worst: green first, then lime, yellow, red. */
export const HYPE_ANSWERS: Record<HypeKind, HypeAnswer[]> = {
  good: [
    { key: "Hit", label: "Day One, No Question", color: GREEN, band: "Hit" },
    { key: "Solid", label: "Probably Worth It", color: LIME, band: "Solid" },
    { key: "Mixed", label: "Wait for Reviews", color: YELLOW, band: "Mixed" },
    { key: "Flop", label: "Hard Pass", color: RED, band: "Flop" },
  ],
  price: [
    { key: "full", label: "Full Price, Easy", color: GREEN },
    { key: "sale", label: "Wait for a Sale", color: LIME },
    { key: "sub", label: "Game Pass or Nothing", color: YELLOW },
    { key: "never", label: "Not Even Free", color: RED },
  ],
  delay: [
    { key: "no", label: "It's Locked In", color: GREEN },
    { key: "maybe", label: "Maybe", color: YELLOW },
    { key: "yes", label: "Bet On It", color: RED },
  ],
  broken: [
    { key: "smooth", label: "Smooth Launch", color: GREEN },
    { key: "bugs", label: "A Few Bugs", color: YELLOW },
    { key: "broken", label: "Patch City", color: RED },
  ],
};

/** The subscription answer names the service the game is likely on. */
export function priceAnswers(platforms: string[]): HypeAnswer[] {
  const xbox = platforms.some((p) => /xbox|pc/i.test(p));
  const ps = platforms.some((p) => /^ps|playstation/i.test(p));
  const sub = xbox ? "Game Pass or Nothing" : ps ? "PS Plus or Nothing" : "Only on a Sub";
  return HYPE_ANSWERS.price.map((a) => (a.key === "sub" ? { ...a, label: sub } : a));
}

const PATTERNS: { kind: HypeKind; re: RegExp; make: (slug: string) => string }[] = [
  { kind: "good", re: /^will-(.+)-be-good$/, make: (s) => `will-${s}-be-good` },
  { kind: "delay", re: /^will-(.+)-get-delayed$/, make: (s) => `will-${s}-get-delayed` },
  { kind: "broken", re: /^will-(.+)-launch-broken$/, make: (s) => `will-${s}-launch-broken` },
  { kind: "price", re: /^is-(.+)-worth-full-price$/, make: (s) => `is-${s}-worth-full-price` },
];

export function hypeSlug(kind: HypeKind, gameSlug: string): string {
  return PATTERNS.find((p) => p.kind === kind)!.make(gameSlug);
}

export function hypePath(kind: HypeKind, gameSlug: string): string {
  return `/hype-check/${hypeSlug(kind, gameSlug)}`;
}

export function parseHypeSlug(slug: string): { kind: HypeKind; gameSlug: string } | null {
  for (const p of PATTERNS) {
    const m = slug.match(p.re);
    if (m && m[1]) return { kind: p.kind, gameSlug: m[1] };
  }
  return null;
}

/** Where a game is in its life, for which questions are open and how they're worded. */
export type HypeStage = "upcoming" | "out" | "graded";

export function hypeStage(input: { releaseDate: string | null; graded: boolean }, today: string): HypeStage {
  if (input.graded) return "graded";
  if (input.releaseDate && input.releaseDate.slice(0, 10) <= today) return "out";
  return "upcoming";
}

/** Questions that can still take answers. Delay, broken launch and price are pre-launch questions. */
export function openKinds(stage: HypeStage): HypeKind[] {
  if (stage === "upcoming") return HYPE_KINDS;
  if (stage === "out") return ["good"];
  return [];
}

/** The page's question, in headline case. After launch "Will it be good?" becomes "Is it worth it?". */
export function hypeQuestion(kind: HypeKind, title: string, stage: HypeStage = "upcoming"): string {
  if (kind === "good") {
    if (stage === "graded") return `Was ${title} Good?`;
    if (stage === "out") return `Is ${title} Worth It?`;
    return `Will ${title} Be Good?`;
  }
  if (kind === "delay") return `Will ${title} Get Delayed?`;
  if (kind === "broken") return `Will ${title} Launch Broken?`;
  return `Is ${title} Worth Full Price?`;
}

export const QUESTION_LABEL: Record<HypeKind, string> = {
  good: "Will it be good?",
  price: "Worth full price?",
  delay: "Will it slip?",
  broken: "Launch broken?",
};

/** Our answer to "Will it be good?", in the page's own words. */
export function ourGoodAnswer(band: string | null, flopRisk: number | null): string | null {
  const answer = HYPE_ANSWERS.good.find((a) => a.band === band);
  if (!answer) return null;
  const risk = flopRisk == null ? "" : ` Flop Risk ${flopRisk}/100, lower is safer.`;
  return `We say: ${answer.label}.${risk}`;
}

/** Fewest answers before the crowd's split is shown. Same bar as Your Call. */
export const MIN_ANSWERS = 5;

export type HypeTally = { counts: Record<string, number>; total: number };

export function percentages(tally: HypeTally, answers: HypeAnswer[]): { key: string; pct: number }[] {
  return answers.map((a) => ({
    key: a.key,
    pct: tally.total ? Math.round(((tally.counts[a.key] ?? 0) / tally.total) * 100) : 0,
  }));
}

/** The answer most people picked, or null below the bar. Ties go to the earlier (listed) answer. */
export function leadingAnswer(tally: HypeTally, answers: HypeAnswer[]): HypeAnswer | null {
  if (tally.total < MIN_ANSWERS) return null;
  let best: HypeAnswer | null = null;
  for (const a of answers) if (!best || (tally.counts[a.key] ?? 0) > (tally.counts[best.key] ?? 0)) best = a;
  return best;
}

/** What the share button posts: your answer, how many agree, and the question back to whoever reads it. */
export function shareText(question: string, answer: HypeAnswer, tally: HypeTally): string {
  const agree = tally.total >= MIN_ANSWERS ? ` ${Math.round(((tally.counts[answer.key] ?? 0) / tally.total) * 100)}% of gamers agree.` : "";
  return `${question} I said ${answer.label}.${agree} What's your call?`;
}

export type HypeCandidate = { slug: string; kinds: HypeKind[] };

/**
 * The next card. Half the time another question on the same game (in a fixed order), else a "Will it be good?" on a
 * different hyped game. Never one already seen this visit. `roll` is 0-1 (Math.random in the browser path).
 */
export function nextHype(
  from: { kind: HypeKind; gameSlug: string },
  candidates: HypeCandidate[],
  seen: Set<string>,
  roll: number,
): string | null {
  const fresh = (kind: HypeKind, slug: string) => !seen.has(hypeSlug(kind, slug)) && hypeSlug(kind, slug) !== hypeSlug(from.kind, from.gameSlug);
  const same = candidates.find((c) => c.slug === from.gameSlug);
  const sameNext = same?.kinds.find((k) => fresh(k, same.slug)) ?? null;
  const others = candidates.filter((c) => c.slug !== from.gameSlug);
  const otherPicks = others
    .map((c) => ({ c, kind: c.kinds.find((k) => fresh(k, c.slug)) }))
    .filter((x): x is { c: HypeCandidate; kind: HypeKind } => x.kind != null);
  const other = otherPicks.length ? otherPicks[Math.floor(roll * 997) % otherPicks.length] : null;
  if (sameNext && (roll < 0.5 || !other)) return hypeSlug(sameNext, same!.slug);
  if (other) return hypeSlug(other.kind, other.c.slug);
  return sameNext ? hypeSlug(sameNext, same!.slug) : null;
}

/** A shuffled order of the hyped games, fixed for one visit (same seed, same order). */
export function hypeGameOrder(candidates: HypeCandidate[], seed: number): string[] {
  let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const slugs = candidates.filter((c) => c.kinds.length > 0).map((c) => c.slug);
  for (let i = slugs.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [slugs[i], slugs[j]] = [slugs[j], slugs[i]];
  }
  return slugs;
}

/**
 * The next question in the Hype Check loop. Finish the current game's questions in their fixed order first, then move
 * to the next game in this visit's shuffled order and start at its first question you haven't done. Questions in
 * `skip` (answered, or passed over this visit) are never dealt. Null when nothing is left.
 */
export function nextQuestion(
  from: { kind: HypeKind; gameSlug: string } | null,
  candidates: HypeCandidate[],
  order: string[],
  skip: Set<string>,
): string | null {
  const byGame = new Map(candidates.map((c) => [c.slug, c]));
  const open = (kind: HypeKind, slug: string) => !skip.has(hypeSlug(kind, slug));
  const current = from ? byGame.get(from.gameSlug) : undefined;
  if (current && from) {
    const rest = current.kinds.slice(current.kinds.indexOf(from.kind) + 1);
    const kind = rest.find((k) => open(k, current.slug));
    if (kind) return hypeSlug(kind, current.slug);
  }
  const start = from ? order.indexOf(from.gameSlug) : -1;
  for (let n = 1; n <= order.length; n++) {
    const game = byGame.get(order[(start + n + order.length) % order.length]);
    if (!game) continue;
    const kind = game.kinds.find((k) => open(k, game.slug) && !(from && game.slug === from.gameSlug && k === from.kind));
    if (kind) return hypeSlug(kind, game.slug);
  }
  return null;
}

/** Three-letter arcade initials: letters and digits only. */
export function cleanInitials(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const value = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return value.length === 3 ? value : null;
}
