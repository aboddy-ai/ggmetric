import type { Article } from "@/lib/articles";

const ART = "/articles/epic-holiday-sale-2026-what-we-would-buy";
const SALE = "/go/sale/epic-2026-12-10";
const p = (slug: string) => `https://store.epicgames.com/en-US/p/${slug}`;
const SS = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps";

const EPIC_GUIDE = "https://store.epicgames.com/en-US/news/epic-games-holiday-sale-2026-buyers-guide";
const EPIC_FREE = "https://store.epicgames.com/en-US/free-games";
const KEENGAMER =
  "https://www.keengamer.com/articles/guides/epic-games-holiday-sale-2026-30-best-deals-on-rpgs-shooters-horror-and-more/";
const THECLICK = "https://www.theclick.gg/epic-games-store-holiday-sale-2026-best-deals/";
const BEEBOM_FREE = "https://beebom.com/epic-games-holiday-free-games-2026/";
const STEAM_CHIVALRY = "https://store.steampowered.com/app/1824220/";
const STEAM_CONAN = "https://store.steampowered.com/app/440900/";

const DEAD_ISLAND = p("dead-island-2");
const DYING_LIGHT = p("dying-light-2-stay-human");
const BORDERLANDS = p("borderlands-3");
const CONAN = p("conan-exiles");
const OVERCOOKED = p("overcooked-2");
const OUTLAST = p("the-outlast-trials");
const IT_TAKES_TWO = p("it-takes-two");
const BF6 = p("battlefield-6");
const ARC = p("arc-raiders");
const CHIVALRY = p("chivalry-2");
const CONTROL = p("control");
const METRO = p("metro-exodus");
const ALAN_WAKE = p("alan-wake-remastered");
const JEDI = p("star-wars-jedi-survivor");
const FAR_CRY = p("far-cry-5");
const GHOSTRUNNER = p("ghostrunner-2");
const HOGWARTS = p("hogwarts-legacy");
const ALAN_WAKE_2 = p("alan-wake-2");
const CYBERPUNK = p("cyberpunk-2077");
const RDR2 = p("red-dead-redemption-2");
const KCD2 = p("kingdom-come-deliverance-2-664783");
const DEATHLOOP = p("deathloop");

