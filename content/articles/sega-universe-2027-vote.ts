import type { Article } from "@/lib/articles";

const VOTE = "https://cpn.sega-account.com/vote";
const OFFICIAL =
  "https://segauniverse.sega.jp/en/news/detail/225/";
const VGC =
  "https://www.videogameschronicle.com/news/sega-is-asking-fans-to-vote-for-its-10-selected-titles-for-2027-to-decide-which-classic-ips-get-new-merch-and-events/";
const THEGAMER =
  "https://www.thegamer.com/sega-universe-poll-vote-which-retro-games-revive/";
const PCGAMER =
  "https://www.pcgamer.com/gaming-industry/sega-wants-you-to-vote-on-which-games-will-be-brought-back-into-the-spotlight-in-the-sega-universe/";

const article: Article = {
  slug: "sega-universe-2027-vote",
  title: "Sega Is Asking Fans to Vote on Classic Comebacks. Here's the Full List.",
  dek: "Thirty-six classic Sega IPs are on the 2027 Selected Title poll. Top 10 get events and merch for sure. Remakes are only a tease. Here's every title and where to vote before January 5.",
  seoTitle: "Sega Universe 2027 Vote: Full Game List",
  seoDescription:
    "Vote on 36 Sega classics for 2027 Selected Titles at cpn.sega-account.com/vote. Top 10 get events and merch. Full list and rules inside.",
  published: "2026-12-14",
  author: "xebosley",
  purpose: "guide",
  verdict: {
    label: "Spotlight Vote, Not a Remake Ballot",
    text: "Cast your three votes a day if you care about these IPs. Selected Titles are locked into events and merchandise. Anything about 'games you want us to make more of' is still just marketing copy.",
  },
  tags: [
    "Sega",
    "Sega Universe",
    "Selected Titles",
    "Fan Vote",
    "Shenmue",
    "Panzer Dragoon",
    "Retro",
    "Guide",
  ],
  gameSlugs: [],
  studioSlugs: [],
  highlightIds: [],
  heroImage: "/articles/sega-universe-2027-vote/hero.jpg",
  coverImage: "/articles/sega-universe-2027-vote/cover.jpg",
  blocks: [
    {
      type: "p",
      text: "A [Pirat_Nation post](https://x.com/Pirat_Nation/status/2132370504099188766) put this back in my feed, and the headline machine is already treating it like Sega is about to remake your childhood. Slow down. Sega is running a real fan vote for its **SEGA Universe 2027 Selected Titles**, with a full ballot of 36 classics. What you win for a franchise that places is clearer than what you dream about.",
    },
    {
      type: "callout",
      tone: "hot",
      title: "Where to Vote",
      text: `Go to ${VOTE.replace("https://", "")}. Sign in with a SEGA Account (create one if you need to), pick up to three different titles per day, and keep voting through January 5, 2027. Official overview: [SEGA Universe](${OFFICIAL}).`,
    },
    {
      type: "stats",
      items: [
        {
          value: "36",
          label: "Classic IPs on the ballot",
          url: OFFICIAL,
        },
        {
          value: "3 / day",
          label: "Votes per person, one per title per day",
          url: OFFICIAL,
        },
        {
          value: "Top 10",
          label: "Become 2027 Selected Titles",
          url: OFFICIAL,
        },
        {
          value: "Jan 5",
          label: "2027 deadline (poll opened Dec 8, 2026)",
          url: OFFICIAL,
        },
      ],
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "This vote picks which Sega games get remade",
          verdict: "unproven",
          note: "Sega confirms Selected Titles get SEGA Universe initiatives, including events and merchandise. A line about 'games you want us to make more of' is a tease, not a remake slate.",
          url: OFFICIAL,
        },
        {
          claim: "OutRun, NiGHTS, Sakura Wars and Fantasy Zone are on the ballot",
          verdict: "false",
          note: "Those were already 2026 Selected Titles (with Streets of Rage and others). This poll is a separate 36-title list for 2027.",
          url: VGC,
        },
        {
          claim: "You need a Japan-only account to vote",
          verdict: "false",
          note: "The vote site is open worldwide through a regular SEGA Account login.",
          url: VGC,
        },
        {
          claim: "You can spam the same title all day",
          verdict: "false",
          note: "Official rules: up to three votes per day, and only one vote per title per day. Tool-assisted over-voting gets discarded.",
          url: OFFICIAL,
        },
      ],
    },
    { type: "h2", text: "What Selected Actually Means" },
    {
      type: "p",
      text: "[Sega's own overview](https://segauniverse.sega.jp/en/news/detail/225/) is blunt about the prize: the top 10 join the SELECTED Title lineup and get featured in SEGA Universe initiatives, **including events and merchandise**. That matches what 2026's Selected Titles already got, including a Japan pop-up store with new merch ([VGC](https://www.videogameschronicle.com/news/sega-is-asking-fans-to-vote-for-its-10-selected-titles-for-2027-to-decide-which-classic-ips-get-new-merch-and-events/)).",
    },
    {
      type: "quote",
      text: "The games you want us to make more of.",
      who: "SEGA Universe poll pitch, via VGC",
      url: VGC,
    },
    {
      type: "p",
      text: "That line is doing a lot of work online. Treat it as marketing, not a shipping schedule. If Shenmue or Panzer Dragoon wins, celebrate the spotlight. Don't pre-order a remake that nobody announced.",
    },
    {
      type: "image",
      src: "/articles/sega-universe-2027-vote/what-you-get.svg",
      alt: "Diagram showing Selected Titles get events and merchandise, with remakes listed as unconfirmed",
      caption: "What Sega confirmed vs what fans are hoping for.",
    },
    { type: "h2", text: "How to Vote" },
    {
      type: "image",
      src: "/articles/sega-universe-2027-vote/how-to-vote.svg",
      alt: "Four steps: open the vote site, sign in to a SEGA Account, pick up to three titles per day, top 10 become Selected",
      caption: "The short version of Sega's official how-to.",
    },
    {
      type: "list",
      ordered: true,
      items: [
        `Open [${VOTE.replace("https://", "")}](${VOTE}).`,
        "Log in with a SEGA Account, or sign up if you don't have one.",
        "Vote for up to three different titles that day (one vote per title).",
        "Come back on other days through January 5, 2027 if you want to stack support.",
      ],
    },
    {
      type: "timeline",
      items: [
        {
          date: "Apr 2026",
          text: "SEGA Universe launches to revitalize classic IPs beyond just games.",
          url: "https://segauniverse.sega.jp/en/",
        },
        {
          date: "2026",
          text: "First Selected Titles wave includes Out Run, Streets of Rage, NiGHTS and more, with events and merch.",
          url: VGC,
        },
        {
          date: "Dec 8, 2026",
          text: "2027 Selected Title poll opens worldwide.",
          url: OFFICIAL,
        },
        {
          date: "Jan 5, 2027",
          text: "Voting ends. Top 10 become 2027 Selected Titles.",
          url: OFFICIAL,
        },
      ],
    },
    { type: "h2", text: "All 36 Games on the Ballot" },
    {
      type: "p",
      text: "Names below match the English roundup from [VGC](https://www.videogameschronicle.com/news/sega-is-asking-fans-to-vote-for-its-10-selected-titles-for-2027-to-decide-which-classic-ips-get-new-merch-and-events/) and [TheGamer](https://www.thegamer.com/sega-universe-poll-vote-which-retro-games-revive/), aligned with the titles on Sega's vote site. Alphabetized so you can scan for your favorites.",
    },
    {
      type: "list",
      items: [
        "7th Dragon",
        "Alex Kidd",
        "Alien Syndrome",
        "Burning Rangers",
        "ChuChu Rocket!",
        "Columns",
        "Comix Zone",
        "D",
        "Dragon Force",
        "Dyna Brothers",
        "Ecco the Dolphin",
        "Feel the Magic: XY/XX and The Rub Rabbits",
        "Fighting Vipers",
        "Flicky",
        "Golden Axe",
        "Gunstar Heroes",
        "The House of the Dead",
        "Landstalker: The Treasures of King Nole",
        "Mr. Bones",
        "Mushiking: The King of Beetles",
        "Panzer Dragoon",
        "Pengo",
        "Pulseman",
        "R360",
        "Rez",
        "Ristar",
        "Roommania",
        "Shenmue",
        "Shining Series (Classic)",
        "Shining Series (Modern)",
        "Shinobi",
        "Skies of Arcadia",
        "Space Channel 5",
        "Space Harrier",
        "Spikeout: Digital Battle Online",
        "Top Skater",
      ],
    },
    {
      type: "callout",
      tone: "info",
      title: "Already Selected in 2026",
      text: "Don't look for Out Run, Streets of Rage, NiGHTS into Dreams, Sakura Wars, Fantasy Zone and the rest of last year's Selected set on this ballot. They already had their turn. This vote is for the next ten.",
    },
    {
      type: "checklist",
      title: "Don't Get This Vote Twisted",
      items: [
        {
          text: "Reading Selected as a remake confirmation",
          hit: true,
          note: "Confirmed deliverables are events and merch. New games are a pitch line, not a promise.",
        },
        {
          text: "Assuming OutRun or NiGHTS still need your vote",
          hit: true,
          note: "They were 2026 Selected Titles. They're off this ballot.",
        },
        {
          text: "Thinking the poll is Japan-only",
          hit: false,
          note: "Worldwide SEGA Account voting is open.",
        },
        {
          text: "Burning all three daily votes on one franchise",
          hit: true,
          note: "Rules allow only one vote per title per day. Spread them or come back tomorrow.",
        },
      ],
    },
    {
      type: "poll",
      id: "sega-universe-2027-pick",
      question: "If you only get one vote today, which IP are you backing?",
      options: [
        "Shenmue",
        "Panzer Dragoon",
        "Skies of Arcadia",
        "Rez",
        "The House of the Dead",
        "Shinobi",
      ],
    },
    { type: "h2", text: "Our Take" },
    {
      type: "p",
      text: "I'm glad Sega is asking instead of guessing. A public ballot for classic IPs is rare, and a worldwide SEGA Account gate is a low bar. Just keep the story honest: this is how Sega picks which dusty logos get the 2027 spotlight treatment. If a remake follows later, cool. Until then, vote for the games you actually want living rent-free in SEGA Universe, not the rumor you wish the press would stop printing.",
    },
    {
      type: "p",
      text: `Bookmark the vote link and set a reminder before January 5: [${VOTE}](${VOTE}). Full official write-up is on [SEGA Universe](${OFFICIAL}). Extra English coverage: [VGC](${VGC}), [TheGamer](${THEGAMER}), [PC Gamer](${PCGAMER}).`,
    },
  ],
  sources: [
    {
      title: "SEGA Universe — 2027 Selected Title Poll overview",
      url: OFFICIAL,
    },
    {
      title: "SEGA Universe (English hub)",
      url: "https://segauniverse.sega.jp/en/",
    },
    {
      title: "SEGA Account vote site",
      url: VOTE,
    },
    {
      title: "VGC — Sega Selected Titles 2027 fan vote",
      url: VGC,
    },
    {
      title: "TheGamer — Every game in the poll and how to vote",
      url: THEGAMER,
    },
    {
      title: "PC Gamer — Sega Universe spotlight vote",
      url: PCGAMER,
    },
    {
      title: "Pirat_Nation — X post that flagged the story",
      url: "https://x.com/Pirat_Nation/status/2132370504099188766",
    },
  ],
};

export default article;
