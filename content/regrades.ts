/**
 * Regrades Aaron approved (game slugs). See GET /api/research/regrades for what's waiting. The hourly run adds a new
 * final-grade entry for each (the old one stays in the history) and a Corrections Log row. Runs once per game.
 */
export const APPROVED_REGRADES: string[] = [];
