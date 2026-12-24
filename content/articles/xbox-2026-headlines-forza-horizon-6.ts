import type { Article } from "@/lib/articles";

const FH6 = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2483190";
const MW4 = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4435490";
const FABLE = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2769570";
const GEARS = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3010850";

const WC =
  "https://www.windowscentral.com/gaming/xbox/xbox-dominated-2026-media-headlines-despite-being-the-smallest-platform";
const MULTI = "https://multiplayer.it/notizie/xbox-e-gta-6-sono-stati-piattaforma-e-gioco-piu-citati-dai-media-nel-2026.html";
const PLAY3 = "https://www.play3.de/2026/12/23/jahresbericht-2026-gta-6-beeindruckt-mit-gigantischen-zahlen-und-auch-der-gesamtmarkt-legte-zu/";
const DM3 = "https://en.3dmgame.com/news/14455";
const PURE_2026 = "https://www.purexbox.com/news/2026/12/xbox-tops-multiple-categories-in-year-in-numbers-2026-roundup";
const PURE_2025 = "https://www.purexbox.com/news/2025/12/xbox-and-microsoft-dominate-the-list-of-most-covered-gaming-companies-in-2025";
const DJUEGOS =
  "https://www.3djuegos.com/juegos/forza-horizon-6/noticias/forza-horizon-6-impresionante-ha-alcanzado-gran-logro-steam-no-unico-juego-que-cierra-2026-motivos-para-descorchar-champan";
const NEWZOO = "https://newzoo.com/articles/games-market-2026-trends";
const SENSOR = "https://sensortower.com/blog/gaming-reloaded-2026-a-look-back-on-the-year-in-gaming";
const SENSOR_COD = "https://sensortower.com/blog/gta-vi-craters-console-market";
const SHARMA = "https://blogs.microsoft.com/blog/2026/02/20/asha-sharma-named-evp-and-ceo-microsoft-gaming/";
const AP = "https://apnews.com/article/xbox-layoffs-microsoft-sharma-5a8f712c531911089dee008b3bbb33c4";
const RESET = "https://news.xbox.com/en-us/2026/07/06/resetting-xbox/";
const FH6_LAUNCH = "https://forza.net/news/forza-horizon-6-now-available";
const FH6_PS5 = "https://support.forza.net/hc/en-us/articles/56161269430675-Forza-Horizon-6-on-PlayStation-5-FAQ";
const OPENCRITIC = "https://opencritic.com/game/19996/forza-horizon-6";
const FORBES_MW4 =
  "https://www.forbes.com/sites/paultassi/2026/10/23/the-call-of-duty-modern-warfare-4-metacritic-review-score-is-the-best-in-15-years/";
const MW4_SALES =
  "https://windowsforum.com/news/modern-warfare-4-trails-zelda-at-no-5-in-circanas-2026-u-s-game-sales-through-november.458160/";
const WC_ZELDA =
  "https://www.windowscentral.com/gaming/call-of-duty/the-legend-of-zelda-ocarina-of-time-remake-has-outsold-call-of-duty-modern-warfare-4-this-year-despite-being-on-just-one-console";
const GEARS_LAUNCH = "https://news.xbox.com/en-us/2026/10/01/gears-of-war-e-day-early-access-launch-trailer-xbox/";
const FABLE_DATE = "https://www.fablethegame.com/en-US/";
const PS5_100 = "https://www.videogameschronicle.com/news/playstation-5-officially-clears-100-million-consoles-shipped/";
const SERIES_38 = "https://www.purexbox.com/news/2026/11/xbox-series-xs-estimated-at-38m-sales-and-heres-how-that-compares-to-other-consoles";
const GG_FH6 = "https://ggmetric.com/games/forza-horizon-6";
const GG_MW4 = "https://ggmetric.com/games/call-of-duty-modern-warfare-4";
const GG_GEARS = "https://ggmetric.com/games/gears-of-war-e-day";
const GG_FABLE = "https://ggmetric.com/games/fable";

