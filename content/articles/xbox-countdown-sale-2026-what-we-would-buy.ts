import type { Article } from "@/lib/articles";

const ART = "/articles/xbox-countdown-sale-2026-what-we-would-buy";
const SALE = "/go/sale/xbox-2026-12-16";
const x = (q: string) => `https://www.xbox.com/en-US/search/results/games?q=${encodeURIComponent(q)}`;
const SS = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps";

const DEALS = "https://www.xbox.com/en-US/games/browse/DynamicChannel.GameDeals?orderby=DiscountPercentage+desc";
const PUREXBOX_95 =
  "https://www.purexbox.com/news/2026/12/200plus-xbox-games-are-reduced-by-90-95percent-in-the-xbox-countdown-sale-2026";
const PUREXBOX_50 = "https://www.purexbox.com/features/50-of-the-best-discounted-games-from-xboxs-countdown-sale-2026";
const GAMING_NET = "https://www.gaming.net/xbox-deals/";
const DIGITAL_CITIZEN =
  "https://www.digitalcitizen.life/xbox-countdown-sale-red-dead-redemption-2-14-99-modern-warfare-4-48-99-january-6/";
const EGW = "https://egw.news/gaming/news/39352/xbox-countdown-sale-is-live-with-4-000-discounts-a-rzQXylTWB";
const GPU = "https://www.xbox.com/en-US/xbox-game-pass/ultimate";

const MORDHAU = x("MORDHAU");
const CHIVALRY = x("Chivalry 2");
const HUNT = x("Hunt Showdown 1896");
const DIVISION = x("The Division 2");
const BF6 = x("Battlefield 6");
const BF4 = x("Battlefield 4");
const HLL = x("Hell Let Loose Vietnam");
const ELDEN = x("Elden Ring");
const DAYZ = x("DayZ");
const ARC = x("ARC Raiders");

