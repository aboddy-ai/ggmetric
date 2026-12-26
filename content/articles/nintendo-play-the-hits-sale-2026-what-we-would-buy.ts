import type { Article } from "@/lib/articles";

const ART = "/articles/nintendo-play-the-hits-sale-2026-what-we-would-buy";
const SALE = "/go/sale/nintendo-2026-12-21";
const SS = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps";

const NINTENDO_SALE = "https://www.nintendo.com/us/store/sales-and-deals/play-the-hits/";
const NE_LIST = "https://nintendoeverything.com/nintendo-kicks-off-new-play-the-hits-sale-for-switch-2-and-switch/";
const NOTEBOOKCHECK = "https://www.notebookcheck.net/Nintendo-kicks-off-14-day-Play-the-Hits-eShop-sale.1485105.0.html";
const NINTENDO_WIRE =
  "https://nintendowire.com/news/2026/12/08/nintendo-to-discount-switch-2-nintendo-switch-sports-resort-bundle-for-one-week-starting-december-13-2026/";
const NINE_TO_FIVE = "https://9to5toys.com/2026/12/21/official-nintendo-switch-2-eshop-holiday-sale-now/";
const STEAM_DISCO = "https://store.steampowered.com/app/632470/";

const article: Article = {
  slug: "nintendo-play-the-hits-sale-2026-what-we-would-buy",
  title: "Nintendo Play the Hits Sale 2026: What We'd Actually Buy",
  dek: "Nintendo's eShop sale runs until Jan. 3 with cuts up to 90%. It's nearly all third-party games, so here's the co-op worth buying now and the two Final Fantasy deals that clear our bar.",
  seoTitle: "Nintendo Play the Hits Sale: What We'd Actually Buy",
  seoDescription:
    "Nintendo's Play the Hits eShop sale runs to Jan. 3 with cuts up to 90%. Our picks: FF7 Rebirth for $10.49, Spelunky 2 for $9.99, and what to skip.",
  published: "2026-12-25",
  author: "xebosley",
  purpose: "plug",
  verdict: {
    label: "Small Cart",
    text: "Grab the two Final Fantasy VII deals and a couple of co-op games. Nintendo's own games aren't in this sale, and most single-player picks don't clear our 80% bar, so keep the cart small.",
  },
  tags: ["Nintendo", "Switch 2", "Nintendo Switch", "eShop", "Deals"],
  gameSlugs: ["call-of-duty-modern-warfare-4"],
  studioSlugs: [],
  highlightIds: [],
  heroImage: `${ART}/hero.jpg`,
  coverImage: `${ART}/cover.jpg`,
  blocks: [
    {
      type: "p",
      text: `Nintendo's Play the Hits sale is live on the eShop for Switch 2 and Switch until **Jan. 3 at 11:59 PM PT** ([Nintendo](${NINTENDO_SALE})). It covers 86 games, and the deepest cut is 90% off. Almost every game in it comes from another publisher ([Nintendo Everything](${NE_LIST})). Prices are US eShop prices. [Shop the sale on Nintendo](${SALE}).`,
    },
    {
      type: "callout",
      tone: "info",
      title: "Our Rule: 80% or It Waits",
      text: "I don't buy single-player games unless they're at least 80% off. Learn some patience: a single-player game isn't going to change from release day, so it'll be the same game dirt cheap next sale. Multiplayer is different. Buy it while the servers are busy and your friends are online.",
    },
    {
      type: "stats",
      items: [
        { value: "$10.49", label: "Final Fantasy VII Rebirth Digital Deluxe (Switch 2), 85% off", url: NE_LIST },
        { value: "86", label: "Games in Play the Hits", url: NINTENDO_SALE },
        { value: "90%", label: "Deepest cut: MLB The Show 26 Digital Deluxe", url: NE_LIST },
        { value: "Jan. 3", label: "Sale ends, 11:59 PM PT", url: NINTENDO_SALE },
      ],
    },
    { type: "h2", text: "Co-op and Multiplayer: Buy These Now" },
    {
      type: "list",
      items: [
        `**Spelunky 2, $9.99 (50% off).** Four-player co-op that ends friendships. [Nintendo Everything](${NE_LIST})`,
        `**Sonic Racing: CrossWorlds, Switch 2 Edition, $19.99 (50% off).** The kart racer to play when Mario Kart night gets old. [Nintendo Everything](${NE_LIST})`,
        `**Borderlands Collection: Pandora's Box, $37.49 (75% off).** A pile of co-op looter shooter for the price of one game. [Nintendo Everything](${NE_LIST})`,
        `**RuneScape: Dragonwilds, $22.49 (25% off).** Co-op survival crafting. A light cut, but it's a game you play with people. [Nintendo Everything](${NE_LIST})`,
        `**The Jackbox Party Pack 12, $22.49 (25% off).** For the family on the couch. [Nintendo Everything](${NE_LIST})`,
        `**Call of Duty: Modern Warfare 4 (Switch 2), $48.99 (30% off).** Only if your squad is on Switch 2. [Nintendo Everything](${NE_LIST})`,
      ],
    },
    {
      type: "image",
      src: `${SS}/418530/ss_bf20692e69cfef2da4b6b4096f42823a5283701c.1920x1080.jpg`,
      alt: "Pixel-art explorers climb through a cave of red brick and wooden ladders in Spelunky 2",
      caption: "Spelunky 2 is $9.99 on the eShop for the sale. Image: Mossmouth, via Steam.",
    },
    { type: "game", slug: "call-of-duty-modern-warfare-4", note: "Modern Warfare 4 on Switch 2 is $48.99 in Play the Hits." },
    { type: "h2", text: "Single-Player: Only at 80% or More" },
    {
      type: "p",
      text: "Only three games in the sale cleared the bar, and two of them are the best deals here.",
    },
    {
      type: "list",
      items: [
        `**Final Fantasy VII Rebirth Digital Deluxe Edition (Switch 2), $10.49 (85% off).** [Nintendo Everything](${NE_LIST})`,
        `**Final Fantasy VII Remake Intergrade Digital Deluxe (Switch 2), $11.99 (80% off).** Buy both and play the trilogy so far for $22. [Nintendo Everything](${NE_LIST})`,
        `**MLB The Show 26 Digital Deluxe Edition, $9.99 (90% off).** If you play baseball games, this is the deepest cut in the sale. [Nintendo Everything](${NE_LIST})`,
      ],
    },
    {
      type: "image",
      src: `${SS}/2909400/ss_7a83a64967a06edbf0d43821153a0188471d596a.1920x1080.jpg`,
      alt: "Cloud, Sephiroth and two companions stand in the rain at night in Final Fantasy VII Rebirth",
      caption: "Final Fantasy VII Rebirth's Switch 2 Digital Deluxe Edition is $10.49 in Play the Hits. Image: Square Enix, via Steam.",
    },
    { type: "h2", text: "Wait for the Next Sale" },
    {
      type: "checklist",
      title: "Not Deep Enough Yet",
      items: [
        { text: "Cyberpunk 2077: Ultimate Edition at 60% off ($27.99): under our 80% bar", hit: true, note: "It'll drop again." },
        { text: "Persona 5 Royal at 70% off ($17.99): under our 80% bar", hit: true },
        { text: "Skyrim Anniversary Edition at 50% off ($29.99): under our 80% bar", hit: true },
        { text: "The Witcher 3 at 30% off ($41.99): nowhere near the bar", hit: true },
        { text: "Disco Elysium at 75% off ($9.99): it's $3.99 on Steam this week", hit: true },
        { text: "Final Fantasy VII Rebirth at 85% off ($10.49): clears the bar", hit: false, note: "This is what a buy looks like." },
      ],
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "Play the Hits has games up to 90% off",
          verdict: "true",
          note: "MLB The Show 26 Digital Deluxe Edition is $9.99, down from $99.99. Most cuts in the sale are 20% to 60%.",
          url: NE_LIST,
        },
        {
          claim: "The sale ends Jan. 4",
          verdict: "mixed",
          note: "Some coverage says Jan. 4. Nintendo's own sale page says Jan. 3 at 11:59 PM PT, which is Jan. 4 in Eastern and European time zones.",
          url: NINTENDO_SALE,
        },
      ],
    },
    { type: "h2", text: "Our Take" },
    {
      type: "p",
      text: `This is a smaller, third-party sale. Buy the two Final Fantasy VII games, pick one co-op game for the house, and leave the rest. Nintendo's first-party games weren't in this one, and the console bundle deal ended Dec. 19 ([Nintendo Wire](${NINTENDO_WIRE})). If you also play on PC, check prices there before you buy: Disco Elysium is $3.99 on Steam ([Steam](${STEAM_DISCO})). Coverage with more picks: [Notebookcheck](${NOTEBOOKCHECK}), [9to5Toys](${NINE_TO_FIVE}).`,
    },
    {
      type: "poll",
      id: "nintendo-play-the-hits-2026-buy",
      question: "What's going on your Switch this sale?",
      options: [
        "Final Fantasy VII Rebirth and Remake",
        "A co-op or party game",
        "Nothing, waiting for Nintendo's own games",
        "I only buy physical",
      ],
    },
  ],
  sources: [
    { title: "Nintendo: Play the Hits sale", url: NINTENDO_SALE },
    { title: "Nintendo Everything: Play the Hits sale, full price list", url: NE_LIST },
    { title: "Notebookcheck: Nintendo kicks off 14-day Play the Hits eShop sale", url: NOTEBOOKCHECK },
    { title: "Nintendo Wire: Switch 2 bundle discount Dec. 13-19 and Play the Hits dates", url: NINTENDO_WIRE },
    { title: "9to5Toys: Official Nintendo Switch 2 eShop holiday sale", url: NINE_TO_FIVE },
    { title: "Steam: Disco Elysium: The Final Cut", url: STEAM_DISCO },
  ],
};

export default article;
