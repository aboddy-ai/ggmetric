import { RelatedReading } from "@/components/related-reading";
import { Expansions } from "@/components/expansions";
import { addReadMore } from "@/lib/article-read-more";
import { articlesForGame } from "@/lib/article-links";
import { loadDbCovers } from "@/lib/db-covers";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Lock } from "lucide-react";
import { CallStory, HeroSummary } from "@/components/call-story";
import { CiteControl } from "@/components/cite-control";
import { JsonLd } from "@/components/json-ld";
import { GameHero } from "@/components/game-hero";
import {
  HighlightBoard,
  type HighlightRow,
} from "@/components/highlight-board";
import { RedFlagList } from "@/components/red-flags";
import { MissingSlug } from "@/components/missing";
import { PageTabs } from "@/components/page-tabs";
import { ScoreRing } from "@/components/score-ring";
import { ScoreTimeline } from "@/components/score-timeline";
import { SignalPanel } from "@/components/signal-panel";
import { SourceGroups } from "@/components/source-groups";
import { isCancelledPhase } from "@/lib/cancelled";
import { citationLine } from "@/lib/citation";
import { isUpcomingLaunch } from "@/lib/highlights";
import { highlightOutletAllowed } from "@/lib/outlets";
import {
  bandsOff,
  bandsOffLabel,
  displayRelease,
  FINAL_SCORE_LABEL,
  finalFlopScore,
  formatLongUtc,
  formatPrecision,
  gameAnswer,
  isLaunchDayCall,
  snapshotKindLabel,
} from "@/lib/format";
import {
  getCancellationReason,
  getGamePage,
  getGameTrivia,
  getGameVideos,
  getSuccessBreakdown,
  listExpansions,
  studioExpectedPeak,
} from "@/lib/queries";
import { isIndieStudio } from "@/lib/indie-studios";
import { gameTrivia } from "@/lib/game-trivia";
import { TrailerStrip } from "@/components/trailer-strip";
import { GameFaq } from "@/components/game-faq";
import { ShareKit } from "@/components/share-kit";
import { SuccessBreakdown } from "@/components/success-breakdown";
import { loadStoreInfo } from "@/lib/store-info";
import { storeButtons } from "@/lib/stores";
import { StoreButtons } from "@/components/store-buttons";
import { assessGame, confidenceRange } from "@/lib/red-flags";
import { bandFromFlopRisk } from "@/lib/scoring";
import {
  callDateFor,
  earlyRead,
  addDaysIso,
  lockDateFor,
  lockDaysFor,
  shiftLabel,
  stageAnswer,
  stageFor,
} from "@/lib/reception";
import { LEGACY_GAME_SLUGS, snapshotKeyById } from "@/lib/snapshot-link";
import { gameIndexable } from "@/lib/index-inputs";
import { DESC_MAX, sentences } from "@/lib/snippets";
import { buildScoreTimeline } from "@/lib/score-timeline";
import { hypePath, hypeQuestion } from "@/lib/hype-check";
import {
  gameFaq,
  gameStructuredData,
  gameTitle,
  pageMeta,
  siteOrigin,
} from "@/lib/search";

const CLOSED_BANDS = new Set(["Hit", "Solid", "Mixed", "Flop"]);
const BAND_COLOR: Record<string, string> = {
  Hit: "var(--hit)",
  Solid: "var(--solid)",
  Mixed: "var(--mixed)",
  Flop: "var(--flop)",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await loadDbCovers();
  const { slug } = await params;
  const data = await getGamePage(LEGACY_GAME_SLUGS[slug] ?? slug);
  if (!data)
    return {
      title: "Game not found · GGMetric",
      robots: { index: false, follow: true },
    };
  if (data.game.is_dlc)
    return {
      title: `${data.game.title} · GGMetric`,
      description: `${data.game.title} is an expansion. GGMetric scores full games only.`,
      robots: { index: false, follow: true },
    };
  const closed = data.lock?.band != null && CLOSED_BANDS.has(data.lock.band);
  const reading = closed ? data.prediction : data.shown;
  const metaToday = new Date().toISOString().slice(0, 10);
  const metaReleased =
    data.game.release_date != null &&
    data.game.release_date.slice(0, 10) <= metaToday;
  const description = gameAnswer({
    asOf: reading ? formatLongUtc(reading.created_at) : "the latest entry",
    title: data.game.title,
    band: reading?.band ?? null,
    flopRisk: reading?.flop_risk ?? null,
    outcome: data.lock?.band ?? null,
    lockLabel: null,
    context: {
      studio: data.game.studio_name ?? null,
      year: data.game.release_date ? data.game.release_date.slice(0, 4) : null,
      genre: data.game.genre,
      platforms: data.game.platforms ?? [],
      criticAvg: metricValue(data.metrics, "critic_avg"),
      steamPositive: metricValue(data.metrics, "owner_review_pct"),
    },
  });
  return pageMeta({
    title: gameTitle({
      title: data.game.title,
      scored: reading?.flop_risk != null,
      closed,
      outcome: data.lock?.band ?? null,
      released: metaReleased && !isCancelledPhase(data.game.phase),
    }),
    description: sentences(description.split(/(?<=\.)\s+/), DESC_MAX),
    path: `/games/${data.game.slug}`,
    index: await gameIndexable(data.game.slug),
    // The score card (opengraph-image) is what shows when a link is pasted into an argument.
    image: `/games/${data.game.slug}/opengraph-image`,
  });
}

