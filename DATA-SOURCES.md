# Data Sources and Open Connections

What the automatic pipeline reads, as of December 2, 2026. Update this file when a source is added, fixed or dropped.

## How a Run Works

1. **08:30 UTC, every 3 days**: the GitHub Actions job `.github/workflows/news-relay.yml` runs `scripts/news-relay.mjs`. It fetches the sources that block Cloudflare and POSTs headlines to `/api/ingest/relay` (stored in `relay_items`).
2. **09:00 UTC, same days (3am Central)**: the Cloudflare cron (`wrangler.jsonc`, `0 9 */3 * *`) calls `POST /api/ingest`. The ingest:
   - reads its own feeds and GNews, then merges the relay headlines for the run window
   - clusters headlines into events (2+ sources = confirmed, 1 = unconfirmed) and re-scores open games
   - runs **IGDB discovery** (`ingest/igdb.ts`)
   - runs **OpenCritic** (`ingest/opencritic.ts`)
3. Both calls use `Authorization: Bearer INGEST_SECRET`. The same value lives in Cloudflare (Worker secret) and GitHub (Actions secret).

Manual runs: GitHub → Actions → News relay → Run workflow. For the ingest, add a one-time cron line in `wrangler.jsonc`, then remove it.

## Secrets

| Where | Name | Used for |
|---|---|---|
| Cloudflare | `INGEST_SECRET` | Auth for `/api/ingest` and `/api/ingest/relay` |
| Cloudflare | `GNEWS_API_KEY` | GNews search (free: 100 req/day, ~30 days back, non-commercial) |
| Cloudflare | `TWITCH_CLIENT_ID`, `TWITCH_CLIENT_SECRET` | IGDB (Twitch app "GGMetric", Confidential) |
| Cloudflare | `OPENCRITIC_API_KEY` | OpenCritic via RapidAPI (free Basic: 25 searches, 200 req/day, non-commercial) |
| Cloudflare | `ANTHROPIC_API_KEY` | Claude judgment proposals (spend limit set in the Anthropic console) |
| GitHub Actions | `INGEST_SECRET` | Relay → site |

Optional Cloudflare variable: `IGDB_MIN_HYPES` (default 25), the buzz threshold for auto-adding games.

## News Sources (Test Run Dec 2, 2026: 1,061 headlines)

| Source | Fetched by | Status |
|---|---|---|
| IGN, Kotaku, Eurogamer, GamesIndustry.biz, PC Gamer, VGC (RSS) | Cloudflare | OK |
| GNews search, one per tracked studio and open game | Cloudflare | OK (25 searches) |
| Google News search, same queries | GitHub relay | OK (25 searches) |
| Push Square, Pure Xbox (RSS) | GitHub relay | OK |
| GDELT | GitHub relay | Mostly rate-limited (429). Now one combined query per run; treat as a bonus. |

From Cloudflare, Google News returns 503 and Push Square / Pure Xbox return 403. That's why they go through the relay.

## Discovery and Metrics

| Source | What it does | Status |
|---|---|---|
| IGDB | Links studios and games, adds new upcoming main games with buzz (hypes ≥ threshold, or 3+ headlines in a run), fills covers and logos, records release-date moves ≥ 14 days as unconfirmed delay events | **Working.** First runs added 5 studios and 6 games. |
| OpenCritic | Critic average (`critic_avg`) for released games; searches each game once, then stores `games.opencritic_id` | **Working** (first run scored GTA VI, CoD MW4, Gears E-Day, Wolverine) |
| Steam owner reviews | `owner_review_pct` from the public appreviews endpoint | Working (no key) |
| Claude | Judgment proposal for the first confirmed claim in a run | Key added; runs when a confirmed claim exists |

Not built yet (key names exist in code but nothing calls them): Steam player counts, YouTube views, Twitch viewers/followers, Bluesky. Supabase is unused.

## Known Gaps

- **Headline classification is keyword-based** and mislabels some stories (e.g. "Bethesda insists TES6 isn't delayed" tagged as a delay). Next step: have Claude check each candidate event's type before it's saved.
- **New games have no starting Flop Risk.** Pending decision: provisional score from the studio's track record.
- **Data-health "next pass"** still uses the old timer logic, not the cron. It should show the next 09:00 UTC slot on days 1, 4, 7 …
- **GitHub schedule pauses** if the repo has no activity for 60 days. Any commit re-enables it.
- **Free tiers are non-commercial** (GNews, OpenCritic). Paid plans are needed if the site carries ads or affiliate links.

## Run History Notes

- Dec 2, 2026: a baseline marker (Oct 22 – Oct 25) was inserted so runs catch up from Oct 26. Earlier test runs were deleted while building GNews, IGDB, OpenCritic and the relay. The 17:30 UTC run (Oct 26 – Dec 2) is the current record, and the next scheduled run picks up from Dec 3.
