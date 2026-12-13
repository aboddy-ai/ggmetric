import type { Article } from "@/lib/articles";

const STEAMDB = "https://steamdb.info/app/2694490/charts/";
const GAMEFRAGGER =
  "https://gamefragger.com/multiplatform/action-rpg/path-of-exile-2-10-peaks-at-573331-steam-players-on-launch-day-just-short-of-its-early-access-record-a30318";
const MMOHUTS = "https://mmohuts.com/news/path-of-exile-2-hits-new-steam-peak-after-free-to-play-launch";
const PIXELHERALD = "https://pixelherald.com/path-of-exile-2-hits-630k-concurrent-players-18th-highest-steam-peak-ever/";
const GAMETRADER = "https://www.gametrader.sg/blog/path-of-exile-2-1-0-launch-steam-peak-free/";
const WIKI = "https://en.wikipedia.org/wiki/Path_of_Exile_2";
const GAMEDEV_WILSON =
  "https://gamedeveloper.com/business/grinding-gear-co-founder-chris-wilson-quietly-departed-path-of-exile-dev";
const PCGAMER_WILSON =
  "https://www.pcgamer.com/gaming-industry/path-of-exile-co-creator-chris-wilson-has-started-a-new-game-studio-i-wanted-to-be-creative-in-a-way-that-didnt-involve-being-a-ceo-of-a-200-person-company";
const PCGAMER_TENCENT = "https://pcgamer.com/tencent-acquires-majority-stake-in-path-of-exile-studio";

