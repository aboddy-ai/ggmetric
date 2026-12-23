# Research Desk Files

The Cursor research desk (`.cursor/desk/RESEARCH.md`) commits one JSON file per studio or person here:

- `studios/<slug>-<YYYY-MM-DD>.json`
- `people/<slug>-<YYYY-MM-DD>.json`

Run `npx tsx scripts/check-research.ts` after adding files. It checks them and rebuilds `index.ts`, which the
site's hourly job reads. Each file is filed once (table `research_files`). Facts whose source link doesn't load
are dropped. Score changes still go to the review queue.
