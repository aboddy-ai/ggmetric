import type { Article } from "@/lib/articles";

const KOTAKU = "https://kotaku.com/big-walk-devs-say-free-palestine-and-tell-you-to-cancel-your-gamepass-sub-2001007342";
const GI = "https://gameinformer.com/2026/10/15/house-house-chose-not-to-put-big-walk-on-xbox-in-accordance-with-palestinian-led-bds";
const INSIDER = "https://insider-gaming.com/big-walk-xbox-boycott/";
const EXPUTER = "https://exputer.com/news/industry/celeste-towerfall-delisted-xbox-bds-boycott/";
const TECHCRUNCH = "https://techcrunch.com/2025/09/25/microsoft-cuts-cloud-services-to-israeli-military-unit-over-palestinian-surveillance";
const PCGAMER = "https://www.pcgamer.com/gaming-industry/new-report-lays-out-israeli-military-use-of-microsoft-services-that-prompted-employee-protests-and-a-boycott-of-xbox-and-game-pass";
const STEAM_BW = "https://store.steampowered.com/app/1478500/Big_Walk/";
const STEAM_GOOSE = "https://store.steampowered.com/app/837470/Untitled_Goose_Game/";
const PS_IL_BW = "https://store.playstation.com/en-il/product/UP3971-PPSA33764_00-WALKWALKWALKWALK";
const PS_IL_GOOSE = "https://store.playstation.com/en-il/product/EP3825-CUSA23081_00-1728602649134873";
const UNITY_GOV = "https://unity.com/solutions/government-aerospace";
const GOOSE_WIKI = "https://en.wikipedia.org/wiki/Untitled_Goose_Game";
const IRONSOURCE_WIKI = "https://en.wikipedia.org/wiki/IronSource";

