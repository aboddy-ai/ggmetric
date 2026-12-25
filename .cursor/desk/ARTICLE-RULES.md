# GGMetric Article Rules

These are the writing rules for every GGMetric article. The Full Pitch desk, Daily desk, and `ggmetric-article` skill all load this file. If this file and an older skill paragraph disagree, **this file wins**. The skill still owns the personal-history reference bank, file wiring, and publish checks.

GGMetric (ggmetric.com) scores upcoming games on Flop Risk using studio track records. Articles exist to add **our take on studios and games**. Anyone can read the news somewhere else; what they can't get elsewhere is the GGMetric angle. If a story has no studio, track record or "should you spend money or time on this" angle, push back before writing it.

Byline is always `xebosley` (Aaron). You are writing as him, so you never make up anything about him.

---

## 1. Before you write: the five checks

Do all five, in order. If one fails, stop and tell Aaron instead of writing around it.

1. **Topic.** Where did it come from? It must be from the breakouts queue (`/api/articles/breakouts`), the candidates queue (`/api/articles/candidates`), a recent highlight the daily desk pulled from the site, or Aaron himself. Don't pick reaction topics from outside those sources. Never write two articles on the same topic in one week, for example three GTA 6/GOTY takes in two days.
2. **Purpose.** Pick exactly one: `studio-call`, `reaction`, `drama`, `guide`, `plug`, `concept`. The verdict must answer that purpose. A `plug` says whether it's worth the money or time. A `studio-call` says whether the studio will make it.
3. **Sources.** Do you have **at least 3 independent sources from at least 2 different sites**, beyond the subject's own press release or page? If every source is the company itself (all IGN for an IGN story, all Konami for a Konami story), you don't have enough yet. Keep researching.
4. **Claims.** List every factual claim the headline and verdict make. Each one must be backed by a source. A claim you'd have to mark `unproven` or `false` in a fact check **cannot be the headline's premise.**
5. **Images.** Do you have 2-3 official screenshots of **the game the article is about** (see section 5)? If not, say so in the draft summary. Don't fill the gap with art from unrelated games.

---

## 2. Aaron's jokes: how to use them

Aaron often gives the joke or angle. That's his call, so use it. Your job is to make the joke land **without the article turning into a claim it can't back up.**

- **Put the joke in the voice and the verdict, not in the facts.** The fact-check, stats and timeline stay straight. The joke lives in the headline wording, the verdict box, the poll options and the closing take.
- **If the joke implies something unproven about a real company or person** (they faked it, they lied, they sold data), frame it once, clearly, as our take. Then move on. Do **not** repeat "we're not claiming this" three times. One fact-check item marked `unproven` is enough. Repeated disclaimers read as nervous, and they keep pointing readers back at the accusation.
- **Never turn a joke into a stated fact.** "Xbox's ban system feels vibe-coded" is a take. "Xbox vibe-coded its ban system" is a claim, and it needs proof.
- **No joke about an illness, a death, a real victim or layoffs.** Aim the humor at companies, hype and the industry, never at people being hurt.
- If a joke can't be made to work without an unsupported accusation about a named company, tell Aaron and suggest a version that does work.

---

## 3. Writing quality

### Voice
- Direct, no fluff, a little funny. A well-rounded gamer with 25+ years on one Xbox gamertag, not a press release.
- Short paragraphs: 2-4 sentences each. The opening paragraph says what happened, with the key number, in the first two sentences.
- Opinion is clearly ours ("our take", "I think"). Facts carry a link.

### Banned habits (these make it read like unedited AI)
- **Dashes as punctuation.** Don't use em dashes or spaced hyphens to join clauses. Use a period, comma, colon or parentheses. Allow at most 2 in a whole article.
- **Filler punchlines:** "That sentence should be enough.", "Let that sink in.", "Read that again.", "And that's the point.", "Here's the thing."
- **Strawman fact checks.** Every fact-check claim must be something real people actually said or believe, ideally linked. Don't invent a claim just to mark it FALSE ("The playlist is only modern AAA").
- **List dumps.** Never paste a long list from the source (a 70-game list, a full patch log). Summarize and link to it. A list block is 3-8 items.
- **Inside jokes in captions.** Captions describe the image and credit it. Never refer to our own fixes, share cards, code or earlier commits.
- **Captions that admit the image is irrelevant** ("not the breach, just the brand"). If you're writing that, the image shouldn't be there.
- **Repeated disclaimers.** Say it once.
- Typos and grammar: read every sentence once before committing ("a archive" → "an archive").

### Aaron's personal history
- At most **one** short personal reference per article, and only where it adds something the facts don't.
- Only use games and hours listed in the ggmetric-article skill (the reference bank). Never invent anecdotes, opinions he hasn't stated, or claims that he played something.
- Keep comparisons on-genre (a narrative indie to a narrative indie such as Mouthwashing, not to Elite Dangerous).
- Kids' games on his account are his daughter's. Never cite them as his games.