const article: Article = {
  slug: "xbox-2026-headlines-forza-horizon-6",
  title: "Xbox Led 2026 Headlines. Forza Horizon 6 Is the Game That Landed.",
  dek: "Xbox showed up in 198,281 articles this year, more than Nintendo or PlayStation. The count fell 9% from last year, and the game that actually carried the brand was Playground's Forza.",
  seoTitle: "Xbox Led 2026 Headlines: Forza Horizon 6 Hit",
  seoDescription:
    "Xbox led 2026 coverage with 198,281 articles, down 9%. Forza Horizon 6 made $532 million in premium revenue, and we graded it a Hit.",
  published: "2026-12-23",
  author: "xebosley",
  purpose: "reaction",
  verdict: {
    label: "Not Surprised",
    text: "Xbox led the mention chart because the company spent the year explaining a reset, a new CEO and layoffs. The game that landed was Forza Horizon 6. A headline win is a busy year, and a busy year is not the same thing as a healthy console.",
  },
  tags: ["Xbox", "Forza Horizon 6", "Playground Games", "Fable", "Call of Duty", "2026"],
  gameSlugs: ["forza-horizon-6", "fable", "call-of-duty-modern-warfare-4", "gears-of-war-e-day"],
  studioSlugs: ["playground", "infinity-ward", "the-coalition"],
  highlightIds: [],
  heroGame: "forza-horizon-6",
  blocks: [
    {
      type: "p",
      text: `Xbox was named in [198,281 articles](${MULTI}) in 2026, ahead of Nintendo at 172,456 and PlayStation at 165,969. That Xbox count was still down 9.14% from last year. Windows Central treated the lead as the story of a platform with the smallest footprint ([Windows Central](${WC})). The chart counts mentions. It does not grade the year.`,
    },
    {
      type: "p",
      text: `Last year the same chart went the other way. Nintendo led 2025 with 236,351 articles, and Xbox was second at 218,225 ([Pure Xbox](${PURE_2025})). Xbox took the top spot back in a year that opened with a new CEO and later a reset. The games tell a narrower story.`,
    },
    {
      type: "stats",
      items: [
        { value: "198,281", label: "Articles that named Xbox in 2026, down 9.14%", url: MULTI },
        { value: "$532M", label: "Forza Horizon 6 premium revenue, fifth worldwide", url: PLAY3 },
        { value: "Hit", label: "Our grade for Forza Horizon 6, Flop Risk 16", url: GG_FH6 },
        { value: "$216.9B", label: "Newzoo's 2026 games market forecast, up 7.6%", url: NEWZOO },
      ],
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "Xbox led 2026 media coverage.",
          verdict: "true",
          note: "Multiplayer.it, Play3 and 3DM all reprint the Year in Numbers count: Xbox 198,281, Nintendo 172,456, PlayStation 165,969. The tally comes from ICO via Footprints.",
          url: MULTI,
        },
        {
          claim: "Most of those Xbox headlines were negative.",
          verdict: "unproven",
          note: "Windows Central and 3DM say many of the stories were critical. The published count does not split praise from criticism.",
          url: WC,
        },
        {
          claim: "Xbox is the smallest of the three platforms.",
          verdict: "mixed",
          note: "Sony says PS5 has shipped more than 100 million units. An analyst estimate put Series X|S around 38 million. Microsoft does not publish a Series total, and Switch 2's official count is lower than that Series estimate.",
          url: PS5_100,
        },
        {
          claim: "Fable is the most-wishlisted game on Steam.",
          verdict: "false",
          note: "The Year in Numbers Steam chart reported by Pure Xbox and 3DJuegos ranks biggest wishlist growth. Fable is first on that list. Growth is not the same as the largest wishlist pile.",
          url: PURE_2026,
        },
      ],
    },
    { type: "h2", text: "The Mention Lead Came From a Loud Year" },
    {
      type: "p",
      text: `Microsoft named Asha Sharma CEO of its gaming business on February 20, after Phil Spencer said he would retire ([Microsoft](${SHARMA})). In July, Sharma told staff Xbox would cut about 3,200 roles through the fiscal year, including about 1,600 right away ([Xbox Wire](${RESET})). AP reported Microsoft was cutting 4,800 jobs company-wide, with a large share at Xbox ([AP](${AP})). That is a lot of copy before anyone talks about a racing game.`,
    },
    {
      type: "timeline",
      items: [
        { date: "Feb 20", text: "Asha Sharma becomes CEO of Microsoft Gaming. Phil Spencer retires.", url: SHARMA },
        { date: "May 19", text: "Forza Horizon 6 launches on Xbox Series X|S and PC, including Steam and Game Pass.", url: FH6_LAUNCH },
        { date: "Jul 6", text: "Xbox announces a reset: about 3,200 roles cut through FY27, about 1,600 of them immediately.", url: RESET },
        { date: "Oct 6", text: "Gears of War: E-Day launches on Xbox, PC and Steam.", url: GEARS_LAUNCH },
        { date: "Oct 23", text: "Call of Duty: Modern Warfare 4 launches, with Forbes calling the early Metacritic score the series' best in 15 years.", url: FORBES_MW4 },
        { date: "Dec 22", text: "GamesIndustry.biz publishes Year in Numbers 2026. Xbox leads the company mention chart.", url: PURE_2026 },
      ],
    },
    {
      type: "p",
      text: `The wider market still grew. Newzoo's November forecast has 2026 games revenue at [$216.9 billion, up 7.6%](${NEWZOO}). GTA 6 did most of the heavy lifting in the sales charts. Sensor Tower estimates [$4.84 billion](${SENSOR}) in GTA 6 premium revenue by early December. After that launch, Sensor Tower estimated Call of Duty daily players fell about [56% on PlayStation and 48% on Xbox](${SENSOR_COD}). Xbox did not need a quiet year to stay in the headlines. It needed a year people could not ignore.`,
    },
    { type: "h2", text: "Forza Horizon 6 Is the Game That Actually Landed" },
    {
      type: "p",
      text: `Forza Horizon 6 launched on May 19 for Xbox Series X|S and PC, and Game Pass subscribers got the standard edition with their membership ([Forza](${FH6_LAUNCH})). The PlayStation 5 version is dated January 26, 2027 ([Forza Support](${FH6_PS5})). Play3, reprinting the Year in Numbers sales chart, has Forza at [$532 million in premium revenue](${PLAY3}), fifth worldwide, behind GTA 6, two EA Sports FC games and Resident Evil Requiem. The same reprint has Forza at 16.2 million units, third on that units list.`,
    },
    {
      type: "image",
      src: `${FH6}/706eb79418b2a74192de059693ddcbfaa803108a/ss_706eb79418b2a74192de059693ddcbfaa803108a.1920x1080.jpg`,
      alt: "A silver Nissan GT-R and a red Nissan Z driving through a neon Tokyo street at night in Forza Horizon 6",
      caption: "Night driving in Tokyo, the city Forza Horizon 6 is built around. Image: Playground Games, via Steam.",
    },
    {
      type: "p",
      text: `On Steam, the Year in Numbers chart is limited to games released in 2026. Pure Xbox and 3DJuegos both have Forza first on that Steam revenue list, ahead of Crimson Desert and Resident Evil Requiem ([Pure Xbox](${PURE_2026}), [3DJuegos](${DJUEGOS})). 3DJuegos has Forza eighth on the Steam units list for the same set of releases. Revenue and units are different races. Cheap games can win the unit chart. Forza won the money chart.`,
    },
    {
      type: "image",
      src: `${FH6}/d4b81f0cafcfba410371e53bd696fb5cc9b434c0/ss_d4b81f0cafcfba410371e53bd696fb5cc9b434c0.1920x1080.jpg`,
      alt: "An Audi rally car kicking up dust on a forest dirt road in Forza Horizon 6, with another car airborne ahead",
      caption: "Off-road in the Japan map, away from the city streets. Image: Playground Games, via Steam.",
    },
    {
      type: "p",
      text: `OpenCritic has Forza at [91, with 99% of critics recommending it](${OPENCRITIC}). We had no call before launch. Scored in hindsight on October 22, [Forza Horizon 6 is a Hit](${GG_FH6}), Flop Risk 16, with critics at 91 and Steam players at 82% positive. That is the Xbox game from 2026 I would actually point to.`,
    },
    {
      type: "studio",
      slug: "playground",
      note: "Playground shipped the Hit, and the same studio has Fable next.",
    },
    { type: "h2", text: "Call of Duty and Gears Did Not Carry the Same Weight" },
    {
      type: "p",
      text: `Modern Warfare 4 launched October 23. Forbes said the early Metacritic score, an 84 on PC, was the series' best in about 15 years ([Forbes](${FORBES_MW4})). A good critic score did not put it back on top of the US chart. Through November 28, Circana's year-to-date US dollar sales had Modern Warfare 4 fifth, behind GTA 6, NBA 2K27, Resident Evil Requiem and the Ocarina of Time remake ([Windows Forum](${MW4_SALES})). Windows Central reported Xbox player counts down 32% from Black Ops 7 ([Windows Central](${WC_ZELDA})).`,
    },
    {
      type: "image",
      src: `${MW4}/ee5f6b6aebe4dc9e86b49c4e309d361b132df308/ss_ee5f6b6aebe4dc9e86b49c4e309d361b132df308.1920x1080.jpg`,
      alt: "A soldier in camouflage holding a rifle in front of a burning building in Call of Duty: Modern Warfare 4",
      caption: "Modern Warfare 4 launched to strong critic scores and a weaker sales year. Image: Infinity Ward, via Steam.",
    },
    {
      type: "game",
      slug: "call-of-duty-modern-warfare-4",
      note: "We called Solid. It landed Mixed. Critics sit well above the Steam player score.",
    },
    {
      type: "p",
      text: `[We called Modern Warfare 4 a Solid](${GG_MW4}), Flop Risk 26, the day before launch. It graded Mixed. Our page has critics at 83 and Steam players at 65% positive. Gears of War: E-Day launched October 6 ([Xbox Wire](${GEARS_LAUNCH})). Critics liked it. [We graded it Mixed](${GG_GEARS}), Flop Risk 43, with critics at 85 and Steam players at 70. Neither game is the reason Xbox had a good software year.`,
    },
    {
      type: "image",
      src: `${GEARS}/82631b6762963c60ad1ea684fac235686a10027b/ss_82631b6762963c60ad1ea684fac235686a10027b.1920x1080.jpg`,
      alt: "Gears soldiers firing at Locust creatures under a bridge in Gears of War: E-Day",
      caption: "Gears of War: E-Day, one of the 2026 Xbox launches we graded Mixed. Image: The Coalition, via Steam.",
    },
    {
      type: "game",
      slug: "gears-of-war-e-day",
      note: "Hindsight grade: Mixed. Critics were warmer than the full result.",
    },
    {
      type: "checklist",
      title: "What the Headline Win Leaves Out",
      items: [
        {
          text: "The mention count fell from last year",
          hit: true,
          note: "Xbox led with 198,281 articles, down 9.14%. First place, smaller pile.",
        },
        {
          text: "The mention count ignores tone",
          hit: true,
          note: "ICO counts articles. It does not say how many were bad news.",
        },
        {
          text: "Forza missed the premium revenue top five",
          hit: false,
          note: "Play3's reprint of the chart has Forza fifth, at $532 million.",
        },
        {
          text: "Call of Duty lost the US sales lead",
          hit: true,
          note: "Circana year-to-date through November 28 has Modern Warfare 4 fifth, behind GTA 6, NBA 2K27, Resident Evil Requiem and Ocarina of Time.",
        },
        {
          text: "Series hardware still trails PS5",
          hit: true,
          note: "Sony says PS5 passed 100 million shipped. The Series estimate in circulation is about 38 million.",
        },
        {
          text: "Fable is still unproven",
          hit: true,
          note: "Wishlist growth is interest. Our call is still Mixed, Flop Risk 46, with launch on February 23, 2027.",
        },
      ],
    },
    { type: "h2", text: "Fable Is the Next Bet, and We Have Not Called It Safe" },
    {
      type: "p",
      text: `Fable led biggest wishlist growth on Steam in the same Year in Numbers chart ([Pure Xbox](${PURE_2026})). Playground's site has the launch on [February 23, 2027](${FABLE_DATE}). Interest is real. A wishlist add is not a sale, and a growth rank is not a review.`,
    },
    {
      type: "image",
      src: `${FABLE}/6f4dc2bfc34f503b0cdd5f768c28970e7443956e/ss_6f4dc2bfc34f503b0cdd5f768c28970e7443956e.1920x1080.jpg`,
      alt: "A hero on horseback looking toward a castle town in Fable",
      caption: "Fable, Playground's next game, due February 23, 2027. Image: Playground Games, via Steam.",
    },
    {
      type: "game",
      slug: "fable",
      note: "Our call: Mixed, Flop Risk 46. It moves with confirmed news until launch.",
    },
    {
      type: "p",
      text: `[Fable is a Mixed on our board](${GG_FABLE}), Flop Risk 46. The score moved up two points on December 4 and has stayed there. Playground already delivered Forza. That track record helps. It does not lock the next game.`,
    },
    {
      type: "p",
      text: `The hardware gap is the other half of the headline. Sony says [PS5 passed 100 million units shipped](${PS5_100}) as of November 10. Niko Partners analyst Daniel Ahmad estimated [Series X|S at 38 million](${SERIES_38}) around the console's sixth anniversary. Microsoft has not published a current Series total. Xbox can lead a mention chart with a much smaller box. Those are different contests.`,
    },
    {
      type: "poll",
      id: "xbox-2026-what-defined-the-year",
      question: "What actually defined Xbox in 2026?",
      options: [
        "Forza Horizon 6",
        "The reset and the layoffs",
        "Call of Duty slipping down the chart",
        "Waiting on Fable",
      ],
    },
    {
      type: "callout",
      tone: "info",
      title: "Our Take",
      text: "Xbox won the mention race because 2026 gave the press a CEO change, a reset and a pile of layoffs to write about. The game that landed was Forza Horizon 6. If you want the Xbox year in one purchase, that is the one. Fable is the next Playground game, and our score still says Mixed.",
    },
  ],
  sources: [
    { title: "Windows Central: Xbox dominated 2026 media headlines", url: WC },
    { title: "Multiplayer.it: Xbox and GTA 6 were the most cited platform and game", url: MULTI },
    { title: "Play3: 2026 year in review, GTA 6 and the market", url: PLAY3 },
    { title: "3DM: Xbox tops 2026 gaming media mentions", url: DM3 },
    { title: "Pure Xbox: Xbox tops multiple Year in Numbers 2026 categories", url: PURE_2026 },
    { title: "Pure Xbox: Xbox and Microsoft most covered in 2025", url: PURE_2025 },
    { title: "3DJuegos: Forza Horizon 6 leads 2026 Steam revenue", url: DJUEGOS },
    { title: "Newzoo: Games market 2026", url: NEWZOO },
    { title: "Sensor Tower: Gaming Reloaded 2026", url: SENSOR },
    { title: "Sensor Tower: GTA VI craters the console market", url: SENSOR_COD },
    { title: "Microsoft: Asha Sharma named CEO, Microsoft Gaming", url: SHARMA },
    { title: "AP: Microsoft cuts 4,800 jobs, including many at Xbox", url: AP },
    { title: "Xbox Wire: Resetting XBOX", url: RESET },
    { title: "Forza: Forza Horizon 6 now available", url: FH6_LAUNCH },
    { title: "Forza Support: Forza Horizon 6 on PlayStation 5", url: FH6_PS5 },
    { title: "OpenCritic: Forza Horizon 6", url: OPENCRITIC },
    { title: "Forbes: Modern Warfare 4 Metacritic score", url: FORBES_MW4 },
    { title: "Windows Forum: Modern Warfare 4 fifth in Circana US sales", url: MW4_SALES },
    { title: "Windows Central: Ocarina of Time outsold Modern Warfare 4", url: WC_ZELDA },
    { title: "Xbox Wire: Gears of War: E-Day launch", url: GEARS_LAUNCH },
    { title: "Fable: coming February 23, 2027", url: FABLE_DATE },
    { title: "VGC: PlayStation 5 clears 100 million shipped", url: PS5_100 },
    { title: "Pure Xbox: Series X|S estimated at 38 million", url: SERIES_38 },
    { title: "GGMetric: Forza Horizon 6", url: GG_FH6 },
    { title: "GGMetric: Call of Duty: Modern Warfare 4", url: GG_MW4 },
    { title: "GGMetric: Gears of War: E-Day", url: GG_GEARS },
    { title: "GGMetric: Fable", url: GG_FABLE },
  ],
  facts: [
    {
      id: "forza-launch",
      type: "launch",
      game: "forza-horizon-6",
      date: "2026-05-19",
      headline: "Forza Horizon 6 Launches on Xbox and PC",
      summary: "Playground Games launched Forza Horizon 6 on Xbox Series X|S and PC, including Steam and Game Pass. Premium revenue later landed at $532 million.",
      sources: [FH6_LAUNCH, PLAY3],
    },
    {
      id: "gears-launch",
      type: "launch",
      game: "gears-of-war-e-day",
      date: "2026-10-06",
      headline: "Gears of War: E-Day Launches on Xbox and PC",
      summary: "The Coalition launched Gears of War: E-Day on Xbox Series X|S, Windows PC and Steam.",
      sources: [GEARS_LAUNCH],
    },
    {
      id: "mw4-launch",
      type: "launch",
      game: "call-of-duty-modern-warfare-4",
      date: "2026-10-23",
      headline: "Call of Duty: Modern Warfare 4 Launches",
      summary: "Modern Warfare 4 launched with the series' best early Metacritic score in about 15 years, then finished fifth in US year-to-date sales through November 28.",
      sources: [FORBES_MW4, MW4_SALES],
    },
  ],
};

export default article;
