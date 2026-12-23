import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CASE_GAMES, PEOPLE, STUDIOS } from "../db/case-data";
import { EXPECTED_CASE_FILE_FLOP_RISK } from "../lib/expected-flop-risk";
import { CASE_FILE_WEIGHTS, flopRisk, VERSION_1_WEIGHTS } from "../lib/scoring";
import type { SignalValues } from "../lib/scoring";
import { pickVideos } from "./igdb";
import { findExisting, titleKey } from "./dedupe";
import { codeFor, dailyStates, hourlyDayState } from "./status";
import { wikidataDate } from "./dossier";
import { discordLine } from "./discord";
import { sentimentReason, sentimentValue } from "./sentiment";
import { diffLists, storeTitle } from "./gamepass";
import { gamePassEntry } from "../lib/gamepass";
import { cleanLineup, lineupPosts } from "./psplus";
import { buildClusters, classifyItem, classifyType, matchSubject, showcaseMatchesArticleDate, TRACKED_STUDIOS } from "./extract";
import { applySignals, planScore } from "./objective";
import { parseFeed } from "./rss";
import { summarizeRun } from "./record";
import { factSourceNotes, reviewPercent, steamAppIdFromUrl } from "./facts";
import { CADENCE_MS, DAY_MS, cadenceMs, followingRun, nextScheduledRun, resolveNextRun } from "./schedule";
import { clipSentence, phaseForRelease, retentionScore, weightedSuccess } from "./lifecycle";
import { summarizeForHealth } from "./health";
import { resolveWindow } from "./run";
import { requireSources } from "./store";
import type { Catalog, Cluster, FeedItem } from "./types";

const TARGETS = ["bioware", "the-coalition"];

function catalog(): Catalog {
  return {
    studios: STUDIOS.map((studio) => ({ slug: studio.slug, name: studio.name })),
    games: CASE_GAMES.map((game) => ({
      slug: game.slug,
      title: game.title,
      studio: game.studio,
      phase: game.phase,
    })),
    people: PEOPLE.map((person) => ({ slug: person.slug, name: person.name })),
  };
}

function item(partial: Partial<FeedItem> & Pick<FeedItem, "title" | "url" | "outlet">): FeedItem {
  return {
    publishedAt: "2026-10-21T18:00:00.000Z",
    host: "example.com",
    ...partial,
  };
}

const EDAY = CASE_GAMES.find((game) => game.slug === "gears-of-war-e-day");
const EDAY_SIGNALS = EDAY?.signals;
if (!EDAY_SIGNALS) throw new Error("E-Day signals missing");

function week(): FeedItem[] {
  return [
    item({
      title: "BioWare Update - BioWare Blog",
      url: "https://news.google.com/rss/articles/bioware-blog",
      outlet: "BioWare Blog",
      host: "blog.bioware.com",
      publishedAt: "2026-10-21T17:07:13.000Z",
    }),
    item({
      title: "EA is shutting down BioWare - The Verge",
      url: "https://news.google.com/rss/articles/verge-shutdown",
      outlet: "The Verge",
      host: "theverge.com",
    }),
    item({
      title: "Video game developer BioWare shuts down, next 'Mass Effect' canceled amid broader layoffs at EA - AP News",
      url: "https://news.google.com/rss/articles/ap-shutdown",
      outlet: "AP News",
      host: "apnews.com",
    }),
    item({
      title: "EA to shutter BioWare studio, cut jobs as it narrows game slate - Reuters",
      url: "https://news.google.com/rss/articles/reuters-shutdown",
      outlet: "Reuters",
      host: "reuters.com",
    }),
    item({
      title: "BioWare is closing down and Mass Effect 5 is cancelled - Eurogamer.net",
      url: "https://www.eurogamer.net/bioware-closing",
      outlet: "Eurogamer",
      host: "eurogamer.net",
    }),
    item({
      title: "Mass Effect 5 trailer leaks following BioWare shutdown - The Verge",
      url: "https://news.google.com/rss/articles/verge-leak",
      outlet: "The Verge",
      host: "theverge.com",
      publishedAt: "2026-10-22T18:14:24.000Z",
    }),
    item({
      title: "A Mass Effect 5 Trailer Featuring Liara Appears To Have Leaked - Game Informer",
      url: "https://news.google.com/rss/articles/gi-leak",
      outlet: "Game Informer",
      host: "gameinformer.com",
      publishedAt: "2026-10-22T19:00:00.000Z",
    }),
    item({
      title: "Why BioWare’s Neverwinter Nights still has thousands of active players - Ars Technica",
      url: "https://news.google.com/rss/articles/nwn",
      outlet: "Ars Technica",
      host: "arstechnica.com",
      publishedAt: "2026-10-17T11:00:00.000Z",
    }),
    item({
      title: "Ex-BioWare boss and Mass Effect director Casey Hudson says he'll forever be grateful - PC Gamer",
      url: "https://news.google.com/rss/articles/casey",
      outlet: "PC Gamer",
      host: "pcgamer.com",
    }),
    item({
      title: "Financial Stability is Survivor Safety: Why the Coalition Opposes I-645",
      url: "https://example.com/politics",
      outlet: "WSCADV",
      host: "wscadv.org",
    }),
    item({
      title: "Gears of War: E-Day Reportedly Cost Over $500 Million, as Xbox Layoff Fears Loom - Wccftech",
      url: "https://news.google.com/rss/articles/budget",
      outlet: "Wccftech",
      host: "wccftech.com",
      publishedAt: "2026-10-22T12:00:00.000Z",
    }),
    item({
      title: "Xbox NIGHTMARE: Massive Layoffs Coming After Gears of War E-Day FLOPS HARD! - YouTube",
      url: "https://www.youtube.com/watch?v=abc",
      outlet: "YouTube",
      host: "youtube.com",
    }),
    item({
      title: "Gears of War: E-Day review - GamesBeat",
      url: "https://gamesbeat.com/e-day-review",
      outlet: "GamesBeat",
      host: "gamesbeat.com",
      publishedAt: "2026-10-20T12:00:00.000Z",
    }),
    item({
      title: "Gears Of War: E-Day Gets Its Third Update On Xbox & PC, Full Patch Notes Revealed - Pure Xbox",
      url: "https://www.purexbox.com/e-day-patch",
      outlet: "Pure Xbox",
      host: "purexbox.com",
      publishedAt: "2026-10-22T15:00:00.000Z",
    }),
    item({
      title: "Gears of War: E-Day October 22 Hotfix Patch Notes - TwistedVoxel",
      url: "https://twistedvoxel.com/e-day-hotfix",
      outlet: "TwistedVoxel",
      host: "twistedvoxel.com",
      publishedAt: "2026-10-22T16:00:00.000Z",
    }),
    item({
      title: "Interview: The Coalition’s Design Director Raul Figueroa on Gears of War: E-Day",
      url: "https://example.com/interview",
      outlet: "The AU Review",
      host: "theaureview.com",
    }),
    item({
      title: "Video Game Industry Responds to BioWare Shutting Down - Polygon",
      url: "https://www.polygon.com/bioware-reacts",
      outlet: "Polygon",
      host: "polygon.com",
    }),
  ];
}

