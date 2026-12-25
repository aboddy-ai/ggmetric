# Article QA

Run this **after** drafting and **before** the draft summary. Full Pitch, Daily, and this desk must pass every item. Writing rules live in `.cursor/desk/ARTICLE-RULES.md`; this checklist is the last pass.

## Five checks still hold
- Topic came from breakouts, candidates, a recent site highlight the daily desk checked, or Aaron. No second article on the same topic this week.
- Purpose matches the verdict.
- At least 3 independent sources from at least 2 different sites, beyond the subject's own page.
- Headline and verdict claims are sourced. Unproven or false claims are not the headline premise.
- Images are of the article's subject, or missing images are named in the draft summary.

## Facts and voice
- Every hard claim needs a source. If only one outlet used a phrase (e.g. "vibe-coded"), treat it as **their jab**, not our proven fact. Headline and slug included. Put AI/auto-mod architecture claims in `factcheck` as **unproven** unless Microsoft (or equivalent) said it.
- Do not truncate quotes. Limit is still under 15 words: use a short accurate quote **or** paraphrase the full spokesperson line. Never end a quote mid-sentence.
- Soften single-anecdote numbers. One player's "2-day" ban is not "typical length players reported." Say what the source said.
- Default settings: only claim what sources claim.
- Personal lines: only what Aaron has stated. Do **not** invent extra biography.
- Drama verdicts are not reaction labels. Avoid "Not Surprised" on drama checks unless the purpose is clearly `reaction`.
- Drop strawman fact-check items. Every claim is something real people said.
- Jokes stay in voice, verdict, poll, and closing take. One `unproven` fact-check item max for an unproven accusation. No repeated disclaimers.
- Banned AI tells: em dashes / spaced hyphens (at most 2), filler punchlines, list dumps, inside-joke captions, captions that admit the image is irrelevant.

## Data wiring
- `studioSlugs` / `gameSlugs` / `facts` must match who actually did the thing. Don't put a platform moderation story as a publisher "Our Take," and don't file a platform enforcement fix as a game `patch`.
- Prefer 3+ independent sources when the story is big; same-day dual coverage is thin.

## Images
- Hero: `heroGame` for a game piece, or a landscape `heroImage` style card when the piece is not about one game.
- `heroImage` always comes with a portrait `coverImage` (900×1200, 3:4) so cards line up with box art. How: `.cursor/desk/ARTICLE-IMAGES.md`.
- Do **not** stack hero + game card + cover + key art of the same asset.
- Body images must **show the story**: official store/publisher screenshots, plus our own SVGs when UI/flow needs explaining. Store/company stories with no game screenshots use fewer images or local SVG, never unrelated game art.
- Never use outlet screenshots, Reddit/YouTuber photos, or Game Pass promo tiles mistaken for platform art.
- If `GAME_ART` has empty `shots`, add real official screenshots there in the same commit when you use them.
- Before the draft summary: list each image and what beat it illustrates. If two images could swap without changing meaning, cut one.

## Slug / rewrite
- If the published slug states an unproven claim, ship a corrected slug and **301** the old URL (`next.config.ts`).
- Always show Aaron the draft summary and wait for OK before publish.

## Self-review
Answer the seven questions in ARTICLE-RULES section 7. If any is no, fix it before sending the draft.
