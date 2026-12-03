# Data Sources and Open Connections

What the automatic pipeline reads and does, as of December 2, 2026. Update this file when a source or step is added, fixed or dropped.

## How a Run Works

1. **08:30 UTC, every 3 days**: the GitHub Actions job `.github/workflows/news-relay.yml` runs `scripts/news-relay.mjs`. It fetches the sources that block Cloudflare and POSTs headlines to `/api/ingest/relay` (stored in `relay_items`).
2. **09:00 UTC, same days (3am Central)**: the Cloudflare cron (`wrangler.jsonc`, `0 9 */3 * *`) calls `POST /api/ingest`. In order:
   1. Reads its own feeds and GNews, merges the relay headlines for the run window.
   2. Clusters headlines into candidate events. Rules drop denials, look-backs and features; one batched **Claude (Haiku) check** keeps, retypes or drops each one (`ingest/verify.ts`). Without Claude, high-impact events are saved as unconfirmed.
   3. Saves events (2+ independent outlets or an official source = confirmed) and re-scores open games. A confirmed studio **closure** marks the studio closed; a confirmed game **cancellation** marks that game cancelled.
   4. **IGDB** (`ingest/igdb.ts`): adds studios with buzz, links studios and games, adds new main games with buzz, fills covers, logos and exact release dates, records release-date moves.
   5. **Closed studios**: their unreleased games are marked cancelled (`ingest/cancellations.ts`).
   6. **Starting scores** for open games with none, then **re-checks** of AI starting scores (`ingest/baseline.ts`).
   7. **OpenCritic** critic averages (`ingest/opencritic.ts`).
   8. **Lifecycle** (`ingest/lifecycle.ts`): phases, launch-day calls, Steam data, and 180-day locks.
   9. The run's problems and what each step did are saved to `ingest_results` for the health check.
3. **Every hour at :17**: the GitHub Actions job `.github/workflows/steam-relay.yml` runs `scripts/steam-relay.mjs`. Steam blocks Cloudflare, so this job asks `GET /api/ingest/steam` what to look up, reads Steam's public endpoints, and posts back: Steam app ids (exact name match), concurrent players for games around launch (`steam_peak`, highest sample per day) and owner review % for released games.
4. **14:40 UTC daily**: `.github/workflows/health-check.yml` calls `/api/health`. If it reports a problem, the workflow fails and **GitHub emails the repo owner**.

All ingest calls use `Authorization: Bearer INGEST_SECRET`. The same value lives in Cloudflare (Worker secret) and GitHub (Actions secret).

Manual runs: GitHub → Actions → News relay (or GGMetric health check) → Run workflow. For the ingest, add a one-time cron line in `wrangler.jsonc`, then remove it.

## Secrets

| Where | Name | Used for |
|---|---|---|
| Cloudflare | `INGEST_SECRET` | Auth for `/api/ingest`, `/api/ingest/relay`, `/api/ingest/steam` |
| Cloudflare | `GNEWS_API_KEY` | GNews search (free: 100 req/day, ~30 days back, non-commercial) |
| Cloudflare | `TWITCH_CLIENT_ID`, `TWITCH_CLIENT_SECRET` | IGDB (Twitch app "GGMetric", Confidential) |
| Cloudflare | `OPENCRITIC_API_KEY` | OpenCritic via RapidAPI (free Basic: 25 searches, 200 req/day, non-commercial) |
| Cloudflare | `ANTHROPIC_API_KEY` | Event check (Haiku), starting scores, re-checks and lock grading (Sonnet). Spend limit set in the Anthropic console |
| GitHub Actions | `INGEST_SECRET` | News relay and Steam relay → site |

Optional Cloudflare variables: `IGDB_MIN_HYPES` (default 25, buzz to add a game), `IGDB_STUDIO_MIN_HYPES` (default 100, buzz to add a new studio), `ANTHROPIC_EXTRACTION_MODEL`, `ANTHROPIC_BASELINE_MODEL`.

## News Sources

| Source | Fetched by | Status |
|---|---|---|
| IGN, Kotaku, Eurogamer, GamesIndustry.biz, PC Gamer, VGC (RSS) | Cloudflare | OK |
| GNews search, one per tracked studio and open game | Cloudflare | OK |
| Google News search, same queries | GitHub relay | OK |
| Push Square, Pure Xbox (RSS) | GitHub relay | OK |
| GDELT | GitHub relay | Mostly rate-limited (429). One combined query per run; treat as a bonus. |

From Cloudflare, Google News returns 503 and Push Square / Pure Xbox return 403. That's why they go through the relay.

## Discovery, Scores and Outcomes

