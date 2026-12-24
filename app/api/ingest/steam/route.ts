import pg from "pg";
import { saveSteam, steamJobs, type SteamPayload } from "@/ingest/lifecycle";
import {
  saveSteamBackfill,
  steamBackfillJobs,
  type SteamBackfillPayload,
} from "@/ingest/backfill";
import { runGamePassSync } from "@/ingest/gamepass";
import { runPsPlusSync } from "@/ingest/psplus";
import { runEpicSync } from "@/ingest/epic";
import { runXboxStoreLinks } from "@/ingest/xbox-store";
import { recordSteamRun } from "@/ingest/status";
import {
  breakoutJobs,
  runBreakouts,
  saveChart,
  type ChartRow,
  type SteamApp,
} from "@/ingest/breakouts";
import { claimDailyAiRun } from "@/ingest/ai-budget";
import { guardClaude } from "@/ingest/ai-guard";
import { runDossierPass } from "@/ingest/dossier";
import { fileCursorResearch } from "@/ingest/cursor-research";
import { runPersonResearch } from "@/ingest/person-research";
import { RESEARCH_FILES } from "@/content/research";
import { refreshPlatforms } from "@/ingest/platform-refresh";
import {
  applyFactDecisions,
  applyScoreDecisions,
  runDeepResearch,
  scanResearchQueue,
} from "@/ingest/deep-research";
import { ARTICLES } from "@/content/articles";
import { APPROVED_FACT_REVIEWS } from "@/content/fact-reviews";
import { syncArticleFacts } from "@/ingest/article-facts";
import { runEditorPass } from "@/ingest/editor";
import { applyHighlightFixes } from "@/ingest/highlight-fixes";
import { HIGHLIGHT_FIXES } from "@/content/highlight-fixes";
import { applyEntityFixes } from "@/ingest/entity-fixes";
import { applyHandCalls } from "@/ingest/hand-calls";
import { runSalesPass } from "@/ingest/sales";
import { runSocialQueue } from "@/ingest/social";
import { syncCorrections } from "@/lib/corrections";
import { MANUAL_CORRECTIONS } from "@/content/corrections";
import { applyRegrades } from "@/ingest/regrade";
import { APPROVED_REGRADES } from "@/content/regrades";
import { siteOrigin } from "@/lib/search";
import { HIGHLIGHT_ARTICLES } from "@/lib/article-highlight-map";
import { PASSED_HIGHLIGHTS } from "@/content/articles/passed";
import { measureBacklog } from "@/ingest/cadence";
import { HOURLY_BACKLOG } from "@/ingest/caps";
import { runLocks } from "@/ingest/lifecycle";
import { runBaselinePass } from "@/ingest/baseline";
import { hyperdriveUrl } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const today = () => new Date().toISOString().slice(0, 10);

async function withClient<T>(
  run: (client: pg.Client) => Promise<T>,
): Promise<T> {
  const client = new pg.Client({
    connectionString: hyperdriveUrl() ?? process.env.DATABASE_URL,
  });
  await client.connect();
  // Every Claude call in this run counts against the daily budget (ingest/ai-guard.ts).
  const release = await guardClaude(client);
  try {
    return await run(client);
  } finally {
    await release();
    await client.end();
  }
}

/**
 * Steam blocks Cloudflare, so the GitHub job scripts/steam-relay.mjs does the Steam calls.
 * GET: what it should look up. Public: game names and Steam app ids only.
 */
export async function GET() {
  return Response.json(
    await withClient(async (client) => ({
      ...(await steamJobs(client, today())),
      // Breakout watch: Steam store details for most-played apps we haven't looked up yet.
      chartApps: await breakoutJobs(client).catch(() => []),
      // Backfill: older games' app ids, review summaries and SteamCharts launch history.
      backfill: await steamBackfillJobs(client, today()).catch(() => ({
        lookups: [],
        reviews: [],
        history: [],
      })),
    })),
  );
}

