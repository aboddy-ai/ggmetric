# GGMetric

Flop-risk scores for games, based on the studio making them.

## What it does

- Scores a game’s flop risk from the studio’s signals, then shows the band: Hit, Solid, Mixed, or Flop.
- Opens a game page and a studio page with the call, the events behind it, and the sources.
- Keeps a home view of open games, major highlights, and decided awards.
- Runs a gather-and-rate pass daily while a backlog is clearing (games to grade, link or score), otherwise every three days (ingest/cadence.ts).
- Starts without API keys. Missing keys stay on a local mock and do not write numbers.

## Run it

You need Node.js 22 and Docker.

1. Copy the env file: `cp .env.example .env.local`
2. Start Postgres: `docker compose up -d`
3. Install dependencies: `npm install`
4. Create the tables and load the starter studios: `npm run db:reset`
5. Start the site: `npm run dev`
6. Open http://127.0.0.1:47281

`db:reset` drops the database `public` schema and reloads the starter seed. Point `.env.local` only at a database you are willing to wipe.

The local database user, password, and database name are all `ggmetric`, on port 54329. That URL is already in `.env.example`.

## Deploy to Cloudflare

The live site runs on Cloudflare Workers (OpenNext adapter) with Postgres on Neon, reached through Hyperdrive.

1. Create a Neon project and run the schema and seed against it: `DATABASE_URL=<neon url> npm run db:reset`.
2. In Cloudflare, create a Hyperdrive config pointing at the Neon URL and put its ID in `wrangler.jsonc`.
3. Add secrets: `npx wrangler secret put INGEST_SECRET` (any long random string), plus any optional API keys.
4. Connect this repo in Cloudflare Workers & Pages (Workers Builds) with build command `npx opennextjs-cloudflare build` and deploy command `npx opennextjs-cloudflare deploy`, or run `npm run deploy` locally.

`POST /api/ingest` requires `Authorization: Bearer $INGEST_SECRET` in production. The cron in `wrangler.jsonc` sends it daily with `{"scheduled": true}`; the route runs the full pass only when it is due.

## Research desk

Studio and people research comes from two places, side by side for now: the site's own once-a-day Claude research, and the daily Cursor desk in `.cursor/desk/RESEARCH.md`, which commits sourced JSON under `content/research/`. The hourly run files those records. A fact whose source link does not load is dropped. A closure or a correction stays held for review, and scores still move only after Aaron approves them.

`GET /api/research/status` is the studio queue. `GET /api/research/people-queue` is the people queue. Before a research commit, run `node scripts/check-research.mjs`.

## Built with

- TypeScript, Next.js, React, and Tailwind CSS
- Postgres 16
- Libraries: `pg`, Lucide, and shadcn/ui primitives
- Hosting: Cloudflare Workers via OpenNext, Neon Postgres via Hyperdrive
- Optional APIs: OpenCritic, Steam Web API, YouTube Data API, Twitch, and Anthropic
- Built with Claude

## Artwork

Game covers and studio logos are not included in this repo because they belong to their publishers and studios. The app works without them: missing covers show a generated tile and missing logos show a text mark. To use your own, drop files into `public/covers/` and `public/logos/` with the names listed in `lib/artwork.ts` and `components/studio-mark.tsx`.

## Screenshots

Screenshot placeholder: add a shot of the home page here.
