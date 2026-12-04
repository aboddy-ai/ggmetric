import { titleKey } from "./dedupe";

/**
 * Xbox store links for game pages. Once an hour (riding along with the relay job) we look up a handful of Xbox
 * games in Microsoft's public catalog and save the product ID of the Standard Edition, so the Xbox button opens
 * the game's own store page instead of a search. Rechecks games with no match once a week.
 *
 * Rule: "<title> Standard Edition" first (Microsoft's base product is often the Game Pass entitlement, which can't
 * be bought), then the product named exactly like the game. Never an upgraded edition, bundle, demo, voucher or pack.
 */

type Db = { query: <T = Record<string, unknown>>(text: string, values?: unknown[]) => Promise<{ rows: T[] }> };

export const ENSURE_XBOX_STORE = [
  "ALTER TABLE games ADD COLUMN IF NOT EXISTS xbox_store_id text",
  "ALTER TABLE games ADD COLUMN IF NOT EXISTS xbox_checked_at timestamptz",
];

const PER_RUN = 15;
const RECHECK_DAYS = 7;
const XBOX_PLATFORM = "(xbox|xsx|xbs|series\\s*x|xone|xbo)";

export type CatalogProduct = { ProductId?: string; Title?: string; Type?: string };

const NOT_STANDARD =
  /\b(deluxe|premium|ultimate|gold|collector'?s?|definitive|complete|anniversary|special|launch|digital deluxe|bundle|upgrade|demo|trial|beta|soundtrack|season pass|pack|voucher|dlc|expansion|add-?on|edition upgrade)\b/i;

/** The Standard Edition's product ID for a game title, or null when there isn't a clean match. */
export function pickStandardProduct(title: string, products: CatalogProduct[]): string | null {
  const want = titleKey(title);
  const games = products.filter((product) => product.ProductId && product.Title && (product.Type ?? "Game") === "Game");
  const standard = games.find((product) => {
    const name = product.Title!;
    if (!/\bstandard edition\b/i.test(name)) return false;
    return titleKey(name.replace(/[\s:–—-]*standard edition\b/i, "")) === want;
  });
  if (standard) return standard.ProductId!;
  const bare = games.find((product) => !NOT_STANDARD.test(product.Title!) && titleKey(product.Title!) === want);
  return bare?.ProductId ?? null;
}

export function catalogProducts(json: unknown): CatalogProduct[] {
  const results = (json as { Results?: { Products?: CatalogProduct[] }[] })?.Results ?? [];
  return results.flatMap((result) => result.Products ?? []);
}

export type XboxStoreSummary = { ok: boolean; checked?: number; linked?: string[]; error?: string };

export async function runXboxStoreLinks(
  db: Db,
  options: { search?: (title: string) => Promise<unknown> } = {},
): Promise<XboxStoreSummary> {
  for (const statement of ENSURE_XBOX_STORE) await db.query(statement);
  const due = (
    await db.query<{ id: string; slug: string; title: string }>(
      `SELECT id::text, slug, title FROM games
       WHERE phase <> 'cancelled'
         AND xbox_store_id IS NULL
         AND EXISTS (SELECT 1 FROM unnest(platforms) p WHERE p ~* $1)
         AND (xbox_checked_at IS NULL OR xbox_checked_at < now() - make_interval(days => $2))
       ORDER BY xbox_checked_at NULLS FIRST, release_date DESC NULLS LAST
       LIMIT $3`,
      [XBOX_PLATFORM, RECHECK_DAYS, PER_RUN],
    )
  ).rows;
  const search =
    options.search ??
    ((title: string) =>
      fetch(
        `https://displaycatalog.mp.microsoft.com/v7.0/productFamilies/autosuggest?market=US&languages=en-US&productFamilyNames=Games&query=${encodeURIComponent(title)}`,
        { signal: AbortSignal.timeout(10_000), headers: { accept: "application/json" } },
      ).then((response) => {
        if (!response.ok) throw new Error(`Xbox catalog ${response.status}`);
        return response.json();
      }));
  const linked: string[] = [];
  for (const game of due) {
    let id: string | null = null;
    try {
      id = pickStandardProduct(game.title, catalogProducts(await search(game.title.replace(/[™®©]/g, ""))));
    } catch {
      continue; // Try again next hour.
    }
    await db.query("UPDATE games SET xbox_store_id = $2, xbox_checked_at = now() WHERE id = $1", [game.id, id]);
    if (id) linked.push(game.slug);
  }
  return { ok: true, checked: due.length, linked };
}
