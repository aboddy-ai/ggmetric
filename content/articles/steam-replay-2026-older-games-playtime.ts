import type { Article } from "@/lib/articles";

const TPU =
  "https://www.techpowerup.com/355992/steam-players-spent-most-of-2026-playing-games-from-years-ago";
const KOTAKU =
  "https://kotaku.com/time-spent-playing-new-games-on-steam-dropped-for-the-third-year-in-a-row-2001009487";
const GGRECON = "https://www.ggrecon.com/articles/steam-replay-2026-new-games-playtime/";
const PCG_2025 =
  "https://www.pcgamer.com/gaming-industry/steams-2025-replay-reveals-we-all-once-again-spent-around-14-percent-of-our-time-on-games-released-in-the-same-year-which-apparently-shakes-out-to-a-median-of-0-56-new-games";
const GAMEDEV_2024 =
  "https://gamedeveloper.com/business/15-percent-of-steam-users-played-2024-s-game-releases";
const AUTOMATON_2023 = "https://automaton-media.com/en/news/20231220-24694/";
const REPLAY_2022 =
  "https://gamesradar.com/relive-your-favorite-pc-gaming-moments-with-steam-replay-2022";
const TALKESPORT = "https://www.talkesport.com/news/steam-replay-2026-new-games-playtime/";
const NBC_RELEASES =
  "https://www.notebookcheck.net/Steam-averages-almost-70-new-games-a-day-in-2026.1374113.0.html";
const PROTOS =
  "https://protos.com/steam-on-track-to-release-35000-games-this-year-but-whos-playing/";
const NEWZOO =
  "https://gamedevreports.substack.com/p/newzoo-pc-and-console-market-in-2025";
const GTA_PC =
  "https://www.businesstoday.in/latest/trends/story/ps5xbox-owners-get-gta-6-first-will-pc-finally-arrive-in-2028-542785-2026-07-14";
const GTA_CORE = "https://godisageek.com/?p=308419";
const RAM_PCG =
  "https://www.pcgamer.com/uk/hardware/memory/ram-and-storage-is-ridiculously-expensive-right-now-because-of-drumroll-ai-of-course-and-theres-little-reason-to-think-prices-will-drop-any-time-soon/";
const SURVEY_OCT =
  "https://frvr.com/blog/news/valve-hardware-survey-places-16gb-ram-as-the-most-popular-config-again-as-memory-prices-skyrocket/";
const AMD =
  "https://www.techspot.com/news/112340-motherboard-sales-collapsing-because-ai-data-centers-made.html";
const MECCHA =
  "https://tbreak.com/meccha-chameleon-million-sales-become-best-selling-game/";
const STEAM_RECORD =
  "https://dotesports.com/general/news/steam-all-time-record-43-5-million-concurrent-users";
const STEAM_CHART = "https://store.steampowered.com/charts/mostplayed";
const PALWORLD = "https://www.gematsu.com/2026/06/palworld-launches-july-10";
const POE2_WIKI = "https://en.wikipedia.org/wiki/Path_of_Exile_2";
const ART = "/articles/steam-replay-2026-older-games-playtime";

