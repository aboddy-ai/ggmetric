/**
 * Store buttons on game pages. Each button goes through /go/buy/<store>/<slug>, which counts the click and then
 * redirects to the store with our UTM tags (and, later, our affiliate tag). We link straight to the game's store
 * page when we know its ID, use a store URL from our sources next, and fall back to a store search.
 *
 * Affiliate tags: none are live yet. When a program approves us, set its env var (see AFFILIATE_ENV) and the
 * redirect adds the tag. Pages never change.
 */

export type StoreKey = "xbox" | "playstation" | "steam" | "epic" | "nintendo";

export const STORE_KEYS: StoreKey[] = ["xbox", "playstation", "steam", "epic", "nintendo"];

export const STORE_LABEL: Record<StoreKey, string> = {
  xbox: "Xbox",
  playstation: "PlayStation",
  steam: "Steam",
  epic: "Epic Games",
  nintendo: "Nintendo",
};

/** What we know about a game's store presence. */
export type StoreInfo = {
  slug: string;
  title: string;
  platforms: string[];
  steamAppId: number | null;
  xboxStoreId: string | null;
  onGamePass: boolean;
  epicPageSlug: string | null;
  /** Store URLs found in our sources, by store. */
  sourceUrls: Partial<Record<StoreKey, string>>;
};

export type StoreButton = { store: StoreKey; label: string; href: string; direct: boolean; note: string | null };

const PLATFORM_MATCH: Record<"xbox" | "playstation" | "pc" | "nintendo", RegExp> = {
  xbox: /xbox|xsx|xbs|series\s*x|xone|xbo|\bx1\b/i,
  playstation: /\bps\s?[2345]\b|ps\s?vita|playstation/i,
  pc: /\bpc\b|windows|\bwin\b|steam|mac|linux/i,
  nintendo: /switch|nintendo|\bns2?\b/i,
};

function hasPlatform(platforms: string[], key: keyof typeof PLATFORM_MATCH): boolean {
  return platforms.some((platform) => PLATFORM_MATCH[key].test(platform));
}

const STORE_HOSTS: [StoreKey, RegExp][] = [
  ["steam", /^store\.steampowered\.com$/i],
  ["playstation", /^store\.playstation\.com$/i],
  ["xbox", /^(www\.)?xbox\.com$/i],
  ["epic", /^store\.epicgames\.com$/i],
  ["nintendo", /^(www\.)?nintendo\.com$/i],
];

/** Which store a URL belongs to, or null. Only product pages count, not store home pages. */
export function storeForUrl(url: string): StoreKey | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
  if (parsed.pathname.length <= 1) return null;
  for (const [store, host] of STORE_HOSTS) if (host.test(parsed.hostname)) return store;
  return null;
}

export function isStoreKey(value: string): value is StoreKey {
  return (STORE_KEYS as string[]).includes(value);
}

/** The store page (no tracking yet) and whether it is the game's own page or a search. */
export function storeTarget(store: StoreKey, info: StoreInfo): { url: string; direct: boolean } {
  const q = encodeURIComponent(info.title);
  const source = info.sourceUrls[store];
  switch (store) {
    case "steam":
      if (info.steamAppId) return { url: `https://store.steampowered.com/app/${info.steamAppId}/`, direct: true };
      if (source) return { url: source, direct: true };
      return { url: `https://store.steampowered.com/search/?term=${q}`, direct: false };
    case "xbox":
      if (info.xboxStoreId) return { url: `https://www.xbox.com/en-US/games/store/x/${encodeURIComponent(info.xboxStoreId)}`, direct: true };
      if (source) return { url: source, direct: true };
      return { url: `https://www.xbox.com/en-US/search/results/games?q=${q}`, direct: false };
    case "epic":
      if (info.epicPageSlug) return { url: `https://store.epicgames.com/en-US/p/${encodeURIComponent(info.epicPageSlug)}`, direct: true };
      if (source) return { url: source, direct: true };
      return { url: `https://store.epicgames.com/en-US/browse?q=${q}`, direct: false };
    case "playstation":
      if (source) return { url: source, direct: true };
      return { url: `https://store.playstation.com/en-us/search/${q}`, direct: false };
    case "nintendo":
      if (source) return { url: source, direct: true };
      return { url: `https://www.nintendo.com/us/search/#q=${q}&p=1&cat=gme`, direct: false };
  }
}

/** Env var holding each store's affiliate query string (for example "tag=ggmetric-20"). Empty until approved. */
export const AFFILIATE_ENV: Record<StoreKey, string> = {
  xbox: "AFFILIATE_XBOX",
  playstation: "AFFILIATE_PLAYSTATION",
  steam: "AFFILIATE_STEAM",
  epic: "AFFILIATE_EPIC",
  nintendo: "AFFILIATE_NINTENDO",
};

/** Final redirect URL: store page plus UTM tags plus any affiliate params. Keeps a #hash (Nintendo search uses one). */
export function storeRedirectUrl(store: StoreKey, info: StoreInfo, affiliate: string | undefined = undefined): string {
  const url = new URL(storeTarget(store, info).url);
  url.searchParams.set("utm_source", "ggmetric");
  url.searchParams.set("utm_medium", "referral");
  url.searchParams.set("utm_campaign", "store-buttons");
  url.searchParams.set("utm_content", info.slug);
  if (affiliate) {
    for (const [key, value] of new URLSearchParams(affiliate)) url.searchParams.set(key, value);
  }
  return url.toString();
}

export function storeGoHref(store: StoreKey, slug: string): string {
  return `/go/buy/${store}/${encodeURIComponent(slug)}`;
}

/**
 * Which buttons a game gets. A store shows when the game is on its platform or we hold a store link for it.
 * Epic shows only when we know the game is there; most PC games are not, and an empty search is a bad click.
 */
export function storeButtons(info: StoreInfo): StoreButton[] {
  const { platforms, sourceUrls } = info;
  const pc = hasPlatform(platforms, "pc");
  const show: Record<StoreKey, boolean> = {
    xbox: hasPlatform(platforms, "xbox") || Boolean(info.xboxStoreId || sourceUrls.xbox),
    playstation: hasPlatform(platforms, "playstation") || Boolean(sourceUrls.playstation),
    steam: Boolean(info.steamAppId || sourceUrls.steam) || (pc && !info.epicPageSlug && !sourceUrls.epic),
    epic: Boolean(info.epicPageSlug || sourceUrls.epic),
    nintendo: hasPlatform(platforms, "nintendo") || Boolean(sourceUrls.nintendo),
  };
  return STORE_KEYS.filter((store) => show[store]).map((store) => ({
    store,
    label: STORE_LABEL[store],
    href: storeGoHref(store, info.slug),
    direct: storeTarget(store, info).direct,
    note: store === "xbox" && info.onGamePass ? "On Game Pass" : null,
  }));
}
