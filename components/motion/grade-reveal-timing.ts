/**
 * Grade Day reveal timing, as a pure function of time, so the same motion can drive the page (Motion) and a
 * rendered video clip later (Remotion passes frame / fps). Total about 1.5 s:
 *   0.00–1.00 s  Final Flop Score counts down from 100 to the final number (lower is better, so down reads right)
 *   1.00–1.30 s  the grade stamp slams on: scale 2 → 1, tilt −14° → −6°, fade in
 *   1.30–1.50 s  settle
 */
export const COUNT_SECONDS = 1;
export const STAMP_START = 1;
export const STAMP_SECONDS = 0.3;
export const REVEAL_SECONDS = 1.5;

const easeOutCubic = (x: number) => 1 - (1 - x) ** 3;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export function gradeRevealFrame(t: number, finalScore: number) {
  const count = easeOutCubic(clamp01(t / COUNT_SECONDS));
  const score = 100 - (100 - finalScore) * count;
  const s = clamp01((t - STAMP_START) / STAMP_SECONDS);
  const slam = easeOutCubic(s);
  return {
    /** Shown with one decimal, like the final score itself. */
    score: Math.round(score * 10) / 10,
    stampOpacity: s > 0 ? Math.min(1, s * 3) : 0,
    stampScale: 2 - slam,
    stampRotate: -14 + 8 * slam,
  };
}
