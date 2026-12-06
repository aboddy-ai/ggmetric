/**
 * Aaron's decisions on research-driven score changes. When deep research on a studio would move one of its games'
 * Flop Risk, the change is held as a pending review (GET /api/research/reviews). The pitch desk shows it to Aaron and
 * commits his answer here: APPROVED reviews are applied within the hour, REJECTED ones are dropped.
 */
export const APPROVED_SCORE_REVIEWS: string[] = [];
export const REJECTED_SCORE_REVIEWS: string[] = [];