const article: Article = {
  slug: "xbox-countdown-sale-2026-what-we-would-buy",
  title: "Xbox Countdown Sale 2026: What We'd Actually Buy",
  dek: "The Countdown Sale runs until Jan. 6, and the deepest cuts are 95% off. Destiny 2 expansions for $1.99, MORDHAU for $3.99, and the single-player games cheap enough to grab.",
  seoTitle: "Xbox Countdown Sale 2026: What We'd Actually Buy",
  seoDescription:
    "Xbox's Countdown Sale runs to Jan. 6 with cuts up to 95%. Our picks: Destiny 2 expansions for $1.99 each, MORDHAU for $3.99, Hunt for $11.99.",
  published: "2026-12-25",
  author: "xebosley",
  purpose: "plug",
  verdict: {
    label: "Buy the Short List",
    text: "Buy the multiplayer games now, check Game Pass before you pay for anything, and only take single-player games at 80% off or more.",
  },
  tags: ["Xbox", "Countdown Sale", "Deals", "Game Pass"],
  gameSlugs: ["destiny-2-the-final-shape", "hunt-showdown-1896"],
  studioSlugs: [],
  highlightIds: [],
  heroImage: `${ART}/hero.jpg`,
  coverImage: `${ART}/cover.jpg`,
  blocks: [
    {
      type: "p",
      text: `The Xbox Countdown Sale runs until **Jan. 6** ([Gaming.net](${GAMING_NET})), with over 3,800 games discounted on xbox.com and the deepest cuts at 95% ([Xbox](${DEALS})). Most of those are old Battlefields. Here's what we'd actually buy, at the US prices we checked on Dec. 25. [Shop the sale on Xbox](${SALE}).`,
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
        { value: "$1.99", label: "Each Destiny 2 expansion: Witch Queen, Lightfall, Final Shape", url: PUREXBOX_95 },
        { value: "$3.99", label: "MORDHAU, 90% off", url: MORDHAU },
        { value: "95%", label: "Deepest cut: Battlefield 1, 4, V and 2042", url: DEALS },
        { value: "Jan. 6", label: "Sale ends", url: GAMING_NET },
      ],
    },
    { type: "h2", text: "Multiplayer: Buy These Now" },
    {
      type: "list",
      items: [
        `**Destiny 2: The Witch Queen, Lightfall and The Final Shape, $1.99 each (90% off).** I have 205 hours in Destiny 2. Six bucks for three expansions is the deal of the sale. [Pure Xbox](${PUREXBOX_95})`,
        `**MORDHAU, $3.99 (90% off).** Medieval melee with a real skill ceiling. [Xbox](${MORDHAU})`,
        `**Chivalry 2, $7.99 (80% off).** The goofier medieval brawl. Get both. [Xbox](${CHIVALRY})`,
        `**Hunt: Showdown 1896, $11.99 (60% off).** The tensest PvPvE shooter around. [Xbox](${HUNT})`,
        `**The Division 2, $7.49 (75% off).** Still the best-feeling looter shooter for a squad. [Xbox](${DIVISION})`,
        `**Battlefield 6, $17.49 (75% off).** Under $20 is a fair ticket. [Xbox](${BF6})`,
        `**ARC Raiders, $19.99 (50% off).** The extraction game everyone's still playing. [Xbox](${ARC})`,
      ],
    },
    {
      type: "image",
      src: `${SS}/2336880/ss_96701f6dd2bc5ad46e7e4f9670e7a7ae2d2a7f93.1920x1080.jpg`,
      alt: "Glowing alien enemies swarm across a burning landscape in Destiny 2: The Final Shape",
      caption: "Destiny 2: The Final Shape is $1.99 on Xbox for the sale. Image: Bungie, via Steam.",
    },
    { type: "game", slug: "destiny-2-the-final-shape", note: "The Final Shape is $1.99 on Xbox, 90% off." },
    {
      type: "callout",
      tone: "warn",
      title: "Check Game Pass Before You Pay",
      text: `Battlefield 1 and Battlefield 4 are 95% off at $0.99 each, but on xbox.com both carry the EA Play badge, and EA Play comes with Game Pass Ultimate ([Xbox](${GPU})). If you already have Ultimate, you already have them. If you don't, 99 cents for Battlefield 4 is the cheapest good time in the sale ([Xbox](${BF4})).`,
    },
    {
      type: "image",
      src: `${SS}/629760/ss_fa8ee3890cfcd17325e0e54371aed2a70ea60388.1920x1080.jpg`,
      alt: "A warrior in red trousers loads a wooden catapult on a misty hillside in MORDHAU",
      caption: "MORDHAU is $3.99 on Xbox, 90% off. Image: Triternion, via Steam.",
    },
    { type: "h2", text: "Single-Player: Only at 80% or More" },
    {
      type: "list",
      items: [
        `**Tomb Raider: Definitive Edition, $1.99 (90% off).** [Pure Xbox](${PUREXBOX_95})`,
        `**Shadow of the Tomb Raider: Definitive Edition, $3.99 (90% off).** [Pure Xbox](${PUREXBOX_95})`,
        `**Control Ultimate Edition, $3.99 (90% off).** [Pure Xbox](${PUREXBOX_95})`,
        `**Metro Saga Bundle, $5.99 (90% off).** All three Metro games. [Pure Xbox](${PUREXBOX_95})`,
        `**Mass Effect Legendary Edition, $5.99 (90% off).** [Pure Xbox](${PUREXBOX_95})`,
        `**Marvel's Midnight Suns, $5.99 (90% off).** [Pure Xbox](${PUREXBOX_95})`,
        `**Dead Space, $6.99 (90% off).** [Pure Xbox](${PUREXBOX_95})`,
        `**Hogwarts Legacy: Deluxe Edition, $7.99 (90% off).** [Pure Xbox](${PUREXBOX_95})`,
      ],
    },
    { type: "h2", text: "Wait for the Next Sale" },
    {
      type: "checklist",
      title: "Not Deep Enough Yet",
      items: [
        { text: "Elden Ring at 35% off ($38.99): nowhere near our 80% bar", hit: true, note: "It'll be cheaper next sale." },
        { text: "Red Dead Redemption 2 at 75% off ($14.99): under our 80% bar", hit: true },
        { text: "Hell Let Loose: Vietnam at 20% off ($31.99): too new to be cheap", hit: true },
        { text: "DayZ at 55% off ($24.74): we'd hold out for more", hit: true },
        { text: "Destiny 2 expansions at 90% off ($1.99): clears the bar", hit: false, note: "This is what a buy looks like." },
      ],
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "Over 200 Xbox games are 90% to 95% off in the Countdown Sale",
          verdict: "true",
          note: "Pure Xbox counted more than 200, and xbox.com's deals page sorted by discount opens on a wall of 95% Battlefields.",
          url: PUREXBOX_95,
        },
        {
          claim: "Battlefield 4 is 99 cents in the Countdown Sale",
          verdict: "true",
          note: "xbox.com lists Battlefield 4 at $0.99, down from $19.99. It also carries the EA Play badge, so Game Pass Ultimate members already have it.",
          url: BF4,
        },
      ],
    },
    { type: "h2", text: "Our Take" },
    {
      type: "p",
      text: `This is the best Xbox sale of the year for anyone who plays with a squad. Grab the Destiny 2 expansions, MORDHAU and Hunt, check whether Game Pass already covers a game before you buy it, and load up on a few 90% single-player games for the backlog. For the full lists, see [Pure Xbox](${PUREXBOX_50}) and [EGW](${EGW}).`,
    },
    {
      type: "poll",
      id: "xbox-countdown-sale-2026-buy",
      question: "What are you grabbing in the Countdown Sale?",
      options: [
        "Destiny 2 expansions",
        "The medieval pair: MORDHAU and Chivalry 2",
        "Cheap single-player backlog",
        "Nothing, Game Pass covers me",
      ],
    },
  ],
  sources: [
    { title: "Xbox: Game deals, sorted by discount", url: DEALS },
    { title: "Pure Xbox: 200+ Xbox games reduced by 90-95% in the Countdown Sale 2026", url: PUREXBOX_95 },
    { title: "Pure Xbox: 50 of the best discounted games from the Countdown Sale 2026", url: PUREXBOX_50 },
    { title: "Gaming.net: Best Xbox deals", url: GAMING_NET },
    { title: "Digital Citizen: Xbox Countdown Sale cuts RDR2 and Modern Warfare 4 until Jan. 6", url: DIGITAL_CITIZEN },
    { title: "EGW: Xbox Countdown Sale is live with 4,000+ discounts", url: EGW },
    { title: "Xbox: Game Pass Ultimate", url: GPU },
    { title: "Xbox: MORDHAU", url: MORDHAU },
    { title: "Xbox: Chivalry 2", url: CHIVALRY },
    { title: "Xbox: Hunt: Showdown 1896", url: HUNT },
    { title: "Xbox: The Division 2", url: DIVISION },
    { title: "Xbox: Battlefield 6", url: BF6 },
    { title: "Xbox: ARC Raiders", url: ARC },
    { title: "Xbox: Battlefield 4", url: BF4 },
    { title: "Xbox: Hell Let Loose: Vietnam", url: HLL },
    { title: "Xbox: Elden Ring", url: ELDEN },
    { title: "Xbox: DayZ", url: DAYZ },
  ],
};

export default article;
