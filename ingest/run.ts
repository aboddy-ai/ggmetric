import { readFileSync } from "node:fs";
import { guardClaude } from "./ai-guard";
import { pathToFileURL } from "node:url";
import pg from "pg";
import { hyperdriveUrl } from "@/lib/db";
import { runIgdbPass, type IgdbSummary } from "./igdb";
import { runOpenCriticPass, type OpenCriticSummary } from "./opencritic";
import { keepHeadlines, loadRelay } from "./relay";
import { ensureCurrentWeightVersion } from "./versions";
import { runBaselinePass, runBaselineRecheck, runHindsightPass, type BaselineSummary } from "./baseline";
import {
  cancelGamesOfClosedStudios,
  cancelGamesWithCancellationEvents,
  ENSURE_CANCEL_REASON,
  reviveGamesOfReopenedStudios,
} from "./cancellations";
import { pingIndexNow } from "./indexnow";
import { ENSURE_DOSSIER, runDossierPass, type DossierSummary } from "./dossier";
import { refreshStudioScores } from "./studio-scores";
import { postToDiscord } from "./discord";
import { runSentimentPass, type SentimentSummary } from "./sentiment";
import { runReceptionPass, type ReceptionSummary } from "./reception";
import { runLifecycle, type LifecycleSummary } from "./lifecycle";
import { verifyClusters, type VerifySummary } from "./verify";
import { checkEventDates } from "./date-check";
import { BACKLOG_CAPS, NORMAL_CAPS } from "./caps";
import { proposeJudgment, skippedSources } from "./credentials";
import { registerStudioNames } from "./extract";
import { trackedStudios } from "./tracked";
import { collectSteamReviews, factSourceNotes, steamAppsFromArt, writeMeasuredFacts } from "./facts";
import { CADENCE_DAYS } from "./schedule";
import { collectFeeds } from "./feeds";
import { buildClusters } from "./extract";
import {
  assertSweepIntegrity,
  loadCatalog,
  loadOfficialPredictions,
  markConfirmedClosures,
  writeClusters,
  writeSweepSnapshots,
  type SweepSnapshot,
} from "./store";
import { ensureIngestRuns, saveIngestRun, summarizeRun } from "./record";
import { applyEntityFixes } from "./entity-fixes";
import { applyHandCalls, type HandCallSummary } from "./hand-calls";
import { shiftDays } from "./text";
import type { Cluster } from "./types";

export type IngestOptions = {
  studios?: string[];
  since?: string;
  until?: string;
  dryRun?: boolean;
  now?: Date;
  /** Run at the maximum caps (a backlog is clearing; see ingest/cadence.ts). */
  backlog?: boolean;
};

export type GuardrailBlock = {
  headline: string;
  studio: string;
  game: string | null;
  rule: string;
};

export type IngestResult = {
  window: { since: string; until: string };
  dryRun: boolean;
  feeds: { outlet: string; url: string; ok: boolean; items: number; error?: string }[];
  fetchedItems: number;
  events: {
    studio: string;
    game: string | null;
    type: string;
    status: string;
    headline: string;
    sources: number;
    confidence: number;
    matched: true;
    scoreMoved: boolean;
  }[];
  counts: Record<string, number>;
  inserted: number;
  unsourced: number;
  snapshots: SweepSnapshot[];
  guardrails: GuardrailBlock[];
  officialPredictionsUnchanged: true;
  skippedSources: string[];
  igdb?: IgdbSummary;
  opencritic?: OpenCriticSummary;
  verification?: VerifySummary;
  baselines?: BaselineSummary;
  rechecks?: BaselineSummary;
  cancelled?: string[];
  revived?: string[];
  dossiers?: DossierSummary;
  studioScores?: string[];
  discord?: number | string;
  sentiment?: SentimentSummary;
  reception?: ReceptionSummary;
  indexNow?: number | string;
  lifecycle?: LifecycleSummary;
  handCalls?: HandCallSummary | { error: string };
  factNotes: string[];
  factsRead: number;
};

/**
 * One cadence, then the day after the previous pass so the same story is not
 * rated twice. An explicit since/until still wins.
 */
export function resolveWindow(options: IngestOptions = {}, lastUntil?: string | null): { since: string; until: string } {
  const now = options.now ?? new Date();
  const until = options.until ?? now.toISOString().slice(0, 10);
  if (options.since) return { since: options.since, until };
  if (lastUntil && lastUntil < until) return { since: shiftDays(lastUntil, 1), until };
  if (lastUntil && lastUntil >= until) return { since: until, until };
  return { since: shiftDays(until, -CADENCE_DAYS), until };
}

