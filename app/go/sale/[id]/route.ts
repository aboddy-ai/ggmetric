import { query } from "@/lib/db";
import { saleById, saleRedirectUrl } from "@/lib/store-sales";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const ENSURE_CLICKS = `CREATE TABLE IF NOT EXISTS store_clicks (
  store text NOT NULL,
  game_slug text NOT NULL,
  day date NOT NULL,
  clicks integer NOT NULL DEFAULT 0,
  PRIMARY KEY (store, game_slug, day)
)`;

/** Count the click on a store-sale hero, then send the reader to that store's sale page. */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const sale = saleById(decodeURIComponent(id));
  const location = sale
    ? saleRedirectUrl(sale)
    : new URL("/", request.url).toString();
  if (sale) {
    try {
      await query(ENSURE_CLICKS);
      await query(
        `INSERT INTO store_clicks (store, game_slug, day, clicks) VALUES ($1, $2, (now() AT TIME ZONE 'America/Chicago')::date, 1)
         ON CONFLICT (store, game_slug, day) DO UPDATE SET clicks = store_clicks.clicks + 1`,
        [sale.store, `sale:${id}`],
      );
    } catch {
      // Counting never blocks the redirect.
    }
  }
  return new Response(null, {
    status: 302,
    headers: {
      location,
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  });
}
