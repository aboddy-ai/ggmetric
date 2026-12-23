/**
 * GGMetric scoring. One module, versioned by the weight documents in
 * WEIGHT_VERSIONS, which the seed writes into weight_versions.
 *
 * Flop Risk rounds with Math.round, matching the case-file scorer.
 * The spec writes `10 × Σ(w_i × s_i)` and does not name a rounding rule.
 * Rounding is what makes the case-file integers reproduce. It is not a
 * change to the weights.
 *
 * A missing signal that has a weight returns null. It is not treated as 0.
 * Public Sentiment is absent from the case files, so version 1 cannot
 * rescore them.
 */

export const SIGNAL_ORDER = [
  "veteran_exodus",
  "dev_turmoil",
  "publisher_interference",
  "franchise_drift",
  "messaging_over_story",
  "audience_stance",
  "team_genre_fit",
  "public_sentiment",
] as const;

export type SignalKey = (typeof SIGNAL_ORDER)[number];

export type Band = "Hit" | "Solid" | "Mixed" | "Flop";

export type SignalValues = Partial<Record<SignalKey, number>>;
export type SignalWeights = Partial<Record<SignalKey, number>>;

export const JUDGMENT_SIGNALS: ReadonlySet<SignalKey> = new Set([
  "franchise_drift",
  "messaging_over_story",
  "audience_stance",
]);

export const STUDIO_FLOP_SIGNALS: readonly SignalKey[] = [
  "veteran_exodus",
  "dev_turmoil",
  "publisher_interference",
  "audience_stance",
];

export type SuccessKey =
  | "critic_reception"
  | "owner_reviews"
  | "commercial_performance"
  | "player_retention"
  | "studio_aftermath";

export type SuccessComponents = Partial<Record<SuccessKey, number>>;

export const SUCCESS_WEIGHTS: Record<SuccessKey, number> = {
  critic_reception: 0.25,
  owner_reviews: 0.2,
  commercial_performance: 0.25,
  player_retention: 0.1,
  studio_aftermath: 0.2,
};

const CASE_FILE_SIGNALS: SignalWeights = {
  veteran_exodus: 0.2,
  dev_turmoil: 0.2,
  publisher_interference: 0.1,
  franchise_drift: 0.15,
  messaging_over_story: 0.15,
  audience_stance: 0.1,
  team_genre_fit: 0.1,
};

const VERSION_1_SIGNALS: SignalWeights = {
  veteran_exodus: 0.18,
  dev_turmoil: 0.18,
  publisher_interference: 0.1,
  franchise_drift: 0.13,
  messaging_over_story: 0.13,
  audience_stance: 0.09,
  team_genre_fit: 0.09,
  public_sentiment: 0.1,
};

export type WeightDocument = {
  title: string;
  signals: SignalWeights;
  signalOrder: SignalKey[];
  signalMeta: Partial<
    Record<SignalKey, { name: string; type: string; measures: string }>
  >;
  success: Record<SuccessKey, number>;
  successMeta: Record<SuccessKey, { name: string; measures: string }>;
  studio: { halfLifeYears: number; priorWeight: number; priorScore: number };
  studioFlopRisk: { signals: SignalKey[]; formula: null; gap: string };
  liveRisk: { alphaAtLaunch: number; alphaAtLock: number; lockDays: number };
  bands: Record<Band, [number, number]>;
  flopRiskBands: Record<Band, [number, number]>;
  legacyPredictionBands?: {
    "Safe Bet": [number, number];
    "Coin Flip": [number, number];
    "Flop Watch": [number, number];
    correctRule: string;
  };
  formulas: {
    flopRisk: string;
    successScore: string;
    liveRisk: string;
    studio: string;
    rounding: string;
  };
  successGap: string;
  guardrails: { name: string; rule: string }[];
};

const FORMULAS: WeightDocument["formulas"] = {
  flopRisk:
    "Flop Risk = 10 × Σ(w_i × s_i). Each s_i is from 0 to 10. The weights in the version sum to 1.",
  successScore:
    "Success Score = Σ(w_i × c_i). Each component is on a 0–100 scale. A missing component blocks the score.",
  liveRisk:
    "Live Risk(t) = (1 − α_t) × Flop Risk at launch + α_t × (100 − Success Score at t). α_t = 0.5 + 0.5 × (t / 180 days). t is clamped to 0–180.",
  studio:
    "Studio = (Σ w_i × S_i + k × 50) / (Σ w_i + k). w_i = 0.5 ^ (age_i / 5 years). k = 2.",
  rounding:
    "Flop Risk is rounded with Math.round (half away from zero for positive numbers), which is what the case-file scorer does. The spec does not name a rounding rule. Success Score, Live Risk, and Studio Success Score stay unrounded.",
};