describe("rss parse", () => {
  it("keeps the headline and link and drops the article body", () => {
    const xml = `<?xml version="1.0"?>
      <rss><channel><item>
        <title>BioWare is closing down</title>
        <link>https://www.example.com/story</link>
        <pubDate>Wed, 21 Oct 2026 17:00:00 GMT</pubDate>
        <description>FULL ARTICLE TEXT SHOULD NOT SURVIVE and neither should this paragraph.</description>
        <content:encoded>EVEN LONGER BODY of the copyrighted article.</content:encoded>
        <source url="https://www.example.com">Example News</source>
      </item></channel></rss>`;
    const parsed = parseFeed(xml, "Example News");
    assert.equal(parsed.length, 1);
    assert.deepEqual(Object.keys(parsed[0]).sort(), ["host", "outlet", "publishedAt", "title", "url"]);
    const packed = JSON.stringify(parsed[0]);
    assert.equal(packed.includes("FULL ARTICLE"), false);
    assert.equal(packed.includes("EVEN LONGER"), false);
    assert.equal(parsed[0].url, "https://www.example.com/story");
    assert.equal(parsed[0].outlet, "Example News");
  });
});

describe("showcase dates", () => {
  it("does not keep a Summer Game Fest story on an October article date", () => {
    assert.equal(
      showcaseMatchesArticleDate("Fable gets new release date at Summer Game Fest 2026, trailer, more", "2026-10-20T20:15:22.000Z"),
      false,
    );
    assert.equal(
      showcaseMatchesArticleDate("Fable gets new release date at Summer Game Fest 2026", "2026-06-06T16:00:00.000Z"),
      true,
    );
    const filed = classifyItem(
      item({
        title: "Fable gets new release date at Summer Game Fest 2026, trailer, more",
        url: "https://www.dexerto.com/fable-summer-game-fest",
        outlet: "Dexerto",
        host: "www.dexerto.com",
        publishedAt: "2026-10-20T20:15:22.000Z",
      }),
      catalog(),
      new Set(["playground"]),
    );
    assert.equal(filed, null);
  });

  it("drops an aggregator outlet", () => {
    const filed = classifyItem(
      item({
        title: "Mass Effect Trailer Surfaces After Reported BioWare Shutdown",
        url: "https://findarticles.com/mass-effect-trailer",
        outlet: "FindArticles",
        host: "findarticles.com",
      }),
      catalog(),
      new Set(["bioware"]),
    );
    assert.equal(filed, null);
  });
});