function loadEnv() {
  if (process.env.DATABASE_URL || hyperdriveUrl()) return;
  try {
    const text = readFileSync(`${process.cwd()}/.env.local`, "utf8");
    for (const line of text.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const match = trimmed.match(/^([A-Z0-9_]+)=(.*)$/);
      if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/\r$/, "");
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}

function countsFor(clusters: Cluster[], studios: string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const studio of studios) counts[studio] = 0;
  for (const cluster of clusters) {
    if (counts[cluster.studio] === undefined) counts[cluster.studio] = 0;
    counts[cluster.studio] += 1;
  }
  return counts;
}

export function guardrailBlocks(clusters: Cluster[]): GuardrailBlock[] {
  const blocks: GuardrailBlock[] = [];
  for (const cluster of clusters) {
    if (cluster.namesPeople && cluster.status !== "confirmed") {
      blocks.push({
        headline: cluster.headline,
        studio: cluster.studio,
        game: cluster.game,
        rule: "Named-person claim needs an official statement or two outlets. Left Unconfirmed. No score move.",
      });
      continue;
    }
    if (cluster.leak || cluster.status !== "confirmed") {
      blocks.push({
        headline: cluster.headline,
        studio: cluster.studio,
        game: cluster.game,
        rule: cluster.leak
          ? "Leak stays Unconfirmed. No score move."
          : "Unconfirmed report. No score move.",
      });
    }
  }
  return blocks;
}

function logSkips(lines: string[]) {
  for (const line of lines) console.log(line);
}