const article: Article = {
  slug: "epic-holiday-sale-2026-what-we-would-buy",
  title: "Epic Games Holiday Sale 2026: What We'd Actually Buy",
  dek: "Epic's sale runs until Jan. 7. The banner says up to 75% off, but we found games at 90%. Here are the co-op games worth buying now, the single-player games cheap enough to grab, and when to buy on Steam instead.",
  seoTitle: "Epic Holiday Sale 2026: What We'd Actually Buy",
  seoDescription:
    "Epic's Holiday Sale runs to Jan. 7 and some games hit 90% off. Our picks: Dead Island 2 for $4.99, Control for $2.99, plus free games to claim daily.",
  published: "2026-12-25",
  author: "xebosley",
  purpose: "plug",
  verdict: {
    label: "Claim, Then Buy Cheap",
    text: "Claim the free game every day, buy the 90% co-op games, and check Steam before you pay for anything both stores sell. Single-player games only at 80% off or more.",
  },
  tags: ["Epic Games Store", "Holiday Sale", "Deals", "PC"],
  gameSlugs: ["control", "metro-exodus"],
  studioSlugs: [],
  highlightIds: [],
  heroImage: `${ART}/hero.jpg`,
  coverImage: `${ART}/cover.jpg`,
  blocks: [
    {
      type: "p",
      text: `The Epic Games Holiday Sale runs until **Jan. 7 at 11 AM ET** ([Epic Games](${EPIC_GUIDE})). Epic's own banner says up to 75% off, but when we checked on Dec. 25 a stack of games were 90% off, from Dead Island 2 to Control. Prices below are US Epic prices from that day. [Shop the sale on Epic](${SALE}).`,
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
        { value: "$4.99", label: "Dead Island 2, 90% off", url: DEAD_ISLAND },
        { value: "$2.99", label: "Control, 90% off", url: CONTROL },
        { value: "Free", label: "A new mystery game to claim during the sale", url: EPIC_FREE },
        { value: "Jan. 7", label: "Sale ends, 11 AM ET", url: EPIC_GUIDE },
      ],
    },
    { type: "h2", text: "Co-op and Multiplayer: Buy These Now" },
    {
      type: "list",
      items: [
        `**Dead Island 2, $4.99 (90% off).** Three-player zombie co-op for five bucks. [Epic](${DEAD_ISLAND})`,
        `**Dying Light 2 Stay Human, $5.99 (90% off).** Parkour and zombies, better with a friend. [Epic](${DYING_LIGHT})`,
        `**Borderlands 3, $5.99 (90% off).** Four-player loot chaos. [Epic](${BORDERLANDS})`,
        `**Conan Exiles, $15.99 (60% off).** I've put 92 hours into it. $4 cheaper here than on Steam right now. [Epic](${CONAN})`,
        `**It Takes Two, $7.99 (80% off).** Still the best two-player co-op game there is. [Epic](${IT_TAKES_TWO})`,
        `**The Outlast Trials, $11.99 (70% off).** Co-op horror for a squad that likes to scream. [Epic](${OUTLAST})`,
        `**Overcooked! 2, $6.24 (75% off).** The family argument simulator. [Epic](${OVERCOOKED})`,
      ],
    },
    {
      type: "image",
      src: `${SS}/934700/ss_480f620579dbf5514834cea9db59b1ccfb8de8d3.1920x1080.jpg`,
      alt: "A survivor with a submachine gun stands in a beach rental shop while another fights zombies in Dead Island 2",
      caption: "Dead Island 2 is $4.99 on Epic for the sale. Image: Dambuster Studios, via Steam.",
    },
    {
      type: "callout",
      tone: "warn",
      title: "Check Steam First",
      text: `Chivalry 2 is $7.99 on Epic and $3.99 on Steam right now, so buy it on Steam ([Steam](${STEAM_CHIVALRY})). Battlefield 6 ($17.49) and ARC Raiders ($19.99) cost the same on both. Conan Exiles is the exception: $15.99 here against $19.99 on Steam ([Steam](${STEAM_CONAN})).`,
    },
    { type: "h2", text: "Single-Player: Only at 80% or More" },
    {
      type: "list",
      items: [
        `**Control, $2.99 (90% off).** [Epic](${CONTROL})`,
        `**Metro Exodus, $2.99 (90% off).** [Epic](${METRO})`,
        `**Hogwarts Legacy, $5.99 (90% off).** [Epic](${HOGWARTS})`,
        `**Alan Wake Remastered, $4.49 (85% off).** [Epic](${ALAN_WAKE})`,
        `**Star Wars Jedi: Survivor, $10.49 (85% off).** [Epic](${JEDI})`,
        `**Far Cry 5, $8.99 (85% off).** [Epic](${FAR_CRY})`,
        `**Ghostrunner 2, $7.99 (80% off).** [Epic](${GHOSTRUNNER})`,
      ],
    },
    {
      type: "image",
      src: `${SS}/870780/ss_949cf39deee737fec3aadff903ec5311dd22bdab.1920x1080.jpg`,
      alt: "Jesse Faden throws debris through an office corridor in a burst of yellow light in Control",
      caption: "Control is $2.99 on Epic, 90% off. Image: Remedy Entertainment, via Steam.",
    },
    { type: "game", slug: "control", note: "Control is $2.99 on Epic for the Holiday Sale." },
    { type: "h2", text: "Free Games: Claim Every Day" },
    {
      type: "p",
      text: `Epic is giving away a mystery game during the sale, and the giveaways have been changing daily ([Beebom](${BEEBOM_FREE})). On Christmas Day the free game was Deathloop, free until Dec. 26 at 11 AM ET ([Epic Games](${DEATHLOOP})). Claiming costs nothing and the game stays in your library, so check the [free games page](${EPIC_FREE}) every day before you buy anything.`,
    },
    { type: "h2", text: "Wait for the Next Sale" },
    {
      type: "checklist",
      title: "Not Deep Enough Yet",
      items: [
        { text: "Alan Wake 2 at 70% off ($14.99): under our 80% bar", hit: true, note: "A great game. It'll drop again." },
        { text: "Cyberpunk 2077 at 70% off ($17.99): under our 80% bar", hit: true },
        { text: "Red Dead Redemption 2 at 75% off ($14.99): under our 80% bar", hit: true },
        { text: "Kingdom Come: Deliverance II at 70% off ($17.99): under our 80% bar", hit: true },
        { text: "Control at 90% off ($2.99): clears the bar", hit: false, note: "This is what a buy looks like." },
      ],
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "Epic's Holiday Sale is up to 75% off",
          verdict: "mixed",
          note: "That's what Epic's banner and buyer's guide say, but on Dec. 25 we found Dead Island 2, Control, Metro Exodus, Hogwarts Legacy and Dying Light 2 at 90% off.",
          url: EPIC_GUIDE,
        },
        {
          claim: "Battlefield 6 is 75% off on Epic",
          verdict: "true",
          note: "It's $17.49 on Epic, the same price as on Steam.",
          url: BF6,
        },
      ],
    },
    { type: "h2", text: "Our Take" },
    {
      type: "p",
      text: `Claim the free game, then spend on the co-op games you'll actually play this week. Dead Island 2, Dying Light 2 and Borderlands 3 at 90% off are the easy ones. Grab Control and Metro Exodus for the backlog at $2.99 each, and skip anything single-player that isn't at 80%. Want a longer list? Try [KeenGamer](${KEENGAMER}) or [TheClick](${THECLICK}).`,
    },
    {
      type: "poll",
      id: "epic-holiday-sale-2026-buy",
      question: "Do you buy on Epic, or just claim the free games?",
      options: [
        "I buy wherever it's cheapest",
        "Free games only",
        "Steam only, even if it costs more",
        "Epic first, I like the rewards",
      ],
    },
  ],
  sources: [
    { title: "Epic Games: Holiday Sale 2026 buyer's guide", url: EPIC_GUIDE },
    { title: "Epic Games Store: free games", url: EPIC_FREE },
    { title: "Beebom: All Epic Games holiday free games (December 2026)", url: BEEBOM_FREE },
    { title: "KeenGamer: Epic Games Holiday Sale 2026, 30 best deals", url: KEENGAMER },
    { title: "TheClick: Epic Games Store Holiday Sale 2026 best deals", url: THECLICK },
    { title: "Epic Games Store: Dead Island 2", url: DEAD_ISLAND },
    { title: "Epic Games Store: Dying Light 2 Stay Human", url: DYING_LIGHT },
    { title: "Epic Games Store: Borderlands 3", url: BORDERLANDS },
    { title: "Epic Games Store: Conan Exiles", url: CONAN },
    { title: "Epic Games Store: It Takes Two", url: IT_TAKES_TWO },
    { title: "Epic Games Store: The Outlast Trials", url: OUTLAST },
    { title: "Epic Games Store: Overcooked! 2", url: OVERCOOKED },
    { title: "Epic Games Store: Battlefield 6", url: BF6 },
    { title: "Epic Games Store: ARC Raiders", url: ARC },
    { title: "Epic Games Store: Chivalry 2", url: CHIVALRY },
    { title: "Steam: Chivalry 2", url: STEAM_CHIVALRY },
    { title: "Steam: Conan Exiles", url: STEAM_CONAN },
    { title: "Epic Games Store: Control", url: CONTROL },
    { title: "Epic Games Store: Metro Exodus", url: METRO },
    { title: "Epic Games Store: Hogwarts Legacy", url: HOGWARTS },
    { title: "Epic Games Store: Alan Wake Remastered", url: ALAN_WAKE },
    { title: "Epic Games Store: Star Wars Jedi: Survivor", url: JEDI },
    { title: "Epic Games Store: Far Cry 5", url: FAR_CRY },
    { title: "Epic Games Store: Ghostrunner 2", url: GHOSTRUNNER },
    { title: "Epic Games Store: Alan Wake 2", url: ALAN_WAKE_2 },
    { title: "Epic Games Store: Cyberpunk 2077", url: CYBERPUNK },
    { title: "Epic Games Store: Red Dead Redemption 2", url: RDR2 },
    { title: "Epic Games Store: Kingdom Come: Deliverance II", url: KCD2 },
    { title: "Epic Games Store: Deathloop", url: DEATHLOOP },
  ],
};

export default article;
