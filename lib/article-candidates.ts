import type { ArticlePurpose } from "@/lib/articles";

/** One highlight (event) as the candidate scorer sees it. */
export type CandidateInput = {
  id: string;
  type: string;
  status: string;
  headline: string;
  summary: string | null;
  impact: number | null;
  sourceCount: number;
  date: string | null;
  gameSlug: string | null;
  gameTitle: string | null;
  studioSlug: string | null;
  studioName: string | null;
};

export type ArticleCandidate = CandidateInput & {
  score: number;
  reasons: string[];
  purpose: ArticlePurpose;
  angle: string;
};

/** Scores at or above this get pitched. */
export const CANDIDATE_THRESHOLD = 45;

const TYPE_WEIGHT: Record<string, { points: number; purpose: ArticlePurpose; angle: string }> = {
  shutdown: { points: 45, purpose: "studio-call", angle: "Why did it fail, and did the track record call it?" },
  closure: { points: 45, purpose: "studio-call", angle: "Why did it fail, and did the track record call it?" },
  cancellation: { points: 35, purpose: "studio-call", angle: "What killed it, and what does it say about the studio?" },
  layoffs: { points: 30, purpose: "studio-call", angle: "Is this a trim or a warning sign for the studio's next game?" },
  acquisition: { points: 25, purpose: "reaction", angle: "Surprised or not? What the new owner's history says happens next." },
  sale: { points: 25, purpose: "reaction", angle: "Surprised or not? What the new owner's history says happens next." },
  restart: { points: 25, purpose: "studio-call", angle: "A restart resets the clock. Can this team finish the second time?" },
  restructure: { points: 20, purpose: "studio-call", angle: "Merger, reshuffle or slow wind-down? What the track record says." },
  departure: { points: 20, purpose: "studio-call", angle: "Does losing this lead change the game's odds?" },
  delay: { points: 20, purpose: "reaction", angle: "Good delay or bad delay? What the studio's past delays turned into." },
  controversy: { points: 25, purpose: "drama", angle: "Is the backlash fair? Fact-check the claims." },
  launch: { points: 10, purpose: "reaction", angle: "Did it land the way our score said it would?" },
};

const ROUTINE = new Set(["note", "review", "baseline"]);

const SIGNALS: { pattern: RegExp; points: number; reason: string; purpose?: ArticlePurpose; angle?: string }[] = [
  { pattern: /bankrupt|insolven|administration\b/, points: 25, reason: "bankruptcy" },
  { pattern: /\b(ceo|president|founder|director|studio head)\b/, points: 15, reason: "leadership" },
  { pattern: /lawsuit|sued|\bsues\b|court|legal action/, points: 20, reason: "legal fight", purpose: "drama", angle: "Who's right? Fact-check both sides." },
  { pattern: /backlash|boycott|review[- ]bomb|controvers|criticis|outrage|petition|refund/, points: 20, reason: "community backlash", purpose: "drama", angle: "Is the backlash fair? Fact-check the claims." },
  { pattern: /\bunion|strike|walkout/, points: 15, reason: "labor", purpose: "drama", angle: "What's actually happening inside the studio, sourced." },
  { pattern: /live[- ]service|battle pass|microtransaction|pay[- ]to[- ]win/, points: 10, reason: "monetization" },
  { pattern: /\bai\b|generative|machine learning/, points: 10, reason: "AI in games" },
];

function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / 86_400_000);
}

/** Should this highlight become an article? Null when it isn't worth pitching. */
export function scoreCandidate(event: CandidateInput, today: string): ArticleCandidate | null {
  if (ROUTINE.has(event.type)) return null;
  // Not out yet: a future launch is a calendar item, not a story.
  if (event.date && event.date.slice(0, 10) > today.slice(0, 10)) return null;
  const text = `${event.headline} ${event.summary ?? ""}`.toLowerCase();
  const base = TYPE_WEIGHT[event.type];
  let score = base?.points ?? 0;
  let purpose: ArticlePurpose = base?.purpose ?? "reaction";
  let angle = base?.angle ?? "Surprised or not, and why it matters for the game's odds.";
  const reasons: string[] = base ? [event.type] : [];
  // Relay headlines start unconfirmed. Still pitchable, but research has to confirm them first.
  if (event.status !== "confirmed") {
    score -= 10;
    reasons.push("unconfirmed");
  }

  for (const signal of SIGNALS) {
    if (!signal.pattern.test(text)) continue;
    score += signal.points;
    reasons.push(signal.reason);
    if (signal.purpose && score >= (base?.points ?? 0)) {
      purpose = signal.purpose;
      angle = signal.angle ?? angle;
    }
  }

  const impact = Math.abs(event.impact ?? 0);
  if (impact >= 10) {
    score += 25;
    reasons.push("big score swing");
  } else if (impact >= 5) {
    score += 15;
    reasons.push("score swing");
  }

  if (event.sourceCount >= 5) {
    score += 20;
    reasons.push("widely covered");
  } else if (event.sourceCount >= 3) {
    score += 10;
    reasons.push("multiple sources");
  }

  if (event.date) {
    const age = daysBetween(event.date, today);
    if (age >= 0 && age <= 14) {
      score += 10;
      reasons.push("fresh");
    } else if (age > 60) {
      score -= 20;
    }
  }

  if (score < CANDIDATE_THRESHOLD) return null;
  return { ...event, score, reasons, purpose, angle };
}

/** Best first. Skips highlights an article already covers or that were passed on. */
export function rankCandidates(events: CandidateInput[], today: string, skip: Set<string>, limit = 10): ArticleCandidate[] {
  return events
    .filter((event) => !skip.has(event.id))
    .map((event) => scoreCandidate(event, today))
    .filter((candidate): candidate is ArticleCandidate => candidate !== null)
    .sort((a, b) => b.score - a.score || (b.date ?? "").localeCompare(a.date ?? ""))
    .slice(0, limit);
}