function metricValue(
  metrics: { metric: string; value: number }[],
  name: string,
): number | null {
  const rows = metrics.filter((m) => m.metric === name);
  return rows.length ? rows[rows.length - 1].value : null;
}

export default async function GamePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await loadDbCovers();
  const { slug } = await params;
  const nextSlug = LEGACY_GAME_SLUGS[slug];
  if (nextSlug) redirect(`/games/${nextSlug}`);
  const data = await getGamePage(slug);
  if (!data) return <MissingSlug kind="game" slug={slug} />;

  const { game, prediction, lock, shown } = data;
  const closed = lock?.band != null && CLOSED_BANDS.has(lock.band);
  const reading = closed ? prediction : shown;
  const gap = bandsOff(prediction?.band ?? null, lock?.band ?? null);
  const sourceCount = data.sourceGroups.reduce(
    (sum, group) => sum + group.sources.length,
    0,
  );
  const today = new Date().toISOString().slice(0, 10);
  const highlightRows: HighlightRow[] = await addReadMore(
    data.events
      .filter(
        (event) =>
          !isUpcomingLaunch(event, today) &&
          highlightOutletAllowed(event.headline),
      )
      .map((event) => ({
        ...event,
        event_studio_slug: event.studio_slug,
        event_studio_name: event.studio_name,
        game_studio_slug: game.studio_slug,
        game_studio_name: game.studio_name,
        game_cancelled:
          event.game_slug === game.slug && isCancelledPhase(game.phase),
      })),
  );
  const aboutThisGame = highlightRows.filter(
    (row) => row.game_slug === game.slug,
  );
  const studioRecord =
    aboutThisGame.length > 0
      ? highlightRows.filter((row) => row.game_slug !== game.slug)
      : [];
  const allHighlights =
    aboutThisGame.length > 0 ? aboutThisGame : highlightRows;
  // Keep the page light: the 3 newest highlights show, everything older sits in the Earlier events dropdown.
  const byNewest = [...allHighlights].sort((a, b) =>
    (b.date ?? "").localeCompare(a.date ?? ""),
  );
  const shownHighlights = byNewest.slice(0, 3);
  const olderHighlights = byNewest.slice(3);
  const earlierEvents = [...olderHighlights, ...studioRecord];
  const lockDate = lockDateFor(game.release_date);
  const lockLabel =
    game.phase === "post_launch" && lockDate
      ? formatPrecision(lockDate, "day")
      : null;
  // Our call: the last official prediction by launch day. The launch-day call locks it (it can be saved a few days late).
  const releaseDay = game.release_date?.slice(0, 10) ?? null;
  const officials = data.snapshots.filter(
    (snapshot) => snapshot.is_official_prediction && snapshot.flop_risk != null,
  );
  const callSnap =
    [...officials]
      .reverse()
      .find(
        (snapshot) =>
          !releaseDay ||
          snapshot.created_at.slice(0, 10) <= releaseDay ||
          (snapshot.kind === "launch" &&
            snapshot.created_at.slice(0, 10) < addDaysIso(releaseDay, 15)),
      ) ??
    [...officials].reverse().find((snapshot) => snapshot.kind === "launch") ??
    null;
  const isMadeCall = (snapshot: { change_note: string | null } | null) =>
    (snapshot?.change_note ?? "").startsWith("Our call,");
  // A made call already counts the red flags before it, so flags are counted from its date.
  const baselineDate =
    (isMadeCall(reading) ? reading?.created_at.slice(0, 10) : null) ??
    data.snapshots
      .find((snapshot) => snapshot.flop_risk != null)
      ?.created_at.slice(0, 10) ??
    null;
  const assessment = assessGame({
    game: {
      title: game.title,
      slug: game.slug,
      studioName: game.studio_name,
      devStart: game.dev_start,
      releaseDate: game.release_date,
    },
    events: data.events.map((event) => ({
      id: event.id,
      type: event.type,
      date: event.date,
      datePrecision: event.date_precision,
      headline: event.headline,
      summary: event.summary,
      status: event.status,
      gameSlug: event.game_slug,
      sourceCount: event.sources.length,
    })),
    flopRisk: reading?.flop_risk ?? null,
    asOf: today,
    baselineDate,
    sweepNote: closed ? null : (reading?.change_note ?? null),
  });
  const shownRisk =
    game.is_dlc || reading?.flop_risk == null
      ? null
      : Math.min(100, reading.flop_risk + (closed ? 0 : assessment.added));
  const shownBand = game.is_dlc
    ? null
    : closed
      ? (prediction?.band ?? null)
      : assessment.added > 0 && shownRisk != null
        ? bandFromFlopRisk(shownRisk)
        : (reading?.band ?? null);
  const rangeLabel = assessment.range?.label ?? null;
  const breakdown =
    lock?.success_score != null ? await getSuccessBreakdown(lock.id) : [];
  const videos = await getGameVideos(game.slug);
  const cancelReason = isCancelledPhase(game.phase)
    ? await getCancellationReason(game.slug)
    : null;
  const stage = stageFor({
    phase: game.phase,
    release: releaseDay,
    today,
    locked: closed,
  });
  const latestMetric = (name: string) =>
    [...data.metrics]
      .reverse()
      .find((metric) => metric.metric === name && metric.as_of != null) ??
    [...data.metrics].reverse().find((metric) => metric.metric === name) ??
    null;
  const criticRow = latestMetric("critic_avg");
  const critic = criticRow
    ? {
        value: criticRow.value,
        count: latestMetric("critic_reviews")?.value ?? null,
        outlet: criticRow.outlet,
      }
    : null;
  const steamRow = latestMetric("owner_review_pct");
  const steam = steamRow
    ? {
        pct: steamRow.value,
        count: latestMetric("owner_review_count")?.value ?? null,
      }
    : null;
  const playerRow = latestMetric("player_rating");
  const players = playerRow
    ? {
        value: playerRow.value,
        count: latestMetric("player_ratings")?.value ?? 0,
      }
    : null;
  const steamPeak =
    Math.max(
      0,
      ...data.metrics
        .filter((metric) => metric.metric === "steam_peak")
        .map((metric) => metric.value),
    ) || null;
  // A shutdown since launch (the game's servers, or the studio itself) is a Flop whatever the reviews say.
  const ending = releaseDay
    ? data.events.find(
        (event) =>
          event.type === "shutdown" &&
          event.status === "confirmed" &&
          event.date != null &&
          event.date.slice(0, 10) >= releaseDay &&
          (event.game_slug === game.slug || event.game_slug == null),
      )
    : undefined;
  const ended = ending
    ? {
        label:
          ending.game_slug === game.slug
            ? "the game shutting down"
            : "the studio closing",
      }
    : null;
  // Console-only games never get a Steam player count; publisher-announced sales stand in for it.
  const onSteam =
    !game.platforms?.length ||
    game.platforms.some((p: string) => /pc|win|steam/i.test(p));
  const soldRow = latestMetric("units_sold");
  // Stored in millions (case files and the sales collector alike).
  const sold = soldRow
    ? {
        units: Math.round(soldRow.value * 1_000_000),
        label:
          soldRow.outlet && !/case file/i.test(soldRow.outlet)
            ? soldRow.outlet
            : null,
      }
    : null;
  // DLC and expansions aren't scored or graded: GGMetric rates full games only.
  const isDlc = game.is_dlc === true;
  const expectedPeak =
    !isDlc && stage === "landing" && steamPeak != null
      ? await studioExpectedPeak(game.id).catch(() => null)
      : null;
  const read =
    !isDlc && stage === "landing"
      ? earlyRead({
          critic,
          steam,
          players,
          steamPeak,
          ended,
          onSteam,
          sold,
          expectedPeak,
        })
      : null;
  // Before launch there is one number: our call is the current score and moves with confirmed news. It locks on
  // launch day; after that the call stays put and the early read tracks reviews and players.
  const liveCall =
    !isDlc && stage === "upcoming" && shownBand != null && shownRisk != null;
  const callView = liveCall
    ? {
        band: shownBand,
        flopRisk: shownRisk,
        dateLabel: formatPrecision(today, "day"),
        daysBefore: null,
        hindsight: false,
        live: true,
      }
    : !isDlc && callSnap?.band
      ? {
          band: callSnap.band,
          flopRisk:
            callSnap.flop_risk == null ? null : Math.round(callSnap.flop_risk),
          dateLabel: formatPrecision(callSnap.created_at.slice(0, 10), "day"),
          daysBefore: releaseDay
            ? Math.round(
                (Date.parse(releaseDay) -
                  Date.parse(callSnap.created_at.slice(0, 10))) /
                  86_400_000,
              )
            : null,
          // Saved after release (back-catalog and late imports): a hindsight score, not a pre-launch call.
          hindsight: Boolean(
            releaseDay &&
            callSnap.created_at.slice(0, 10) > releaseDay &&
            // A launch-day call saved a few days late is still a launch call, not hindsight.
            !(
              callSnap.kind === "launch" &&
              callSnap.created_at.slice(0, 10) < addDaysIso(releaseDay, 15)
            ),
          ),
          live: false,
        }
      : null;
  const currentView = shownBand
    ? { band: shownBand, flopRisk: shownRisk }
    : null;
  // Grade Day reveal: a call made before launch, graded on its final-grade run, within the last 30 days.
  const gradeReveal = Boolean(
    stage === "final" &&
    callView &&
    !callView.hindsight &&
    (callView.daysBefore ?? 0) > 0 &&
    lock?.success_score != null &&
    lockDate &&
    today >= lockDate &&
    today <= addDaysIso(lockDate, 30),
  );
  const callDate = callDateFor(releaseDay);
  const callDateLabel =
    callDate && callDate > today ? formatPrecision(callDate, "day") : null;
  const releaseLabel = releaseDay
    ? formatPrecision(releaseDay, "day")
    : (game.release_window ?? null);
  const answer = isDlc
    ? `${game.title} is an expansion, not a full game. GGMetric scores and grades full games only, so it has no Flop Risk or grade; its studio's record covers it.`
    : isCancelledPhase(game.phase)
      ? `${game.title} is cancelled.${cancelReason ? ` ${cancelReason.headline.replace(/\.$/, "")}.` : ""} GGMetric keeps its score history as the record${shownRisk != null && shownBand ? `; its last Flop Risk was ${shownRisk} (${shownBand})` : ""}.`
      : stageAnswer({
          title: game.title,
          stage,
          call: callView
            ? {
                band: callView.band,
                flopRisk: callView.flopRisk,
                dateLabel: callView.dateLabel,
                hindsight: callView.hindsight,
              }
            : null,
          current: currentView,
          read,
          outcome: lock?.band ?? null,
          releaseLabel: releaseDay
            ? `on ${formatPrecision(releaseDay, "day")}`
            : null,
          keyDate: stage === "landing" ? lockLabel : callDateLabel,
        });
  const signalNames = {
    ...data.usedVersion?.weights.signalMeta,
    ...data.latestVersion?.weights.signalMeta,
  } as Record<string, { name: string } | undefined>;
  const topRisks = data.signals
    .filter((signal) => signal.value != null && signal.value >= 6)
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0))
    .slice(0, 2)
    .map((signal) => signalNames[signal.signal]?.name)
    .filter((name): name is string => Boolean(name));
  const released =
    game.release_date != null && game.release_date.slice(0, 10) <= today;
  const triviaFacts = await getGameTrivia(game.id).catch(() => null);
  const topSignal = data.signals
    .filter((signal) => signal.value != null)
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0))[0];
  const delayEvents = data.events
    .filter(
      (event) =>
        event.type === "delay" &&
        event.game_slug === game.slug &&
        event.status === "confirmed",
    )
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  const trivia = triviaFacts
    ? gameTrivia({
        title: game.title,
        studioName: game.studio_name,
        stage,
        today,
        flopRisk: shownRisk,
        band: shownBand,
        devStart: game.dev_start,
        releaseDate: releaseDay,
        delays: {
          count: delayEvents.length,
          latest: delayEvents[0]?.headline ?? null,
        },
        directors: [
          ...new Set(
            data.roles
              .filter((role) => /director/i.test(role.title))
              .map((role) => role.person_name),
          ),
        ],
        topRisk: topSignal
          ? {
              name: signalNames[topSignal.signal]?.name ?? topSignal.signal,
              value: topSignal.value ?? 0,
              reason: topSignal.reason,
            }
          : null,
        rank: data.rank
          ? { rank: data.rank.risk_rank, of: data.rank.scored_count }
          : null,
        studio: {
          founded: triviaFacts.founded,
          location: triviaFacts.location ?? game.studio_location,
          graded: triviaFacts.graded,
          last: triviaFacts.last,
        },
        services: {
          gamePass: triviaFacts.gamePass,
          psPlus: triviaFacts.psPlus,
        },
        critic: critic?.value ?? null,
        players: steam
          ? { value: steam.pct, from: "Steam" }
          : players && players.count >= 10
            ? { value: players.value, from: "IGDB" }
            : null,
        steamPeak,
        read: read?.band ?? null,
        lockLabel,
      })
    : [];
  const faq = gameFaq({
    title: game.title,
    answer,
    cancelled: isCancelledPhase(game.phase),
    cancelReason: cancelReason?.headline ?? null,
    flopRisk: closed ? (prediction?.flop_risk ?? null) : shownRisk,
    band: shownBand,
    hindsight: callView?.hindsight ?? false,
    closed,
    outcome: lock?.band ?? null,
    topRisks,
    released,
    trivia,
    landing:
      stage === "landing"
        ? {
            band: read?.band ?? null,
            basis: read?.basis ?? null,
            callBand: callView?.hindsight ? null : (callView?.band ?? null),
            lockLabel,
            missing: read?.missing ?? [],
          }
        : null,
    releaseLabel: game.release_date
      ? formatPrecision(game.release_date, "day")
      : null,
    releaseWindow: game.release_window,
    asOf: formatPrecision(today, "day"),
    studioName: game.studio_name,
    publisherName: game.publisher_name,
    platforms: game.platforms,
  });
  const sharePost =
    shownRisk == null || !shownBand
      ? `${game.title} on GGMetric: score history, studio record, and news. {url}`
      : isCancelledPhase(game.phase)
        ? `${game.title} is cancelled. GGMetric's last Flop Risk was ${shownRisk} (${shownBand}). Full record: {url}`
        : closed && lock?.band
          ? `${game.title} closed as ${lock.band}. GGMetric called ${prediction?.band ?? "it"} at Flop Risk ${prediction?.flop_risk ?? shownRisk}. Receipts: {url}`
          : `${game.title}: GGMetric Flop Risk ${shownRisk}/100 (${shownBand}) as of ${formatPrecision(today, "day")}.${topRisks.length ? ` Biggest risks: ${topRisks.join(", ")}.` : ""} Why: {url}`;
  const snapshotKeys = snapshotKeyById(
    data.snapshots.map((snapshot) => ({
      id: snapshot.id,
      createdAt: snapshot.created_at,
    })),
  );
  const chartRange =
    reading?.flop_risk == null || !assessment.range
      ? null
      : confidenceRange(reading.flop_risk, assessment.range.halfWidth);
  const storeInfo = isCancelledPhase(game.phase)
    ? null
    : await loadStoreInfo(game.slug).catch(() => null);
  const buyButtons = storeInfo ? storeButtons(storeInfo) : [];
  // Add-ons shown on the full game's page, each with its own store buttons. Never graded.
  const expansions = isDlc ? [] : await listExpansions(game.id).catch(() => []);
  const expansionButtons = Object.fromEntries(
    await Promise.all(
      expansions.map(async (item) => {
        const info = await loadStoreInfo(item.slug).catch(() => null);
        return [item.slug, info ? storeButtons(info) : []] as const;
      }),
    ),
  );

  const shownMetrics = [...new Set(data.metrics.map((metric) => metric.metric))]
    .map((name) => latestMetric(name))
    .filter((metric): metric is NonNullable<typeof metric> => metric != null)
    .filter(
      (metric) =>
        // Only metrics with a reader-facing name, and never a zero (a 0 viewers tile reads as broken).
        metric.value > 0 && METRIC_NAMES[metric.metric] != null,
    );

  const metricTiles = (
    <ul className="mt-3 grid grid-cols-2 gap-2">
      {shownMetrics.map((metric) => (
        <li
          key={metric.id}
          className="rounded-md bg-card px-3 py-2.5 ring-1 ring-white/10"
        >
          <div className="text-xl font-extrabold tabular-nums">
            {metricLabel(metric.metric, metric.value)}
          </div>
          <div className="mt-0.5 text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            {metricName(metric.metric)}
          </div>
          {metric.outlet ? (
            <div className="mt-1 text-[11px] text-white/55">
              {metric.outlet}
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );

  const flagsAndTimeline = (
    <>
      <RedFlagList
        flags={assessment.flags}
        baselineLabel={
          baselineDate ? formatPrecision(baselineDate, "day") : null
        }
        added={closed ? 0 : assessment.added}
      />

      <ScoreTimeline
        model={buildScoreTimeline({
          title: game.title,
          gameSlug: game.slug,
          devStart: game.dev_start,
          today,
          releaseDate: game.release_date,
          confidence: chartRange
            ? {
                low: chartRange.low,
                high: chartRange.high,
                label: chartRange.label,
              }
            : null,
          // Only news shown on this page, so every pin links to its story here.
          events: highlightRows.map((event) => ({
            id: event.id,
            type: event.type,
            date: event.date,
            datePrecision: event.date_precision,
            headline: event.headline,
            status: event.status,
            gameSlug: event.game_slug,
          })),
          snapshots: data.snapshots.map((snapshot) => {
            const launchCall = isLaunchDayCall({
              official: snapshot.is_official_prediction,
              snapshotAt: snapshot.created_at,
              releaseDate: game.release_date,
              phase: game.phase,
              today,
            });
            const ours = snapshot.id === callSnap?.id;
            return {
              id: snapshot.id,
              createdAt: snapshot.created_at,
              kind: ours
                ? callView?.hindsight
                  ? "Hindsight score"
                  : "Our call"
                : snapshotKindLabel(snapshot.kind, launchCall),
              flopRisk: snapshot.flop_risk,
              band: snapshot.band,
              official: ours,
              note: snapshot.change_note,
              href: `/games/${game.slug}/snapshots/${snapshotKeys.get(snapshot.id) ?? snapshot.id}`,
            };
          }),
        })}
      />
    </>
  );
  const metricRanking = (
    <section>
      <h2 className="text-2xl font-extrabold tracking-tight">Metric ranking</h2>
      <p className="mt-1 mb-3 text-sm text-muted-foreground">
        Highest risk first, on the same 0–100 scale as Flop Risk: 0 is safe, 100
        is high risk. The percent next to each is how much it counts.
      </p>
      <SignalPanel
        heading={null}
        ranked
        signals={data.signals}
        used={data.usedVersion?.weights ?? null}
        latest={data.latestVersion?.weights ?? null}
        note={null}
      />
    </section>
  );
  // Graded games tuck the working (red flags, score history, signals) into one dropdown so the result leads.
  const scoringSections =
    stage === "final" ? (
      <>
        {flagsAndTimeline}
        {metricRanking}
      </>
    ) : (
      metricRanking
    );

  const overview = (
    <div className="flex flex-col gap-8">
      <GameHero
        slug={game.slug}
        title={game.title}
        studioSlug={game.studio_slug}
        studioName={game.studio_name}
        indie={isIndieStudio(game.studio_slug)}
        publisher={game.publisher_name}
        publisherSlug={game.publisher_slug}
        platforms={game.platforms}
        genre={game.genre}
        releaseWindow={displayRelease(game.release_date, game.release_window)}
        closed={closed}
        outcome={lock?.band ?? null}
        predictedBand={shownBand}
        flopRisk={shownRisk}
        rangeLabel={rangeLabel}
        gapLabel={gap == null ? null : bandsOffLabel(gap)}
        cancelled={isCancelledPhase(game.phase)}
        cancelReason={cancelReason}
        statusLabel={
          isDlc
            ? "Expansion · Not scored"
            : stage === "upcoming"
              ? "Upcoming"
              : stage === "landing"
                ? "Out now · Grading"
                : stage === "final"
                  ? "Graded"
                  : null
        }
        summary={
          stage === "cancelled" ? null : (
            <HeroSummary
              stage={stage}
              callBand={
                stage === "upcoming"
                  ? (callView?.band ?? shownBand)
                  : (callView?.band ?? null)
              }
              callLabel={
                callView
                  ? callView.hindsight
                    ? "Hindsight Score"
                    : "Our Call"
                  : "No Call Made"
              }
              flopRisk={callView?.flopRisk ?? shownRisk}
              resultBand={
                stage === "final" ? (lock?.band ?? null) : (read?.band ?? null)
              }
              lockLabel={lockLabel}
              verdict={
                stage === "final"
                  ? shiftLabel(
                      callView?.band ?? null,
                      lock?.band ?? null,
                      callView?.hindsight ? "hindsight" : "we",
                    )
                  : stage === "landing" && read
                    ? read.band
                      ? `${shiftLabel(callView?.band ?? null, read.band, callView?.hindsight ? "hindsight" : "we") ?? "Early read"}, so far`
                      : "Too early to call"
                    : null
              }
            />
          )
        }
      />

      <p className="max-w-3xl text-base leading-7 text-white/85">{answer}</p>

      <StoreButtons
        buttons={buyButtons}
        title={game.title}
        released={released}
      />
      {isDlc && game.parent_slug ? (
        <p className="text-sm text-white/70">
          Part of{" "}
          <Link
            href={`/games/${game.parent_slug}`}
            className="font-semibold text-[#5ee08a] hover:underline"
          >
            {game.parent_title}
          </Link>
          , where it&apos;s listed with the game&apos;s other expansions.
        </p>
      ) : null}
      <RelatedReading articles={articlesForGame(slug)} />
      <Expansions items={expansions} buttons={expansionButtons} today={today} />

      <CallStory
        slug={game.slug}
        title={game.title}
        stage={stage}
        call={callView}
        current={currentView}
        read={read}
        outcome={lock?.band ?? null}
        successScore={lock?.success_score ?? null}
        releaseLabel={
          releaseDay ? formatPrecision(releaseDay, "day") : releaseLabel
        }
        callDateLabel={callDateLabel}
        lockLabel={lockDate ? formatPrecision(lockDate, "day") : null}
        critic={critic}
        steam={steam}
        players={players}
        steamPeak={steamPeak}
        reveal={gradeReveal}
      />

      {stage === "upcoming" ? (
        <Link
          href={hypePath("good", game.slug)}
          className="flex items-center justify-between gap-3 rounded-md bg-card px-4 py-3 text-sm ring-1 ring-white/10 transition hover:ring-[#5ee08a]/60"
        >
          <span>
            <span className="font-mono text-[10px] tracking-[0.18em] text-[#5ee08a] uppercase">Hype Check</span>{" "}
            <span className="font-semibold text-white">
              {hypeQuestion("good", game.title)} Worth full price? Will it slip? Four quick questions.
            </span>
          </span>
          <span aria-hidden className="text-[#5ee08a]">&rarr;</span>
        </Link>
      ) : null}

      <TrailerStrip title={game.title} videos={videos} />

      {stage === "final" ? null : flagsAndTimeline}

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,24rem)]">
        <section className="min-w-0 max-lg:order-2">
          <h2 className="mb-1 text-2xl font-extrabold tracking-tight">
            Highlights
          </h2>
          {shownHighlights.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No events are linked to this game.
            </p>
          ) : (
            <HighlightBoard
              rows={shownHighlights}
              types={[...new Set(shownHighlights.map((row) => row.type))]}
              games={[{ slug: game.slug, title: game.title }]}
              studios={[{ slug: game.studio_slug, name: game.studio_name }]}
              filters={{
                type: "all",
                game: "all",
                studio: "all",
                impact: "all",
                sort: "date",
              }}
              showFilters={false}
              context={{
                hideGameSlug: game.slug,
                hideStudioSlug: game.studio_slug,
              }}
              showSummary
            />
          )}
          {earlierEvents.length > 0 ? (
            <details className="mt-3 border-t border-white/10 pt-3">
              <summary className="cursor-pointer text-sm font-semibold text-[#5ee08a]">
                Earlier events ({earlierEvents.length})
              </summary>
              <div className="mt-2">
                <HighlightBoard
                  rows={earlierEvents}
                  types={[...new Set(earlierEvents.map((row) => row.type))]}
                  games={[{ slug: game.slug, title: game.title }]}
                  studios={[{ slug: game.studio_slug, name: game.studio_name }]}
                  filters={{
                    type: "all",
                    game: "all",
                    studio: "all",
                    impact: "all",
                    sort: "date",
                  }}
                  showFilters={false}
                  context={{
                    hideGameSlug: game.slug,
                    hideStudioSlug: game.studio_slug,
                  }}
                  showSummary
                />
              </div>
            </details>
          ) : null}
          {/* Questions sit under the highlights so the left column runs as long as Score Details on the right. */}
          <div className="mt-10">
            <GameFaq items={faq} />
          </div>
        </section>

        <section
          id="score-status"
          className="min-w-0 max-lg:order-1 lg:sticky lg:top-16"
        >
          <h2 className="text-2xl font-extrabold tracking-tight">
            Score Details
          </h2>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-6 rounded-md bg-card px-5 py-5 ring-1 ring-white/10">
            {closed && lock?.band ? (
              <div>
                <div className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-black">
                    <Lock className="size-4" aria-hidden />
                    <span className="sr-only">Closed</span>
                  </span>
                  <div
                    className="text-5xl font-extrabold tracking-tight uppercase"
                    style={{ color: BAND_COLOR[lock.band] ?? "white" }}
                  >
                    {lock.band}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                {/* After launch the call is locked, so the ring shows the call; before launch it is the live call. */}
                <ScoreRing
                  value={
                    stage === "landing" && callView?.flopRisk != null
                      ? callView.flopRisk
                      : shownRisk
                  }
                  caption={
                    stage === "landing" && callView ? "OUR CALL" : "FLOP RISK"
                  }
                  band={
                    stage === "landing" && callView ? callView.band : shownBand
                  }
                />
                <div>
                  {rangeLabel && stage !== "landing" ? (
                    <p className="text-lg font-semibold tabular-nums">
                      {rangeLabel}
                    </p>
                  ) : null}
                  <p className="max-w-xs text-sm text-muted-foreground">
                    {stage === "landing"
                      ? callView
                        ? `Call locked at launch. ${read?.band ? `Landing ${read.band} so far.` : "Early read still coming in."}${lockLabel ? ` Final grade ${lockLabel}.` : ""}`
                        : `No call before launch.${lockLabel ? ` Final grade ${lockLabel}.` : ""}`
                      : shownBand
                        ? `Our call: ${shownBand}. Moves with confirmed news until launch day.`
                        : "Still open. This game was not given a Flop Risk."}
                  </p>
                </div>
              </div>
            )}
          </div>
          {lock?.success_score != null && breakdown.length ? (
            <SuccessBreakdown
              score={lock.success_score}
              band={lock.band}
              rows={breakdown}
              gradeDays={lockDaysFor(game.release_date)}
            />
          ) : null}
          <CiteControl
            path={`/games/${game.slug}`}
            citation={citationLine({
              subject: game.title,
              detail: scoreCitation(
                closed,
                reading && shownRisk != null
                  ? { ...reading, flop_risk: shownRisk, band: shownBand }
                  : reading,
                lock,
                prediction,
              ),
            })}
            compact
          />
          {shownMetrics.length ? (
            // Graded games lead with the breakdown, so the raw numbers sit one click away.
            lock?.success_score != null && breakdown.length ? (
              <details className="mt-3">
                <summary className="cursor-pointer text-xs font-semibold text-[#5ee08a]">
                  The numbers behind it ({shownMetrics.length})
                </summary>
                {metricTiles}
              </details>
            ) : (
              metricTiles
            )
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              No public results were stored for this game.
            </p>
          )}
          {data.roles.length ? (
            <p className="mt-3 text-sm text-muted-foreground">
              {data.roles.map((role, index) => (
                <span key={`${role.person_slug}-${role.title}`}>
                  {index > 0 ? " · " : ""}
                  {role.title}:{" "}
                  <Link
                    href={`/people/${role.person_slug}`}
                    className="text-[#5ee08a] hover:underline"
                  >
                    {role.person_name}
                  </Link>
                </span>
              ))}
            </p>
          ) : null}
          <details className="mt-3">
            <summary className="cursor-pointer text-xs font-semibold text-[#5ee08a]">
              What is not scored
            </summary>
            <dl className="mt-3 grid max-w-xl grid-cols-[9rem_1fr] gap-y-2 text-sm">
              <dt className="text-muted-foreground">{FINAL_SCORE_LABEL}</dt>
              <dd>
                {(prediction?.success_score ?? lock?.success_score) != null
                  ? finalFlopScore(
                      Number(prediction?.success_score ?? lock?.success_score),
                    )
                  : "Not scored"}
              </dd>
              <dt className="text-muted-foreground">Live Risk</dt>
              <dd>
                {prediction?.live_risk ?? lock?.live_risk ?? "Not scored"}
              </dd>
              <dt className="text-muted-foreground">Development</dt>
              <dd>
                {game.dev_start
                  ? `${game.dev_start.slice(0, 4)}, year only`
                  : "Not in the case file"}
              </dd>
              {lockLabel ? (
                <>
                  <dt className="text-muted-foreground">Closes</dt>
                  <dd>{lockLabel}</dd>
                </>
              ) : null}
            </dl>
            <p className="mt-3 max-w-3xl text-sm text-muted-foreground">
              {data.latestVersion?.weights.successGap}
            </p>
            {game.co_developers.length ? (
              <p className="mt-2 text-sm text-muted-foreground">
                With {game.co_developers.join(", ")}
              </p>
            ) : null}
          </details>
        </section>
      </div>

      {stage === "final" ? (
        <details className="group rounded-md bg-card px-5 py-4 ring-1 ring-white/10">
          <summary className="cursor-pointer list-none text-lg font-extrabold tracking-tight [&::-webkit-details-marker]:hidden">
            How we scored it
            <span className="ml-2 text-sm font-semibold text-[#5ee08a] group-open:hidden">
              Show
            </span>
            <span className="ml-2 hidden text-sm font-semibold text-[#5ee08a] group-open:inline">
              Hide
            </span>
          </summary>
          <p className="mt-1 text-sm text-muted-foreground">
            The red flags, score history and the eight risk signals behind{" "}
            {callView?.hindsight ? "our hindsight score" : "our call"}.
          </p>
          <div className="mt-5 flex flex-col gap-8">{scoringSections}</div>
        </details>
      ) : (
        scoringSections
      )}

      <ShareKit
        path={`/games/${game.slug}`}
        title={game.title}
        post={sharePost}
      />
    </div>
  );

  const description = gameAnswer({
    asOf: reading ? formatLongUtc(reading.created_at) : "the latest entry",
    title: game.title,
    band: reading?.band ?? null,
    flopRisk: reading?.flop_risk ?? null,
    outcome: lock?.band ?? null,
    lockLabel: null,
    context: {
      studio: game.studio_name ?? null,
      year: game.release_date ? game.release_date.slice(0, 4) : null,
      genre: game.genre,
      platforms: game.platforms ?? [],
      criticAvg: metricValue(data.metrics, "critic_avg"),
      steamPositive: metricValue(data.metrics, "owner_review_pct"),
    },
  });

  return (
    <div>
      <JsonLd
        data={gameStructuredData({
          origin: siteOrigin(),
          title: game.title,
          description,
          path: `/games/${game.slug}`,
          platforms: game.platforms,
          genre: game.genre,
          studioName: game.studio_name,
          studioPath: `/studios/${game.studio_slug}`,
          publisherName: game.publisher_name,
          publisherPath: game.publisher_slug
            ? `/publishers/${game.publisher_slug}`
            : null,
          releaseDate: game.release_date,
          today,
          flopRisk: reading?.flop_risk ?? null,
          successScore: reading?.success_score ?? null,
          faq,
        })}
      />
      <p className="mb-4 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-[#5ee08a]">
          Scoreboard
        </Link>
        {" / "}
        <Link
          href={`/studios/${game.studio_slug}`}
          className="hover:text-[#5ee08a]"
        >
          {game.studio_name}
        </Link>
        {" / "}
        {game.title}
      </p>
      <PageTabs
        overview={overview}
        sources={<SourceGroups groups={data.sourceGroups} />}
        sourceCount={sourceCount}
      />
    </div>
  );
}

function scoreCitation(
  closed: boolean,
  reading: {
    flop_risk: number | null;
    band: string | null;
    created_at: string;
  } | null,
  lock: { band: string | null } | null,
  prediction: { band: string | null } | null,
) {
  if (!reading || reading.flop_risk == null) return "no Flop Risk stored";
  const when = formatLongUtc(reading.created_at);
  if (closed) {
    return `Flop Risk ${reading.flop_risk} (called ${prediction?.band ?? "unscored"}, locked ${lock?.band ?? "unscored"}), ${when}`;
  }
  return `Flop Risk ${reading.flop_risk}${reading.band ? ` (${reading.band})` : ""}, ${when}`;
}

/** Score Details tiles. A metric with no name here isn't shown (raw keys like TWITCH_VIEWERS were leaking). */
const METRIC_NAMES: Record<string, string> = {
  critic_avg: "Critic average",
  player_rating: "Player rating",
  units_sold: "Units sold",
  steam_peak: "Steam peak players",
  owner_review_pct: "Owner reviews positive",
  owner_review_count: "Owner reviews",
  twitch_viewers: "Twitch viewers",
  yt_views: "Trailer views",
};

function metricName(metric: string) {
  return METRIC_NAMES[metric] ?? metric;
}

function metricLabel(metric: string, value: number) {
  if (metric === "units_sold") return `${value}M`;
  if (metric === "owner_review_pct") return `${value}%`;
  if (
    ["steam_peak", "owner_review_count", "twitch_viewers", "yt_views"].includes(
      metric,
    )
  ) {
    return new Intl.NumberFormat("en-US", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value);
  }
  return String(value);
}
