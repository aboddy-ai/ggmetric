import type { Article } from "@/lib/articles";

const ART = "/articles/steam-winter-sale-2026-what-we-would-buy";
const SALE = "/go/sale/steam-2026-12-17";
const app = (id: number) => `https://store.steampowered.com/app/${id}/`;
const SS = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps";

const PLAYER_ONE =
  "https://www.player.one/steam-winter-sale-2026-starts-december-17-discounts-steam-awards-voting-164873";
const PLAYER_ONE_90 =
  "https://www.player.one/valve-launches-steam-winter-sale-2026-90-discount-what-are-best-games-buy-now-164891";
const BEEBOM = "https://beebom.com/best-steam-winter-sale-2026-game-deals/";
const PC_GAMER = "https://www.pcgamer.com/games/steam-winter-sale-2026-live/";
const KEENGAMER =
  "https://www.keengamer.com/articles/guides/steam-winter-sale-2026-50-best-game-deals/";

const CHIVALRY = app(1824220);
const HUNT = app(594650);
const BF6 = app(2807960);
const ARC = app(1808500);
const DIVISION = app(2221490);
const DRG = app(548430);
const HLL = app(686810);
const PLATEUP = app(1599600);
const DISCO = app(632470);
const HOGWARTS = app(990080);
const MASS_EFFECT = app(1328670);
const DEAD_SPACE = app(1693980);
const HITMAN = app(1659040);
const KCD = app(379430);
const TITANFALL = app(1237970);
const MAFIA = app(1030840);
const CYBERPUNK = app(1091500);
const RDR2 = app(1174180);
const ELDEN = app(1245620);
const BG3 = app(1086940);
const CLAIR = app(1903340);