const article: Article = {
  slug: "path-of-exile-2-breakout-grinding-gear",
  title: "Path of Exile 2 Went Free and Broke Its Own Steam Record Within Two Days",
  dek: "After two years of paid early access, Path of Exile 2 hit 1.0 on December 11, dropped its price to zero and climbed to 660,009 players at once on Steam. That's not a surprise. It's a free sequel to the ARPG that kept Diablo honest for a decade.",
  seoTitle: "Path of Exile 2 Hits 660,000 Players After Going Free",
  seoDescription: "Path of Exile 2 left early access free to play on Dec 11 and hit a 660,009 Steam peak two days later. Why it broke out, and who Grinding Gear Games is.",
  published: "2026-12-13",
  author: "xebosley",
  purpose: "reaction",
  verdict: {
    label: "Not Surprised",
    text: "It already pulled 578,000 players as a paid early access game. Remove the price, finish the campaign and add two classes, and a new record was the obvious outcome. The real test is whether the seasonal leagues keep people past January.",
  },
  tags: ["Breakout", "Free-to-Play", "ARPG", "Steam Record"],
  gameSlugs: ["path-of-exile-2"],
  studioSlugs: ["grinding-gear-games"],
  highlightIds: [],
  heroGame: "path-of-exile-2",
  blocks: [
    {
      type: "p",
      text: "Path of Exile 2 isn't a new game in the strict sense. It has been in [paid early access since December 6, 2024](" + WIKI + ") on PC, PS5 and Xbox Series X|S. On December 11, 2026 it hit 1.0, the campaign got its last two acts, and the game went [free to play on all three platforms](" + GAMETRADER + "). Steam did the rest: 573,331 players on launch day, then a new all-time high of [660,009 on December 13, per SteamDB](" + STEAMDB + ").",
    },
    {
      type: "stats",
      items: [
        { value: "660,009", label: "All-time Steam peak, December 13, 2026 (SteamDB)", url: STEAMDB },
        { value: "573,331", label: "Launch-day Steam peak, December 11", url: GAMEFRAGGER },
        { value: "578,569", label: "Old record, set in paid early access (December 2024)", url: GAMEFRAGGER },
        { value: "76%", label: "Positive Steam reviews (of ~235,000, includes early access)", url: GAMEFRAGGER },
      ],
    },
    { type: "game", slug: "path-of-exile-2" },
    {
      type: "image",
      src: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2694490/e91a68cabd08ce676bb1a554a0205ac8b0ca6221/ss_e91a68cabd08ce676bb1a554a0205ac8b0ca6221.1920x1080.jpg",
      alt: "A Path of Exile 2 character casts fire spells that leave burning circles across a dark stone floor",
      caption: "Screens full of fire are the whole pitch. Image: Grinding Gear Games, via Steam.",
    },
    { type: "h2", text: "What Actually Shipped in 1.0" },
    {
      type: "p",
      text: "Per [MMOHuts](" + MMOHUTS + "), 1.0 adds Acts 5 and 6 to finish the campaign, the Duelist and Shadow classes, four new Ascendancies, a reworked endgame and the Conquerors of Wraeclast league. Servers opened at 11 a.m. PT, and [the login queue passed 30,000](" + GAMETRADER + ") before they did. Those Steam numbers don't include PS5, Xbox or the standalone PC client, and Grinding Gear Games hasn't published a combined count, so the real total is higher.",
    },
    {
      type: "timeline",
      items: [
        { date: "2006", text: "Grinding Gear Games is founded in Auckland, New Zealand.", url: GAMEDEV_WILSON },
        { date: "2018-05-21", text: "Tencent takes a majority stake. GGG says it will stay independent.", url: PCGAMER_TENCENT },
        { date: "2024-12-06", text: "Path of Exile 2 opens as a paid early access game on PC, PS5 and Xbox.", url: WIKI },
        { date: "2024-12-08", text: "Early access peaks at 578,569 players on Steam.", url: GAMEFRAGGER },
        { date: "2025-01-21", text: "Co-founder Chris Wilson's managing director role ends, per a New Zealand company filing.", url: GAMEDEV_WILSON },
        { date: "2026-05", text: "The Return of the Ancients update draws about 420,000 players.", url: MMOHUTS },
        { date: "2026-12-11", text: "1.0 launches free to play and peaks at 573,331 on Steam.", url: GAMEFRAGGER },
        { date: "2026-12-12", text: "About 629,000 players on Steam, a new record per MMOHuts.", url: MMOHUTS },
        { date: "2026-12-13", text: "SteamDB logs a new all-time peak of 660,009.", url: STEAMDB },
      ],
    },
    { type: "h2", text: "Who Is Grinding Gear Games?" },
    {
      type: "p",
      text: "GGG is the Auckland studio that made the original Path of Exile, the free ARPG that ran on seasonal leagues for over a decade. [Tencent has owned a majority of it since 2018](" + PCGAMER_TENCENT + "). Co-founder Chris Wilson, the face of the first game, [left the managing director role in early 2025](" + GAMEDEV_WILSON + ") and has since [started a small new studio](" + PCGAMER_WILSON + "). Co-founder Jonathan Rogers is the game director on Path of Exile 2.",
    },
    { type: "studio", slug: "grinding-gear-games" },
    {
      type: "image",
      src: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2694490/cfee74ea0e4abcd5617b65b789b53541df3b5a31/ss_cfee74ea0e4abcd5617b65b789b53541df3b5a31.1920x1080.jpg",
      alt: "A huge horned boss looms over a player at the edge of a lava-filled arena in Path of Exile 2",
      caption: "Boss fights are where PoE2 leans harder into dodging than the first game did. Image: Grinding Gear Games, via Steam.",
    },
    { type: "h2", text: "Why It Hit (and What Could Still Go Wrong)" },
    {
      type: "p",
      text: "This is the easiest breakout to explain all year. A proven audience that already paid for early access, a price that dropped to zero, and a finished campaign landing in a slow December week. The first Path of Exile's best Steam day was [228,398 players](" + GAMETRADER + "); the sequel almost tripled that.",
    },
    {
      type: "checklist",
      title: "Our red flags for the 1.0 launch",
      items: [
        { text: "Login queues and launch-day hotfixes", hit: true, note: "Queues passed 30,000 before servers opened, and Gamefragger reported three hotfixes in the first ten hours." },
        { text: "Founder no longer at the studio", hit: true, note: "Chris Wilson left in early 2025. Jonathan Rogers, also a co-founder, is running the game." },
        { text: "Price wall in front of the game", hit: false, note: "Free on PC, PS5 and Xbox since December 11." },
        { text: "Campaign still unfinished", hit: false, note: "Acts 5 and 6 close it out in 1.0." },
        { text: "Steam reviews in the red", hit: false, note: "Mostly Positive, about 76% across ~235,000 reviews." },
      ],
    },
    { type: "h2", text: "How It Compares to the ARPG I Grew Up On" },
    {
      type: "image",
      src: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2694490/69140f666c152c1af0cefb077fbc0b770f87e569/ss_69140f666c152c1af0cefb077fbc0b770f87e569.1920x1080.jpg",
      alt: "A Path of Exile 2 character blasts a pack of enemies with ice magic on a frozen battlefield",
      caption: "Clearing packs is still the loop that matters. Image: Grinding Gear Games, via Steam.",
    },
    {
      type: "p",
      text: "Diablo II is the measuring stick for this genre, and I've got 1,880 hours in Resurrected on top of about 4,000 in the original. GGG has always built for that player: deep builds, a loot economy and a reason to start over every league. The sequel slows combat down with more dodging and bigger boss fights. Whether that keeps the sweaty endgame crowd for years, the way D2 did, is the open question, and the first league reset will tell us more than any launch peak.",
    },
    {
      type: "factcheck",
      items: [
        { claim: "Path of Exile 2 is a brand-new release.", verdict: "mixed", note: "1.0 is new, but the game has been playable in paid early access since December 2024.", url: WIKI },
        { claim: "It set a new all-time Steam record after going free.", verdict: "true", note: "SteamDB shows a 660,009 peak on December 13, 2026, above the 578,569 early access record.", url: STEAMDB },
        { claim: "It hit 629,000 players on December 12.", verdict: "mixed", note: "MMOHuts reported about 629,300; GameTrader called the figure unconfirmed. It was passed a day later anyway.", url: MMOHUTS },
        { claim: "The Steam peak is the whole player base.", verdict: "false", note: "PS5, Xbox and the standalone PC client aren't counted, and GGG hasn't shared a combined number.", url: GAMEFRAGGER },
      ],
    },
    {
      type: "poll",
      id: "path-of-exile-2-breakout-2026",
      question: "Path of Exile 2 is free now. Are you in?",
      options: ["Already playing", "Downloading tonight", "Sticking with Diablo", "ARPGs aren't for me"],
    },
  ],
  sources: [
    { title: "SteamDB: Path of Exile 2 Steam charts", url: STEAMDB },
    { title: "Gamefragger: Path of Exile 2 1.0 peaks at 573,331 Steam players on launch day", url: GAMEFRAGGER },
    { title: "MMOHuts: Path of Exile 2 hits new Steam peak after free-to-play launch", url: MMOHUTS },
    { title: "Pixel Herald: Path of Exile 2 hits 630K concurrent players", url: PIXELHERALD },
    { title: "GameTrader.SG: Path of Exile 2 1.0 is live, free on Steam", url: GAMETRADER },
    { title: "Wikipedia: Path of Exile 2", url: WIKI },
    { title: "Game Developer: Grinding Gear co-founder Chris Wilson quietly departed", url: GAMEDEV_WILSON },
    { title: "PC Gamer: Path of Exile co-creator Chris Wilson has started a new game studio", url: PCGAMER_WILSON },
    { title: "PC Gamer: Tencent acquires majority stake in Path of Exile studio", url: PCGAMER_TENCENT },
  ],
  facts: [
    {
      id: "launch",
      type: "launch",
      game: "path-of-exile-2",
      date: "2026-12-11",
      headline: "Path of Exile 2 Leaves Early Access Free to Play and Hits 660,009 Players on Steam",
      sources: [GAMEFRAGGER, STEAMDB],
    },
  ],
};

export default article;
