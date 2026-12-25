---
name: "ggmetric-article"
description: "Turn a story, link or screenshot Aaron sends into a sourced, interactive GGMetric article (ggmetric.com/articles) in his gamer voice, then publish it to the aboddy-ai/ggmetric repo."
---

# GGMetric Article

Use when Aaron sends a story, link, tweet or screenshot and wants it on GGMetric, or asks to expand a highlight into an article.

**Also load `.cursor/desk/ARTICLE-RULES.md`.** Those rules win on topic, sources, jokes, banned habits, structure, images, draft summary, and self-review. This skill still owns the reference bank, file wiring, and publish checks.

## Voice
Keep comparisons on-genre: compare a space game to space games (Elite Dangerous), not unrelated favorites.

Write as **xebosley** (byline): a well-rounded gamer with 25+ years on the same Xbox gamertag, 250k+ gamerscore, Game Pass Ultimate, a library of nearly 700 games.

### Game reference bank
Aaron's examples are starting points, not the whole list. Use his history sparingly: at most one short personal reference per article, and only where it adds something the facts don't. Don't open sections with "with X hours in Y, I know…" lines; they get repetitive across articles. Most articles should stand on the facts and the verdict. Before writing, check his recent games at play.xbox.com/user/xebosley (Library > Recently played) in his personal Chrome profile.
- **Hours played (Aaron's console stats, Dec 2026). When a reference does fit, use the real number:**
  - Elite Dangerous: 2,604h
  - Diablo II: Resurrected: 1,880h on console (40/43 achievements), plus roughly 4,000 more hours on the original Diablo 2 as a kid and through high school
  - ARC Raiders: 579h (48/50 achievements)
  - Elden Ring: 313h
  - Cyberpunk 2077: 212h
  - Destiny 2: 205h
  - Hunt: Showdown: 137h
  - Dark Souls 3: 115h
  - The Division 2: 106h (and he was an original game tester for The Division 1)
  - DayZ: 105h
  - Conan Exiles: 92h
  - State of Decay 2: 45h
- **Other all-time favorites (hours not pulled yet):** Call of Duty DMZ, Kingdom Come: Deliverance, Chivalry 2
- Hours aren't shown on the web profile anymore, only on console (guide > Game activity > All achievements > game > Stats). Ask Aaron for new numbers rather than guessing.
- **Extraction and survival:** ARC Raiders (48/50 achievements), Dune: Awakening, RuneScape: Dragonwilds, Active Matter, Arkheron, The Outlast Trials, Scars Above, Chained Beasts
- **Shooters and war:** Call of Duty, Battlefield, Hell Let Loose: Vietnam, Halo: Campaign Evolved, Gears of War: E-Day
- **Roguelites, strategy and indies:** Hades II, Thronefall, Mouthwashing (100% complete)
- **Party and co-op:** Fall Guys, Among Us, Stumble Guys, Goat Simulator 3, PlateUp!, Overcooked, Wobbly Life, Minecraft and Minecraft Dungeons
- **Not his games:** kids' games on the account (Peppa Pig, Bluey, Barbie Horse Trails and similar) are his daughter's. He watches her play. Never cite them as games he plays; at most mention watching his kid play.

Use a game only where the comparison really fits the article's genre or mechanic. Facts about any game still need a source. Direct, no fluff, a little funny. Never invent personal anecdotes or facts about Aaron's life; only use what he has said.

## Every article needs a purpose
Pick one `purpose` and make the verdict match it:
- `studio-call`: why a studio will succeed or fail (use red-flag checklists in the spirit of our Flop Risk scoring)
- `reaction`: surprised or not surprised by an announcement
- `drama`: amplify the drama, but fact-check it
- `guide`: actually help people do something
- `plug`: a game, product or accessory worth the money (store links may earn a commission; fine print is already on the site)
- `concept` (label "Game I Want"): a game idea or concept Aaron wants made. Pitch it like a design doc: the hook, core loop, what existing games got close (and where they fell short), what would make or break it, and a poll asking readers if they'd play it. Label it clearly as our idea, not a real announcement.

### Checklist icons (easy to get backwards)
In a `checklist` block, `hit: true` renders a **red X** and `hit: false` renders a **green check**. Every checklist is a red-flag list: `hit` means "this is a problem."
- Phrase each item as a problem or risk ("Launched before it was ready", "No console version", "Cheating out of control"). Then a problem that applies is `hit: true` (red X), and a problem that doesn't is `hit: false` (green check).
- Never write items as positives ("Cheap impulse buy", "Reviews back it up") with `hit: true`; they show as red X's. If an item is good news, phrase it as the risk it avoids ("Bad reviews": `hit: false`).
- For to-do lists or prediction scorecards, the same rule applies: red X = don't do this / we missed, green check = do this / we called it.
- Labels must agree with their icon. Never put a negative word ("Missed", "No", "Failed") on an item that shows a green check, or a positive word on one that shows a red X. For report cards, label the result directly ("GTA 6: call held" with a check, "Wolverine: call missed" with an X).
- Before the draft summary, list each item with the icon it will show (X or check) and read it back as a reader would. Include that list in the draft summary.

No walls of text with one picture. Each article mixes prose with **at least 5 different block types**: `stats`, `timeline`, `checklist`, `factcheck`, `game`/`studio` cards, `youtube` (verified embeddable IDs only), `poll` (2-6 options, unique id), `callout`, `quote`, `image`. List blocks are 3-8 items; summarize long source lists and link them.

## Source-of-truth rules
- Before writing, run the five checks in `.cursor/desk/ARTICLE-RULES.md`. If one fails, stop and tell Aaron.
- Research first with web search. Need at least 3 independent sources from at least 2 different sites, beyond the subject's own page. Every fact links to a source (block `url` or inline `[label](https://...)`). Opinion is clearly ours.
- Quotes: at most one per source, under 15 words. Paraphrase everything else.
- Drama: present both sides with what people actually said. Don't use slurs or group labels as insults. If a claim (mass exodus, cancel campaign, bias) isn't backed by evidence, say so in a `factcheck` item (true / false / mixed / unproven). Every fact-check claim must be something real people said. No strawmen.
- Aaron's joke stays in the voice, verdict, poll, and closing take. Never turn a joke into a stated fact. One `unproven` fact-check item is enough; no repeated disclaimers.
- No photos of real people. Use official game art and screenshots (see Images), plus styled cards, stats and polls.
- Headlines: capitalize every word except small words (and, if, the, a, of...).
- No em dashes or spaced hyphens as clause punctuation (at most 2 in the article). No filler punchlines ("Here's the thing.", "Let that sink in.").

## Images (required on every article)
Every article gets real imagery of **its subject**: a hero, plus screenshots in the body where they fit (aim for 2-3, one near each major section). A store, company, or service story with no game screenshots uses fewer images or our own SVG under `public/articles/<slug>/`. Never fill the gap with art from unrelated games. Source images while researching, before writing the draft summary. If a post is short on images, say so in the draft summary and give the reason, so Aaron can help. Look at each screenshot before using it. Captions describe the shot and credit it; no inside jokes, and never admit the image is irrelevant.
1. **Hero:** set `heroGame` to the main game's slug. It pulls official art from `GAME_ART` in `lib/artwork.ts` (cover 600x900, hero ~1920x620, `shots`). If the game has no entry there, add one in the same commit.
   Not about one game? Use our own wide `heroImage` **plus** a 900x1200 `coverImage` (box art for the cards; every card is 3:4). Make the cover with `scripts/article-cover.py` (`fit` for pictures, `card` for text style cards). Full steps: `.cursor/desk/ARTICLE-IMAGES.md`.
2. **Finding official art:** use Steam first, then Xbox/PlayStation stores or the publisher's press kit. For a Steam game, in Aaron's personal Chrome on a store.steampowered.com tab, call `https://api.steampowered.com/IStoreBrowseService/GetItems/v1/` with `input_json={"ids":[{"appid":<id>}],"context":{"language":"english","country_code":"US"},"data_request":{"include_assets":true}}`. Build each URL as `https://shared.akamai.steamstatic.com/store_item_assets/` + `asset_url_format` with `${FILENAME}` replaced (drop the `?t=` part). Use `library_capsule_2x` for the cover and `library_hero` for the hero. New Steam apps don't serve the old `/steam/apps/<id>/library_600x900.jpg` paths.
3. **Screenshots:** on the store page, collect `ss_<hash>.116x65.jpg` thumbnails and swap the suffix to `.1920x1080.jpg`. Look at them first (a contact-sheet screenshot) and pick shots that match what the section says. Skip menus and maps unless that's the point. Never use a shot showing a real person.
4. **Check every URL loads** (`new Image()` with naturalWidth > 0) before using it.
5. **Body images:** use `{ type: "image", src, alt, caption }`. `src` is either a local `/path` (our own art, e.g. SVGs under `public/articles/<slug>/`) or official store art on the hosts allowed by `OFFICIAL_ART` in `lib/articles.ts` (Steam, Xbox, PlayStation, IGDB CDNs). Alt text describes the scene. The caption ties the image to the section and credits the source, e.g. "Image: S-GAME, via Steam."
6. Don't use art from news sites, fan wikis or social posts, and no AI-generated "screenshots".

## Highlight → article queue
The site scores every recent highlight for article-worthiness (`lib/article-candidates.ts`). Points come from:
- **Event type:** closure, cancellation, layoffs, acquisition, restart, lead departure, delay, controversy
- **Signals in the text:** bankruptcy, a CEO or director involved, a lawsuit, backlash or refunds, a union, monetization, AI
- **Score impact:** how much it moved the score
- **Coverage:** how many sources
- **Freshness:** how recent it is

Highlights scoring 45 or more are candidates, each with a suggested purpose and angle.

1. **Get the queue:** open https://ggmetric.com/api/articles/candidates (`?days=30&limit=10`) in Aaron's personal Chrome. The sandbox can't reach ggmetric.com. It returns JSON: id, score, reasons, purpose, angle, headline, sources, game/studio and link.
2. **Pitch:** research the top 3 briefly, then send Aaron a short pitch for each (headline, why it matters, our likely verdict, the angle). He picks, passes, or adds his own take.
3. **Write:** draft with this skill. Put the highlight's event id in the article's `highlightIds`, which adds the Read More link on that highlight, and mirror it in `lib/article-highlight-map.ts`.
4. **Pass:** add the event id to `content/articles/passed.ts` so it stops getting pitched.
5. Covered and passed highlights drop off the queue automatically.

Aaron can also say "make that highlight an article" at any time. Find it in the queue or on its game or studio page; the `#e-<id>` anchor in the link is the event id.

## Files (repo aboddy-ai/ggmetric)
1. `content/articles/<slug>.ts`: default export of an `Article` (types in `lib/articles.ts`). kebab-case slug, `published` as YYYY-MM-DD, `author: "xebosley"`, `gameSlugs`/`studioSlugs` for the "Our Take" box on game/studio pages, `highlightIds` for "Read More" on highlights, `sources` list.
1a. **Search title and description (required):** every article sets `seoTitle` and `seoDescription`, placed right before `published`. `seoTitle` is 54 characters or fewer (the site adds " · GGMetric", keeping it within 65), in headline case, and leads with the searchable subject (game, studio or person name) plus the hook, e.g. "Phantom Blade Zero Sold 4 Million in 3 Days". `seoDescription` is 155 characters or fewer, states the key fact with a number, then why it matters. The on-page `title` and `dek` stay as written; long headlines are fine on the page. Include both, with their character counts, in the draft summary.
2. Register it in `content/articles/index.ts` (import + add to the array).
3. If `highlightIds` is used, mirror it in `lib/article-highlight-map.ts` (`id: { slug, title }`). The test fails if they drift.
3a. **Facts (articles to data):** whenever the article is about a game or studio GGMetric tracks, add a `facts` list (type `ArticleFact` in `lib/articles.ts`). One entry per hard, dated event the article reports: a launch (with the sales or player number in the headline), review scores, a delay, a release date reveal, layoffs, a departure, an acquisition, a controversy, a closure or cancellation. Each fact needs a stable `id`, a `type` from `ARTICLE_FACT_TYPES`, a `game` or `studio` slug that is also in `gameSlugs`/`studioSlugs`, a YYYY-MM-DD `date`, a headline in our headline case, and `sources` that are URLs from the article's own `sources` list. Put a game event on the game (a game's shutdown goes on the game, not its studio). Skip opinions, polls and anything without a date. The hourly job links each fact to the matching highlight (same type, same game or studio, within a week) or creates one, and that highlight gets a Read More link back to the article automatically, so no `highlightIds` entry is needed for facts. A *new* shutdown or cancellation waits for Aaron's OK: add `article:<slug>:<fact id>` to `APPROVED_FACT_REVIEWS` in `content/fact-reviews.ts` once he approves. `ingest/article-facts.test.ts` fails if any article's facts don't validate.
3b. Don't run prettier over article files: it rewrites the whole file. Insert the `facts` block by hand right after `sources`.
4. Run `npx tsc --noEmit`, `npx eslint` on the touched files, and `npm test` (`lib/articles.test.ts` validates every article).

The sitemap, `/articles` index, NewsArticle JSON-LD, share card and polls (table `article_poll_votes`, created on first vote) are automatic.

## Review, then publish
- Run `.cursor/desk/ARTICLE-QA.md` and the seven self-review questions in ARTICLE-RULES before the draft summary.
- Show Aaron the full draft summary from ARTICLE-RULES section 6 (headline, dek, purpose, verdict, seo fields with counts, every block, checklist icons, images, unproven items, source/site counts) and get a go before publishing.
- Cursor automations and this repo: commit with git and push to `aboddy-ai/ggmetric` `main`. Do not use the GitHub web UI.
- Claude-in-Chrome fallback only if git is unavailable: commit from his **personal** Chrome profile (bosley.boddy), signed into GitHub as **aboddy-ai**. Never the work profile (signed in as web-onefirefly). Identify the browser by checking `meta[name=user-login]` is `aboddy-ai`.
- Before overwriting a file, compare it with current main so you don't undo someone else's change. Don't run prettier over article files.
- After deploy, check the live page (`/articles/<slug>`): images load, cards show names, checklist icons are right. Then tell Aaron in one or two lines with the link.