| Step | What it does |
|---|---|
| Tracked studios | The hand-picked list in `ingest/extract.ts` plus studios with `studios.tracked = true`. Closed studios drop off. |
| New studios (IGDB) | The single developer of a main game with `IGDB_STUDIO_MIN_HYPES`+ follows, upcoming or released in the last 90 days, is added (max 2 per run) with `added_at`, so the hero's New Studio slide can show it. |
| New games (IGDB) | Main games with `IGDB_MIN_HYPES`+ follows or 3+ headlines in a run. |
| Starting score | Claude scores the 8 v1 signals from the methodology definitions, the studio's stored track record and confirmed news; each signal gets a reason. Stored as the official pre-launch prediction. Games already released when found get no prediction. |
| Re-check | AI starting scores are re-drafted every 90 days, or every 30 days once release is within 120 days. New non-official snapshot; the official prediction stays. Max 3 per run. |
| Phases | From the release date: `final_year` within 12 months, `launch_window` within 30 days, `post_launch` once released. |
| Launch-day call | On release, the current score is copied as the official `launch` snapshot. |
| Lock | 180 days after release. Success Score uses the methodology weights. Measured where possible: OpenCritic (critic reception), Steam owner reviews, Steam retention (players at ~30 and ~90 days vs the launch peak; keeping half the peak scores 100). Commercial performance, studio aftermath and anything not measured are judged by Claude from stored news, each with a reason. A missing component is re-weighted out if critic or owner reception and 3+ components exist. Without enough data it retries for 60 more days, then locks ungraded. Components are stored in `success_components` (`measured` or `judged`). Max 3 per run. |
| Cancellation | Closed studio → unreleased games cancelled. Confirmed "cancellation" news → that game cancelled. Data stays; the page shows a Cancelled stamp linked to the reason. |

## Grading Window

Since December 3, 2026 (weight version v1.1), games lock and are graded 90 days after release, down from 180. Signals, weights and bands are unchanged from v1. Earlier snapshots keep their version.

## Status Page

`/status` (not linked, not indexed) shows each part under a code name with 90 days of daily history. The public `/api/health` answer uses the same code names; the full problem text needs the ingest secret.

| Code | Part |
|---|---|
| ATLAS | The 3-day scheduled run |
| BEACON | News intake (GNews, RSS, GitHub news relay) |
| COMET | Hourly GitHub Steam job |
| DRIFT | IGDB catalog and studio dossiers |
| ECHO | Claude checks and starting scores |
| FORGE | OpenCritic and the lifecycle/lock step |
| GATE | Website and database |

## Sharing and Feeds

- Google Analytics gets a `share` event (method, game slug) for every Share Kit copy; embeds carry `utm_medium=embed`.
- Discord: set `DISCORD_WEBHOOK_URL` in Cloudflare and each run posts new calls, 3+ point moves, launch calls and locks (each once).

## Known Gaps

- **Steam app ids** come from a Steam store name search (exact match). Console-only games have no Steam data, so their owner reviews and retention are judged from news. Games that launched before the Steam relay existed have no launch peak, so retention is judged for them.
- **Hourly GitHub job**: if the site is down, each failed hourly run sends a GitHub failure email. Steam errors alone don't fail the job.
- **Public sentiment** (YouTube, Twitch streams, comments) is not built yet. Needs a YouTube Data API key (Aaron to get it). Plan: trailer engagement, Twitch viewers at launch, top-comment sentiment, weighted low, with culture-war arguments not about the game discounted.
- **Duplicate games**: handled. Before IGDB adds a game, it is matched against every tracked game (any studio) by IGDB id, then by a title key that ignores "The", roman vs. arabic numerals, owner prefixes like "Marvel's", trademark signs and a trailing year, plus IGDB's alternative names. Same title more than 3 years apart counts as a remake. Skips are listed in the run's `igdb.duplicatesSkipped`.
- **Headline storage**: handled. Every headline a run collects (GNews, RSS, relay) is kept in `relay_items` for 200 days, which covers each game's 90-day grading window.
- **Studio dossiers**: studios without a case file (no eras on file) get one auto-built dossier per run: Wikidata (founding, location, founders, CEOs, studio heads, owners with dates, headcount), IGDB (developed games, critic ratings, covers) and the Wikipedia lead (context only). Claude arranges those facts into eras and timeline events; every event must cite a fact or it is dropped. Up to 12 notable past games are added as the back catalog and graded by the normal lock step (2 days after they're added, so Steam reviews arrive first). A studio Wikidata doesn't know is skipped; other failures retry after 7 days. Studios with little public record (S-GAME) stay thin.
- **Steam relay health**: handled. Each delivery is logged in `steam_runs`; `/api/health` fails after 6 hours of silence.
- **CoD MW4 on Steam** reports 0 players (it runs through the Call of Duty app), so its retention is judged from news.
- **Launch-day calls saved early**: the case-file import filed Fable's prediction (Oct 22) as a launch call four months before its Feb 23, 2027 release. Snapshots are append-only, so it stays; launch calls saved more than 45 days before release are ignored by the lifecycle step, awards and hero.
- **GitHub schedules pause** if the repo has no activity for 60 days. Any commit re-enables them.
- **Free tiers are non-commercial** (GNews, OpenCritic). Paid plans are needed if the site carries ads or affiliate links.

## Run History Notes

- Dec 2, 2026: a baseline marker (Oct 22 – Oct 25) was inserted so runs catch up from Oct 26. Earlier test runs were deleted while building GNews, IGDB, OpenCritic and the relay.
- Dec 2, 2026: test runs added the event check, starting scores for 6 games, the BioWare closure cascade (Mass Effect cancelled), the lifecycle step and the health check. The first lifecycle run moved Fable back to final_year (its release is Feb 23, 2027) and added PUBG Corp, Remedy Entertainment, S-GAME and Digital Extremes as studios with buzz. Steam calls from Cloudflare failed silently, which is why Steam moved to the GitHub relay. Steam's appreviews JSON endpoint now redirects, so owner review % is read from the store page summary. Forza Horizon 6 was the first automatic lock: Success Score 78.1 (Solid) against a call of Flop Risk 16 (Hit).