/** Version 1.2: same formulas, with the 60-day lock window. */
const FORMULAS_60: WeightDocument["formulas"] = {
  ...FORMULAS,
  liveRisk:
    "Live Risk(t) = (1 − α_t) × Flop Risk at launch + α_t × (100 − Success Score at t). α_t = 0.5 + 0.5 × (t / 60 days). t is clamped to 0–60.",
};

/** Version 1.1: same formulas, with the 90-day lock window. */
const FORMULAS_90: WeightDocument["formulas"] = {
  ...FORMULAS,
  liveRisk:
    "Live Risk(t) = (1 − α_t) × Flop Risk at launch + α_t × (100 − Success Score at t). α_t = 0.5 + 0.5 × (t / 90 days). t is clamped to 0–90.",
};

const SUCCESS_META: WeightDocument["successMeta"] = {
  critic_reception: {
    name: "Critic reception",
    measures:
      "OpenCritic average. Metacritic is kept as a linked reference. The case files report Metacritic only.",
  },
  owner_reviews: {
    name: "Owner reviews",
    measures:
      "Steam owner reviews plus platform user scores, weighted by volume.",
  },
  commercial_performance: {
    name: "Commercial performance",
    measures:
      "Sales versus the publisher's stated target, otherwise versus the previous entry or comparable games.",
  },
  player_retention: {
    name: "Player retention",
    measures: "Concurrent players at 30 days and at the final grade as a share of the launch peak, averaged with launch size against the studio's earlier games.",
  },
  studio_aftermath: {
    name: "Studio aftermath",
    measures:
      "Sequel or DLC greenlit moves it up. Layoffs, cancelled DLC, leadership exits, and closure move it down.",
  },
};

const GUARDRAILS: WeightDocument["guardrails"] = [
  {
    name: "Named people",
    rule: "Claims about named people (departures, layoffs, firings) need an official statement or two independent outlets. Otherwise they stay Unconfirmed and do not move the score.",
  },
  {
    name: "Judgment cap",
    rule: "Franchise Drift, Messaging Over Story, and Audience Stance move at most 2 points out of 10 per update.",
  },
  {
    name: "Sentiment spikes",
    rule: "Review bombs and sudden hype are flagged. The spec says to discount them and does not give a discount factor, so the flag does not change the number.",
  },
  {
    name: "Big move",
    rule: "A Flop Risk change of more than 10 points in one update is a Big Move.",
  },
  {
    name: "Wording",
    rule: "Claims are written as reported, not as GGMetric's own assertion.",
  },
];

const SUCCESS_GAP =
  "The case files assigned outcome bands (Hit, Solid, Mixed, Flop, or Pending for E-Day). They did not score the five Success Score components on a 0–100 scale. Success Score and Live Risk are blank. The outcome band is the case file's grade, not a Success Score band.";

const STUDIO_FLOP_GAP =
  "Studio Flop Risk is described as the studio-level read of Veteran Exodus, Dev Turmoil, Publisher Interference, and Audience Stance. No weights are given for combining those four, and the case files did not enter a vector separate from each game. The number is left blank.";

