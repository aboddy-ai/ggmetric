import type { Metadata } from "next";

import { clip } from "./snippets";

export const SITE_NAME = "GGMetric";

/** Canonical host. Set NEXT_PUBLIC_SITE_URL when the site has a public origin. */
export function siteOrigin(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:47281").replace(
    /\/$/,
    "",
  );
}

/** Lets Google show big images and full snippets (Discover only uses large images when this is set). */
export const ROBOTS_PREVIEW = { "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } as const;

/** The site feed, linked from every page's head so readers and news apps can find it. */
export const FEED_ALTERNATE = { "application/rss+xml": [{ url: "/feed.xml", title: "GGMetric: Articles and Score Moves" }] };

/** GGMetric as an organization, for the home page graph: name, logo and its X account. */
export function organizationNode(origin: string) {
  return {
    "@type": "Organization",
    "@id": `${origin}/#organization`,
    name: SITE_NAME,
    url: origin,
    logo: { "@type": "ImageObject", url: `${origin}/brand/gg-mark-256.png`, width: 256, height: 256 },
    sameAs: ["https://x.com/GGMetric", STEAM_CURATOR_URL],
  };
}

export function pageMeta(input: {
  title: string;
  description: string;
  path: string;
  index?: boolean;
  image?: string | null;
}): Metadata {
  const index = input.index !== false;
  const image = input.image
    ? [{ url: input.image, alt: input.title }]
    : undefined;
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: input.path, types: FEED_ALTERNATE },
    robots: { index, follow: true, ...(index ? ROBOTS_PREVIEW : {}) },
    openGraph: {
      title: input.title,
      description: input.description,
      url: input.path,
      siteName: SITE_NAME,
      type: "website",
      images: image,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: input.title,
      description: input.description,
      images: image?.map((item) => item.url),
    },
  };
}

/** Game titles stay at 65 characters or fewer with the site name, so Google shows them whole. */
export function gameTitle(input: {
  title: string;
  scored: boolean;
  closed: boolean;
  outcome: string | null;
  released?: boolean;
}): string {
  const t = input.title;
  const max = 65 - ` · ${SITE_NAME}`.length;
  const options =
    input.closed && input.outcome
      ? [
          `Did ${t} Flop? Graded ${input.outcome}`,
          `${t}: Graded ${input.outcome}`,
          t,
        ]
      : input.released
        ? [`${t}: Reviews vs. Our Call`, `${t} Reviews`, t]
        : input.scored
          ? [
              `Is ${t} Going to Be Good?`,
              `${t}: Flop Risk Prediction`,
              `${t} Prediction`,
              t,
            ]
          : [t];
  const pick = options.find((o) => o.length <= max) ?? clip(t, max);
  return `${pick} · ${SITE_NAME}`;
}

export function studioTitle(name: string): string {
  return `${name} Track Record and Studio Health`;
}

/**
 * A game page is indexable when it has real substance: a scored metric set (3+ signals with reasons), or a
 * news record (3+ confirmed highlights), or a source trail (5+ sources). Stubs with none of these stay out.
 */
export function gameIsIndexable(input: {
  signals: number;
  highlights: number;
  sources: number;
}): boolean {
  return input.signals >= 3 || input.highlights >= 3 || input.sources >= 5;
}

export type FaqItem = { q: string; a: string };

/**
 * Plain answers to the questions people search before a game ships. Shown on the page and sent as FAQPage data.
 * Dates arrive already formatted.
 */