const article: Article = {
  slug: "steam-winter-sale-2026-what-we-would-buy",
  title: "Steam Winter Sale 2026: What We'd Actually Buy",
  dek: "The Winter Sale runs until Jan. 4, and the deepest cuts hit 90%. Here's our short list: multiplayer games worth grabbing now, and single-player games only at 80% off or more.",
  seoTitle: "Steam Winter Sale 2026: What We'd Actually Buy",
  seoDescription:
    "Steam's Winter Sale runs to Jan. 4 with cuts up to 90%. Our picks: Chivalry 2 for $3.99, Hunt for $11.99, and single-player games only at 80% off.",
  published: "2026-12-25",
  author: "xebosley",
  purpose: "plug",
  verdict: {
    label: "Buy the Short List",
    text: "Grab the multiplayer games now, while your friends are online over the break. Single-player games only go in the cart at 80% off or more. The rest will be the same game next sale, just cheaper.",
  },
  tags: ["Steam", "Steam Winter Sale", "Deals", "PC"],
  gameSlugs: ["arc-raiders", "hunt-showdown-1896"],
  studioSlugs: [],
  highlightIds: [],
  heroImage: `${ART}/hero.jpg`,
  coverImage: `${ART}/cover.jpg`,
  blocks: [
    {
      type: "p",
      text: `The Steam Winter Sale is live until **Jan. 4 at 10 AM PT**, and the deepest cuts we found hit 90% ([Player.One](${PLAYER_ONE})). Thousands of games are discounted. Most of them don't need your money, so here's what we'd actually buy. Prices are the US Steam prices we checked on Dec. 25. [Shop the sale on Steam](${SALE}).`,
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
        { value: "$3.99", label: "Chivalry 2, 90% off: the best deal in the sale", url: CHIVALRY },
        { value: "$17.49", label: "Battlefield 6, 75% off", url: BF6 },
        { value: "90%", label: "Deepest cuts we found", url: PLAYER_ONE_90 },
        { value: "Jan. 4", label: "Sale ends, 10 AM PT", url: PLAYER_ONE },
      ],
    },
    { type: "h2", text: "Multiplayer: Buy These Now" },
    {
      type: "list",
      items: [
        `**Chivalry 2, $3.99 (90% off).** Medieval chaos for the price of a coffee. Half the price of the same sale on Epic. [Steam](${CHIVALRY})`,
        `**Hunt: Showdown 1896, $11.99 (60% off).** Still the tensest PvPvE shooter around. [Steam](${HUNT})`,
        `**Battlefield 6, $17.49 (75% off).** Under $20 is a fair ticket for the big-team shooter everyone's playing. [Steam](${BF6})`,
        `**ARC Raiders, $19.99 (50% off).** I've put 579 hours into it. At $20 there's nothing to think about. [Steam](${ARC})`,
        `**The Division 2, $7.49 (75% off).** Still the best-feeling looter shooter for a squad. [Steam](${DIVISION})`,
        `**Hell Let Loose, $9.99 (80% off).** 50-vs-50 WWII where your squad lead matters more than your K/D. [Steam](${HLL})`,
        `**Deep Rock Galactic, $8.99 (70% off).** The best four-player co-op you can buy under $10. [Steam](${DRG})`,
        `**PlateUp!, $4.99 (75% off).** Restaurant co-op for the family over the break. [Steam](${PLATEUP})`,
      ],
    },
    {
      type: "image",
      src: `${SS}/1824220/ss_6eab882f82ba56145065e87c4454edfb7cb1467c.1920x1080.jpg`,
      alt: "Armored knights clash with swords and hammers on a muddy battlefield in Chivalry 2",
      caption: "Chivalry 2 is $3.99 on Steam for the sale. Image: Torn Banner Studios, via Steam.",
    },
    { type: "game", slug: "arc-raiders", note: "ARC Raiders is half off at $19.99 on Steam." },
    {
      type: "image",
      src: `${SS}/594650/ss_06e8b64880a467d5a29fa0acc49c27b09b24a473.1920x1080.jpg`,
      alt: "A hunter aims a pistol from cover in a swampy Louisiana compound in Hunt: Showdown 1896",
      caption: "Hunt: Showdown 1896 is $11.99 for the sale. Image: Crytek, via Steam.",
    },
    { type: "h2", text: "Single-Player: Only at 80% or More" },
    {
      type: "p",
      text: "These cleared the bar. Every one is a finished game that plays the same today as it did at launch, so paying more than a few dollars was never necessary.",
    },
    {
      type: "list",
      items: [
        `**Disco Elysium: The Final Cut, $3.99 (90% off).** [Steam](${DISCO})`,
        `**HITMAN World of Assassination, $2.99 (90% off).** [Steam](${HITMAN})`,
        `**Mass Effect Legendary Edition, $5.99 (90% off).** [Steam](${MASS_EFFECT})`,
        `**Hogwarts Legacy, $5.99 (90% off).** [Steam](${HOGWARTS})`,
        `**Dead Space, $5.99 (90% off).** [Steam](${DEAD_SPACE})`,
        `**Kingdom Come: Deliverance, $4.49 (85% off).** [Steam](${KCD})`,
        `**Titanfall 2, $4.49 (85% off).** [Steam](${TITANFALL})`,
        `**Mafia: Definitive Edition, $5.99 (85% off).** [Steam](${MAFIA})`,
      ],
    },
    {
      type: "image",
      src: `${SS}/632470/ss_b3694e99ffdb686d1bbbbe16a540d3d2ccd509c4.1920x1080.jpg`,
      alt: "An isometric view of a frozen harbor district in Disco Elysium, with the detective and his partner in the corner",
      caption: "Disco Elysium: The Final Cut is $3.99, 90% off. Image: ZA/UM, via Steam.",
    },
    { type: "h2", text: "Wait for the Next Sale" },
    {
      type: "checklist",
      title: "Not Deep Enough Yet",
      items: [
        { text: "Cyberpunk 2077 at 70% off ($17.99): under our 80% bar", hit: true, note: "A great game. It'll be cheaper again." },
        { text: "Red Dead Redemption 2 at 75% off ($14.99): under our 80% bar", hit: true },
        { text: "Elden Ring at 35% off ($38.99): nowhere near the bar", hit: true },
        { text: "Baldur's Gate 3 at 35% off ($38.99): nowhere near the bar", hit: true },
        { text: "Clair Obscur: Expedition 33 at 30% off ($34.99): first sale, still too high", hit: true },
        { text: "Disco Elysium at 90% off ($3.99): clears the bar", hit: false, note: "This is what a buy looks like." },
      ],
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "The Steam Winter Sale has discounts of up to 90%",
          verdict: "true",
          note: "We found several games at 90% off on Dec. 25, including Chivalry 2, Disco Elysium, Hogwarts Legacy and Mass Effect Legendary Edition.",
          url: PLAYER_ONE_90,
        },
        {
          claim: "The sale ends on Jan. 4",
          verdict: "true",
          note: "Valve set the end for Jan. 4, 2027 at 10 AM PT.",
          url: PLAYER_ONE,
        },
      ],
    },
    { type: "h2", text: "Our Take" },
    {
      type: "p",
      text: `Spend on the games you'll play with people this week: Chivalry 2, Hunt, Battlefield 6, ARC Raiders. Then pick up a couple of 90% single-player classics for the backlog. If a single-player game you want is only 50% off, put it on your wishlist and let it come back. Other outlets have longer lists if you want them ([Beebom](${BEEBOM}), [KeenGamer](${KEENGAMER}), [PC Gamer](${PC_GAMER})).`,
    },
    {
      type: "poll",
      id: "steam-winter-sale-2026-rule",
      question: "What's your sale rule?",
      options: [
        "Multiplayer now, single-player at 80%+",
        "Anything under $10",
        "Only what's on my wishlist",
        "I buy at launch, no regrets",
      ],
    },
  ],
  sources: [
    { title: "Player.One: Steam Winter Sale 2026 starts Dec. 17", url: PLAYER_ONE },
    { title: "Player.One: Steam Winter Sale 2026 with up to 90% off", url: PLAYER_ONE_90 },
    { title: "PC Gamer: The Steam Winter Sale returns for 2026", url: PC_GAMER },
    { title: "Beebom: Best Steam Winter Sale 2026 deals", url: BEEBOM },
    { title: "KeenGamer: Steam Winter Sale 2026, 50 best deals", url: KEENGAMER },
    { title: "Steam: Chivalry 2", url: CHIVALRY },
    { title: "Steam: Hunt: Showdown 1896", url: HUNT },
    { title: "Steam: Battlefield 6", url: BF6 },
    { title: "Steam: ARC Raiders", url: ARC },
    { title: "Steam: The Division 2", url: DIVISION },
    { title: "Steam: Hell Let Loose", url: HLL },
    { title: "Steam: Deep Rock Galactic", url: DRG },
    { title: "Steam: PlateUp!", url: PLATEUP },
    { title: "Steam: Disco Elysium: The Final Cut", url: DISCO },
    { title: "Steam: HITMAN World of Assassination", url: HITMAN },
    { title: "Steam: Mass Effect Legendary Edition", url: MASS_EFFECT },
    { title: "Steam: Hogwarts Legacy", url: HOGWARTS },
    { title: "Steam: Dead Space", url: DEAD_SPACE },
    { title: "Steam: Kingdom Come: Deliverance", url: KCD },
    { title: "Steam: Titanfall 2", url: TITANFALL },
    { title: "Steam: Mafia: Definitive Edition", url: MAFIA },
    { title: "Steam: Cyberpunk 2077", url: CYBERPUNK },
    { title: "Steam: Red Dead Redemption 2", url: RDR2 },
    { title: "Steam: Elden Ring", url: ELDEN },
    { title: "Steam: Baldur's Gate 3", url: BG3 },
    { title: "Steam: Clair Obscur: Expedition 33", url: CLAIR },
  ],
};

export default article;