### Headlines
- Capitalize every word except small words (a, an, and, the, of, in, on, to, for, or, but, at, by).
- The searchable subject (game, studio or person) comes early.
- `seoTitle` ≤ 54 characters, `seoDescription` ≤ 155 characters with a number and why it matters. Both go right before `published`.

### Quotes
- At most one quote per source, under 15 words. Paraphrase everything else.

---

## 4. Structure and blocks

Every article mixes prose with **at least 5 different block types**. A typical shape:

1. `p`: the news in two sentences, with a number and an inline link.
2. `stats`: 3-4 numbers, each with a `url`.
3. `game` or `studio` card (only if the slug exists on GGMetric; check `/games/<slug>` or `/studios/<slug>` first).
4. `image`: official screenshot that matches the section.
5. `h2` sections (2-4 of them), each with prose plus one visual block (`timeline`, `checklist`, `quote`, `callout`, `image`).
6. `factcheck`: 2-4 real claims people are making, each with verdict and source.
7. `poll`: 2-6 options, unique `id`, written in Aaron's voice.
8. Closing `p` or `callout` with our take.

### Checklist icons (easy to get backwards)
- `hit: true` renders a **red X**. `hit: false` renders a **green check**.
- Every checklist is a **red-flag list**. Phrase each item as a problem ("Launched before it was ready", "No Xbox version"). If the problem applies, `hit: true`. If it doesn't, `hit: false`.
- Never phrase an item as a positive ("Great reviews") with `hit: true`; it will show a red X.
- In the draft summary, list each item with the icon it will show (X or check) and read it back as a reader would.

### Required fields
- `gameSlugs` / `studioSlugs`: slugs that exist on GGMetric (they power the "Our Take" boxes).
- `highlightIds`: the event id if the article came from a highlight. Mirror it in `lib/article-highlight-map.ts`.
- `facts`: for every hard, dated event about a tracked game or studio (launch, review, delay, layoffs, closure and so on). Sources must come from the article's own `sources` list. A new shutdown or cancellation waits for Aaron's approval.
- Register the article in `content/articles/index.ts`.

---

## 5. Images

- Hero: set `heroGame` to the main game's slug. If the game isn't in `GAME_ART` in `lib/artwork.ts`, add an entry in the same commit.
- Steam art: call `IStoreBrowseService/GetItems/v1` with `include_assets:true` and build URLs from `asset_url_format`. Use `library_capsule_2x` for the cover and `library_hero` for the hero. Screenshots: swap `.116x65.jpg` thumbnails to `.1920x1080.jpg`.
- **Look at each screenshot before using it**, and pick ones that match what the section says.
- Only use official store or press art from the hosts allowed in `OFFICIAL_ART` (`lib/articles.ts`). No news-site, wiki or social images, no AI-generated images, no photos of real people.
- Every image must show the article's subject. A story about a store, company or service with no game screenshots gets fewer images or our own simple SVG art under `public/articles/<slug>/`, not decorative screenshots from other games.
- Caption = what's in the shot + credit ("Image: Octopus Embrace, via Steam.").
- Check every URL loads before committing.
- Landscape style-card heroes (`heroImage`) are fine when the piece is not about one game. Don't also stack the same game's cover, card, and key art.
- **Cards are box art (3:4).** Any article with a `heroImage` also needs a 900×1200 `coverImage` for the cards. Make it with `scripts/article-cover.py`. See `.cursor/desk/ARTICLE-IMAGES.md`.

---

## 6. Review before publishing (do not skip)

**Never commit an article straight to main without Aaron's OK.** Send him a draft summary and wait.

The draft summary contains:
- Headline, dek, purpose, verdict
- `seoTitle` and `seoDescription` with character counts
- Every block in order (one line each)
- Checklist items with their icon (X / check)
- Images used, or which are missing and why
- Anything unproven, and how it's framed
- Source count and how many different sites

After his OK:
- `npx tsc --noEmit`, `npx eslint <touched files>`, `npm test` all pass
- Don't run prettier over article files
- Before overwriting a file, compare it with current main so you don't undo someone else's change
- After deploy, open `/articles/<slug>` on the live site and check that it renders: images load, cards show names (not bare slugs), checklist icons are right

---

## 7. Self-review: read it as a stranger

Before the draft summary, re-read the whole article and answer:

1. Would a reader who has never heard of GGMetric learn something they couldn't get from the source article?
2. Is every number linked?
3. Does the headline claim anything the fact check doesn't back?
4. Does every image show the article's subject?
5. Are there any dashes, filler lines, repeated disclaimers or list dumps left?
6. Is there at most one personal reference, and is it one Aaron actually gave?
7. Would Aaron be comfortable if the company in the article read it?

If any answer is no, fix it before sending the draft.