describe("matching", () => {
  const games = catalog();

  it("does not attach Mass Effect 5 or a political coalition to an existing game", () => {
    assert.equal(
      matchSubject("EA cancels Mass Effect 5 and shuts down BioWare", games, new Set(TARGETS))?.game,
      null,
    );
    assert.equal(
      matchSubject("the next Mass Effect is canceled as BioWare shuts down", games, new Set(TARGETS))?.studio,
      "bioware",
    );
    assert.equal(
      matchSubject("the next Mass Effect is canceled as BioWare shuts down", games, new Set(TARGETS))?.game,
      null,
    );
    assert.equal(matchSubject("Why the Coalition Opposes I-645", games, new Set(TARGETS)), null);
    assert.equal(
      matchSubject("Gears of War: E-Day review", games, new Set(TARGETS))?.game,
      "gears-of-war-e-day",
    );
    assert.notEqual(
      matchSubject("Gears of War: E-Day review", games, new Set(TARGETS))?.game,
      "gears-of-war",
    );
  });

  it("merges the BioWare closure, keeps the leak unconfirmed, and files E-Day reviews and patches", () => {
    const clusters = buildClusters(week(), games, TARGETS);
    const shutdown = clusters.find((cluster) => cluster.type === "shutdown");
    assert.ok(shutdown);
    assert.equal(shutdown.studio, "bioware");
    assert.equal(shutdown.game, null);
    assert.equal(shutdown.status, "confirmed");
    assert.equal(shutdown.sources.length >= 4, true);
    assert.equal(shutdown.headline.includes("reports"), true);
    assert.equal(shutdown.headline.includes("GGMetric"), false);
    assert.equal(shutdown.headline.includes("official update"), true);
    assert.equal(
      clusters.filter((cluster) => cluster.type === "shutdown").length,
      1,
    );
    const leak = clusters.find((cluster) => cluster.leak);
    assert.ok(leak);
    assert.equal(leak.type, "reveal");
    assert.equal(leak.status, "unconfirmed");
    assert.equal(leak.game, null);
    assert.notEqual(leak.headline, shutdown.headline);
    const review = clusters.find((cluster) => cluster.type === "review");
    assert.equal(review?.game, "gears-of-war-e-day");
    assert.equal(review?.status, "confirmed");
    const patch = clusters.find((cluster) => cluster.type === "patch");
    assert.equal(patch?.game, "gears-of-war-e-day");
    assert.equal(patch?.sources.length, 1);
    assert.equal(
      clusters.some((cluster) => cluster.type === "layoffs"),
      false,
    );
    assert.equal(
      clusters.some((cluster) => /neverwinter|casey hudson|i-645|youtube|500 million|responds to/i.test(cluster.headline)),
      false,
    );
    assert.equal(
      shutdown.sources.some((source) => /responds to/i.test(source.title)),
      false,
    );
    for (const cluster of clusters) requireSources(cluster);
  });
});

