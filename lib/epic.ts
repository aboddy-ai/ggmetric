import { query } from "./db";
import { bandFromFlopRisk } from "./scoring";

/**
 * Epic Games Store free games. Epic gives away a game (sometimes a few) every Thursday at 8 AM Pacific, and its
 * store reads them from a public promotions feed. We keep our own history so we can show what's free now, what's
 * next, and what you'd have saved by claiming everything. Outbound links go through /go/epic/<slug>, which counts
 * the click and forwards to Epic's store page with UTM tags.
 */

export const EPIC_FEED_URL =
  "https://store-site-backend-static-ipv4.ak.epicgames.com/freeGamesPromotions?locale=en-US&country=US&allowCountries=US";

export type EpicPromo = {
  offerId: string;
  title: string;
  /** Epic store page slug (store.epicgames.com/p/<slug>); null for unrevealed mystery games. */
  pageSlug: string | null;
  image: string | null;
  /** Normal price in cents, before the giveaway. */
  originalCents: number;
  startAt: string;
  endAt: string;
  mystery: boolean;
};

type FeedOffer = { startDate?: string; endDate?: string; discountSetting?: { discountPercentage?: number } };
type FeedElement = {
  id?: string;
  title?: string;
  offerType?: string;
  productSlug?: string | null;
  offerMappings?: { pageSlug?: string; pageType?: string }[] | null;
  catalogNs?: { mappings?: { pageSlug?: string; pageType?: string }[] | null } | null;
  keyImages?: { type?: string; url?: string }[] | null;
  price?: { totalPrice?: { originalPrice?: number } } | null;
  promotions?: {
    promotionalOffers?: { promotionalOffers?: FeedOffer[] }[] | null;
    upcomingPromotionalOffers?: { promotionalOffers?: FeedOffer[] }[] | null;
  } | null;
};

const SLUG = /^[a-z0-9][a-z0-9-]{0,120}$/;

function pageSlugOf(element: FeedElement): string | null {
  const home = (list: { pageSlug?: string; pageType?: string }[] | null | undefined) =>
    list?.find((item) => item.pageType === "productHome" && item.pageSlug)?.pageSlug ?? list?.find((item) => item.pageSlug)?.pageSlug;
  const slug = home(element.offerMappings) ?? home(element.catalogNs?.mappings) ?? element.productSlug?.replace(/\/home$/, "") ?? null;
  return slug && SLUG.test(slug) ? slug : null;
}