export function gameFaq(input: {
  title: string;
  answer: string;
  cancelled: boolean;
  cancelReason: string | null;
  flopRisk: number | null;
  band: string | null;
  /** The score was set after launch: say "hindsight score", not "call". */
  hindsight?: boolean;
  closed: boolean;
  outcome: string | null;
  topRisks: string[];
  released: boolean;
  /** Out and inside the grading window: the early read and our call. */
  landing?: {
    band: string | null;
    basis: string | null;
    callBand: string | null;
    lockLabel: string | null;
    missing?: string[];
  } | null;
  /** Fact and fun questions from lib/game-trivia, placed after the two headline questions. */
  trivia?: FaqItem[];
  releaseLabel: string | null;
  releaseWindow: string | null;
  asOf: string;
  studioName: string;
  publisherName: string | null;
  platforms: string[];
}): FaqItem[] {
  const t = input.title;
  const risks =
    input.topRisks.length === 0
      ? ""
      : ` The biggest risk factors right now are ${input.topRisks.length === 1 ? input.topRisks[0] : `${input.topRisks.slice(0, -1).join(", ")} and ${input.topRisks.at(-1)}`}.`;
  let flop: string;
  if ((input.flopRisk == null || !input.band) && input.closed && input.outcome)
    flop = `${t} closed as ${input.outcome}. We had no call on file before launch, so there's no Flop Risk to compare it to.`;
  else if (input.flopRisk == null || !input.band)
    flop = `GGMetric has not scored ${t} yet.`;
  else if (input.closed && input.outcome)
    flop = `${t} closed as ${input.outcome}. GGMetric's ${input.hindsight ? "hindsight score" : "call"} was ${input.band}, at a Flop Risk of ${input.flopRisk}.`;
  else if (input.cancelled)
    flop = `${t} was cancelled, so it can't flop or succeed. Its last Flop Risk was ${input.flopRisk} (${input.band}).`;
  else
    flop = `GGMetric gives ${t} a Flop Risk of ${input.flopRisk} out of 100, which points to a ${input.band} result. Lower is safer.${risks}`;
  let when: string;
  if (input.cancelled) when = `It won't. ${t} was cancelled.`;
  else if (input.released && input.releaseLabel)
    when = `${t} came out on ${input.releaseLabel}.`;
  else if (input.releaseLabel) when = `${t} is set for ${input.releaseLabel}.`;
  else if (input.releaseWindow)
    when = `The current release window for ${t} is ${input.releaseWindow}. No exact date is announced.`;
  else when = `No release date is announced for ${t} yet.`;
  const cancelled = input.cancelled
    ? `Yes. ${input.cancelReason ? `${input.cancelReason.replace(/\.$/, "")}. ` : ""}GGMetric keeps its score history, and brings the game back if confirmed news says it is revived.`
    : input.released
      ? `No. ${t} shipped.`
      : `No. As of ${input.asOf}, ${t} is still in development. GGMetric marks a game cancelled only when its studio closes or confirmed news reports it.`;
  const maker =
    `${t} is made by ${input.studioName}` +
    (input.publisherName && input.publisherName !== input.studioName
      ? ` and published by ${input.publisherName}`
      : "") +
    "." +
    (input.platforms.length
      ? ` ${input.released ? "It is on" : "It is coming to"} ${input.platforms.join(", ")}.`
      : "");
  if (input.landing && !input.closed) {
    const l = input.landing;
    flop = l.band
      ? `Too early to say for sure. So far ${t} is landing as a ${l.band}, from ${l.basis ?? "reviews"}.` +
        (l.callBand ? ` We called it a ${l.callBand} before launch.` : "") +
        (l.lockLabel
          ? ` We grade it for good on ${l.lockLabel}, once sales and the studio's next moves are in.`
          : "")
      : `Too early to say: we still need ${l.missing?.length ? joinList(l.missing) : "enough reviews"}.${l.lockLabel ? ` We grade it on ${l.lockLabel}.` : ""}`;
  }
  const releasedNow = input.released && !input.cancelled;
  return [
    {
      q: releasedNow
        ? input.closed
          ? `Was ${t} good?`
          : `Is ${t} good?`
        : `Is ${t} going to be good?`,
      a: input.answer,
    },
    { q: releasedNow ? `Did ${t} flop?` : `Is ${t} going to flop?`, a: flop },
    ...(input.trivia ?? []),
    {
      q: releasedNow ? `When did ${t} come out?` : `When does ${t} come out?`,
      a: when,
    },
    { q: `Has ${t} been cancelled?`, a: cancelled },
    { q: `Who is making ${t}?`, a: maker },
  ];
}