describe("scoring the sweep", () => {
  it("leaves E-Day on the case-file Flop Risk when nothing objective is confirmed", () => {
    const clusters = buildClusters(week(), catalog(), TARGETS);
    const plan = planScore({
      previous: EDAY_SIGNALS,
      previousRisk: EXPECTED_CASE_FILE_FLOP_RISK["gears-of-war-e-day"],
      events: clusters,
      gameSlug: "gears-of-war-e-day",
      phase: "post_launch",
      roster: 1,
      proposal: null,
      since: "2026-10-17",
      until: "2026-10-24",
    });
    assert.ok(plan);
    assert.equal(plan.flopRisk, 43);
    assert.equal(plan.moved, false);
    assert.equal(plan.kind, "scheduled");
    assert.equal(plan.bigMove, false);
    assert.equal(plan.values.public_sentiment, undefined);
    assert.equal(flopRisk(plan.values, VERSION_1_WEIGHTS), null);
    assert.equal(plan.changeNote.includes("Public Sentiment stays unscored"), true);
    assert.equal(plan.changeNote.includes("Not a Big Move"), true);
  });

  it("does not rescore a locked game", () => {
    assert.equal(
      planScore({
        previous: EDAY_SIGNALS,
        previousRisk: 82,
        events: [],
        gameSlug: "dragon-age-the-veilguard",
        phase: "locked",
        roster: 2,
        proposal: null,
        since: "2026-10-17",
        until: "2026-10-24",
      }),
      null,
    );
  });

  it("keeps a one-outlet named departure unconfirmed and off the score", () => {
    const clusters = buildClusters(
      [
        item({
          title: "Creative director Jane Doe leaves BioWare",
          url: "https://www.eurogamer.net/jane",
          outlet: "Eurogamer",
          host: "eurogamer.net",
        }),
      ],
      catalog(),
      TARGETS,
    );
    assert.equal(clusters.length, 1);
    assert.equal(clusters[0].status, "unconfirmed");
    assert.equal(clusters[0].namesPeople, true);
    const next = applySignals({
      previous: EDAY_SIGNALS,
      events: clusters.map((cluster) => ({ ...cluster, game: "gears-of-war-e-day" })),
      gameSlug: "gears-of-war-e-day",
      phase: "post_launch",
      roster: 4,
      proposal: null,
    });
    assert.equal(next.values.veteran_exodus, EDAY_SIGNALS.veteran_exodus);
    assert.equal(next.values.public_sentiment, undefined);
  });

  it("confirms a lead departure from two outlets and caps a judgment proposal", () => {
    const clusters = buildClusters(
      [
        item({
          title: "Creative director Jane Doe leaves The Coalition's Gears of War: E-Day",
          url: "https://www.eurogamer.net/jane",
          outlet: "Eurogamer",
          host: "eurogamer.net",
        }),
        item({
          title: "Jane Doe, creative director, departs Gears of War: E-Day",
          url: "https://www.ign.com/jane",
          outlet: "IGN",
          host: "ign.com",
        }),
      ],
      catalog(),
      TARGETS,
    );
    assert.equal(clusters.length, 1);
    assert.equal(clusters[0].status, "confirmed");
    assert.equal(clusters[0].game, "gears-of-war-e-day");
    assert.equal(clusters[0].leadDeparture, true);
    const next = applySignals({
      previous: EDAY_SIGNALS,
      events: clusters,
      gameSlug: "gears-of-war-e-day",
      phase: "post_launch",
      roster: 4,
      proposal: { franchise_drift: 9, messaging_over_story: 2, audience_stance: 1 },
    });
    assert.equal(next.values.veteran_exodus, 9.5);
    assert.equal(next.values.franchise_drift, 4);
    assert.equal(next.values.messaging_over_story, 2);
    assert.equal(next.values.audience_stance, 1);
    assert.equal(next.values.publisher_interference, EDAY_SIGNALS.publisher_interference);
    assert.equal(next.values.public_sentiment, undefined);
    const risk = flopRisk(next.values, CASE_FILE_WEIGHTS);
    assert.equal(risk, flopRisk({ ...EDAY_SIGNALS, veteran_exodus: 9.5, franchise_drift: 4 }, CASE_FILE_WEIGHTS));
    assert.notEqual(risk, flopRisk({ ...next.values, public_sentiment: 0 }, VERSION_1_WEIGHTS));
  });

  it("matches the other tracked studios and does not treat a bare fable as the game", () => {
    assert.equal(TRACKED_STUDIOS.length, 14);
    assert.equal(TRACKED_STUDIOS.includes("epic-games" as never), false);
    const games: Catalog = {
      studios: [
        { slug: "bethesda", name: "Bethesda Game Studios" },
        { slug: "playground", name: "Playground Games" },
        { slug: "naughty-dog", name: "Naughty Dog" },
        { slug: "cd-projekt-red", name: "CD Projekt Red" },
      ],
      games: [
        { slug: "the-elder-scrolls-vi", title: "The Elder Scrolls VI", studio: "bethesda", phase: "announced" },
        { slug: "fable", title: "Fable", studio: "playground", phase: "post_launch" },
        { slug: "intergalactic-the-heretic-prophet", title: "Intergalactic: The Heretic Prophet", studio: "naughty-dog", phase: "announced" },
        { slug: "the-witcher-4", title: "The Witcher 4", studio: "cd-projekt-red", phase: "announced" },
      ],
      people: [],
    };
    const targets = new Set(["bethesda", "playground", "naughty-dog", "cd-projekt-red"]);
    assert.equal(matchSubject("Bethesda delays The Elder Scrolls VI", games, targets)?.game, "the-elder-scrolls-vi");
    assert.equal(matchSubject("Naughty Dog unveils Intergalactic: The Heretic Prophet", games, targets)?.studio, "naughty-dog");
    assert.equal(matchSubject("CD Projekt Red announces The Witcher 4", games, targets)?.game, "the-witcher-4");
    assert.equal(matchSubject("A cautionary fable about storytelling", games, targets), null);
    assert.equal(matchSubject("Playground Games delays Fable", games, targets)?.game, "fable");
    assert.equal(matchSubject("Fable delayed to February 2027", games, targets)?.game, "fable");
    assert.equal(matchSubject("Wicker Review: A Bawdy, Endearing Fable for Adults", games, targets), null);
    const falseRestart = buildClusters(
      [
        item({
          title: "Is Call of Duty: Modern Warfare 4 Really the End of the Rebooted Modern Warfare Story?",
          url: "https://www.ign.com/rebooted-story",
          outlet: "IGN",
          host: "ign.com",
        }),
        item({
          title: "Call of Duty: Modern Warfare 4 review — Infinity Ward closes out the subseries",
          url: "https://www.windowscentral.com/closes-out",
          outlet: "Windows Central",
          host: "windowscentral.com",
        }),
        item({
          title: "Best Buy launches new gaming hub ahead of Grand Theft Auto VI",
          url: "https://www.cnbc.com/best-buy",
          outlet: "CNBC",
          host: "cnbc.com",
        }),
      ],
      {
        studios: [
          { slug: "infinity-ward", name: "Infinity Ward" },
          { slug: "rockstar", name: "Rockstar Games" },
        ],
        games: [
          { slug: "call-of-duty-modern-warfare-4", title: "Call of Duty: Modern Warfare 4", studio: "infinity-ward", phase: "post_launch" },
          { slug: "grand-theft-auto-vi", title: "Grand Theft Auto VI", studio: "rockstar", phase: "post_launch" },
        ],
        people: [],
      },
      ["infinity-ward", "rockstar"],
    );
    assert.equal(falseRestart.some((cluster) => cluster.type === "restart"), false);
    assert.equal(falseRestart.some((cluster) => cluster.type === "shutdown"), false);
    assert.equal(falseRestart.some((cluster) => cluster.type === "launch"), false);
  });

  it("carries a measured Public Sentiment value and still caps judgment", () => {
    const previous: SignalValues = { ...EDAY_SIGNALS, public_sentiment: 4 };
    const previousRisk = flopRisk(previous, VERSION_1_WEIGHTS);
    assert.equal(typeof previousRisk, "number");
    const plan = planScore({
      previous,
      previousRisk: previousRisk ?? 0,
      events: [
        {
          type: "delay",
          studio: "the-coalition",
          game: "gears-of-war-e-day",
          people: [],
          date: "2026-10-22",
          headline: "IGN reports E-Day is delayed.",
          status: "confirmed",
          confidence: 0.8,
          sources: [
            {
              url: "https://www.ign.com/e-day-delay",
              outlet: "IGN",
              outletKey: "ign",
              title: "E-Day is delayed",
              publishedAt: "2026-10-22T12:00:00.000Z",
              host: "ign.com",
              official: false,
              genericOfficial: false,
              hedged: false,
            },
          ],
          namesPeople: false,
          leadDeparture: false,
          leak: false,
        },
      ],
      gameSlug: "gears-of-war-e-day",
      phase: "post_launch",
      roster: 4,
      proposal: { franchise_drift: 9 },
      since: "2026-10-18",
      until: "2026-10-25",
    });
    assert.ok(plan);
    assert.equal(plan.versionId, "v1.2");
    assert.equal(plan.values.public_sentiment, 4);
    assert.equal(plan.values.dev_turmoil, (EDAY_SIGNALS.dev_turmoil ?? 0) + 1);
    assert.equal(plan.values.franchise_drift, (EDAY_SIGNALS.franchise_drift ?? 0) + 2);
    assert.equal(plan.moved, true);
    assert.equal(plan.changeNote.includes("Not a Big Move"), true);
  });

  it("rejects an event with no source URL", () => {
    const empty = {
      type: "review",
      studio: "the-coalition",
      game: "gears-of-war-e-day",
      people: [],
      date: "2026-10-22",
      headline: "Nowhere reports a review.",
      status: "confirmed",
      confidence: 0.5,
      sources: [],
      namesPeople: false,
      leadDeparture: false,
      leak: false,
    } satisfies Cluster;
    assert.throws(() => requireSources(empty), /no source URL/);
  });
});