function signalMeta(
  includeSentiment: boolean,
  pressureNote: boolean,
): WeightDocument["signalMeta"] {
  return {
    veteran_exodus: {
      name: "Veteran Exodus",
      type: "Objective",
      measures: includeSentiment
        ? "Share of the franchise's or studio's creative leads who are gone."
        : "How many of the creative leads who built the franchise or studio identity are gone.",
    },
    dev_turmoil: {
      name: "Dev Turmoil",
      type: "Objective",
      measures: includeSentiment
        ? "Restarts, scrapped versions, engine switches, genre pivots, delays, outsourcing churn."
        : "Restarts, scrapped versions, engine switches, genre pivots, or a rushed schedule.",
    },
    publisher_interference: {
      name: "Publisher Interference",
      type: "Mixed",
      measures: pressureNote
        ? "The case files call this Publisher Pressure: live-service mandates, forced dates, monetization demands from above. The 0–10 inputs are stored under Publisher Interference and are not rescaled."
        : "Mandate flips (live-service and back), forced dates, unrealistic targets. Ownership alone adds nothing.",
    },
    franchise_drift: {
      name: "Franchise Drift",
      type: "Judgment",
      measures: "How far tone, art style, mechanics, and lore move from what fans came for.",
    },
    messaging_over_story: {
      name: "Messaging Over Story",
      type: "Judgment",
      measures:
        "Writing and marketing that lead with talking points over character, plot, and setting.",
    },
    audience_stance: {
      name: "Audience Stance",
      type: "Judgment",
      measures: includeSentiment
        ? "What the studio, its leads, and official accounts publicly say about the core audience and criticism."
        : "How the studio and its leads talk about the core audience and handle criticism.",
    },
    team_genre_fit: {
      name: "Team-Genre Fit",
      type: "Objective",
      measures: includeSentiment
        ? "Whether the people building it have shipped this kind of game."
        : "Whether the people in charge have shipped this kind of game for this audience.",
    },
    ...(includeSentiment
      ? {
          public_sentiment: {
            name: "Public Sentiment",
            type: "Measured",
            measures:
              "Trailer reaction, Steam followers and wishlist trend, forum and social volume and tone, preorder rank.",
          },
        }
      : {}),
  };
}

export const WEIGHT_VERSIONS: {
  id: string;
  effectiveDate: string;
  note: string;
  weights: WeightDocument;
}[] = [
  {
    id: "case-file-draft",
    effectiveDate: "2026-10-01",
    note: "Weights and seven signals copied from the BioWare and Coalition case files. The case files call the third signal Publisher Pressure; it is stored as Publisher Interference with the same 0–10 inputs. The case files do not date this rubric. This row is ordered before version 1. Bands are Hit, Solid, Mixed, and Flop. Flop Risk integers are the case-file rounded totals. Public Sentiment is not in this version.",
    weights: {
      title: "Case file draft",
      signals: CASE_FILE_SIGNALS,
      signalOrder: SIGNAL_ORDER.filter((key) => key !== "public_sentiment"),
      signalMeta: signalMeta(false, true),
      success: SUCCESS_WEIGHTS,
      successMeta: SUCCESS_META,
      studio: { halfLifeYears: 5, priorWeight: 2, priorScore: 50 },
      studioFlopRisk: { signals: [...STUDIO_FLOP_SIGNALS], formula: null, gap: STUDIO_FLOP_GAP },
      liveRisk: { alphaAtLaunch: 0.5, alphaAtLock: 1, lockDays: 180 },
      bands: { Hit: [80, 100], Solid: [60, 79], Mixed: [40, 59], Flop: [0, 39] },
      flopRiskBands: { Hit: [0, 20], Solid: [21, 40], Mixed: [41, 60], Flop: [61, 100] },
      legacyPredictionBands: {
        "Safe Bet": [0, 30],
        "Coin Flip": [31, 55],
        "Flop Watch": [56, 100],
        correctRule:
          "In the case files, Safe Bet counted as correct for Hit or Solid, Coin Flip for Solid or Mixed, and Flop Watch for Mixed or Flop. That ledger rule is not the version-1 band match.",
      },
      formulas: FORMULAS,
      successGap: SUCCESS_GAP,
      guardrails: GUARDRAILS,
    },
  },
  {
    id: "v1",
    effectiveDate: "2026-10-22",
    note: "Version 1, captured with the product spec on October 22, 2026. Public Sentiment is the eighth signal. Publisher Pressure is renamed Publisher Interference. Bands are Hit, Solid, Mixed, and Flop for both Success Score and Flop Risk. BioWare and Coalition snapshots stay on the draft weights because those files did not score Public Sentiment. Later case files that entered Public Sentiment are scored on this version.",
    weights: {
      title: "Version 1",
      signals: VERSION_1_SIGNALS,
      signalOrder: [...SIGNAL_ORDER],
      signalMeta: signalMeta(true, false),
      success: SUCCESS_WEIGHTS,
      successMeta: SUCCESS_META,
      studio: { halfLifeYears: 5, priorWeight: 2, priorScore: 50 },
      studioFlopRisk: { signals: [...STUDIO_FLOP_SIGNALS], formula: null, gap: STUDIO_FLOP_GAP },
      liveRisk: { alphaAtLaunch: 0.5, alphaAtLock: 1, lockDays: 180 },
      bands: { Hit: [80, 100], Solid: [60, 79], Mixed: [40, 59], Flop: [0, 39] },
      flopRiskBands: { Hit: [0, 20], Solid: [21, 40], Mixed: [41, 60], Flop: [61, 100] },
      formulas: FORMULAS,
      successGap: SUCCESS_GAP,
      guardrails: GUARDRAILS,
    },
  },
  {
    id: "v1.1",
    effectiveDate: "2026-12-03",
    note: "Version 1.1. Signals, weights, and bands are unchanged from version 1. Games now lock and are graded 90 days after release instead of 180, so outcomes are called while people still care, and the Live Risk window is 90 days to match.",
    weights: {
      title: "Version 1.1",
      signals: VERSION_1_SIGNALS,
      signalOrder: [...SIGNAL_ORDER],
      signalMeta: signalMeta(true, false),
      success: SUCCESS_WEIGHTS,
      successMeta: SUCCESS_META,
      studio: { halfLifeYears: 5, priorWeight: 2, priorScore: 50 },
      studioFlopRisk: { signals: [...STUDIO_FLOP_SIGNALS], formula: null, gap: STUDIO_FLOP_GAP },
      liveRisk: { alphaAtLaunch: 0.5, alphaAtLock: 1, lockDays: 90 },
      bands: { Hit: [80, 100], Solid: [60, 79], Mixed: [40, 59], Flop: [0, 39] },
      flopRiskBands: { Hit: [0, 20], Solid: [21, 40], Mixed: [41, 60], Flop: [61, 100] },
      formulas: FORMULAS_90,
      successGap: SUCCESS_GAP,
      guardrails: GUARDRAILS,
    },
  },
  {
    id: "v1.2",
    effectiveDate: "2026-12-23",
    note: "Version 1.2. Signals, weights, and bands are unchanged. Games now get their final grade 60 days after release instead of 90, and the Live Risk window is 60 days to match. Our call follows the score until launch day, then it locks.",
    weights: {
      title: "Version 1.2",
      signals: VERSION_1_SIGNALS,
      signalOrder: [...SIGNAL_ORDER],
      signalMeta: signalMeta(true, false),
      success: SUCCESS_WEIGHTS,
      successMeta: SUCCESS_META,
      studio: { halfLifeYears: 5, priorWeight: 2, priorScore: 50 },
      studioFlopRisk: { signals: [...STUDIO_FLOP_SIGNALS], formula: null, gap: STUDIO_FLOP_GAP },
      liveRisk: { alphaAtLaunch: 0.5, alphaAtLock: 1, lockDays: 60 },
      bands: { Hit: [80, 100], Solid: [60, 79], Mixed: [40, 59], Flop: [0, 39] },
      flopRiskBands: { Hit: [0, 20], Solid: [21, 40], Mixed: [41, 60], Flop: [61, 100] },
      formulas: FORMULAS_60,
      successGap: SUCCESS_GAP,
      guardrails: GUARDRAILS,
    },
  },
];

