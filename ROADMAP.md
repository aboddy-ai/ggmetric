# Roadmap

Ideas we've agreed on but aren't building yet.

## When Traffic Shows Up

- **Affiliate links and gamer gear.** Once the site has steady traffic, add affiliate links to game pages and the gift guide, plus a curated "cool gamer stuff" section: collectibles, apparel, desk gear, the fun stuff. Think ThinkGeek (Geeknet) before GameStop bought it. Keep picks honest: we only suggest things we'd stand behind, and links are labeled as affiliate links.
- **Us vs. the Crowd gets louder.** The hero slide only runs when at least 5 readers have voted on a game and they disagree with our call. With real traffic, add a crowd leaderboard and a "readers beat us" tally on the Receipts page.

## Affiliate Setup (Store Buttons Are Live, Tags Are Not)

Store buttons on game pages already route through `/go/buy/<store>/<slug>`, which counts clicks (`store_clicks` table) and adds UTMs. To turn on a program, add its query string as a Worker env var and redeploy. No page changes needed.

- `AFFILIATE_XBOX`: Microsoft affiliate program (Impact). 2–7%, 24-hour cookie. Game Pass may not pay. Apply first.
- `AFFILIATE_EPIC`: Epic Support-A-Creator. Needs a social account with Epic's follower minimum. Later.
- `AFFILIATE_PLAYSTATION`: PlayStation Direct only covers hardware and physical games, not PS Store digital. Skip for game buttons.
- `AFFILIATE_NINTENDO`: Nintendo Store program is UK/EU only as of Dec 2026. Nothing in the US.
- `AFFILIATE_STEAM`: Valve has no affiliate program. Steam links stay traffic only.
- Next: a "Buy for PC" row for Humble (5%+), Green Man Gaming (up to 5%, catalog API for price feeds) and Fanatical (up to 5%). Amazon Associates (2% digital, 1% physical) as the catch-all for console games.
- Apply after a few weeks of click data. Aaron signs up himself (tax and payout details). Low traffic may get some rejected at first.
- Future: prices, sales and "cheapest place to buy" using those retailer feeds.

## Seasonal Hero Cards

- Christmas gift card runs Nov 20 to Dec 25 (built).
- Next: other holidays with their own styling, if they earn a spot.

## Articles

- Live at /articles. Each article is a file in content/articles/ (see lib/articles.ts for block types). Purposes: studio call, reaction, drama check, guide, worth your money, and "Game I Want" concepts.
- Poll votes live in the article_poll_votes table (created on first vote).