export async function runIngest(options: IngestOptions = {}): Promise<IngestResult> {
  loadEnv();
  const caps = options.backlog ? BACKLOG_CAPS : NORMAL_CAPS;
  const factNotes = factSourceNotes();
  logSkips(factNotes);
  const skipped = skippedSources();
  logSkips(skipped);
  // On Cloudflare the database is reached through the Hyperdrive binding, as the pages do.
  const connectionString =
    hyperdriveUrl() ?? process.env.DATABASE_URL ?? "postgresql://ggmetric:ggmetric@127.0.0.1:5432/ggmetric";
  const client = new pg.Client({ connectionString });
  await client.connect();
  // Every Claude call in this run counts against the daily budget (ingest/ai-guard.ts).
  const releaseBudget = await guardClaude(client);
  try {
    await ensureIngestRuns(client);
    let lastUntil: string | null = null;
    let lastFinished: string | null = null;
    if (!options.since) {
      const last = await client.query<{ until: string | null; finished: string | null }>(
        `SELECT max(window_until)::text AS until, max(finished_at)::text AS finished FROM ingest_runs`,
      );
      lastUntil = last.rows[0]?.until?.slice(0, 10) ?? null;
      lastFinished = last.rows[0]?.finished ?? null;
    }
    const window = resolveWindow(options, lastUntil);
    // Hand-picked studios plus the ones the buzz check added. IGDB may add more during this run.
    const studios = options.studios ? [...options.studios] : await trackedStudios(client);
    const catalog = await loadCatalog(client);
    registerStudioNames(catalog.studios);
    const studioRows = catalog.studios.filter((studio) => studios.includes(studio.slug));
    const openTitles = catalog.games
      .filter((game) => studios.includes(game.studio) && game.phase !== "locked")
      .map((game) => game.title);
    const collected = await collectFeeds({
      studios: studioRows,
      openGameTitles: openTitles,
      since: window.since,
      until: window.until,
    });
    // Keep this run's headlines for grading later (the lock step reads them at the final grade).
    await keepHeadlines(client, collected.items).catch(() => 0);
    // Merge headlines the GitHub relay fetched (sources that block Cloudflare).
    try {
      // Also reads headlines saved after the last run finished (a late relay, or the 6-hour bank),
      // even when they're dated before this window. Those were never read, so nothing is counted twice.
      const relay = await loadRelay(client, window, lastFinished);
      const seenUrls = new Set(collected.items.map((item) => item.url));
      for (const item of relay.items) {
        if (seenUrls.has(item.url)) continue;
        seenUrls.add(item.url);
        collected.items.push(item);
      }
      collected.feeds.push(...relay.feeds);
    } catch (error) {
      collected.feeds.push({
        outlet: "Relay",
        url: "github-actions:news-relay",
        ok: false,
        items: 0,
        error: error instanceof Error ? error.message : "relay read failed",
      });
    }
    // Keyword matching proposes events; guardrails and a Claude logic check decide what is kept.
    const names = {
      studios: new Map(catalog.studios.map((studio) => [studio.slug, studio.name])),
      games: new Map(catalog.games.map((game) => [game.slug, game.title])),
    };
    const verified = await verifyClusters(buildClusters(collected.items, catalog, studios), names);
    // Late coverage: date high-impact events by when the news first broke, not when we first saw it.
    const dated = await checkEventDates(verified.clusters, names);
    if (dated.summary.moved.length) factNotes.push(`dates moved to first report: ${dated.summary.moved.join("; ")}`);
    if (dated.summary.error) factNotes.push(dated.summary.error);
    const clusters = dated.clusters;
    const blocks = guardrailBlocks(clusters);
    const openSlugs = catalog.games
      .filter((game) => studios.includes(game.studio) && game.phase !== "locked")
      .map((game) => game.slug);
    let facts: Awaited<ReturnType<typeof collectSteamReviews>> = [];
    try {
      const { GAME_ART } = await import("@/lib/artwork");
      facts = await collectSteamReviews({
        slugs: openSlugs,
        apps: steamAppsFromArt(GAME_ART),
        asOf: window.until,
      });
    } catch (error) {
      factNotes.push(error instanceof Error ? error.message : "Steam review gather failed");
    }
    const base = {
      window,
      dryRun: Boolean(options.dryRun),
      feeds: collected.feeds,
      fetchedItems: collected.items.length,
      counts: countsFor(clusters, studios),
      guardrails: blocks,
      skippedSources: skipped,
      factNotes,
      factsRead: facts.length,
      verification: verified.summary,
    };
    if (options.dryRun) {
      return {
        ...base,
        events: clusters.map((cluster) => ({
          studio: cluster.studio,
          game: cluster.game,
          type: cluster.type,
          status: cluster.status,
          headline: cluster.headline,
          sources: cluster.sources.length,
          confidence: cluster.confidence,
          matched: true as const,
          scoreMoved: false,
        })),
        inserted: 0,
        unsourced: 0,
        snapshots: [],
        officialPredictionsUnchanged: true,
      };
    }

    const officialBefore = await loadOfficialPredictions(client);
    await ensureIngestRuns(client);
    await client.query(ENSURE_CANCEL_REASON);
    await ensureCurrentWeightVersion(client);
    for (const sql of ENSURE_DOSSIER) await client.query(sql);
    // Twin studios/publishers, people filed as studios, stale TBA windows (content/entity-fixes.ts).
    await applyEntityFixes(client).catch(() => undefined);
    await client.query("BEGIN");
    try {
      const written = await writeClusters(client, clusters, catalog);
      await writeMeasuredFacts(client, facts);
      await markConfirmedClosures(client, clusters);
      const claim = clusters.find((cluster) => cluster.status === "confirmed");
      const proposal = claim ? await proposeJudgment(claim.headline) : null;
      const snapshots = await writeSweepSnapshots({
        client,
        clusters,
        studios,
        since: window.since,
        until: window.until,
        proposal,
        proposalStudio: claim?.studio ?? null,
        proposalGame: claim?.game ?? null,
      });
      const movedGames = new Set(snapshots.filter((row) => row.written).map((row) => row.game));
      const integrity = await assertSweepIntegrity(
        client,
        written.map((row) => row.id),
        officialBefore,
      );
      const result: IngestResult = {
        ...base,
        events: clusters.map((cluster) => ({
          studio: cluster.studio,
          game: cluster.game,
          type: cluster.type,
          status: cluster.status,
          headline: cluster.headline,
          sources: cluster.sources.length,
          confidence: cluster.confidence,
          matched: true as const,
          scoreMoved: cluster.game !== null && movedGames.has(cluster.game) && cluster.status === "confirmed",
        })),
        inserted: written.filter((row) => row.inserted).length,
        unsourced: integrity.unsourced,
        snapshots,
        officialPredictionsUnchanged: true,
      };
      await saveIngestRun(client, summarizeRun(result));
      await client.query("COMMIT");
      // Discovery runs after the sweep is committed, so a failure here never loses the sweep.
      try {
        result.igdb = await runIgdbPass(client, {
          studios,
          headlines: collected.items.map((item) => item.title),
          today: window.until,
          unlinkedLimit: caps.igdbLinks,
        });
      } catch (error) {
        result.igdb = {
          ok: false,
          error: error instanceof Error ? error.message : "IGDB pass failed",
          studiosLinked: 0,
          studiosAdded: [],
          gamesLinked: 0,
          gamesAdded: [],
          coversFilled: 0,
          delays: [],
          skippedLowBuzz: 0,
        };
      }
      // A closed studio's unreleased games are cancelled before anything scores them.
      try {
        result.cancelled = [
          ...(await cancelGamesOfClosedStudios(client)),
          ...(await cancelGamesWithCancellationEvents(client)),
        ];
      } catch {
        result.cancelled = [];
      }
      try {
        result.revived = await reviveGamesOfReopenedStudios(client);
      } catch {
        result.revived = [];
      }
      // Starting scores for open games without one (usually games IGDB just added).
      try {
        result.baselines = await runBaselinePass(client, { studios, limit: caps.baselines });
        const hindsight = await runHindsightPass(client, { studios, limit: 3 });
        result.baselines.scored.push(...hindsight.scored.map((row) => `hindsight ${row}`));
        result.baselines.failed.push(...hindsight.failed);
        if (!hindsight.ok) result.baselines.ok = false;
        if (hindsight.error) result.baselines.error = hindsight.error;
      } catch (error) {
        result.baselines = {
          ok: false,
          error: error instanceof Error ? error.message : "baseline pass failed",
          scored: [],
          failed: [],
          skipped: 0,
        };
      }
      // Scheduled re-checks of AI starting scores (every 90 days, every 30 near release).
      try {
        result.rechecks = await runBaselineRecheck(client, { studios });
      } catch (error) {
        result.rechecks = {
          ok: false,
          error: error instanceof Error ? error.message : "re-check pass failed",
          scored: [],
          failed: [],
          skipped: 0,
        };
      }
      try {
        result.opencritic = await runOpenCriticPass(client, { today: window.until, maxSearches: caps.ocSearches, maxFetches: caps.ocFetches });
      } catch (error) {
        result.opencritic = {
          ok: false,
          error: error instanceof Error ? error.message : "OpenCritic pass failed",
          linked: 0,
          scored: [],
          unmatched: [],
          searches: 0,
          fetches: 0,
        };
      }
      // Player and critic reception from IGDB for games inside the grading window.
      try {
        result.reception = await runReceptionPass(client, window.until);
      } catch (error) {
        result.reception = {
          ok: false,
          error: error instanceof Error ? error.message : "reception pass failed",
          checked: 0,
          updated: [],
        };
      }
      // Public Sentiment measured from YouTube trailers, their top comments, and Twitch.
      result.sentiment = await runSentimentPass(client, window.until);
      // Studio dossiers: history, people, owners and back catalog for studios without a case file.
      result.dossiers = await runDossierPass(client, window.until);
      // Calls Aaron made by hand for games that launched with no score on file (content/hand-calls.ts).
      try {
        result.handCalls = await applyHandCalls(client);
      } catch (error) {
        result.handCalls = { error: error instanceof Error ? error.message : "hand calls failed" };
      }
      // Phases, launch-day calls, Steam data, and final-grade locks (after OpenCritic so locks see fresh scores).
      try {
        result.lifecycle = await runLifecycle(client, window.until, caps.locks);
      } catch (error) {
        result.lifecycle = {
          ok: false,
          error: error instanceof Error ? error.message : "lifecycle pass failed",
          phases: [],
          launchCalls: [],
          locked: [],
          lockFailed: [],
        };
      }
      try {
        result.studioScores = await refreshStudioScores(client, window.until);
      } catch {
        result.studioScores = [];
      }
      try {
        result.discord = await postToDiscord(client);
      } catch (error) {
        result.discord = error instanceof Error ? error.message : "Discord post failed";
      }
      // Tell Bing and other IndexNow engines which pages changed, so new scores get crawled fast.
      try {
        result.indexNow = await pingIndexNow(client);
      } catch (error) {
        result.indexNow = `failed: ${error instanceof Error ? error.message : "IndexNow request failed"}`;
      }
      return result;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  } finally {
    await releaseBudget();
    await client.end();
  }
}

function parseArgs(argv: string[]): IngestOptions {
  const options: IngestOptions = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") options.dryRun = true;
    if (arg === "--since") options.since = argv[++i];
    if (arg === "--until") options.until = argv[++i];
    if (arg === "--studio") options.studios = [...(options.studios ?? []), argv[++i]];
  }
  return options;
}

function invokedDirectly(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  return import.meta.url === pathToFileURL(entry).href;
}

if (invokedDirectly()) {
  runIngest(parseArgs(process.argv.slice(2)))
    .then((result) => {
      console.log(JSON.stringify(result, null, 2));
    })
    .catch((error: unknown) => {
      console.error(error instanceof Error ? error.message : error);
      process.exitCode = 1;
    });
}