describe("three-day gather and rate schedule", () => {
  const finished = new Date("2026-10-25T03:05:58.931Z");
  const now = new Date("2026-10-25T04:06:00.000Z");

  it("uses three days", () => {
    assert.equal(DAY_MS, 24 * 60 * 60 * 1000);
    assert.equal(CADENCE_MS, 3 * DAY_MS);
    assert.equal(cadenceMs(undefined), CADENCE_MS);
  });

  it("schedules the next pass three days after the last finish", () => {
    const next = resolveNextRun({ stored: null, lastFinished: finished, now, intervalMs: CADENCE_MS });
    assert.equal(next.toISOString(), "2026-10-28T03:05:58.931Z");
  });

  it("keeps a stored time across a restart", () => {
    const stored = new Date("2026-10-28T03:05:58.931Z");
    const next = resolveNextRun({ stored, lastFinished: finished, now: new Date("2026-10-25T12:00:00.000Z"), intervalMs: CADENCE_MS });
    assert.equal(next.toISOString(), stored.toISOString());
  });

  it("does not move the beat when a run finishes a few minutes late", () => {
    const scheduled = new Date("2026-10-28T03:05:58.931Z");
    const late = new Date("2026-10-28T03:09:00.000Z");
    assert.equal(followingRun(scheduled, late, CADENCE_MS).toISOString(), "2026-10-31T03:05:58.931Z");
  });

  it("starts the next window the day after the previous pass", () => {
    assert.deepEqual(resolveWindow({ until: "2026-11-09", now: new Date("2026-11-09T15:00:00Z") }, "2026-11-06"), {
      since: "2026-11-07",
      until: "2026-11-09",
    });
  });

  it("uses three days when no pass is on file", () => {
    assert.deepEqual(resolveWindow({ until: "2026-11-09", now: new Date("2026-11-09T15:00:00Z") }), {
      since: "2026-11-06",
      until: "2026-11-09",
    });
  });
});

describe("measured facts", () => {
  it("reads a Steam app id from official store art", () => {
    assert.equal(steamAppIdFromUrl("https://cdn.akamai.steamstatic.com/steam/apps/578080/library_600x900.jpg"), 578080);
    assert.equal(steamAppIdFromUrl("/covers/dokev.jpg"), null);
  });

  it("turns a public review summary into a percent and drops an empty page", () => {
    assert.equal(reviewPercent({ query_summary: { total_positive: 80, total_reviews: 100 } }), 80);
    assert.equal(reviewPercent({ query_summary: { total_positive: 0, total_reviews: 0 } }), null);
  });

  it("keeps keyed sources on an empty local mock", () => {
    const notes = factSourceNotes({} as NodeJS.ProcessEnv);
    assert.equal(notes.some((note) => note.includes("OPENCRITIC_API_KEY")), true);
    assert.equal(notes.some((note) => note.includes("STEAM_WEB_API_KEY")), true);
    assert.equal(notes.some((note) => /\d/.test(note)), false);
  });
});

describe("ingest run record", () => {
  it("keeps public counts and leaves addresses out", () => {
    const summary = summarizeRun(
      {
        window: { since: "2026-10-18", until: "2026-10-25" },
        feeds: [
          { ok: true },
          { ok: false },
          { ok: true },
        ],
        fetchedItems: 11,
        events: [{ status: "confirmed" }, { status: "unconfirmed" }, { status: "unconfirmed" }],
        inserted: 3,
        snapshots: [{ written: true }, { written: false }, { written: true }],
      },
      1,
    );
    assert.deepEqual(summary, {
      windowSince: "2026-10-18",
      windowUntil: "2026-10-25",
      feedsReturned: 2,
      headlinesRead: 11,
      eventsKept: 3,
      eventsUnconfirmed: 2,
      scoresMoved: 2,
      corrections: 1,
    });
    assert.equal(JSON.stringify(summary).includes("http"), false);
    assert.equal("error" in summary, false);
  });
});

describe("game cancellations", () => {
  it("types a game being cancelled as a cancellation", () => {
    assert.equal(classifyType("Sony cancels Fairgame$ after troubled development"), "cancellation");
    assert.equal(classifyType("Ubisoft has cancelled Prince of Persia remake"), "cancellation");
  });
  it("ignores reactions, denials, and things that are not games", () => {
    assert.equal(classifyType("Fans react after Fairgame$ cancelled"), null);
    assert.equal(classifyType("Fairgame$ isn't cancelled, Sony says"), null);
    assert.equal(classifyType("Gamescom panel cancelled due to weather"), null);
    assert.equal(classifyType("Pre-orders cancelled for Steam Deck"), null);
  });
  it("keeps a studio closure as a shutdown", () => {
    assert.equal(classifyType("EA shuts down BioWare, cancels Mass Effect"), "shutdown");
  });
});

