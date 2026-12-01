import { query } from "./db";
import { assessGame, type FlagEvent } from "./red-flags";
import { bandFromFlopRisk } from "./scoring";

type ScoredRow = {
  slug: string;
  phase: string;
  outcome_band: string | null;
  flop_risk: number | null;
  predicted_band: string | null;
};

/** Points a post-baseline flag adds on top of the stored score. Locked games are left out. */
export async function openFlagAdditions(asOf: string): Promise<Map<string, number>> {
  const games = await query<{
    id: string;
    slug: string;
    title: string;
    studio_id: string;
    studio_name: string;
    dev_start: string | null;
    release_date: string | null;
    baseline: string | null;
    latest_note: string | null;
  }>(
    `SELECT g.id::text, g.slug, g.title, g.studio_id::text, s.name AS studio_name,
            g.dev_start::text, g.release_date::text,
            (SELECT min(created_at)::date::text FROM score_snapshots
             WHERE game_id = g.id AND flop_risk IS NOT NULL) AS baseline,
            (SELECT change_note FROM score_snapshots
             WHERE game_id = g.id AND flop_risk IS NOT NULL
             ORDER BY created_at DESC
             LIMIT 1) AS latest_note
     FROM games g
     JOIN studios s ON s.id = g.studio_id`,
  );
  const events = await query<{
    id: string;
    type: string;
    date: string | null;
    date_precision: string;
    headline: string;
    summary: string | null;
    status: string;
    game_id: string | null;
    studio_id: string | null;
  }>(
    `SELECT e.id::text, e.type, e.date::text, e.date_precision, e.headline, e.summary, e.status,
            e.game_id::text, e.studio_id::text
     FROM events e
     WHERE e.status = 'confirmed'`,
  );

  const byGame = new Map<string, FlagEvent[]>();
  const byStudio = new Map<string, FlagEvent[]>();
  for (const event of events) {
    const flag: FlagEvent = {
      id: event.id,
      type: event.type,
      date: event.date,
      datePrecision: event.date_precision,
      headline: event.headline,
      summary: event.summary,
      status: event.status,
      gameSlug: null,
      sourceCount: 0,
    };
    if (event.game_id) {
      const list = byGame.get(event.game_id) ?? [];
      list.push({ ...flag, gameSlug: event.game_id });
      byGame.set(event.game_id, list);
    } else if (event.studio_id) {
      const list = byStudio.get(event.studio_id) ?? [];
      list.push(flag);
      byStudio.set(event.studio_id, list);
    }
  }

  const additions = new Map<string, number>();
  for (const game of games) {
    if (!game.baseline) continue;
    const own = (byGame.get(game.id) ?? []).map((event) => ({ ...event, gameSlug: game.slug }));
    const report = assessGame({
      game: {
        title: game.title,
        slug: game.slug,
        studioName: game.studio_name,
        devStart: game.dev_start,
        releaseDate: game.release_date,
      },
      events: [...own, ...(byStudio.get(game.studio_id) ?? [])],
      flopRisk: null,
      asOf,
      baselineDate: game.baseline.slice(0, 10),
      sweepNote: game.latest_note,
    });
    if (report.added > 0) additions.set(game.slug, report.added);
  }
  return additions;
}

export function applyOpenFlagPoints<T extends ScoredRow>(rows: T[], additions: Map<string, number>): boolean {
  let changed = false;
  for (const row of rows) {
    if (row.phase === "locked" || row.outcome_band) continue;
    const added = additions.get(row.slug) ?? 0;
    if (!added || row.flop_risk == null) continue;
    row.flop_risk = Math.min(100, row.flop_risk + added);
    row.predicted_band = bandFromFlopRisk(row.flop_risk);
    changed = true;
  }
  return changed;
}
