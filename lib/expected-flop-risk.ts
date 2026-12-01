import { EXTRA_EXPECTED_FLOP_RISK } from "../db/studio-cases";

/** Case-file Flop Risk integers, locked by hand from the case-file formula. */
export const EXPECTED_CASE_FILE_FLOP_RISK: Record<string, number> = {
  "baldurs-gate": 11,
  "baldurs-gate-ii": 3,
  "knights-of-the-old-republic": 12,
  "jade-empire": 14,
  "mass-effect": 15,
  "dragon-age-origins": 17,
  "mass-effect-2": 13,
  "dragon-age-ii": 49,
  "mass-effect-3": 35,
  "dragon-age-inquisition": 34,
  "mass-effect-andromeda": 61,
  anthem: 58,
  "dragon-age-the-veilguard": 82,
  "gears-of-war-ultimate-edition": 16,
  "gears-of-war-4": 29,
  "gears-5": 39,
  "gears-tactics": 34,
  "gears-of-war-reloaded": 35,
  "gears-of-war-e-day": 43,
  ...EXTRA_EXPECTED_FLOP_RISK,
};

/**
 * What version 1 would publish if the missing Public Sentiment input were
 * forced to 0. These are not site scores. They document the gap.
 */
export const EXPECTED_V1_IF_SENTIMENT_ZERO: Record<string, number> = {
  "baldurs-gate": 10,
  "baldurs-gate-ii": 3,
  "knights-of-the-old-republic": 11,
  "jade-empire": 13,
  "mass-effect": 14,
  "dragon-age-origins": 15,
  "mass-effect-2": 12,
  "dragon-age-ii": 45,
  "mass-effect-3": 32,
  "dragon-age-inquisition": 30,
  "mass-effect-andromeda": 55,
  anthem: 53,
  "dragon-age-the-veilguard": 74,
  "gears-of-war-ultimate-edition": 14,
  "gears-of-war-4": 26,
  "gears-5": 35,
  "gears-tactics": 31,
  "gears-of-war-reloaded": 32,
  "gears-of-war-e-day": 39,
};
