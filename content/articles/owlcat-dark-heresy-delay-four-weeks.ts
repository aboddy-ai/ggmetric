import type { Article } from "@/lib/articles";

const STEAM = "https://store.steampowered.com/app/3710600/Warhammer_40000_Dark_Heresy/";
const STEAM_NEWS =
  "https://store.steampowered.com/news/app/3710600/view/448834719639932116";
const OWLCAT = "https://darkheresy.owlcat.games/news/en/34";
const GEMATSU =
  "https://www.gematsu.com/2026/12/warhammer-40000-dark-heresy-delayed-to-february-25-2027";
const EUROGAMER =
  "https://www.eurogamer.net/warhammer-40000-dark-heresy-delayed-february-2027";
const RPGSITE =
  "https://www.rpgsite.net/news/22010-warhammer-40k-dark-heresy-release-date-delayed-ps5-xbox-series-pc-steam-gog-switch-2";
const KOTAKU =
  "https://kotaku.com/warhammer-40k-rpg-dark-heresy-gets-a-month-long-delay-and-fans-are-relieved-2001014460";
const MEINMMO = "https://mein-mmo.de/warhammer-40-000-dark-heresy-verschoben-community/";
const KINGMAKER =
  "https://www.rpgsite.net/news/7916-one-month-and-one-dozen-hotfixes-after-release-pathfinder-kingmaker-is-revving-up-for-a-major-11-update";
const WRATH = "https://wrath.owlcat.games/news/30";
const PCGAMER = "https://www.pcgamer.com/warhammer-40000-rogue-trader-review/";
const METACRITIC = "https://www.metacritic.com/game/warhammer-40000-rogue-trader/";
const GAME = "https://ggmetric.com/games/warhammer-40-000-dark-heresy";
const SHOT =
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3710600";