/** The weight version new automatic scores are filed under. */
export const CURRENT_WEIGHT_VERSION = "v1.2";

/** Days after release when a game is graded and locked (version 1.2; it was 90 under version 1.1). */
export const LOCK_AFTER_DAYS = 60;
/** Games still open on this day or later get the 60-day grade. Games already past day 90 kept their 90-day grade. */
export const GRADE_60_FROM = "2026-12-23";
/** The lock window under version 1.1, for games graded before GRADE_60_FROM. */
export const OLD_LOCK_AFTER_DAYS = 90;

export const CASE_FILE_WEIGHTS = CASE_FILE_SIGNALS;
export const VERSION_1_WEIGHTS = VERSION_1_SIGNALS;

/**
 * BioWare and Coalition did not score Public Sentiment, so they stay on the
 * seven-signal draft. Later case files entered Public Sentiment and use version 1.
 */
export function caseFileWeightsFor(values: SignalValues): {
  weights: SignalWeights;
  versionId: "case-file-draft" | "v1";
} {
  if (values.public_sentiment == null) {
    return { weights: CASE_FILE_WEIGHTS, versionId: "case-file-draft" };
  }
  return { weights: VERSION_1_WEIGHTS, versionId: "v1" };
}

function thousandths(weight: number): number {
  return Math.round(weight * 1000);
}

