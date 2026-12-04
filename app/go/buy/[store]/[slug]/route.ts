import { query } from "@/lib/db";
import { loadStoreInfo } from "@/lib/store-info";
import { AFFILIATE_ENV, isStoreKey, storeRedirectUrl } from "@/lib/stores";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const ENSURE_CLICKS = `CREATE TABLE IF NOT EXISTS store_clicks (
  store text NOT NULL,
  game_slug text NOT NULL,
  day date NOT NULL,
  clicks integer NOT NULL DEFAULT 0,
  PRIMARY KEY (store, game_slug, day)
)`;

function go(location: string) {
  return new Response(null, {
    status: 302,
    headers: { location, "cache-control": "no-store", "x-robots-tag": "noindex" },
  });
}

/** Count the click, then send the reader to the store (UTM tags, plus an affiliate tag once one is set). */
export async function GET(request: Request, { params }: { params: Promise<{ store: string; slug: string }> }) {
  const { store, slug } = await params;
  const home = new URL("/", request.url).toString();
  if (!isStoreKey(store)) return go(home);

  let info;
  try {
    info = await loadStoreInfo(decodeURIComponent(slug));
  } catch {
    return go(home);
  }
  if (!info) return go(home);

  try {
    await query(ENSURE_CLICKS);
    await query(
      `INSERT INTO store_clicks (store, game_slug, day, clicks) VALUES ($1, $2, (now() AT TIME ZONE 'America/Chicago')::date, 1)
       ON CONFLICT (store, game_slug, day) DO UPDATE SET clicks = store_clicks.clicks + 1`,
      [store, info.slug],
    );
  } catch {
    // Counting never blocks the redirect.
  }
  return go(storeRedirectUrl(store, info, process.env[AFFILIATE_ENV[store]]));
}