const article: Article = {
  slug: "steam-replay-2026-older-games-playtime",
  title: "Steam Replay 2026: Why 88% of Playtime Went to Older Games",
  dek: "Only 10% of Steam playtime in 2026 went to games released this year. We pulled Steam's top 100 to see who's eating the clock, and the reasons are less doom and more math, money and one missing GTA.",
  seoTitle: "Steam Replay 2026: New Games Got Just 10% of Playtime",
  seoDescription:
    "Only 10% of Steam playtime in 2026 went to new games, down from 14%. A record 34,823 releases, a console-only GTA 6 and a RAM shortage explain a lot.",
  published: "2026-12-22",
  author: "xebosley",
  purpose: "reaction",
  verdict: {
    label: "Not Surprised",
    text: "New games didn't get worse. They fought a record pile of releases, a GTA 6 that skipped PC and a RAM shortage, while Counter-Strike and Dota kept eating the clock. 10% is a bad year, not the death of new games.",
  },
  tags: ["Reaction", "Steam", "Valve", "Steam Replay", "Data", "Live Service"],
  gameSlugs: ["grand-theft-auto-vi", "path-of-exile-2", "rob-run"],
  studioSlugs: ["valve"],
  highlightIds: [],
  heroImage: `${ART}/cover.png`,
  heroPortrait: true,
  blocks: [
    {
      type: "p",
      text: `Valve's Steam Replay 2026 says only [10% of all Steam playtime](${TPU}) this year went to games released in 2026, down from 14% in 2025 and 15% in 2024. Games at least eight years old took 46%, and games one to seven years old took 42%.`,
    },
    {
      type: "p",
      text: "The stat went viral as proof that PC players are done with new games. The numbers are real. The story around them needs more context, so we pulled our own data.",
    },
    {
      type: "stats",
      items: [
        { value: "10%", label: "Steam playtime on 2026 releases (14% in 2025)", url: TPU },
        { value: "46%", label: "Playtime on games 8+ years old (40% in 2025)", url: TPU },
        { value: "34,823", label: "Games released on Steam in 2026, a record (SteamDB)", url: TALKESPORT },
        { value: "4", label: "Games the median Steam user played all year", url: TPU },
      ],
    },
    { type: "h2", text: "A Low Year, Not a Straight Line" },
    {
      type: "p",
      text: `The share bounces around. It was [17% in 2022 and 9% in 2023](${PCG_2025}), jumped to 15% in 2024, then slipped to 14% and now 10% ([GG Recon](${GGRECON})). So 2026 is the second-lowest year Valve has published, not the lowest. Kotaku's headline says the share [dropped for the third year in a row](${KOTAKU}), but it went up in 2024.`,
    },
    {
      type: "image",
      src: `${ART}/history.png`,
      alt: "Bar chart of new games' share of Steam playtime: 17% in 2022, 9% in 2023, 15% in 2024, 14% in 2025 and 10% in 2026",
      caption:
        "Same-year releases' share of Steam playtime, 2022 to 2026. Illustration: GGMetric, from Valve's Steam Replay data.",
      portrait: true,
    },
    {
      type: "p",
      text: `What has moved steadily is the old end. Games eight or more years old went from [37% in 2024](${GAMEDEV_2024}) to 40% in 2025 to [46% this year](${TPU}). The classics aren't just holding on. They're taking a bigger slice every year.`,
    },
    {
      type: "image",
      src: `${ART}/ages.png`,
      alt: "Stacked bars showing Steam playtime by game age for 2024, 2025 and 2026, with games 8+ years old rising from 37% to 46%",
      caption:
        "Steam playtime split by game age, 2024 to 2026. Illustration: GGMetric, from Valve's Steam Replay data.",
      portrait: true,
    },
    { type: "h2", text: "We Pulled Steam's Top 100" },
    {
      type: "p",
      text: `Valve only gives the three percentages. To see who's behind them, we took Steam's [most-played chart](${STEAM_CHART}) for December 20, matched every game to its Steam release date and added up the daily peaks. We left out apps like Wallpaper Engine and OBS, which leaves 96 games and 8.1 million peak players.`,
    },
    {
      type: "image",
      src: `${ART}/snapshot.png`,
      alt: "Bar chart of Steam's top 100 most-played games on December 20, 2026 by age: 53.2% from games 8+ years old, 23.6% from games 1 to 7 years old, 13.1% from brand new 2026 games",
      caption:
        "Steam's top 100 by combined daily peak, December 20, 2026, grouped by release date. Illustration: GGMetric, from Steam's most-played chart.",
      portrait: true,
    },
    {
      type: "p",
      text: "Games from 2018 or earlier made up 53% of the peak players. Counter-Strike 2 (listed on Steam with Counter-Strike: Global Offensive's 2012 date), Dota 2 (2013) and PUBG (2017) were the top three, and those three alone added up to 34% of the whole chart. Brand-new 2026 games came to 13%.",
    },
    {
      type: "p",
      text: `Watch the dates, though. Steam lists [Palworld](${PALWORLD}) and Path of Exile 2 under 2026 because that's when they left early access. Palworld has been playable since January 2024, and Path of Exile 2 [since December 2024](${POE2_WIKI}). Those relaunches, plus a Steam port of Zenless Zone Zero, made up another 8% of the chart. If Valve counts the same way, some of 2026's 10% is older games with new 1.0 dates.`,
    },
    {
      type: "callout",
      tone: "info",
      title: "How Far This Goes",
      text: "This is one day of peak players, not a year of hours, and December favors new games because the year's launches are all out. Even so, it lines up with Valve's numbers: the top of Steam is mostly old games.",
    },
    {
      type: "studio",
      slug: "valve",
      note: "Valve made three of the chart's top seven: Counter-Strike 2, Dota 2 and Deadlock.",
    },
    { type: "h2", text: "Why Older Games Keep Winning" },
    {
      type: "p",
      text: `**Forever games eat the clock.** Counter-Strike and Dota don't end. A 40-hour RPG does. Newzoo found that just [12 games make up half of all PC playtime](${NEWZOO}), and that new releases got only 8% of PC playtime in 2024, against 15% on console. PC has always leaned this way.`,
    },
    {
      type: "p",
      text: `**The calendar works against new games.** Our take: a game that launches in January gets a full year of hours, and one that launches in November gets about six weeks. Valve's Replay window has also stopped in mid-December ([2022's ended December 14](${REPLAY_2022})). Path of Exile 2 hit 1.0 on December 11, so its [record month](/articles/path-of-exile-2-breakout-grinding-gear) barely counts toward 2026.`,
    },
    {
      type: "p",
      text: `**More games split the same players.** Steam got a record 34,823 releases this year ([Talkesport](${TALKESPORT})), up from [21,344 in 2025](${NBC_RELEASES}). More than 4 in 10 disclose using generative AI. The number of new games that reach 500 reviews barely moved: [about 1,433 in 2024, 1,494 in 2025 and 1,550 this year](${PROTOS}). Releases nearly doubled. Real hits didn't.`,
    },
    {
      type: "p",
      text: `**The biggest game of the year skipped PC.** GTA 6 launched [November 19 on PS5 and Xbox only](${GTA_PC}), with no PC date. Take-Two's CEO said console players are the [core consumer](${GTA_CORE}). Whatever hours went to GTA 6 this year were never on Steam.`,
    },
    { type: "game", slug: "grand-theft-auto-vi", note: "2026's biggest launch, PS5 and Xbox only so far." },
    {
      type: "p",
      text: `**New games cost more to run.** AI data centers ate the memory supply. PC Gamer tracked a 32 GB DDR5 kit at [\$553, more than five times its old price](${RAM_PCG}). In October, 16 GB took back the [top spot in Steam's hardware survey](${SURVEY_OCT}), and AMD warned its gaming revenue could fall [20% in the second half of 2026](${AMD}) as upgrades stalled. Counter-Strike runs on the PC you already have. A new AAA game might want RAM that costs more than the game.`,
    },
    {
      type: "checklist",
      title: "What New 2026 Games Were Up Against",
      items: [
        { text: "Free forever games owning the top of the chart", hit: true, note: "Counter-Strike 2, Dota 2 and PUBG: 34% of our top-100 snapshot." },
        { text: "A record pile of releases fighting for attention", hit: true, note: "34,823 releases, up from 21,344 in 2025." },
        { text: "Biggest game of the year missing on PC", hit: true, note: "GTA 6 launched on console only." },
        { text: "RAM prices stalling PC upgrades", hit: true, note: "16 GB became the most common setup again in October." },
        { text: "No new games breaking through", hit: false, note: "Meccha Chameleon, Path of Exile 2 and ROB RUN all broke through." },
      ],
    },
    { type: "h2", text: "New Games Aren't Dead" },
    {
      type: "p",
      text: `The hits still land. Meccha Chameleon, a two-person hide-and-seek game, sold [15 million copies](${MECCHA}) in under a month and became 2026's best-selling game. Path of Exile 2 set a new Steam record after going free. ROB RUN, out since November 4, was number 6 on the [December 20 chart](${STEAM_CHART}) with about 407,000 players. Steam itself set a record of [43.5 million users online at once](${STEAM_RECORD}) this year. Valve only shares percentages, so 10% of a bigger crowd doesn't prove anyone spent fewer hours on new games.`,
    },
    { type: "game", slug: "path-of-exile-2", note: "Counted as a 2026 game on Steam, playable since December 2024." },
    { type: "game", slug: "rob-run", note: "Number 6 on Steam on December 20, about 407,000 peak players." },
    {
      type: "p",
      text: "I'm part of the stat too. My most-played game ever is Elite Dangerous, at 2,604 hours, and it came out in 2014. Space games don't end, and neither do the games eating Steam's clock. A new game has to be worth leaving that for, and that's a high bar.",
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "Steam players are spending more time on older games instead of new releases.",
          verdict: "mixed",
          note: "The share of playtime on new games fell to 10%. Valve only shares percentages, though, and Steam's audience hit a record, so it doesn't prove fewer total hours went to new games.",
          url: TPU,
        },
        {
          claim: "Time on new Steam games dropped for the third year in a row.",
          verdict: "false",
          note: "It went from 9% in 2023 to 15% in 2024, then fell in 2025 and 2026. That's two years in a row.",
          url: GGRECON,
        },
        {
          claim: "The average player played just 4 different games this year.",
          verdict: "true",
          note: "It's the median, and it isn't new. Valve reported the same 4 in 2023 and 2025.",
          url: AUTOMATON_2023,
        },
      ],
    },
    {
      type: "poll",
      id: "steam-replay-2026-most-hours",
      question: "Where did most of your hours go in 2026?",
      options: [
        "A game that came out this year",
        "Something 1 to 7 years old",
        "A classic, 8+ years old",
        "My backlog. I didn't buy anything new",
      ],
    },
    {
      type: "callout",
      tone: "hot",
      title: "Our Take",
      text: "This is a math problem more than a taste problem. Free games that never end, a record pile of releases, a December cutoff, a GTA that skipped PC and RAM that costs more than a game all push the same way. New games still win when they're great. They just have to pull you out of a game you've played for eight years.",
    },
  ],
  sources: [
    { title: "TechPowerUp: Steam players spent most of 2026 playing games from years ago", url: TPU },
    { title: "Kotaku: Time spent playing new games on Steam dropped again", url: KOTAKU },
    { title: "GG Recon: Only 10% of Steam playtime in 2026 went on new games", url: GGRECON },
    { title: "PC Gamer: Steam's 2025 Replay and the 2022 to 2024 history", url: PCG_2025 },
    { title: "Game Developer: 15 percent of Steam users played 2024's game releases", url: GAMEDEV_2024 },
    { title: "Automaton: Steam says the average user only played 4 games in 2023", url: AUTOMATON_2023 },
    { title: "GamesRadar: Steam Replay 2022 covers playtime through December 14", url: REPLAY_2022 },
    { title: "Talkesport: Steam sets new record with 34,823 games released in 2026", url: TALKESPORT },
    { title: "Notebookcheck: Steam averages almost 70 new games a day in 2026", url: NBC_RELEASES },
    { title: "Protos: Steam on track to release 35,000 games this year, but who's playing?", url: PROTOS },
    { title: "Game Dev Reports: Newzoo PC and console market report", url: NEWZOO },
    { title: "Business Today: PS5 and Xbox owners get GTA 6 first", url: GTA_PC },
    { title: "God is a Geek: Take-Two CEO says PC gamers are not GTA 6's core consumer", url: GTA_CORE },
    { title: "PC Gamer: Why PC hardware costs more than ever", url: RAM_PCG },
    { title: "FRVR: Steam hardware survey puts 16GB RAM back on top", url: SURVEY_OCT },
    { title: "TechSpot: Motherboard sales collapsing as AI data centers take memory", url: AMD },
    { title: "tbreak: Meccha Chameleon hits 15 million sales", url: MECCHA },
    { title: "Dot Esports: Steam hits an all-time record of 43.5 million concurrent users", url: STEAM_RECORD },
    { title: "Steam: Most played games chart", url: STEAM_CHART },
    { title: "Gematsu: Palworld leaves early access July 10", url: PALWORLD },
    { title: "Wikipedia: Path of Exile 2", url: POE2_WIKI },
  ],
};

export default article;