export function faqPage(items: FaqItem[]): Json {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export function confirmedGameHighlights(
  events: { status: string; gameSlug: string | null }[],
  slug: string,
): number {
  return events.filter(
    (event) => event.status === "confirmed" && event.gameSlug === slug,
  ).length;
}

export function uniqueSourceCount(
  groups: { sources: { id: string }[] }[],
): number {
  const ids = new Set<string>();
  for (const group of groups) {
    for (const source of group.sources) ids.add(source.id);
  }
  return ids.size;
}

type Json = Record<string, unknown>;

export function breadcrumbList(
  origin: string,
  items: { name: string; path: string }[],
): Json {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${origin}${item.path}`,
    })),
  };
}

export function jsonGraph(nodes: Json[]): Json {
  return { "@context": "https://schema.org", "@graph": nodes };
}

const FLOP_RISK_TEXT =
  "GGMetric Flop Risk. 0 is safest and 100 is the highest risk. This is not a review rating.";

export function gameStructuredData(input: {
  origin: string;
  title: string;
  description: string;
  path: string;
  platforms: string[];
  genre: string | null;
  studioName: string;
  studioPath: string;
  publisherName: string | null;
  publisherPath: string | null;
  releaseDate: string | null;
  today: string;
  flopRisk: number | null;
  successScore: number | null;
  faq?: FaqItem[];
}): Json {
  const released =
    input.releaseDate != null && input.releaseDate.slice(0, 10) <= input.today;
  const url = `${input.origin}${input.path}`;
  const game: Json = {
    "@type": "VideoGame",
    name: input.title,
    description: input.description,
    url,
    author: {
      "@type": "Organization",
      name: input.studioName,
      url: `${input.origin}${input.studioPath}`,
    },
  };
  if (input.platforms.length > 0) game.gamePlatform = input.platforms;
  if (input.genre) game.genre = input.genre;
  if (input.publisherName) {
    game.publisher = {
      "@type": "Organization",
      name: input.publisherName,
      ...(input.publisherPath
        ? { url: `${input.origin}${input.publisherPath}` }
        : {}),
    };
  }
  if (released && input.releaseDate)
    game.datePublished = input.releaseDate.slice(0, 10);
  if (input.flopRisk != null) {
    game.additionalProperty = {
      "@type": "PropertyValue",
      name: "GGMetric Flop Risk",
      value: input.flopRisk,
      unitText: "out of 100, lower is safer",
      description: FLOP_RISK_TEXT,
    };
  }
  const nodes: Json[] = [
    breadcrumbList(input.origin, [
      { name: "Scoreboard", path: "/" },
      { name: input.studioName, path: input.studioPath },
      { name: input.title, path: input.path },
    ]),
    game,
  ];
  if (released && input.successScore != null) {
    nodes.push({
      "@type": "Review",
      name: `GGMetric Success Score for ${input.title}`,
      url,
      author: { "@type": "Organization", name: SITE_NAME, url: input.origin },
      itemReviewed: { "@type": "VideoGame", name: input.title, url },
      reviewRating: {
        "@type": "Rating",
        ratingValue: input.successScore,
        bestRating: 100,
        worstRating: 0,
      },
    });
  }
  if (input.faq?.length) nodes.push(faqPage(input.faq));
  return jsonGraph(nodes);
}

export function studioStructuredData(input: {
  origin: string;
  name: string;
  description: string;
  path: string;
  location: string | null;
  founded: string | null;
  ownerName: string | null;
  ownerPath: string | null;
  successScore: number | null;
  /** Founders from studioLeaders(), linked to their people pages. */
  founders?: { name: string; slug: string }[];
}): Json {
  const url = `${input.origin}${input.path}`;
  const studio: Json = {
    "@type": "Organization",
    name: input.name,
    description: input.description,
    url,
  };
  if (input.location)
    studio.location = { "@type": "Place", name: input.location };
  if (input.founded) studio.foundingDate = input.founded.slice(0, 10);
  if (input.founders?.length)
    studio.founder = input.founders.map((f) => ({
      "@type": "Person",
      name: f.name,
      url: `${input.origin}/people/${f.slug}`,
    }));
  if (input.ownerName) {
    studio.parentOrganization = {
      "@type": "Organization",
      name: input.ownerName,
      ...(input.ownerPath ? { url: `${input.origin}${input.ownerPath}` } : {}),
    };
  }
  if (input.successScore != null) {
    studio.additionalProperty = {
      "@type": "PropertyValue",
      name: "Studio Success Score",
      value: input.successScore,
      unitText: "out of 100",
      description:
        "GGMetric Studio Success Score from locked games. Higher is better.",
    };
  }
  return jsonGraph([
    breadcrumbList(input.origin, [
      { name: "Scoreboard", path: "/" },
      { name: input.name, path: input.path },
    ]),
    studio,
  ]);
}

export function datasetStructuredData(input: {
  origin: string;
  name: string;
  description: string;
  path: string;
  variables: string[];
}): Json {
  return jsonGraph([
    breadcrumbList(input.origin, [
      { name: "Scoreboard", path: "/" },
      { name: input.name, path: input.path },
    ]),
    {
      "@type": "Dataset",
      name: input.name,
      description: input.description,
      url: `${input.origin}${input.path}`,
      creator: { "@type": "Organization", name: SITE_NAME, url: input.origin },
      // Google asks every Dataset for a license; ours is the reuse rule on the terms page (link and quote with credit).
      license: `${input.origin}/terms#content`,
      variableMeasured: input.variables,
    },
  ]);
}

export function crumbGraph(
  origin: string,
  items: { name: string; path: string }[],
  extra?: Json,
): Json {
  return jsonGraph([breadcrumbList(origin, items), ...(extra ? [extra] : [])]);
}

/** "a", "a and b", "a, b and c". */
function joinList(items: string[]): string {
  return items.length <= 1
    ? (items[0] ?? "")
    : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** GGMetric's Steam Curator page: our final grades as Steam reviews. */
export const STEAM_CURATOR_URL = "https://store.steampowered.com/curator/46927030-GGMetric/";