describe("game lifecycle", () => {
  it("moves phases with the release date", () => {
    assert.equal(phaseForRelease("2026-12-01", "2026-12-02", "launch_window"), "post_launch");
    assert.equal(phaseForRelease("2026-12-20", "2026-12-02", "final_year"), "launch_window");
    assert.equal(phaseForRelease("2027-02-23", "2026-12-02", "post_launch"), "final_year");
    assert.equal(phaseForRelease("2028-06-01", "2026-12-02", "announced"), "announced");
  });
  it("scores retention against the launch peak", () => {
    const samples = [
      { day: 0, value: 100_000 },
      { day: 30, value: 40_000 },
      { day: 60, value: 20_000 },
    ];
    assert.equal(retentionScore(samples)?.score, 60);
    assert.equal(retentionScore([{ day: 0, value: 10 }]), null);
  });
  it("weighs retention against the studio's usual launch size (Marathon)", () => {
    // Kept about half of a 77K launch, but Bungie's earlier Steam launch peaked near 317K.
    const samples = [
      { day: 0, value: 77_358 },
      { day: 30, value: 36_173 },
      { day: 90, value: 40_370 },
    ];
    // Graded under the old 90-day window.
    assert.equal(retentionScore(samples, null, 90)?.score, 99);
    const sized = retentionScore(samples, { value: 316_750, games: 1 }, 90);
    assert.equal(sized?.score, 65);
    assert.match(sized?.reason ?? "", /usually peaked near 316,750/);
  });
  it("holds a would-be Hit at Solid while the studio aftermath is missing", () => {
    const partial = weightedSuccess({ critic_reception: 90, owner_reviews: 90, commercial_performance: 85, player_retention: 90 });
    assert.equal(partial?.score, 79);
    assert.match(partial?.caps.join(" ") ?? "", /studio aftermath/);
  });
  it("re-weights a missing Success Score component, but needs reception, reach and three components", () => {
    // Reviews plus a default aftermath isn't a grade: it needs sales or players.
    assert.equal(weightedSuccess({ critic_reception: 80, owner_reviews: 70, studio_aftermath: 60 }), null);
    const graded = weightedSuccess({ critic_reception: 80, owner_reviews: 70, player_retention: 65 });
    assert.ok(graded);
    assert.deepEqual(graded?.missing, ["commercial_performance", "studio_aftermath"]);
    assert.equal(weightedSuccess({ commercial_performance: 80, player_retention: 70, studio_aftermath: 60 }), null);
    assert.equal(weightedSuccess({ critic_reception: 80, owner_reviews: 70 }), null);
  });
  it("never grades a Hit from reviews alone, and a shutdown is a Flop", () => {
    // Great reviews, weak sales: Solid at most.
    const loved = weightedSuccess({ critic_reception: 95, owner_reviews: 95, commercial_performance: 70, studio_aftermath: 90 });
    assert.equal(loved?.score, 79);
    assert.match(loved?.caps[0] ?? "", /Held at Solid/);
    // Last try with no sales or players: grades, capped at Solid.
    assert.equal(weightedSuccess({ critic_reception: 90, owner_reviews: 90, studio_aftermath: 70 }, { finalTry: true })?.score, 79);
    // Reviews and players fine, then the servers go off: Flop (Arkheron).
    assert.equal(weightedSuccess({ owner_reviews: 85, player_retention: 60, studio_aftermath: 50 }, { ended: true })?.score, 39);
    // A real hit stays a Hit.
    assert.ok((weightedSuccess({ critic_reception: 90, owner_reviews: 92, commercial_performance: 90, player_retention: 85, studio_aftermath: 80 })?.score ?? 0) >= 80);
  });
});

describe("health and schedule", () => {
  it("flags failed passes", () => {
    const summary = summarizeForHealth({ fetchedItems: 5, feeds: [], igdb: { ok: false, error: "IGDB 401" } });
    assert.equal(summary.ok, false);
    assert.match(summary.problems[0], /IGDB failed: IGDB 401/);
    assert.equal(summarizeForHealth({ fetchedItems: 5, feeds: [] }).ok, true);
  });
  it("matches the every-3-days cron", () => {
    assert.equal(nextScheduledRun(new Date("2026-12-02T20:00:00Z")).toISOString(), "2026-12-04T09:00:00.000Z");
    assert.equal(nextScheduledRun(new Date("2026-12-31T10:00:00Z")).toISOString(), "2027-01-01T09:00:00.000Z");
  });
});

describe("grade reasons", () => {
  it("never cut a reason mid-word", () => {
    assert.equal(clipSentence("Short.", 600), "Short.");
    const long = "First sentence is here. " + "word ".repeat(200);
    assert.equal(clipSentence(long, 100), "First sentence is here.");
    assert.ok(clipSentence("x".repeat(10) + " " + "y ".repeat(100), 50).endsWith("…"));
  });
});

describe("game media", () => {
  it("prefers official trailers and drops bad ids", () => {
    const picked = pickVideos([
      { video_id: "aaaaaaaaaaa", name: "Developer Diary" },
      { video_id: "bbbbbbbbbbb", name: "Official Reveal Trailer" },
      { video_id: "not-a-youtube-id", name: "Trailer" },
      { video_id: "bbbbbbbbbbb", name: "Official Reveal Trailer" },
    ]);
    assert.deepEqual(picked.map((video) => video.id), ["bbbbbbbbbbb", "aaaaaaaaaaa"]);
  });
});

