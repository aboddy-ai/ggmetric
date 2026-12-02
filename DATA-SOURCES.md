# Data Sources and Open Connections

Status of every source the ingest reads or is meant to read, as of December 2, 2026. Update this file when a source is added, fixed or dropped.

## How the Ingest Runs

- A Cloudflare cron in `wrangler.jsonc` runs it: `0 9 */3 * *`, 09:00 UTC (3am Central) on days 1, 4, 7 … of each month.
- `worker.ts` calls `POST /api/ingest` with `Authorization: Bearer INGEST_SECRET`. The secret is a Cloudflare Worker secret.
- The ingest reaches Neon through the `HYPERDRIVE` binding, the same way the pages do.
- The in-app timer is off on Cloudflare (`INGEST_TIMER=0`). `npm run ingest` still works on a machine with a local `.env.local`.
- Keys go in Cloudflare as Worker secrets: Workers & Pages > ggmetric > Settings > Variables and Secrets, type Secret. Adding one redeploys the Worker, so no restart is needed. `.env.local` only matters for local runs.

## Feeds: Last Run Results (Dec 2, 2026)

| Source | URL | Result |
|---|---|---|
| IGN | feeds.ign.com/ign/games-all | OK, 20 items |
| Kotaku | kotaku.com/rss | OK, 20 items |
| Eurogamer | eurogamer.net/feed | OK |
| GamesIndustry.biz | gamesindustry.biz/feed | OK |
| PC Gamer | pcgamer.com/rss/ | OK |
| VGC | videogameschronicle.com/feed/ | OK |
| **Push Square** | pushsquare.com/feeds/latest | **Rejected: 403 Forbidden** |
| **Pure Xbox** | purexbox.com/feeds/latest | **Rejected: 403 Forbidden** |
| **Google News** (15 searches, one per tracked studio and open game) | news.google.com/rss/search | **Rejected: 503 Service Unavailable, all 15** |

Why it matters: the outlet feeds only carry their latest ~20 stories, so they can't look back. The Google News searches are the per-studio and per-game queries with an `after:` date, and they're what finds older or studio-specific news. With all 15 failing, a run only sees what's on the outlet front pages that day. That's why the Nov 29 – Dec 2 run read 140 headlines and kept 0 events.

Likely cause: Push Square, Pure Xbox (both Hookshot Media) and Google News block requests from Cloudflare's servers.

Options to fix:
1. Swap Google News for a source that allows server requests and date ranges, e.g. the GDELT DOC API (free, no key), or Bing News Search (paid key).
2. Send those requests through a small proxy that isn't on Cloudflare.
3. Drop Push Square and Pure Xbox. Their stories usually show up on the other outlets too.

## Keyed Sources

| Source | Secret(s) | Code status | Notes |
|---|---|---|---|
| Steam owner reviews | none | **Built, working** | Uses the public `appreviews` endpoint. |
| Claude judgment proposals | `ANTHROPIC_API_KEY` | **Built, off** | Set a monthly spend limit in the Anthropic console **before** adding the key. Model: `ANTHROPIC_EXTRACTION_MODEL`, default `claude-haiku-5-5`. |
| Steam player counts | `STEAM_WEB_API_KEY` (listed) | **Not built** | `GetNumberOfCurrentPlayers` may work without a key. Check before requiring one. |
| OpenCritic critic averages | `OPENCRITIC_API_KEY` | **Not built** | When built: call the RapidAPI host with the `x-rapidapi-key` header, not `api.opencritic.com`. |
| YouTube views | `YOUTUBE_API_KEY` | **Not built** | Google Cloud, YouTube Data API v3. |
| Twitch viewers / followers | `TWITCH_CLIENT_ID` **and** `TWITCH_CLIENT_SECRET` | **Not built** | The ID alone can't get an app token. Both are needed. |
| IGDB | `IGDB_CLIENT_ID`, `IGDB_CLIENT_SECRET` | **Not built** | Uses Twitch app credentials. |
| Bluesky | `BLUESKY_IDENTIFIER`, `BLUESKY_APP_PASSWORD` | **Not built** | |
| Supabase | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | **Not used** | The app runs on Neon. Remove from the optional list. |

"Not built" means the key name is in `ingest/credentials.ts` / `ingest/facts.ts`, but no code calls the service. Adding the key does nothing until the fetcher is written.

## Schedule Notes (from the Earlier Setup Sheet)

- **Fixed schedule kept.** Runs stay on the cron beat. A manual run doesn't move the next one.
- **Data-health "next pass" is wrong on Cloudflare.** It's still computed by the old timer logic (`ingest/schedule.ts`, last finish + 3 days), not read from the cron. Fix: show the next cron slot (09:00 UTC, next day-of-month in 1, 4, 7 …).
- **"Done" check.** Done = a run appears on data-health with a last pass, and the next pass matches the cron slot. It does not mean three days after a manual run.
- **Month boundary.** `*/3` on day-of-month runs on the 31st and again on the 1st. Harmless, but runs aren't always exactly 3 days apart.
- **Missed Nov 12 run.** Moot. Run history from the old local setup wasn't carried over. The live database starts from the late-October snapshot.

## Run History Notes

- Dec 2, 2026: the first Cloudflare run (window Nov 29 – Dec 2, 0 events) was replaced with a baseline marker (window Oct 22 – Oct 25) so the next run catches up from Oct 26.