const article: Article = {
  slug: "owlcat-dark-heresy-delay-four-weeks",
  title: "Owlcat Delayed Dark Heresy Four Weeks. Was That the Right Call?",
  dek: "Owlcat moved Warhammer 40,000: Dark Heresy from January 28 to February 25 so it can polish mechanics. The studio's last CRPGs launched rough. We still rate the game Solid at Flop Risk 36.",
  seoTitle: "Dark Heresy Delayed Four Weeks to February 25",
  seoDescription:
    "Owlcat delayed Dark Heresy from January 28 to February 25, 2027. Four extra weeks after Rogue Trader launched with bugs. Our Flop Risk is 36.",
  published: "2027-01-01",
  author: "xebosley",
  purpose: "reaction",
  verdict: {
    label: "Good Delay",
    text: "Four weeks is a cheap wait for a studio that has shipped ambitious CRPGs with bugs still in the box. Owlcat asked for polish time. Take it. Wait for February 25 and the first reviews before you spend.",
  },
  tags: ["Warhammer 40,000: Dark Heresy", "Owlcat Games", "Delay", "CRPG", "Rogue Trader"],
  gameSlugs: ["warhammer-40-000-dark-heresy"],
  studioSlugs: ["owlcat-games"],
  highlightIds: [
    "255bb141-ad4a-4288-ac55-acdc965b62be",
    "6e689ed6-2765-490a-a4d4-f0a933b4fd6b",
  ],
  heroGame: "warhammer-40-000-dark-heresy",
  blocks: [
    {
      type: "p",
      text: "Owlcat Games delayed Warhammer 40,000: Dark Heresy by four weeks, from January 28 to February 25, 2027 ([Gematsu](" +
        GEMATSU +
        ")). The studio said it needs more time to refine mechanics and ship to more players on day one ([Owlcat](" +
        OWLCAT +
        ")).",
    },
    {
      type: "p",
      text: "That is a short slip for a long CRPG. It is also the same studio that launched Pathfinder: Kingmaker in a state one reviewer could not finish, then shipped Warhammer 40,000: Rogue Trader with bugs still in the reviews. Our take: the extra month is the right call. GGMetric still has Dark Heresy at Solid, [Flop Risk 36](" +
        GAME +
        ").",
    },
    {
      type: "stats",
      items: [
        { value: "4 weeks", label: "Delay from January 28 to February 25, 2027", url: EUROGAMER },
        { value: "Feb 25", label: "New launch date on PC, PS5, and Xbox Series", url: STEAM },
        { value: "78", label: "Rogue Trader Metascore on PC, with launch bug complaints", url: METACRITIC },
        { value: "36", label: "Our Flop Risk for Dark Heresy (Solid)", url: GAME },
      ],
    },
    { type: "game", slug: "warhammer-40-000-dark-heresy" },
    {
      type: "image",
      src: `${SHOT}/cd2229a7ff133a38176eeec7db0272ad21269d7f/ss_cd2229a7ff133a38176eeec7db0272ad21269d7f.1920x1080.jpg`,
      alt: "A Dark Heresy party stands in a dark stone chamber, facing a wall of hanging cages under a shaft of light",
      caption: "Dark Heresy is still marked development footage on Steam. Image: Owlcat Games, via Steam.",
    },
    { type: "h2", text: "What Owlcat Actually Said" },
    {
      type: "p",
      text: "On December 29, Owlcat posted that Dark Heresy is moving to February 25. The studio said it wants more time to refine game mechanics and other parts of the adventure, and that it is working on making the game available to a wider audience, with details later ([Steam](" +
        STEAM_NEWS +
        ")). Eurogamer reported the same four-week slip and quoted Owlcat's press line that the game needs more time in the oven ([Eurogamer](" +
        EUROGAMER +
        ")).",
    },
    {
      type: "quote",
      text: "We need a little more time",
      who: "Owlcat Games, December 29, 2026",
      url: STEAM_NEWS,
    },
    {
      type: "p",
      text: "The delay also moved the side dates. Founder's Packs stay on sale through February 4, and the founder beta now runs until February 11 ([RPG Site](" +
        RPGSITE +
        ")). Owlcat has not published a list of what those four weeks will fix.",
    },
    {
      type: "timeline",
      items: [
        { date: "2018-10-29", text: "RPG Site says Kingmaker launched so rough the reviewer could not finish the main quest", url: KINGMAKER },
        { date: "2021-05-05", text: "Owlcat moves Wrath of the Righteous from a June Kickstarter estimate to September 2 for polish", url: WRATH },
        { date: "2023-12-07", text: "Rogue Trader launches. PC Gamer scores it 59 and calls it buggy", url: PCGAMER },
        { date: "2026-12-29", text: "Owlcat delays Dark Heresy from January 28 to February 25, 2027", url: OWLCAT },
        { date: "2027-02-25", text: "New Dark Heresy launch date on PC, PS5, and Xbox Series", url: GEMATSU },
      ],
    },
    { type: "h2", text: "Why Four Weeks Looks Cheap" },
    {
      type: "p",
      text: "Kingmaker is the warning label. A month after the September 2018 launch, RPG Site wrote that the reviewer could not finish because a quest-blocking bug sat on the main path, and that Owlcat had already shipped 14 hotfixes ([RPG Site](" +
        KINGMAKER +
        ")). Wrath of the Righteous then slipped from Owlcat's June Kickstarter estimate to September 2, 2021, so the team could polish ([Owlcat](" +
        WRATH +
        ")).",
    },
    {
      type: "p",
      text: "Rogue Trader is the closer comparison. It launched December 7, 2023, and still sits at 78 on Metacritic from 39 PC critic reviews ([Metacritic](" +
        METACRITIC +
        ")). PC Gamer scored it 59 and listed quest-blocking bugs, broken AI, and tooltips that did not match the game ([PC Gamer](" +
        PCGAMER +
        ")). Eurogamer's delay story quoted its own Rogue Trader review: bugs and poor performance held the last 40K CRPG back ([Eurogamer](" +
        EUROGAMER +
        ")).",
    },
    {
      type: "quote",
      text: "Until then, keep the parade on hold.",
      who: "PC Gamer, Rogue Trader review",
      url: PCGAMER,
    },
    {
      type: "image",
      src: `${SHOT}/cdccddcdb50955d35623a7ffeeb6df5a443b57d6/ss_cdccddcdb50955d35623a7ffeeb6df5a443b57d6.1920x1080.jpg`,
      alt: "A Kroot aims a rifle from behind a tree while a warband fights machines and creatures in a dusty industrial yard",
      caption: "Dark Heresy combat, the kind of system Owlcat says it wants more time to refine. Image: Owlcat Games, via Steam.",
    },
    {
      type: "checklist",
      title: "Red Flags Around This Delay",
      items: [
        { text: "Last 40K CRPG launched with bugs still in the reviews", hit: true },
        { text: "Studio already slipped a CRPG once for polish", hit: true },
        { text: "Delay with no new launch date", hit: false },
        { text: "Launching into a crowded February", hit: true },
        { text: "Flop Risk already in Hit territory", hit: false },
      ],
    },
    { type: "h2", text: "What Fans Are Saying" },
    {
      type: "p",
      text: "Kotaku reported that many fans sounded relieved, not angry. One Reddit reply was simply glad Owlcat took the extra time. Another expected The Expanse: Osiris Reborn to move too, because Rogue Trader DLC, Dark Heresy, and The Expanse is a lot of work at once ([Kotaku](" +
        KOTAKU +
        ")). That workload theory is a player's guess. Owlcat did not say it.",
    },
    {
      type: "quote",
      text: "Oh thank god",
      who: "A Reddit reply, via Kotaku",
      url: KOTAKU,
    },
    {
      type: "p",
      text: "The other camp is skeptical. MeinMMO quoted a Steam user who said a month will not fix a studio whose earlier launches became a running gag, and noted February also holds Persona 4 Revival and Fable ([MeinMMO](" +
        MEINMMO +
        ")). Kotaku made the same crowded-calendar point with Fable and Final Fantasy XIV: Evercold ([Kotaku](" +
        KOTAKU +
        ")).",
    },
    {
      type: "image",
      src: `${SHOT}/6e3fae5412527c1f8b94dbfe2a0d477fd982e33e/ss_6e3fae5412527c1f8b94dbfe2a0d477fd982e33e.1920x1080.jpg`,
      alt: "A cloaked figure walks a gothic metal walkway toward a huge circular gate glowing red",
      caption: "A Calixis Sector interior from the Dark Heresy Steam page. Image: Owlcat Games, via Steam.",
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "Fans were mostly relieved by the delay.",
          verdict: "true",
          note: "Kotaku and MeinMMO both described relief as the louder reaction, including a Reddit reply of \"Oh thank god.\"",
          url: KOTAKU,
        },
        {
          claim: "A month cannot fix an Owlcat launch.",
          verdict: "unproven",
          note: "Steam users said this after the delay. Nobody can grade Dark Heresy until February 25.",
          url: MEINMMO,
        },
        {
          claim: "The new date is February 25, 2027.",
          verdict: "true",
          note: "Owlcat, Gematsu, Eurogamer, and RPG Site all give February 25. Kotaku's January 29 original date does not match those reports.",
          url: GEMATSU,
        },
      ],
    },
    {
      type: "callout",
      tone: "info",
      title: "Our Call",
      text: "Not surprised, and glad they waited. Owlcat's CRPGs get better after launch. Spending four weeks before launch is cheaper than spending four weeks after.",
    },
    { type: "h2", text: "Our Take" },
    {
      type: "p",
      text: "A four-week delay is not a rescue. It is a studio looking at its own launch history and choosing the less embarrassing calendar. Kingmaker needed a pile of hotfixes. Rogue Trader still launched with bugs in the reviews. Dark Heresy is the next Owlcat CRPG, and it is still Solid on our board at Flop Risk 36.",
    },
    {
      type: "p",
      text: "Wait for February 25. Then wait for reviews. If the extra month did its job, you will know. If it did not, you will know that too, without paying on day one.",
    },
    {
      type: "poll",
      id: "owlcat-dark-heresy-delay-four-weeks",
      question: "Was four weeks the right delay for Dark Heresy?",
      options: [
        "Yes. Owlcat needed the polish time",
        "No. They should have taken longer",
        "They should have shipped January 28",
        "I'm waiting for reviews either way",
      ],
    },
    { type: "studio", slug: "owlcat-games" },
  ],
  sources: [
    { title: "Owlcat Games: Dark Heresy release date update", url: OWLCAT },
    { title: "Steam: Dark Heresy release date update", url: STEAM_NEWS },
    { title: "Steam: Warhammer 40,000: Dark Heresy", url: STEAM },
    { title: "Gematsu: Dark Heresy delayed to February 25, 2027", url: GEMATSU },
    { title: "Eurogamer: Dark Heresy delayed by four weeks", url: EUROGAMER },
    { title: "RPG Site: Dark Heresy delayed to February 25", url: RPGSITE },
    { title: "Kotaku: Dark Heresy delay, fans relieved", url: KOTAKU },
    { title: "MeinMMO: Dark Heresy delay, fans relieved and skeptical", url: MEINMMO },
    { title: "RPG Site: Kingmaker launch hotfixes", url: KINGMAKER },
    { title: "Owlcat Games: Wrath of the Righteous release date", url: WRATH },
    { title: "PC Gamer: Warhammer 40,000: Rogue Trader review", url: PCGAMER },
    { title: "Metacritic: Warhammer 40,000: Rogue Trader", url: METACRITIC },
    { title: "GGMetric: Warhammer 40,000: Dark Heresy", url: GAME },
  ],
  facts: [
    {
      id: "delay-feb-2027",
      type: "delay",
      game: "warhammer-40-000-dark-heresy",
      date: "2026-12-29",
      headline: "Dark Heresy Delayed From January 28 to February 25, 2027",
      sources: [OWLCAT, GEMATSU, EUROGAMER],
    },
  ],
};

export default article;
