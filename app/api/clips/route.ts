import { gameArt } from "@/lib/artwork";
import { loadDbCovers } from "@/lib/db-covers";
import { query } from "@/lib/db";
import { finalFlopScore } from "@/lib/format";
import { bandFromFlopRisk } from "@/lib/scoring";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const ORIGIN = "https://ggmetric.com";

function art(slug: string) {
  const set = gameArt(slug);
  if (!set) return null;
  const abs = (url: string) => (url.startsWith("/") ? `${ORIGIN}${url}` : url);
  return { cover: abs(set.cover), hero: abs(set.hero) };
}

/**
 * Data for the X video clips (video/, rendered weekly by .github/workflows/render-clips.yml). Read-only, all of it
 * already public on the site. Only games with art make the list, because a clip without game art isn't posted.
 *  - gradeDay: games we called before launch, graded on their final-grade run in the last 14 days
 *  - movers: the biggest Flop Risk moves of the last 7 days (risers are riskier, fallers are safer)
 *  - newCalls: official Flop Risk calls made in the last 7 days for games not out yet
 */
export async function GET() {
  await loadDbCovers().catch(() => ({}));
  const graded = await query<{
    slug: string;
    title: string;
    studio: string;
    flop_risk: number;
    called_band: string;
    outcome: string;
    success_score: number;
    graded_at: string;
  }>(
    `SELECT g.slug, g.title, s.name AS studio, call.flop_risk::float8 AS flop_risk, call.band AS called_band,
            lock.band AS outcome, lock.success_score::float8 AS success_score, lock.created_at::date::text AS graded_at
     FROM games g JOIN studios s ON s.id = g.studio_id
     JOIN LATERAL (SELECT band, success_score, created_at FROM score_snapshots WHERE game_id = g.id AND kind = 'lock'
                   ORDER BY created_at DESC LIMIT 1) lock ON true
     JOIN LATERAL (SELECT flop_risk, band FROM score_snapshots WHERE game_id = g.id AND is_official_prediction
                   AND flop_risk IS NOT NULL AND created_at < g.release_date ORDER BY created_at DESC LIMIT 1) call ON true
     WHERE NOT g.is_dlc AND g.release_date IS NOT NULL AND lock.success_score IS NOT NULL
       AND lock.band IN ('Hit', 'Solid', 'Mixed', 'Flop')
       AND (g.release_date + 90) BETWEEN current_date - 14 AND current_date
       AND lock.created_at::date <= g.release_date + 93
     ORDER BY lock.created_at DESC LIMIT 5`,
  );
  const moves = await query<{
    slug: string;
    title: string;
    studio: string;
    flop_risk: number;
    point_delta: number;
    note: string | null;
    moved_at: string;
  }>(
    `WITH m AS (
       SELECT s.game_id, s.flop_risk, s.change_note, s.created_at,
              s.flop_risk - lag(s.flop_risk) OVER (PARTITION BY s.game_id ORDER BY s.created_at) AS delta
       FROM score_snapshots s WHERE s.flop_risk IS NOT NULL AND s.kind <> 'lock'
     )
     SELECT g.slug, g.title, st.name AS studio, m.flop_risk::float8 AS flop_risk, m.delta::float8 AS point_delta,
            m.change_note AS note, m.created_at::date::text AS moved_at
     FROM m JOIN games g ON g.id = m.game_id JOIN studios st ON st.id = g.studio_id
     WHERE m.created_at > now() - interval '7 days' AND m.delta IS NOT NULL AND abs(m.delta) >= 3
       AND NOT g.is_dlc AND g.phase NOT IN ('locked', 'cancelled')
     ORDER BY abs(m.delta) DESC LIMIT 20`,
  );
  const calls = await query<{
    slug: string;
    title: string;
    studio: string;
    flop_risk: number;
    release_date: string;
    called_at: string;
  }>(
    `SELECT DISTINCT ON (g.id) g.slug, g.title, s.name AS studio, p.flop_risk::float8 AS flop_risk,
            g.release_date::text AS release_date, p.created_at::date::text AS called_at
     FROM score_snapshots p JOIN games g ON g.id = p.game_id JOIN studios s ON s.id = g.studio_id
     WHERE p.is_official_prediction AND p.flop_risk IS NOT NULL AND p.created_at > now() - interval '7 days'
       AND g.release_date > current_date AND NOT g.is_dlc AND g.phase <> 'cancelled'
     ORDER BY g.id, p.created_at DESC`,
  );

  // One entry per game: the biggest move wins.
  const seen = new Set<string>();
  const moved = moves
    .filter((row) => (seen.has(row.slug) ? false : (seen.add(row.slug), true)))
    .map((row) => ({
      slug: row.slug,
      title: row.title,
      studio: row.studio,
      flopRisk: Math.round(row.flop_risk),
      delta: Math.round(row.point_delta),
      band: bandFromFlopRisk(row.flop_risk),
      art: art(row.slug),
    }))
    .filter((row) => row.art);

  return Response.json(
    {
      generatedAt: new Date().toISOString(),
      gradeDay: graded
        .map((row) => ({
          slug: row.slug,
          title: row.title,
          studio: row.studio,
          flopRisk: Math.round(row.flop_risk),
          calledBand: row.called_band,
          outcome: row.outcome,
          finalScore: finalFlopScore(row.success_score),
          gradedAt: row.graded_at,
          art: art(row.slug),
        }))
        .filter((row) => row.art),
      movers: {
        risers: moved.filter((row) => row.delta > 0).slice(0, 3),
        fallers: moved.filter((row) => row.delta < 0).slice(0, 3),
      },
      newCalls: calls
        .map((row) => ({
          slug: row.slug,
          title: row.title,
          studio: row.studio,
          flopRisk: Math.round(row.flop_risk),
          band: bandFromFlopRisk(row.flop_risk),
          releaseDate: row.release_date,
          calledAt: row.called_at,
          art: art(row.slug),
        }))
        .filter((row) => row.art)
        .slice(0, 5),
    },
    { headers: { "cache-control": "no-store", "x-robots-tag": "noindex" } },
  );
}