const article: Article = {
  slug: "house-house-xbox-boycott-drama-check",
  title: "House House Told You to Boycott Xbox. Their Games Still Sell on Windows",
  dek: "Big Walk's developer used its Game Awards win to tell viewers to cancel Game Pass. We checked what the boycott actually cost them, where their games are still sold, and what their own tools are used for.",
  seoTitle: "House House's Xbox Boycott: What It Really Cost",
  seoDescription: "Big Walk's developer used its Game Awards win to call for an Xbox boycott. Where their games are still sold, and what the boycott really cost them.",
  published: "2026-12-10",
  author: "xebosley",
  purpose: "drama",
  verdict: {
    label: "Free Statement",
    text: "House House is entitled to its cause, and it has stuck to it. But pulling a game from the Xbox store while still selling it on Microsoft's Windows, built on an engine sold for military training, isn't a sacrifice. It's a stance that costs almost nothing, delivered from an awards stage to promote a game.",
  },
  tags: ["Drama Check", "The Game Awards", "Xbox", "Game Pass", "Big Walk"],
  gameSlugs: ["big-walk"],
  studioSlugs: ["house-house"],
  highlightIds: [],
  heroGame: "big-walk",
  blocks: [
    {
      type: "p",
      text: "Big Walk won Games for Impact at The Game Awards on December 10. Accepting it, House House developer Jake Strasser opened and closed his speech with a call to free Palestine and told viewers to cancel Game Pass and boycott Xbox games, [per Kotaku](" + KOTAKU + "). The crowd cheered. The same day, House House delisted Untitled Goose Game from the Xbox store.",
    },
    {
      type: "quote",
      text: "Cancel your Game Pass subscription, boycott Xbox games.",
      who: "Jake Strasser, House House, at The Game Awards 2026",
      url: KOTAKU,
    },
    {
      type: "stats",
      items: [
        { value: "1M+", label: "Big Walk copies sold in under a week, without Xbox", url: GI },
        { value: "0", label: "PC storefronts dropped. Both games still sell on Steam for Windows", url: STEAM_BW },
        { value: "₪75", label: "Big Walk on Israel's PlayStation Store", url: PS_IL_BW },
        { value: "2", label: "House House games now off Xbox: Big Walk never launched there, Goose Game delisted", url: KOTAKU },
      ],
    },
    { type: "h2", text: "Their Side: Why House House Is Boycotting Xbox" },
    {
      type: "p",
      text: "House House announced in October that Big Walk would skip Xbox, [in line with the BDS movement's call](" + GI + ") to boycott Microsoft, which names Xbox and Microsoft's games a priority target. BDS says Microsoft provides the Israeli military with Azure cloud and AI services. The studio said Big Walk would come to Xbox only once Microsoft is [removed as a BDS target](" + INSIDER + "). They're not alone: Maddy Thorson's team [pulled Celeste and TowerFall](" + EXPUTER + ") from Xbox in October for the same reason.",
    },
    {
      type: "p",
      text: "The ties they're pointing at are real. A 2025 investigation by The Guardian, +972 Magazine and Local Call reported that Israel's Unit 8200 stored intercepted Palestinian phone calls on Microsoft's Azure cloud ([PC Gamer](" + PCGAMER + ")). Microsoft said it did not build or consult with Unit 8200 on that, then in September 2025 [cut the Israeli military's access](" + TECHCRUNCH + ") to some Azure storage and AI services after an internal review.",
    },
    { type: "game", slug: "big-walk" },
    {
      type: "image",
      src: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1478500/303352b4f2d93de55e332b2d5df0f30d1d256129/ss_303352b4f2d93de55e332b2d5df0f30d1d256129.1920x1080.jpg",
      alt: "Three colorful bird-like characters stand together on rocks by the sea in Big Walk",
      caption: "Big Walk: on PC, PS5 and Switch 2, never on Xbox. Image: House House / Panic, via Steam.",
    },
    { type: "h2", text: "Our Side: What the Boycott Actually Costs Them" },
    {
      type: "p",
      text: "Here's where it falls apart for me. The boycott is against Microsoft, and both Big Walk and Untitled Goose Game are still on sale on Steam [for Windows](" + STEAM_GOOSE + "), Microsoft's own operating system. They didn't pull anything from PC. They pulled Goose Game from the Xbox store, and they never put Big Walk there to begin with, so there was no Xbox money to give up. Big Walk still sold over a million copies in under a week. A boycott that leaves your biggest Microsoft-powered storefront untouched isn't a sacrifice.",
    },
    {
      type: "p",
      text: "Then there are the tools. Untitled Goose Game was [built in Unity](" + GOOSE_WIKI + "). Unity [sells its engine for military training](" + UNITY_GOV + "), listing U.S. and NATO-linked defense contractors as customers, and in 2022 it bought [ironSource](" + IRONSOURCE_WIKI + "), a Tel Aviv tech company, in a $4.4 billion deal. If working with a military is the line, the line runs through their own engine.",
    },
    {
      type: "image",
      src: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/837470/ss_deb5b83b07d3f7c1050ea46b51117109da06952b.1920x1080.jpg",
      alt: "The goose honks at a gardener next to a wheelbarrow in Untitled Goose Game",
      caption: "Untitled Goose Game: off the Xbox store, still on sale for Windows. Image: House House / Panic, via Steam.",
    },
    {
      type: "p",
      text: "And the games are for sale in Israel. Israel's PlayStation Store lists [Big Walk for ₪75](" + PS_IL_BW + ") and [Untitled Goose Game for ₪79](" + PS_IL_GOOSE + "). To be fair, BDS targets companies, not individual players, so selling to people in Israel doesn't break the boycott House House signed on to. But it does show where the line is drawn: around one storefront, not around the money.",
    },
    {
      type: "checklist",
      title: "Signs it's a statement that costs nothing",
      items: [
        { text: "Still sold on Microsoft's Windows", hit: true, note: "Both games are on Steam for Windows. Only the Xbox store lost them." },
        { text: "No real money given up", hit: true, note: "Big Walk never launched on Xbox, and still sold over a million copies in under a week." },
        { text: "Their own engine sells to militaries", hit: true, note: "Untitled Goose Game runs on Unity, which markets its engine for military training." },
        { text: "Pitched from an awards stage", hit: true, note: "The call to cancel Game Pass came during a speech accepting an award for their game." },
        { text: "Flip-flopped on the stance", hit: false, note: "House House has been consistent since October, and now delisted Goose Game too." },
      ],
    },
    {
      type: "factcheck",
      items: [
        { claim: "House House pulled its games from Microsoft.", verdict: "mixed", note: "Off the Xbox store, yes. Both games still sell on Steam for Windows.", url: STEAM_BW },
        { claim: "Microsoft has no ties to Israel's military.", verdict: "false", note: "Reports showed Unit 8200 used Azure. Microsoft cut some of that access in September 2025.", url: TECHCRUNCH },
        { claim: "House House won't sell its games in Israel.", verdict: "false", note: "Both are listed on Israel's PlayStation Store.", url: PS_IL_GOOSE },
        { claim: "Unity has contracts with Israel's military.", verdict: "unproven", note: "Unity sells to U.S. and NATO-linked defense firms and bought an Israeli tech company, but we found no Israeli military contract.", url: UNITY_GOV },
      ],
    },
    {
      type: "callout",
      tone: "info",
      title: "Our take, clearly labeled",
      text: "This isn't a verdict on the war. Studios can back any cause they want. Our problem is a boycott that skips the Microsoft platform that actually makes them money, announced while accepting an award for their own game.",
    },
    {
      type: "poll",
      id: "house-house-xbox-boycott-2026",
      question: "Should devs use award speeches for political calls to action?",
      options: ["No, keep it about the game", "Yes, it's their moment", "Only if they back it up with real sacrifice", "Don't care, just show trailers"],
    },
  ],
  sources: [
    { title: "Kotaku: Big Walk devs say free Palestine and tell you to cancel your Game Pass sub", url: KOTAKU },
    { title: "Game Informer: House House chose not to put Big Walk on Xbox", url: GI },
    { title: "Insider Gaming: Big Walk Xbox boycott", url: INSIDER },
    { title: "eXputer: Celeste and TowerFall delisted from Xbox for BDS", url: EXPUTER },
    { title: "PC Gamer: Report on Israeli military use of Microsoft services", url: PCGAMER },
    { title: "TechCrunch: Microsoft cuts cloud services to Israeli military unit", url: TECHCRUNCH },
    { title: "Steam: Big Walk", url: STEAM_BW },
    { title: "Steam: Untitled Goose Game", url: STEAM_GOOSE },
    { title: "PlayStation Store Israel: Big Walk", url: PS_IL_BW },
    { title: "PlayStation Store Israel: Untitled Goose Game", url: PS_IL_GOOSE },
    { title: "Unity: Government and aerospace solutions", url: UNITY_GOV },
    { title: "Wikipedia: Untitled Goose Game", url: GOOSE_WIKI },
    { title: "Wikipedia: ironSource", url: IRONSOURCE_WIKI },
  ],
  facts: [
    {
      id: "game-awards-speech",
      type: "controversy",
      game: "big-walk",
      date: "2026-12-10",
      headline:
        "House House Uses Its Game Awards Win to Call for a Game Pass Boycott",
      sources: [KOTAKU],
    },
  ],
};

export default article;
