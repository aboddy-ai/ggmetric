/**
 * Big storefront sales the hero highlights while they're live. Only sales whose dates the store itself (or its
 * developer portal) has published go here; a rumored window waits until it's confirmed.
 * The hero links to the store's own sale page and tells the reader they're leaving GGMetric.
 */

export type StoreKey = "steam" | "epic" | "playstation" | "xbox" | "nintendo";

export type StoreSale = {
  store: StoreKey;
  storeName: string;
  name: string;
  /** First and last day, inclusive (store's own dates; times are rounded to the day). */
  start: string;
  end: string;
  url: string;
  /** Where the dates come from, for whoever updates this list. */
  source: string;
  /**
   * Dates from a third-party sale tracker, not the store (Xbox and PlayStation rarely announce ahead).
   * The slide then avoids naming an exact end date.
   */
  estimated?: boolean;
};

export const STORE_SALES: StoreSale[] = [
  {
    store: "steam",
    storeName: "Steam",
    name: "Steam Winter Sale",
    start: "2026-12-17",
    end: "2027-01-04",
    url: "https://store.steampowered.com/specials",
    source: "https://partner.steamgames.com/doc/marketing/upcoming_events",
  },
  {
    store: "epic",
    storeName: "Epic Games Store",
    name: "Epic Holiday Sale",
    start: "2026-12-10",
    end: "2027-01-07",
    url: "https://store.epicgames.com/en-US/",
    source: "Epic developer sale calendar (Holiday Sale 2026)",
  },
  {
    store: "nintendo",
    storeName: "Nintendo eShop",
    name: "Nintendo Play the Hits Sale",
    start: "2026-12-21",
    end: "2027-01-03",
    url: "https://www.nintendo.com/us/store/deals/",
    source:
      "https://nintendowire.com/news/2026/12/08/nintendo-to-discount-switch-2-nintendo-switch-sports-resort-bundle-for-one-week-starting-december-13-2026/",
  },
  {
    store: "xbox",
    storeName: "Xbox Store",
    name: "Xbox Countdown Sale",
    start: "2026-12-16",
    end: "2027-01-04",
    url: "https://www.xbox.com/en-US/promotions/sales/sales-and-specials",
    source:
      "https://www.purexbox.com/news/2026/12/xbox-countdown-sale-2026-begins-next-week-1000plus-games-set-to-be-included (start); https://whenisthenextsale.com/sales/xbox-countdown-sale/ (end, estimated)",
    estimated: true,
  },
  {
    store: "playstation",
    storeName: "PlayStation Store",
    name: "PlayStation Holiday Sale",
    start: "2026-12-22",
    end: "2027-01-15",
    url: "https://store.playstation.com/en-us/pages/deals",
    source:
      "https://allgameprices.com/en/sales/ and https://coingate.com/gift-cards/articles/article/playstation-holiday-sale (both estimated)",
    estimated: true,
  },
  {
    store: "steam",
    storeName: "Steam",
    name: "Steam Spring Sale",
    start: "2027-03-18",
    end: "2027-03-25",
    url: "https://store.steampowered.com/specials",
    source: "https://partner.steamgames.com/doc/marketing/upcoming_events",
  },
  {
    store: "steam",
    storeName: "Steam",
    name: "Steam Summer Sale",
    start: "2027-06-24",
    end: "2027-07-08",
    url: "https://store.steampowered.com/specials",
    source: "https://partner.steamgames.com/doc/marketing/upcoming_events",
  },
];

/** Sales running today, soonest-ending first. */
export function liveSales(
  today: string,
  sales: StoreSale[] = STORE_SALES,
): StoreSale[] {
  return sales
    .filter((sale) => sale.start <= today && today <= sale.end)
    .sort((a, b) => a.end.localeCompare(b.end));
}

export function saleId(sale: StoreSale): string {
  return `${sale.store}-${sale.start}`;
}

export function saleById(
  id: string,
  sales: StoreSale[] = STORE_SALES,
): StoreSale | null {
  return sales.find((sale) => saleId(sale) === id) ?? null;
}

/** The store's sale page with our UTM tags, so the store can see where the visit came from. */
export function saleRedirectUrl(sale: StoreSale): string {
  const url = new URL(sale.url);
  url.searchParams.set("utm_source", "ggmetric");
  url.searchParams.set("utm_medium", "referral");
  url.searchParams.set("utm_campaign", "store-sale");
  return url.toString();
}

/** Up to `limit` live sales for the hero, rotating each day so every running store gets its turn. */
export function heroSales(
  today: string,
  limit = 3,
  sales: StoreSale[] = STORE_SALES,
): StoreSale[] {
  const live = liveSales(today, sales);
  if (live.length <= limit) return live;
  const day = Math.floor(
    Date.parse(`${today.slice(0, 10)}T00:00:00Z`) / 86_400_000,
  );
  const offset = day % live.length;
  return [...live.slice(offset), ...live.slice(0, offset)].slice(0, limit);
}