describe("revivals", () => {
  it("spots a cancelled game coming back, not a denial", () => {
    assert.equal(classifyType("Cancelled RPG is back in development at new studio"), "revival");
    assert.equal(classifyType("Publisher confirms Project X has been un-cancelled"), "revival");
    assert.equal(classifyType("Studio says Project X is not back in development"), null);
    assert.equal(classifyType("Studio cancels Project X"), "cancellation");
  });
});

describe("duplicate games", () => {
  it("treats spelling variants as the same title", () => {
    assert.equal(titleKey("The Witcher IV"), titleKey("The Witcher 4"));
    assert.equal(titleKey("Marvel's Wolverine"), titleKey("Wolverine"));
    assert.equal(titleKey("Fable (2026)"), titleKey("Fable"));
    assert.equal(titleKey("DOOM™"), titleKey("Doom"));
    assert.notEqual(titleKey("Destiny 2: Lightfall"), titleKey("Destiny 2"));
  });
  it("finds the tracked game across studios and alternative names, but not a remake years apart", () => {
    const known = [
      { id: "1", slug: "grand-theft-auto-vi", title: "Grand Theft Auto VI", igdb_id: null, release_date: "2026-11-19" },
      { id: "2", slug: "fable", title: "Fable", igdb_id: 92550, release_date: "2027-02-23" },
      { id: "3", slug: "resistance-3", title: "Resistance 3", igdb_id: null, release_date: "2011-09-06" },
    ];
    assert.equal(findExisting(known, { id: 5, name: "GTA 6", alternative_names: [{ name: "Grand Theft Auto 6" }] })?.slug, "grand-theft-auto-vi");
    assert.equal(findExisting(known, { id: 92550, name: "Fable Reboot" })?.slug, "fable");
    assert.equal(findExisting(known, { id: 9, name: "Resistance 3", first_release_date: Date.UTC(2027, 0, 1) / 1000 }), null);
  });
});

describe("status board", () => {
  it("carries a 3-day job between runs and marks a missed run down", () => {
    const states = dailyStates({
      readings: [
        { at: "2026-12-01T09:05:00Z", state: "ok" },
        { at: "2026-12-04T09:05:00Z", state: "degraded" },
      ],
      days: ["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-04", "2026-12-05", "2026-12-10"],
      cadenceDays: 3,
    });
    assert.deepEqual(states, ["none", "ok", "ok", "degraded", "degraded", "down"]);
  });
  it("grades an hourly job by how many reports came in", () => {
    assert.equal(hourlyDayState([], 24), "down");
    assert.equal(hourlyDayState(Array(20).fill({ ok: true }), 24), "ok");
    assert.equal(hourlyDayState(Array(4).fill({ ok: true }), 24), "degraded");
    assert.equal(hourlyDayState([{ ok: true }, { ok: false }], 2), "degraded");
  });
  it("never names a service, only a code", () => {
    assert.equal(codeFor("GNews failed: 429"), "BEACON");
    assert.equal(codeFor("IGDB failed: token"), "DRIFT");
    assert.equal(codeFor("Claude news check failed"), "ECHO");
    assert.equal(codeFor("The hourly Steam job has not reported in over 6 hours."), "COMET");
  });
});

describe("studio dossiers", () => {
  it("reads Wikidata dates at their stated precision", () => {
    assert.deepEqual(wikidataDate({ time: "+1995-08-11T00:00:00Z", precision: 11 }), { date: "1995-08-11", precision: "day" });
    assert.deepEqual(wikidataDate({ time: "+1993-00-00T00:00:00Z", precision: 9 }), { date: "1993-01-01", precision: "year" });
    assert.deepEqual(wikidataDate({ time: "+2004-06-00T00:00:00Z", precision: 10 }), { date: "2004-06-01", precision: "month" });
    assert.equal(wikidataDate({ time: "+1990-00-00T00:00:00Z", precision: 8 }), null);
  });
});

describe("discord feed", () => {
  it("writes a move as one readable line with a dated link", () => {
    const line = discordLine(
      { id: "x", slug: "fable", title: "Fable", kind: "trigger", flop_risk: "52", band: "Mixed", success_score: null, previous: "45", change_note: "Studio head left.", day: "2026-12-04", nth: 1 },
      "https://ggmetric.com",
    );
    assert.equal(line, "**Fable**: Flop Risk 45 → **52** (Mixed) — Studio head left.\n<https://ggmetric.com/games/fable/snapshots/2026-12-04>");
  });
});

describe("public sentiment", () => {
  const video = (views: number, likes: number) => ({ id: "aaaaaaaaaaa", views, likes, comments: 0 });
  it("reads a well-liked trailer with happy comments as low risk, pulled toward neutral", () => {
    const value = sentimentValue({
      videos: [video(1_000_000, 50_000)],
      verdict: { positive: 30, negative: 5, neutral: 5, cultureWar: 10, summary: "" },
      twitchViewers: null,
    });
    assert.ok(value != null && value < 3 && value > 0.5, `got ${value}`);
  });
  it("ignores culture-war comments and treats a cold trailer as higher risk", () => {
    const value = sentimentValue({
      videos: [video(500_000, 4_000)],
      verdict: { positive: 2, negative: 15, neutral: 3, cultureWar: 40, summary: "" },
      twitchViewers: 0,
    });
    assert.ok(value != null && value > 6.5, `got ${value}`);
  });
  it("needs real views to say anything", () => {
    assert.equal(sentimentValue({ videos: [video(200, 20)], verdict: null, twitchViewers: null }), null);
  });
  it("explains itself, including what was left out", () => {
    const reason = sentimentReason({
      videos: [video(2_000_000, 80_000)],
      verdict: { positive: 20, negative: 10, neutral: 5, cultureWar: 5, summary: "" },
      twitchViewers: 1200,
      value: 3.1,
    });
    assert.match(reason, /2,000,000 views, 4\.0% liked/);
    assert.match(reason, /13% were culture-war arguments and were left out/);
    assert.match(reason, /1,200 watching live/);
  });
});

