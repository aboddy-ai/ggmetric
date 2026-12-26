import type { Article } from "@/lib/articles";

const ART = "/articles/playstation-holiday-sale-2026-what-we-would-buy";
const SALE = "/go/sale/playstation-2026-12-21";
const ps = (q: string) => `https://store.playstation.com/en-us/search/${encodeURIComponent(q)}`;
const SS = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps";

const PS_DEALS = "https://store.playstation.com/en-us/pages/deals";
const NOTEBOOKCHECK =
  "https://notebookcheck.net/PlayStation-Store-Holiday-Sale-cuts-thousands-of-titles-by-up-to-90.1486010.0.html";
const TWISTEDVOXEL = "https://twistedvoxel.com/playstation-store-holiday-sale-2026-best-deals/";
const THECLICK = "https://www.theclick.gg/playstation-store-holiday-sale-2026/";
const BEEBOM = "https://beebom.com/playstation-store-holiday-sale-2026-deals-revealed/";
const KEENGAMER = "https://www.keengamer.com/articles/guides/playstation-holiday-sale-2026-50-best-game-deals/";

const SEA_OF_THIEVES = ps("sea of thieves");
const DIVISION = ps("division 2");
const BF6 = ps("battlefield 6");
const ARC = ps("arc raiders");
const CHIVALRY = ps("chivalry 2");
const IT_TAKES_TWO = ps("it takes two");
const DYING_LIGHT = ps("dying light 2");
const BORDERLANDS = ps("borderlands 3");
const OVERCOOKED = ps("overcooked 2");
const PLATEUP = ps("plateup");
const CONTROL = ps("control ultimate");
const DEAD_SPACE = ps("dead space");
const MASS_EFFECT = ps("mass effect legendary");
const HOGWARTS = ps("hogwarts legacy");
const GOW = ps("god of war ragnarok");
const CYBERPUNK = ps("cyberpunk 2077");
const BOND = ps("007 first light");
const DISCO = ps("disco elysium");
const HELLDIVERS = ps("helldivers 2");
const SPIDER_MAN = ps("marvel's spider-man 2");
const STEAM_DISCO = "https://store.steampowered.com/app/632470/";

