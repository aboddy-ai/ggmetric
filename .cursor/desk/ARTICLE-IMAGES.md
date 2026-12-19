# Article Images: Box Art Covers

Every article card on GGMetric (the /articles library, the Latest panel, the home page shelves and "More Articles") is drawn in the **box art shape: 3:4 portrait**, the same as a game cover. A wide image squeezed into that row looks like a short strip next to tall covers, so the cards stop lining up. This guide says which images an article needs, and how to make one.

## The Three Image Fields

| Field | Shape | Where it shows | When to use it |
|---|---|---|---|
| `heroGame` | Box art from our art set | Cards, article header, share card | The piece is about one game. Nothing else needed. |
| `heroImage` | Wide (1600×840 or 1600×900) | Article header and the share card background | The piece isn't about one game: a style card, a scoreboard, key art for an event. |
| `coverImage` | **Portrait 900×1200 (3:4)** | Every article card | **Required whenever you use `heroImage`.** |
| `heroPortrait: true` | Header is already 3:4 | Cards and header use the one portrait image | Your header art is itself box-art shaped. Then no separate cover is needed. |

Rule of thumb:

- **About one game?** Use `heroGame`, done.
- **Made your own wide header (`heroImage`)?** Also make `coverImage`. The article lint warns if it's missing.
- **Your own header is already portrait 3:4?** Set `heroPortrait: true` instead of making a cover.

If a `heroImage` article ships without a cover, the card still keeps the 3:4 shape by putting the wide image in the middle over a blurred copy of itself. That's a safety net, not the look we want: small text on a wide card becomes unreadable at card size.

## Files

Put both images in the article's own folder:

```
public/articles/<slug>/hero.jpg    wide header
public/articles/<slug>/cover.jpg   900x1200 box art for the cards
```

In the article file:

```ts
heroImage: "/articles/<slug>/hero.jpg",
coverImage: "/articles/<slug>/cover.jpg",
```

## Making the Cover

Use `scripts/article-cover.py`. Its two modes match the two kinds of header art.

### 1. Picture headers (key art, a screenshot, a press banner): `fit`

```
python3 scripts/article-cover.py fit public/articles/<slug>/hero.jpg public/articles/<slug>/cover.jpg
```

The wide image is scaled up a little (1.4×) and centered in the portrait frame over a blurred, darkened copy of itself. Only the plain left and right edges get trimmed, so logos and the middle of the picture stay whole. SVG headers work too (`pip install cairosvg`).

Look at the result. If something important sat at the far edges, crop the hero to the part that matters first, then run `fit`.

### 2. Text style cards (our dark gradient cards with colored edge bars): `card`

Don't shrink the wide card. Redraw it tall with the same words, so the text is big enough to read on a 176px card:

```
python3 scripts/article-cover.py card scripts/article-covers/<slug>.json public/articles/<slug>/cover.jpg
```

The spec is a small JSON file. Keep it in `scripts/article-covers/<slug>.json` so the cover can be rebuilt later:

```json
{
  "left_bar": "#ebbd4f",
  "right_bar": "#e5564b",
  "tint": "#1d140a",
  "logo": "public/articles/<slug>/logo.png",
  "lines": [
    { "text": "KONAMI STYLE", "size": 100, "color": "#ffffff", "bold": true, "gap": 50 },
    { "text": "2.24M customer records · “breach”", "size": 50, "color": "#c9c9c9", "gap": 70 },
    { "text": "Or a fire sale with PR", "size": 74, "color": "#ebbd4f", "bold": true, "gap": 70 },
    { "text": "23 years of names, addresses, purchase history", "size": 42, "color": "#a8a8a8" }
  ]
}
```

- **Same words and colors as the hero.** The cover is the same card, just tall.
- **Lines wrap and center vertically by themselves.** A single word too wide for the card (MASTERPIECES) shrinks to fit.
- **Sizes that read at card size:** headline 100–150, punch line 74–100, sub lines 42–56, fine print 34–38. Four or five lines is plenty.
- **Overflow:** if the script warns that text runs past the bottom, lower sizes or gaps, or drop the fine print.
- **Watch the wraps:** a one-word orphan on its own line ("PR") means the line is a notch too big. Shrink it until it sits on one line.
- **Logo:** a publisher or outlet logo (IGN 30, for example) goes top right. Crop it from the hero or use the official mark.

## Before You Commit

- [ ] `cover.jpg` is 900×1200 and loads.
- [ ] Open it at card size (about 176×235). The headline is readable, nothing important is cut off, no one-word orphan lines.
- [ ] `coverImage` is set in the article file next to `heroImage`.
- [ ] The lint (`npm test`) shows no "heroImage without coverImage" warning for the article.
- [ ] Card spec JSON committed in `scripts/article-covers/` (card mode only).

## Covers Made So Far (Dec 19, 2026)

| Article | Mode |
|---|---|
| konami-style-data-breach-sold-as-leak | card |
| goty-2026-honest-vs-deceitful | card |
| ign-masterpieces-70-ten-out-of-tens | card (with the IGN 30 logo) |
| sega-universe-2027-vote | fit |
| game-i-want-hometown-zombie-war | fit (from the SVG hero) |