describe("game pass", () => {
  const prior = (rows: [string, Partial<{ in_catalog: boolean; coming: boolean; leaving: boolean; leftBefore: boolean }>][]) =>
    new Map(rows.map(([id, row]) => [id, { in_catalog: false, coming: false, leaving: false, leftBefore: false, ...row }]));
  const lists = { console: ["A", "B", "R"], pc: ["B"], soon: ["N"], leaving: ["B"], recent: [] as string[] };
  it("treats the first look as the starting point, not 600 new games", () => {
    const changes = diffLists(lists, new Map(), true);
    assert.deepEqual(changes.find((c) => c.storeId === "A")?.events, []);
    assert.deepEqual(changes.find((c) => c.storeId === "N")?.events, ["announced"]);
  });
  it("marks adds, departures, leaving, and returns", () => {
    const changes = diffLists(
      lists,
      prior([["A", { in_catalog: true }], ["B", { in_catalog: true }], ["G", { in_catalog: true }], ["R", { leftBefore: true }]]),
      false,
    );
    const by = (id: string) => changes.find((c) => c.storeId === id)?.events;
    assert.deepEqual(by("A"), []);
    assert.deepEqual(by("B"), ["leaving"]);
    assert.deepEqual(by("G"), ["left"]);
    assert.deepEqual(by("R"), ["returned"]);
    assert.deepEqual(by("N"), ["announced"]);
    assert.deepEqual(changes.find((c) => c.storeId === "B")?.platforms, ["Console", "PC"]);
  });
  it("reads Microsoft's placeholder date as no date", () => {
    const title = storeTitle({
      ProductId: "X",
      LocalizedProperties: [{ ProductTitle: "Game™", DeveloperName: "Dev", Images: [{ ImagePurpose: "Poster", Uri: "//img/x" }] }],
      MarketProperties: [{ OriginalReleaseDate: "9998-12-30T00:00:00Z" }],
    });
    assert.equal(title?.releaseDate, null);
    assert.equal(title?.poster, "https://img/x?w=600");
  });
  it("labels day-one, returning, and grading dates", () => {
    const base = {
      store_id: "X", title: "G", developer: null, publisher: null, poster_url: null, in_catalog: false, coming: true,
      leaving: false, platforms: [], since: null, coming_since: null, leaving_since: null, returned: false, left_before: false,
      slug: "g", phase: "announced", flop_risk: 30, band: "Solid", outcome_band: null, success_score: null,
    };
    const dayOne = gamePassEntry({ ...base, release_date: "2027-02-23" }, "2026-12-03");
    assert.deepEqual(dayOne.tags, ["Day One"]);
    assert.equal(dayOne.month, "2027-02");
    assert.equal(dayOne.score.kind, "call");
    const back = gamePassEntry(
      { ...base, coming: false, in_catalog: true, since: "2026-12-01", returned: true, release_date: "2019-05-01", phase: "post_launch", flop_risk: null, band: null },
      "2026-12-03",
    );
    assert.deepEqual(back.tags, ["Returning"]);
    assert.deepEqual(back.score, { kind: "pending", until: null });
  });
});

describe("playstation plus", () => {
  it("finds the lineup posts in the blog feed, oldest first", () => {
    const xml =
      "<rss><channel>" +
      "<item><title>PlayStation Plus Monthly Games for December: A, B</title><link>https://b/2</link><pubDate>Tue, 25 Nov 2026 14:00:00 +0000</pubDate><content:encoded><![CDATA[<p>Hi</p>]]></content:encoded></item>" +
      "<item><title>Hardware update</title><link>https://b/x</link><pubDate>Tue, 20 Nov 2026 14:00:00 +0000</pubDate></item>" +
      "<item><title>PlayStation Plus Game Catalog for November: C and more</title><link>https://b/1</link><pubDate>Mon, 10 Nov 2026 14:00:00 +0000</pubDate></item>" +
      "</channel></rss>";
    const posts = lineupPosts(xml);
    assert.deepEqual(posts.map((p) => [p.url, p.kind, p.published]), [
      ["https://b/1", "catalog", "2026-11-10"],
      ["https://b/2", "monthly", "2026-11-25"],
    ]);
  });
  it("keeps clean rows and forces the Essential tier on monthly games", () => {
    const lineup = cleanLineup(
      { available_from: "2026-12-02", games: [{ title: "Dead Island 2™", tier: "Extra", platforms: ["PS5"] }, { title: "dead island 2" }, { title: "" }] },
      "monthly",
    );
    assert.equal(lineup.available_from, "2026-12-02");
    assert.deepEqual(lineup.games, [{ title: "Dead Island 2", tier: "Essential", platforms: ["PS5"] }]);
  });
});
