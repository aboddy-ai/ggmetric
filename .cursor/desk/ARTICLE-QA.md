# Article QA (lessons from Dec 2026 rewrite notes)

Read this **after** drafting with `ggmetric-article`, **before** the draft summary. Automations and this desk must pass every item.

## Facts and voice
- Every hard claim needs a source. If only one outlet used a phrase (e.g. "vibe-coded"), treat it as **their jab**, not our proven fact — headline/slug included. Put AI/auto-mod architecture claims in `factcheck` as **unproven** unless Microsoft (or equivalent) said it.
- Do not truncate quotes. Skill limit is still under 15 words: use a short accurate quote **or** paraphrase the full spokesperson line. Never end a quote mid-sentence so it reads like they stopped talking.
- Soften single-anecdote numbers. One player's "2-day" ban ≠ "typical length players reported." Say what the source said.
- Default settings: only claim what sources claim (e.g. achievement shares to the feed by default ≠ "adult accounts share all activity by default").
- Personal lines: only what Aaron has stated (e.g. 250k+ Gamerscore on a long-running tag). Do **not** invent "no unlockers / no save wizards" or similar unless he said it.
- Drama verdicts are not reaction labels. Avoid "Not Surprised" on drama checks unless the skill/purpose fit is clearly reaction. Prefer a drama-shaped label that matches the take (e.g. real bans / real reversal / blame unproven).
- Drop checklist items that invent claims nobody made (strawmen).

## Data wiring
- `studioSlugs` / `gameSlugs` / `facts` must match who actually did the thing. Don't put an Xbox Network moderation story as a Rockstar "Our Take," and don't file a platform enforcement fix as a game `patch` on the GTA page.
- Prefer 3+ independent sources when the story is big; same-day dual coverage is thin.

## Images
- Hero: one game art via `heroGame` is enough.
- Do **not** stack hero + game card + cover + key art of the same asset. Readers see the same image repeatedly.
- Body images must **show the story**: official store/Rockstar screenshots (or local `/public/articles/...` copies of official art), plus our own SVGs when UI/flow needs explaining.
- Never use outlet screenshots, Reddit/YouTuber enforcement photos, or Game Pass promo tiles mistaken for "Xbox art."
- If `GAME_ART` has empty `shots`, add real official screenshots there in the same commit when you use them.
- Before the draft summary: list each image and what beat it illustrates. If two images could swap without changing meaning, cut one.

## Slug / rewrite
- If the published slug states an unproven claim, ship a corrected slug and **301** the old URL (see `next.config.ts` redirects).
- Always show Aaron the draft summary and wait for OK before publish.