function authorized(request: Request): boolean {
  const secret = process.env.INGEST_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

/** POST: what the GitHub job found on Steam. */
export async function POST(request: Request) {
  if (!authorized(request))
    return Response.json({ error: "unauthorized" }, { status: 401 });
  const payload = (await request.json().catch(() => ({}))) as SteamPayload & {
    chart?: ChartRow[];
    apps?: SteamApp[];
    backfill?: SteamBackfillPayload;
  };
  try {
    return Response.json(
      await withClient(async (client) => {
        const saved = await saveSteam(client, today(), payload);
        const backfill = payload.backfill
          ? await saveSteamBackfill(client, today(), payload.backfill).catch(
              (error: unknown) => ({
                error:
                  error instanceof Error
                    ? error.message
                    : "backfill save failed",
              }),
            )
          : null;
        // Breakout watch: store Steam's most-played chart, then add any new breakout hit.
        const breakouts = await saveChart(
          client,
          today(),
          payload.chart,
          payload.apps,
        )
          .then(() => runBreakouts(client, today()))
          .catch((error: unknown) => ({
            checked: 0,
            added: [],
            error:
              error instanceof Error ? error.message : "breakout check failed",
          }));
        await recordSteamRun(client, true, saved).catch(() => undefined);
        // The Game Pass lists ride along with the hourly job; the sync itself only runs once a day.
        const gamePass = await runGamePassSync(client, today()).catch(
          (error: unknown) => ({
            ok: false,
            error:
              error instanceof Error ? error.message : "Game Pass sync failed",
          }),
        );
        const psPlus = await runPsPlusSync(client, today()).catch(
          (error: unknown) => ({
            ok: false,
            error:
              error instanceof Error ? error.message : "PS Plus sync failed",
          }),
        );
        // Epic free games: every 6 hours, and within the hour after a giveaway ends (Thursdays).
        const epic = await runEpicSync(client).catch((error: unknown) => ({
          ok: false,
          error: error instanceof Error ? error.message : "Epic sync failed",
        }));
        // Xbox store buttons: link a few more games to their Standard Edition each hour.
        const xboxStore = await runXboxStoreLinks(client).catch(
          (error: unknown) => ({
            ok: false,
            error:
              error instanceof Error
                ? error.message
                : "Xbox store links failed",
          }),
        );
        // Claude research steps run once a day, not hourly (ingest/ai-budget.ts): each costs web searches.
        // Studio profile backfill: one studio a day.
        const dossiers = (await claimDailyAiRun(client, "dossier", today()))
          ? await runDossierPass(client, today(), 1).catch(
              (error: unknown) => ({
                ok: false,
                error:
                  error instanceof Error ? error.message : "dossier failed",
              }),
            )
          : { skipped: "once a day" };
        const platforms = await refreshPlatforms(client).catch(
          (error: unknown) => ({
            updated: [],
            error:
              error instanceof Error
                ? error.message
                : "platform refresh failed",
          }),
        );
        // Research: apply Aaron's decisions, re-rank the queue, file any new Cursor desk files, and run the site's own
        // Claude research once a day. Both run side by side until Aaron decides the Cursor desk can take over.
        const research = await (async () => {
          const decisions = {
            scores: await applyScoreDecisions(client),
            facts: await applyFactDecisions(client),
            regrades: await applyRegrades(client, APPROVED_REGRADES).catch(
              (error: unknown) => [
                `failed: ${error instanceof Error ? error.message : "regrade"}`,
              ],
            ),
          };
          const scan = await scanResearchQueue(client, today(), [
            ...new Set(ARTICLES.flatMap((a) => a.studioSlugs)),
          ]);
          const filed = await fileCursorResearch(client, RESEARCH_FILES);
          // The Claude part (one studio, web search) runs once a day; decisions, the queue and filing stay hourly.
          const ran = (await claimDailyAiRun(client, "deep-research", today()))
            ? await runDeepResearch(client)
            : { skipped: "once a day" };
          return { decisions, queuedNow: scan.queued, filed, ran };
        })().catch((error: unknown) => ({
          error: error instanceof Error ? error.message : "research failed",
        }));
        // People research (Claude, web search): two people once a day, alongside the Cursor desk.
        const people = (await claimDailyAiRun(client, "people-research", today()))
          ? await runPersonResearch(client, 2).catch((error: unknown) => ({
              researched: [],
              failed: [],
              error: error instanceof Error ? error.message : "people research failed",
            }))
          : { skipped: "once a day" };
        // Backlog: between full passes, keep grading and scoring in small batches every hour.
        const backlog = await (async () => {
          const size = await measureBacklog(client, today());
          const out: Record<string, unknown> = { size };
          if (size.toGrade > 0) {
            const locks = await runLocks(client, today(), HOURLY_BACKLOG.locks);
            out.locked = locks.locked;
            out.lockFailed = locks.lockFailed.length;
          }
          if (size.unscored > 0) {
            const all = (
              await client.query<{ slug: string }>("SELECT slug FROM studios")
            ).rows.map((row) => row.slug);
            out.scored = (
              await runBaselinePass(client, {
                studios: all,
                limit: HOURLY_BACKLOG.baselines,
              })
            ).scored;
          }
          return out;
        })().catch((error: unknown) => ({
          error:
            error instanceof Error ? error.message : "backlog batch failed",
        }));
        // Articles to data: each article's facts become (or link to) highlights, with the article's sources.
        const articleFacts = await syncArticleFacts(
          client,
          ARTICLES,
          APPROVED_FACT_REVIEWS,
        ).catch((error: unknown) => ({
          error:
            error instanceof Error ? error.message : "article facts failed",
        }));
        // Highlight fixes: merge misfiled highlights into the real ones (content/highlight-fixes.ts).
        const highlightFixes = await applyHighlightFixes(
          client,
          HIGHLIGHT_FIXES,
        ).catch((error: unknown) => ({
          error:
            error instanceof Error ? error.message : "highlight fixes failed",
        }));
        // Entity fixes: twin studios/publishers, people filed as studios, stale TBA windows.
        const entityFixes = await applyEntityFixes(client).catch(
          (error: unknown) => ({
            error:
              error instanceof Error ? error.message : "entity fixes failed",
          }),
        );
        // Hand calls: scores Aaron set by hand for games that launched with none on file (content/hand-calls.ts).
        const handCalls = await applyHandCalls(client).catch(
          (error: unknown) => ({
            error: error instanceof Error ? error.message : "hand calls failed",
          }),
        );
        // Editor: merge duplicate highlights and rewrite outlet-credit headlines (every change logged, undoable).
        const editor = await runEditorPass(client, [
          ...Object.keys(HIGHLIGHT_ARTICLES),
          ...PASSED_HIGHLIGHTS,
        ]).catch((error: unknown) => ({
          error: error instanceof Error ? error.message : "editor failed",
        }));
        // Data collector, sales: once a day, publisher sales figures from stored news headlines.
        const sales = await runSalesPass(client).catch((error: unknown) => ({
          error: error instanceof Error ? error.message : "sales pass failed",
        }));
        // Corrections Log: copy hand-made fixes in (approved fact corrections log themselves).
        const corrections = await syncCorrections(
          client,
          MANUAL_CORRECTIONS,
        ).catch((error: unknown) => ({
          error:
            error instanceof Error ? error.message : "corrections sync failed",
        }));
        // Social media manager: queue X posts for new moments (posted from Aaron's Chrome by a scheduled run).
        const social = await runSocialQueue(
          client,
          siteOrigin(),
          ARTICLES,
        ).catch((error: unknown) => ({
          error: error instanceof Error ? error.message : "social queue failed",
        }));
        return {
          ...saved,
          backfill,
          articleFacts,
          editor,
          highlightFixes,
          entityFixes,
          handCalls,
          sales,
          social,
          corrections,
          breakouts,
          dossiers,
          platforms,
          research,
          people,
          backlog,
          gamePass,
          psPlus,
          epic,
          xboxStore,
        };
      }),
    );
  } catch (error) {
    await withClient((client) =>
      recordSteamRun(client, false, { error: "save failed" }),
    ).catch(() => undefined);
    return Response.json(
      { error: error instanceof Error ? error.message : "save failed" },
      { status: 500 },
    );
  }
}
