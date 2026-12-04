/**
 * AI Slop: a game criticized for leaning on generative AI, or using it badly. A small red flag, 1 to 5 points on
 * Flop Risk, kept below Public Sentiment because it is one complaint, not the whole mood.
 *
 * Each headline about the game is rated:
 *   1  AI use reported (AI art, AI voices, "made with generative AI")
 *   2  criticized for it (backlash, criticism, outrage, accused)
 *   3  called slop, review-bombed, AI replacing actors or artists, or assets pulled after complaints
 * The flag takes the worst headline, adds 1 for each further distinct story, and stops at 5.
 */

export const AI_SLOP_CAP = 5;

const AI_USE =
  /\b(?:generative ai|gen[- ]?ai|ai[- ]generated|ai[- ]made|made (?:with|using) ai|ai (?:art|artwork|assets?|images?|voices?|voice acting|voiceovers?|textures?|music|writing|dialogue|portraits?|slop)|(?:uses?|used|using) ai\b|ai tools?)/i;
const CRITICIZED = /\b(?:backlash|criticis|criticiz|slam|outrage|controvers|accus|called out|fans? (?:angry|furious|upset)|blasted|under fire|complain)/i;
const WORST =
  /\b(?:slop|review[- ]bomb|replac\w* (?:its |their |the )?(?:voice actors|actors|artists|writers)|(?:pulled|removed|scrubbed|apologi[sz]\w*)[^.]{0,40}\bai\b|\bai\b[^.]{0,40}(?:pulled|removed|scrubbed))/i;

/** 0 when the headline isn't about AI use; otherwise 1–3. */
export function aiSlopSeverity(text: string): number {
  if (!AI_USE.test(text) && !/\bai slop\b/i.test(text)) return 0;
  if (WORST.test(text)) return 3;
  if (CRITICIZED.test(text)) return 2;
  return 1;
}

/** Headline that should be stored as a controversy event: AI use plus criticism. */
export function isAiControversy(text: string): boolean {
  return aiSlopSeverity(text) >= 2;
}

/** Points for a set of AI stories about one game: the worst one, plus 1 per further story, capped at 5. */
export function aiSlopPoints(severities: number[]): number {
  const rated = severities.filter((value) => value > 0);
  if (rated.length === 0) return 0;
  return Math.min(AI_SLOP_CAP, Math.max(...rated) + (rated.length - 1));
}