const article: Article = {
  slug: "playstation-holiday-sale-2026-what-we-would-buy",
  title: "PlayStation Holiday Sale 2026: What We'd Actually Buy",
  dek: "Sony's sale runs until Jan. 20, though some deals end Jan. 8. The banner says up to 75% off, but we found 90%. Here's the co-op worth buying now and the single-player games cheap enough to grab.",
  seoTitle: "PS Store Holiday Sale 2026: What We'd Actually Buy",
  seoDescription:
    "The PS Store Holiday Sale runs to Jan. 20 with cuts up to 90%. Our picks: Sea of Thieves for $9.99, The Division 2 for $7.49, and Control for $3.99.",
  published: "2026-12-25",
  author: "xebosley",
  purpose: "plug",
  verdict: {
    label: "Buy the Short List",
    text: "Buy the co-op games now, check PS Plus Extra before you pay, and only take single-player games at 80% off or more. Sony's own big games barely moved, so let them wait.",
  },
  tags: ["PlayStation", "PS Store", "Holiday Sale", "Deals", "PS5"],
  gameSlugs: ["battlefield-6"],
  studioSlugs: [],
  highlightIds: [],
  heroImage: `${ART}/hero.jpg`,
  coverImage: `${ART}/cover.jpg`,
  blocks: [
    {
      type: "p",
      text: `The PlayStation Store Holiday Sale runs until **Jan. 20**, but not every deal lasts that long: a first batch ends Jan. 8, and fresh deals arrive Jan. 4 ([Notebookcheck](${NOTEBOOKCHECK})). The store's banner says up to 75% off. On Dec. 25 we found games at 90%. Here's what we'd buy, at US prices from that day. [Shop the sale on PlayStation](${SALE}).`,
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
        { value: "$9.99", label: "Sea of Thieves, 75% off", url: SEA_OF_THIEVES },
        { value: "$3.99", label: "Control Ultimate Edition, 90% off", url: CONTROL },
        { value: "90%", label: "Deepest cuts we found", url: NOTEBOOKCHECK },
        { value: "Jan. 20", label: "Sale ends (some deals Jan. 8)", url: TWISTEDVOXEL },
      ],
    },
    { type: "h2", text: "Co-op and Multiplayer: Buy These Now" },
    {
      type: "list",
      items: [
        `**Sea of Thieves, $9.99 (75% off).** Pirate nights with friends for ten bucks. [PS Store](${SEA_OF_THIEVES})`,
        `**The Division 2, $7.49 (75% off).** I have 106 hours in it. Still the best-feeling looter shooter for a squad. [PS Store](${DIVISION})`,
        `**Battlefield 6, $17.49 (75% off).** Under $20 is a fair ticket. [PS Store](${BF6})`,
        `**ARC Raiders, $19.99 (50% off).** The extraction game everyone's still playing. [PS Store](${ARC})`,
        `**Chivalry 2, $7.99 (80% off).** Medieval chaos for eight bucks. [PS Store](${CHIVALRY})`,
        `**Dying Light 2 Stay Human, $5.99 (90% off).** Zombie parkour, better with a friend. [PS Store](${DYING_LIGHT})`,
        `**Borderlands 3, $5.99 (90% off).** Four-player loot chaos. [PS Store](${BORDERLANDS})`,
        `**It Takes Two, $7.99 (80% off).** The best two-player co-op game there is. [PS Store](${IT_TAKES_TWO})`,
        `**PlateUp! ($5.99) and Overcooked! 2 ($6.24).** Family co-op for the break. [PS Store](${PLATEUP})`,
      ],
    },
    {
      type: "image",
      src: `${SS}/1172620/ss_ec623c77d75dfa098c622b547b1ab21ad4cae0a8.1920x1080.jpg`,
      alt: "A fleet of pirate ships with colorful sails gathers on bright blue water in Sea of Thieves",
      caption: "Sea of Thieves is $9.99 on the PS Store for the sale. Image: Rare, via Steam.",
    },
    {
      type: "image",
      src: `${SS}/2221490/143534912ee8a4e699684d5d716e287a4739b682/ss_143534912ee8a4e699684d5d716e287a4739b682.1920x1080.jpg`,
      alt: "Agents fire from cover across a ruined plaza in The Division 2",
      caption: "The Division 2 is $7.49 for the sale. Image: Ubisoft Massive, via Steam.",
    },
    { type: "game", slug: "battlefield-6", note: "Battlefield 6 is $17.49 on the PS Store, 75% off." },
    {
      type: "callout",
      tone: "warn",
      title: "Check PS Plus Extra First",
      text: "The PS Store tags Hogwarts Legacy, Mass Effect Legendary Edition, The Division 2 and Chivalry 2 with PS Plus Extra. If you subscribe to Extra or Premium, check your catalog before you buy a game you may already be able to play.",
    },
    { type: "h2", text: "Single-Player: Only at 80% or More" },
    {
      type: "list",
      items: [
        `**Control Ultimate Edition, $3.99 (90% off).** [PS Store](${CONTROL})`,
        `**Mass Effect Legendary Edition, $5.99 (90% off).** [PS Store](${MASS_EFFECT})`,
        `**Dead Space, $6.99 (90% off).** [PS Store](${DEAD_SPACE})`,
        `**Hogwarts Legacy (PS5), $6.99 (90% off).** [PS Store](${HOGWARTS})`,
      ],
    },
    {
      type: "image",
      src: `${SS}/1693980/ss_06f8cc8ad27e53078b09df03c5c3fb1c75459960.1920x1080.jpg`,
      alt: "Isaac Clarke in his engineering suit faces a Necromorph in a golden-lit corridor in Dead Space",
      caption: "Dead Space is $6.99 on PS5, 90% off. Image: Motive Studio, via Steam.",
    },
    { type: "h2", text: "Wait for the Next Sale" },
    {
      type: "p",
      text: `Sony's own big games barely moved. When we checked, Helldivers 2 was still $39.99 ([PS Store](${HELLDIVERS})) and Marvel's Spider-Man 2 was $69.99 ([PS Store](${SPIDER_MAN})).`,
    },
    {
      type: "checklist",
      title: "Not Deep Enough Yet",
      items: [
        { text: "God of War Ragnarök at 58% off ($29.39): under our 80% bar", hit: true, note: "It'll keep dropping." },
        { text: "Cyberpunk 2077 at 60% off ($19.99): under our 80% bar", hit: true },
        { text: "007 First Light at 50% off ($34.99): first holiday sale, still too high", hit: true },
        { text: "Disco Elysium at 75% off ($9.99): it's $3.99 on Steam this week", hit: true },
        { text: "Control Ultimate Edition at 90% off ($3.99): clears the bar", hit: false, note: "This is what a buy looks like." },
      ],
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "The PlayStation Holiday Sale is up to 75% off",
          verdict: "mixed",
          note: "That's what the PS Store banner says, but on Dec. 25 Control, Dead Space, Mass Effect Legendary Edition, Hogwarts Legacy and Dying Light 2 were all 90% off.",
          url: PS_DEALS,
        },
        {
          claim: "Every deal lasts until Jan. 20",
          verdict: "false",
          note: "Some offers end Jan. 8, and a new set starts Jan. 4. Check the end date on each game's page.",
          url: THECLICK,
        },
      ],
    },
    { type: "h2", text: "Our Take" },
    {
      type: "p",
      text: `Buy the co-op this week while everyone's home: Sea of Thieves, The Division 2, Battlefield 6. Grab Control and Dead Space for the backlog. Sony's first-party hits weren't cut deep enough this time, so wishlist them and wait. Other outlets have longer lists if you want them ([Beebom](${BEEBOM}), [KeenGamer](${KEENGAMER}), [TwistedVoxel](${TWISTEDVOXEL})). If you play on PC too, compare prices first: Disco Elysium is $3.99 on Steam ([Steam](${STEAM_DISCO})).`,
    },
    {
      type: "poll",
      id: "playstation-holiday-sale-2026-buy",
      question: "What's your PS Store pickup this sale?",
      options: [
        "Sea of Thieves",
        "The Division 2",
        "Battlefield 6",
        "A 90% single-player game",
        "Waiting for Sony's games to drop",
      ],
    },
  ],
  sources: [
    { title: "PlayStation Store: Deals", url: PS_DEALS },
    { title: "Notebookcheck: PlayStation Store Holiday Sale cuts thousands of titles by up to 90%", url: NOTEBOOKCHECK },
    { title: "TwistedVoxel: PlayStation Store Holiday Sale 2026, 100 best deals", url: TWISTEDVOXEL },
    { title: "TheClick: PlayStation Store Holiday Sale 2026", url: THECLICK },
    { title: "Beebom: PlayStation Store Holiday Sale 2026 deals revealed", url: BEEBOM },
    { title: "KeenGamer: PlayStation Holiday Sale 2026, 50 best deals", url: KEENGAMER },
    { title: "PS Store: Sea of Thieves", url: SEA_OF_THIEVES },
    { title: "PS Store: The Division 2", url: DIVISION },
    { title: "PS Store: Battlefield 6", url: BF6 },
    { title: "PS Store: ARC Raiders", url: ARC },
    { title: "PS Store: Chivalry 2", url: CHIVALRY },
    { title: "PS Store: Dying Light 2 Stay Human", url: DYING_LIGHT },
    { title: "PS Store: Borderlands 3", url: BORDERLANDS },
    { title: "PS Store: It Takes Two", url: IT_TAKES_TWO },
    { title: "PS Store: PlateUp!", url: PLATEUP },
    { title: "PS Store: Overcooked! 2", url: OVERCOOKED },
    { title: "PS Store: Control Ultimate Edition", url: CONTROL },
    { title: "PS Store: Mass Effect Legendary Edition", url: MASS_EFFECT },
    { title: "PS Store: Dead Space", url: DEAD_SPACE },
    { title: "PS Store: Hogwarts Legacy", url: HOGWARTS },
    { title: "PS Store: God of War Ragnarök", url: GOW },
    { title: "PS Store: Cyberpunk 2077", url: CYBERPUNK },
    { title: "PS Store: 007 First Light", url: BOND },
    { title: "PS Store: Disco Elysium", url: DISCO },
    { title: "PS Store: Helldivers 2", url: HELLDIVERS },
    { title: "PS Store: Marvel's Spider-Man 2", url: SPIDER_MAN },
    { title: "Steam: Disco Elysium: The Final Cut", url: STEAM_DISCO },
  ],
};

export default article;