/** Integer-thousandth Flop Risk. Returns null when a weighted signal is missing. */
export function flopRisk(values: SignalValues, weights: SignalWeights): number | null {
  const entries = Object.entries(weights) as [SignalKey, number][];
  if (entries.length === 0) return null;
  let acc = 0;
  let weightSum = 0;
  for (const [signal, weight] of entries) {
    const units = thousandths(weight);
    const value = values[signal];
    if (value === undefined || value === null || Number.isNaN(value)) return null;
    if (value < 0 || value > 10) {
      throw new RangeError(`${signal} must be from 0 to 10`);
    }
    acc += value * units;
    weightSum += units;
  }
  if (weightSum !== 1000) {
    throw new Error(`weights must sum to 1 (got ${weightSum}/1000)`);
  }
  return Math.round(acc / 100);
}

export function successScore(
  components: SuccessComponents,
  weights: Record<SuccessKey, number> = SUCCESS_WEIGHTS,
): number | null {
  let acc = 0;
  let weightSum = 0;
  for (const [key, weight] of Object.entries(weights) as [SuccessKey, number][]) {
    const value = components[key];
    if (value === undefined || value === null || Number.isNaN(value)) return null;
    if (value < 0 || value > 100) {
      throw new RangeError(`${key} must be from 0 to 100`);
    }
    const units = thousandths(weight);
    acc += value * units;
    weightSum += units;
  }
  if (weightSum !== 1000) {
    throw new Error(`success weights must sum to 1 (got ${weightSum}/1000)`);
  }
  return acc / 1000;
}

/**
 * Live Risk blend. t is clamped to the lock window.
 * At t = 0, alpha is 0.5, so this is not equal to Flop Risk.
 * The launch snapshot is the official prediction; Live Risk needs a Success Score.
 */
export function liveRisk(
  flopRiskLaunch: number,
  successScoreAtT: number,
  tDays: number,
  lockDays = LOCK_AFTER_DAYS,
): number {
  const t = Math.min(lockDays, Math.max(0, tDays));
  const alpha = 0.5 + 0.5 * (t / lockDays);
  return (1 - alpha) * flopRiskLaunch + alpha * (100 - successScoreAtT);
}

export function studioSuccessScore(
  games: { successScore: number; ageYears: number }[],
  priorWeight = 2,
  priorScore = 50,
  halfLifeYears = 5,
): number {
  let weighted = 0;
  let weightSum = 0;
  for (const game of games) {
    const w = 0.5 ** (game.ageYears / halfLifeYears);
    weighted += w * game.successScore;
    weightSum += w;
  }
  return (weighted + priorWeight * priorScore) / (weightSum + priorWeight);
}

export function isLowSample(lockedGameCount: number): boolean {
  return lockedGameCount < 3;
}

export function bandFromSuccess(score: number): Band {
  if (score >= 80) return "Hit";
  if (score >= 60) return "Solid";
  if (score >= 40) return "Mixed";
  return "Flop";
}

/** Predicted band from Flop Risk, via 100 − Flop Risk and the Success Score bands. */
export function bandFromFlopRisk(risk: number): Band {
  return bandFromSuccess(100 - risk);
}

/** Case-file ledger bands. Not used on game or studio pages. */
export function legacyCaseFileBand(risk: number): "Safe Bet" | "Coin Flip" | "Flop Watch" {
  if (risk <= 30) return "Safe Bet";
  if (risk <= 55) return "Coin Flip";
  return "Flop Watch";
}

/** Case-file ledger: Safe Bet is correct for Hit or Solid, Coin Flip for Solid or Mixed, Flop Watch for Mixed or Flop. */
export function caseFileCall(
  flopRisk: number,
  outcome: string,
): "Correct" | "Miss" {
  const prediction = legacyCaseFileBand(flopRisk);
  const correct =
    prediction === "Safe Bet"
      ? outcome === "Hit" || outcome === "Solid"
      : prediction === "Coin Flip"
        ? outcome === "Solid" || outcome === "Mixed"
        : outcome === "Mixed" || outcome === "Flop";
  return correct ? "Correct" : "Miss";
}

export function clampSignal(value: number): number {
  return Math.min(10, Math.max(0, value));
}

/** Judgment signals move at most `cap` points per update. Objective signals are not capped. */
export function capSignalUpdate(
  signal: SignalKey,
  previous: number,
  proposed: number,
  cap = 2,
): number {
  const next = clampSignal(proposed);
  if (!JUDGMENT_SIGNALS.has(signal)) return next;
  const delta = next - previous;
  if (Math.abs(delta) <= cap) return clampSignal(next);
  return clampSignal(previous + Math.sign(delta) * cap);
}