function imageOf(element: FeedElement, mystery: boolean): string | null {
  const images = element.keyImages ?? [];
  const order = mystery ? ["VaultClosed", "OfferImageTall", "DieselStoreFrontTall", "Thumbnail"] : ["OfferImageTall", "DieselStoreFrontTall", "Thumbnail", "OfferImageWide"];
  for (const type of order) {
    const url = images.find((image) => image.type === type)?.url;
    if (url && /^https:\/\//.test(url)) return url;
  }
  return null;
}

/** Every 100%-off giveaway in the feed, current and upcoming. Discounts that aren't free are skipped. */
export function parseEpicFeed(json: unknown): EpicPromo[] {
  const elements =
    ((json as { data?: { Catalog?: { searchStore?: { elements?: FeedElement[] } } } })?.data?.Catalog?.searchStore?.elements ?? []);
  const out: EpicPromo[] = [];
  for (const element of elements) {
    if (!element?.id || !element.title) continue;
    const offers = [
      ...(element.promotions?.promotionalOffers ?? []),
      ...(element.promotions?.upcomingPromotionalOffers ?? []),
    ].flatMap((group) => group.promotionalOffers ?? []);
    const mystery = /\bmystery game\b/i.test(element.title);
    for (const offer of offers) {
      if (offer.discountSetting?.discountPercentage !== 0 || !offer.startDate || !offer.endDate) continue;
      out.push({
        offerId: element.id,
        title: element.title.trim(),
        pageSlug: mystery ? null : pageSlugOf(element),
        image: imageOf(element, mystery),
        originalCents: Math.max(0, Math.round(element.price?.totalPrice?.originalPrice ?? 0)),
        startAt: new Date(offer.startDate).toISOString(),
        endAt: new Date(offer.endDate).toISOString(),
        mystery,
      });
    }
  }
  return out.sort((a, b) => a.startAt.localeCompare(b.startAt) || a.title.localeCompare(b.title));
}

/** Epic's store page for a game, tagged so Epic can see the traffic came from GGMetric. */
export function epicStoreUrl(pageSlug: string): string {
  const params = new URLSearchParams({
    utm_source: "ggmetric",
    utm_medium: "referral",
    utm_campaign: "epic-free-games",
    utm_content: pageSlug,
  });
  return `https://store.epicgames.com/en-US/p/${encodeURIComponent(pageSlug)}?${params}`;
}

/** Our outbound link: counts the click, then forwards to Epic. */
export function epicGoHref(pageSlug: string): string {
  return `/go/epic/${pageSlug}`;
}

export function isEpicSlug(value: string): boolean {
  return SLUG.test(value);
}

export type EpicGrade = {
  slug: string;
  flopRisk: number | null;
  band: string | null;
  outcomeBand: string | null;
  successScore: number | null;
};

export type EpicRow = EpicPromo & { game: EpicGrade | null };

export type EpicBoard = {
  /** Free right now. */
  now: EpicRow[];
  /** Announced and coming next. Mystery placeholders whose week already has a revealed game are dropped. */
  next: EpicRow[];
  /** Earlier giveaways this year, newest first. */
  past: EpicRow[];
  /** When the next game unlocks (the soonest upcoming start, or the current promo's end). */
  nextDrop: string | null;
  /** Normal price of every non-mystery giveaway this year that we tracked. */
  savedCents: number;
  savedCount: number;
  trackingSince: string | null;
};

export function buildEpicBoard(rows: EpicRow[], now: Date): EpicBoard {
  const at = now.toISOString();
  const revealedWeeks = new Set(rows.filter((row) => !row.mystery).map((row) => row.startAt));
  const kept = rows.filter((row) => !row.mystery || !revealedWeeks.has(row.startAt));
  const live = kept.filter((row) => row.startAt <= at && row.endAt > at);
  const next = kept.filter((row) => row.startAt > at).sort((a, b) => a.startAt.localeCompare(b.startAt));
  const year = at.slice(0, 4);
  const past = kept
    .filter((row) => row.endAt <= at && row.startAt.slice(0, 4) === year)
    .sort((a, b) => b.startAt.localeCompare(a.startAt));
  const counted = [...past, ...live].filter((row) => !row.mystery && row.startAt.slice(0, 4) === year);
  const nextDrop = next[0]?.startAt ?? live.map((row) => row.endAt).sort()[0] ?? null;
  return {
    now: live,
    next,
    past,
    nextDrop,
    savedCents: counted.reduce((sum, row) => sum + row.originalCents, 0),
    savedCount: counted.length,
    trackingSince: rows.map((row) => row.startAt).sort()[0] ?? null,
  };
}

/** Our verdict on a freebie, in the site's words. */
export function epicVerdict(game: EpicGrade | null): { band: string | null; label: string; line: string } {
  if (!game) return { band: null, label: "Not scored", line: "We haven't graded this one. Free is free; your hard drive, your call." };
  if (game.outcomeBand) {
    const final = game.successScore == null ? null : Math.round((100 - game.successScore) * 10) / 10;
    const line =
      game.outcomeBand === "Hit" || game.outcomeBand === "Solid"
        ? "Graded and good. Grab it."
        : game.outcomeBand === "Mixed"
          ? "Graded Mixed. Free softens the blow."
          : "It's free, and it's still a Flop.";
    return { band: game.outcomeBand, label: final == null ? `Landed ${game.outcomeBand}` : `Final Flop Score ${final}`, line };
  }
  if (game.flopRisk != null) {
    const band = game.band ?? bandFromFlopRisk(game.flopRisk);
    return { band, label: `Flop Risk ${Math.round(game.flopRisk)}`, line: `Not graded yet. We have it at ${band}.` };
  }
  return { band: null, label: "Not scored", line: "On our radar, not scored yet." };
}

export function dollars(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

/** Hero jokes, one per visit. */
export const EPIC_JOKES = [
  "You only open the Epic app on Thursdays. Epic knows. We know.",
  "Your Epic library: 247 games. Games played: 3. Let's make it 248.",
  "Free is free. But is it good? We checked.",
  "Claim it now, play it never. A proud gamer tradition.",
  "The only launcher you open for the free stuff.",
];

export async function listEpicBoard(now = new Date()): Promise<EpicBoard> {
  try {
    const rows = await query<{
      offer_id: string;
      title: string;
      page_slug: string | null;
      image: string | null;
      original_cents: number;
      start_at: string;
      end_at: string;
      mystery: boolean;
      slug: string | null;
      flop_risk: number | null;
      band: string | null;
      outcome_band: string | null;
      success_score: number | null;
    }>(
      `SELECT e.offer_id, e.title, e.page_slug, e.image, e.original_cents,
              to_char(e.start_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS start_at,
              to_char(e.end_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS end_at,
              e.mystery, g.slug,
              latest.flop_risk::float8 AS flop_risk, latest.band,
              lock.band AS outcome_band, lock.success_score::float8 AS success_score
       FROM epic_free e
       LEFT JOIN games g ON g.id = e.game_id
       LEFT JOIN LATERAL (
         SELECT flop_risk, band FROM score_snapshots
         WHERE game_id = g.id AND flop_risk IS NOT NULL ORDER BY created_at DESC LIMIT 1
       ) latest ON true
       LEFT JOIN LATERAL (
         SELECT band, success_score FROM score_snapshots
         WHERE game_id = g.id AND kind = 'lock' ORDER BY created_at DESC LIMIT 1
       ) lock ON true
       WHERE e.start_at > now() - interval '400 days'
       ORDER BY e.start_at`,
    );
    return buildEpicBoard(
      rows.map((row) => ({
        offerId: row.offer_id,
        title: row.title,
        pageSlug: row.page_slug,
        image: row.image,
        originalCents: Number(row.original_cents),
        startAt: row.start_at,
        endAt: row.end_at,
        mystery: row.mystery,
        game: row.slug
          ? {
              slug: row.slug,
              flopRisk: row.flop_risk,
              band: row.band,
              outcomeBand: row.outcome_band,
              successScore: row.success_score,
            }
          : null,
      })),
      now,
    );
  } catch {
    // Table not created yet (first sync hasn't run).
    return buildEpicBoard([], now);
  }
}
