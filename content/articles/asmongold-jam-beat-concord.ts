import type { Article } from "@/lib/articles";

const TWEET = "https://x.com/Asmongold/status/2138406492332024258";
const JOIN_REPLY = "https://x.com/Asmongold/status/2138407071481524520";
const JAM = "https://joinaigamejam.com/";
const RULES = "https://joinaigamejam.com/#/rules";
const SUBMIT = "https://joinaigamejam.com/#/submit";
const TERMS = "https://joinaigamejam.com/#/terms";
const TEAM = "https://joinaigamejam.com/#/team";
const FAQ = "https://joinaigamejam.com/#/faq";
const PRIZES = "https://joinaigamejam.com/#/prizes";
const SCHEDULE = "https://joinaigamejam.com/#/schedule";
const PRIVACY = "https://joinaigamejam.com/#/privacy";
const VOD = "https://www.twitch.tv/videos/2973330079?t=";
const INVEN =
  "https://www.invenglobal.com/articles/30668/think-you-can-make-a-better-game-than-concord-asmongold-launches-100000-ai-game-jam";
const NDTV =
  "https://sports.ndtv.com/us/us-streamers/asmongold-plans-massive-100k-ai-gaming-event-gives-xqc-an-open-invitation-12526360";
const YAHOO =
  "https://tw.news.yahoo.com/%E4%B8%8D%E6%9C%83%E5%AF%AB%E7%A8%8B%E5%BC%8F%E4%B9%9F%E8%83%BD%E5%8F%83%E5%8A%A0%EF%BC%81%E5%AF%A6%E6%B3%81%E4%B8%BBasmongold%E9%A0%90%E5%91%8A%E8%BE%A6%E3%80%8Cai%E5%81%9A%E9%81%8A%E6%88%B2%E3%80%8D%E5%A4%A7%E8%B3%BD-%E7%B8%BD%E7%8D%8E%E5%8B%B5%E8%87%B3%E5%B0%91330%E8%90%AC%E5%85%83-121537032.html";
const SPORTSKEEDA =
  "https://www.sportskeeda.com/us/streamers/news-this-worst-ever-going-be-asmongold-weighs-game-developers-oppose-ai";
const VERGE =
  "https://www.theverge.com/2024/9/3/24234909/sony-concord-ps5-shutdown-poor-sales-launch-pc";
const PCGAMER =
  "https://www.pcgamer.com/games/fps/concord-is-being-taken-offline-this-week-as-sony-looks-to-explore-options-that-will-better-reach-our-players/";
const STEAM = "https://store.steampowered.com/app/2443720/Concord/";
const SHOT_CREW =
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2443720/ss_b7c7b59cb6fe36f6e3455987d10b6fedeb9fef74.1920x1080.jpg";
const SHOT_MATCH =
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2443720/ss_c636357eb0307377049ce52df8197cb5060b97b8.1920x1080.jpg";

const article: Article = {
  slug: "asmongold-jam-beat-concord",
  title: "Asmongold Dared Devs to Beat Concord in a $100,000 Game Jam",
  dek: "The jam runs from Jan 1 to Jan 28 and lists $100,000 in cash plus 5,000 gifted subs. Concord peaked at 697 players on Steam. Entries are still closed, and the entry terms are still a draft.",
  seoTitle: "Asmongold's $100,000 Jam Asks Devs to Beat Concord",
  seoDescription:
    "Asmongold's jam lists $100,000 in cash and asks for 28 days of work. Concord peaked at 697 Steam players, and entries are not open yet.",
  published: "2026-12-30",
  author: "xebosley",
  purpose: "reaction",
  verdict: {
    label: "Low Bar, Long Month",
    text: "Picking Concord was the easy part. Sony took that $40 shooter offline on Sep 6, 2024, and Steam peaked at 697 players. The harder ask is a new game with 30 minutes of play, built in 28 days, while entries are closed and the terms are still a draft.",
  },
  tags: ["Reaction", "Asmongold", "Concord", "Game Jam", "AI", "Indie"],
  gameSlugs: [],
  studioSlugs: [],
  highlightIds: [],
  heroImage: "/articles/asmongold-jam-beat-concord/hero.jpg",
  coverImage: "/articles/asmongold-jam-beat-concord/cover.jpg",
  blocks: [
    {
      type: "p",
      text: `Asmongold posted on Dec 30 and dared developers to [make a better game than Concord](${TWEET}). He named a jam from Jan 1 to Jan 28 and said the prizes were over $100,000. [Inven Global](${INVEN}) reported the same announcement that day. The [official site](${JAM}) lists $100,000 in cash and 5,000 gifted subscriptions, and it says entries and voting are not open yet.`,
    },
    {
      type: "stats",
      items: [
        {
          value: "$100,000",
          label: "Cash prize pool listed on the jam site, plus 5,000 gifted subs",
          url: JAM,
        },
        {
          value: "28 days",
          label: "Build window, Jan 1 through the Jan 28 submit deadline",
          url: JAM,
        },
        {
          value: "697",
          label: "Concord's all-time Steam peak, reported when Sony pulled the game",
          url: VERGE,
        },
        {
          value: "30 min",
          label: "Gameplay an entry needs, with a clear beginning and ending",
          url: JAM,
        },
      ],
    },
    {
      type: "callout",
      tone: "hot",
      title: "Want to Enter?",
      text: `Start on the [official jam site](${JAM}) and hit Join Discord. Read the [official rules](${RULES}) and the [draft entry terms](${TERMS}) before you build anything. Games go through the [entry form](${SUBMIT}) once submissions open.`,
    },
    { type: "h2", text: "The Bar He Picked" },
    {
      type: "p",
      text: `Concord is a strange game to hold up as the thing to beat. [The Verge](${VERGE}) reported that Firewalk Studios launched the $40 hero shooter on Aug 23, 2024, on PS5 and PC. Sales estimates sat under 25,000. Steam topped out at 697 concurrent players. Sony stopped sales and took the game offline on Sep 6, with refunds.`,
    },
    {
      type: "p",
      text: `[PC Gamer](${PCGAMER}) put the same Steam peak at 697. [The Verge](${VERGE}) said the game launched after eight years of development. The [Steam page](${STEAM}) still lists the Aug 23, 2024 release. Clearing Concord as a launch is a low bar. Turning in a playable game with a start and an ending is the work.`,
    },
    {
      type: "image",
      src: SHOT_CREW,
      alt: "Two Concord characters face each other on a lit platform, one in an orange suit and one in blue armor holding a rifle.",
      caption: "Concord's cast on a launch-era store screenshot. Image: Firewalk Studios, via Steam.",
    },
    {
      type: "quote",
      text: "Think you can make a better game than Concord?",
      who: "Asmongold on X, Dec 30",
      url: TWEET,
    },
    { type: "h2", text: "How to Enter and What It Takes" },
    {
      type: "p",
      text: `Asmongold [linked the jam site](${JOIN_REPLY}) in a reply to his announcement. Everything runs through that site and its Discord server. Here is the path laid out in the [rules](${RULES}) and [FAQ](${FAQ}).`,
    },
    {
      type: "list",
      ordered: true,
      items: [
        `Open the [jam site](${JAM}) and choose Join Discord. Your Discord account has to have been created before Dec 1, 2026, and you must be 18 or older.`,
        `Go solo or recruit on the [Find a Team page](${TEAM}). Teams can be any size, and each person gets one entry.`,
        `Start building at 12:00 AM CT on Jan 1. Keep dated proof of your work, like version history or screenshots, in case organizers ask.`,
        `Publish a new public itch.io page with one free ZIP of your Windows or browser build. Put a trailer on YouTube or Vimeo.`,
        `Sign in with Discord, link Twitch, and authorize the itch.io account that owns the game. On a team, every member links Twitch and accepts the terms.`,
        `Fill out the [entry form](${SUBMIT}) by 11:59 PM CT on Jan 28. List every AI tool you used, or pick None.`,
        `Paste the verification code from your entry into the game's public description.`,
      ],
    },
    {
      type: "quote",
      text: "Entries and voting aren't open yet.",
      who: "Asmongold's AI Game Jam site, checked Dec 30",
      url: JAM,
    },
    {
      type: "p",
      text: `The [written rules](${RULES}) ask for at least 30 minutes of gameplay with a clear beginning and ending. Your trailer needs at least 60 seconds, including 30 seconds of unedited gameplay. The ZIP is capped at 512 MiB, and the game has to stay free for the whole event. Old prototypes, reskins, and remasters are out.`,
    },
    {
      type: "p",
      text: `From Jan 29 to Jan 31, Discord members vote on trailers and the top 30 eligible games move on. Asmongold hosts the [live finals](${SCHEDULE}) on Feb 1, where a fresh vote picks the top three. The [prize list](${PRIZES}) pays $50,000, $25,000, and $15,000 for those spots. Judges hand one finalist a separate $10,000 award and give 5,000 gifted subs to the best creator game.`,
    },
    {
      type: "p",
      text: `Entry is free, though the [FAQ](${FAQ}) tells you to budget for your own tools and tokens. Under the [draft terms](${TERMS}), you keep ownership and can sell the game later. The same draft targets payment within 60 days after a winner clears verification and paperwork, and it lets organizers keep using event recordings and highlights indefinitely where the law allows. The [privacy summary](${PRIVACY}) also says the itch.io permission can see private projects and earnings, and that the jam keeps none of that.`,
    },
    { type: "h2", text: "The Rules Asmongold Gave on Stream" },
    {
      type: "p",
      text: `Before he posted on X, Asmongold [walked through the jam on Twitch](${VOD}2h5m3s) and took questions from chat. A lot of it matched the site. He confirmed [AI is optional](${VOD}2h16m26s), said [visual novels are fine](${VOD}2h20m33s), and said each team [gets one game](${VOD}2h27m35s). He also thought there was [no cap on AI tokens](${VOD}2h10m4s), and the written rules list none.`,
    },
    {
      type: "p",
      text: `Some of his answers go further than the site. He said [mature themes are allowed](${VOD}2h21m51s) and gore is generally fine, while pornography and anything illegal are banned. He ruled out [adult games](${VOD}2h27m7s) because he couldn't show them on stream. He said he [won't ban political games](${VOD}2h28m1s) and, asked whether studios can enter, [told them to apply](${VOD}2h11m5s). The [written rules](${RULES}) say games must be suitable for livestreaming and that teams can be any size, without spelling out those cases.`,
    },
    {
      type: "p",
      text: `On the creator award, he guessed there was a [follower minimum around 1,000](${VOD}2h26m9s). The [FAQ](${FAQ}) names no number and only asks for a channel that can receive gifted subs. He said there is [no separate mobile category](${VOD}2h46m47s), and the [rules](${RULES}) list only Windows and browser builds. Asked about a Discord account that was too new, he said organizers [might make a few exceptions](${VOD}2h47m20s). The site doesn't mention any.`,
    },
    {
      type: "p",
      text: `A few answers clash with the written rules. He said [design docs were probably okay](${VOD}2h38m30s) before Jan 1 and [didn't think there was a size limit](${VOD}2h49m20s), though he admitted he wasn't sure about the size. He also said [games don't have to be finished](${VOD}2h42m33s). Earlier he had [read out the site's line](${VOD}2h17m50s) that game-specific work starts Jan 1, and he repeated the [30-minute minimum](${RULES}) right after the answer on unfinished games.`,
    },
    {
      type: "image",
      src: SHOT_MATCH,
      alt: "A Concord match in a purple-lit arena, with the player's weapon in the foreground and teammates fighting near a capture point.",
      caption: "A team fight over a capture point in Concord. Image: Firewalk Studios, via Steam.",
    },
    {
      type: "p",
      text: `He also floated a few maybes. He said he would [add more prize categories](${VOD}2h6m33s) if more funding came in, and that organizers have [anti-botting measures](${VOD}2h40m45s) they won't reveal. On cost, he estimated that leaning hard on AI tokens would [probably run at least a couple hundred dollars](${VOD}2h46m22s).`,
    },
    {
      type: "checklist",
      title: "Red flags before you give this jam a month",
      items: [
        {
          text: "Entries are still closed",
          hit: true,
          note: "The site said on Dec 30 that entries and voting are not open yet.",
        },
        {
          text: "Entry terms are still a draft",
          hit: true,
          note: "The terms page says the final entry terms have not been published.",
        },
        {
          text: "Prize money was still being lined up on announcement day",
          hit: true,
          note: "Inven reported that he said they were locking sponsors and getting funding.",
        },
        {
          text: "AI tools are required to enter",
          hit: false,
          note: "The site says AI is optional. You disclose the tools, or you write None.",
        },
        {
          text: "A Discord account made on or after Dec 1 cannot enter",
          hit: true,
          note: "The cutoff is Dec 1, 2026, at 12:00 AM Central. He floated exceptions on stream, but the rules list none.",
        },
        {
          text: "Some answers on stream clash with the written rules",
          hit: true,
          note: "Design docs before Jan 1 and the file size cap are two examples.",
        },
        {
          text: "Entrants pay their own tool costs",
          hit: true,
          note: "Entry is free. He estimated heavy AI token use at a couple hundred dollars or more.",
        },
      ],
    },
    { type: "h2", text: "The Prize Pool, as Posted" },
    {
      type: "p",
      text: `The $100,000 figure showed up before the rules did. [Yahoo Taiwan](${YAHOO}) reported on Dec 28 that he planned an AI game event with at least $100,000 in rewards. [NDTV](${NDTV}) reported the same tease, under the working name Asmongold Initiative, and said the final funding and structure were not confirmed yet. [Sportskeeda](${SPORTSKEEDA}) also noted the planned competition and the at-least $100,000 prize talk.`,
    },
    {
      type: "p",
      text: `On Dec 30 the site posted the split. [Inven](${INVEN}) reported that on that day's stream he said they were putting in $100,000 of prizes, if not more, and that they were still locking sponsors and getting funding. The posted prizes and that funding line can both be true. The site is listing the awards. He was still describing the money as something they were lining up.`,
    },
    {
      type: "timeline",
      items: [
        {
          date: "Aug 23, 2024",
          text: "Concord launches on PS5 and PC at $40.",
          url: VERGE,
        },
        {
          date: "Sep 6, 2024",
          text: "Sony takes Concord offline and starts refunds. Steam peaked at 697.",
          url: VERGE,
        },
        {
          date: "Dec 28, 2026",
          text: "Yahoo Taiwan reports a planned AI game event with at least $100,000 in rewards.",
          url: YAHOO,
        },
        {
          date: "Dec 30, 2026",
          text: "Asmongold announces the jam on Twitch and takes questions from chat.",
          url: `${VOD}2h5m3s`,
        },
        {
          date: "Dec 30, 2026",
          text: "Asmongold posts the Concord dare and the Jan 1 to Jan 28 jam.",
          url: TWEET,
        },
        {
          date: "Jan 1, 2027",
          text: "Game-specific work can start at 12:00 AM CT.",
          url: RULES,
        },
        {
          date: "Jan 28, 2027",
          text: "Entries are due by 11:59 PM CT.",
          url: SUBMIT,
        },
        {
          date: "Feb 1, 2027",
          text: "Live finals. A fresh community vote picks the top three.",
          url: SCHEDULE,
        },
      ],
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "Design docs are probably fine before Jan 1.",
          verdict: "false",
          note: "That was his answer on stream. The FAQ says to wait until Jan 1 to write a game design document or detailed plans. Broad brainstorming is allowed early.",
          url: FAQ,
        },
        {
          claim: "There's no file size limit.",
          verdict: "false",
          note: "He guessed there wasn't one and said he wasn't sure. The rules cap the ZIP at 512 MiB compressed and 2 GiB unpacked.",
          url: RULES,
        },
        {
          claim: "Games don't have to be finished.",
          verdict: "mixed",
          note: "The FAQ allows a demo you finish and sell later. That demo still has to be self-contained, with at least 30 minutes of gameplay and a clear beginning and ending.",
          url: FAQ,
        },
        {
          claim: "Everyone is invited.",
          verdict: "mixed",
          note: "His post says everyone is invited, and on stream he mentioned a couple of restrictions. The rules require entrants to be 18 or older, use a Discord account created before Dec 1, 2026, and link Twitch.",
          url: RULES,
        },
      ],
    },
    {
      type: "poll",
      id: "asmongold-jam-january-dec-2026",
      question: "Would you spend January on this jam?",
      options: [
        "Yes. Concord is a bar I can clear",
        "Only after the final terms are posted",
        "I would make the game even without the prize",
        "No. A month is too much while the terms are a draft",
      ],
    },
    { type: "h2", text: "Our Take" },
    {
      type: "p",
      text: `I am not surprised he picked Concord. That launch is the joke everyone already knows. A month of work is the part that costs something. Thirty minutes of playable game, a free build, a trailer, and your own tool bill add up, even when the jam itself is free to enter. If you go in, follow the written rules over anything said live on stream.`,
    },
    {
      type: "callout",
      tone: "info",
      title: "Wait for the terms",
      text: `If you already wanted to make a game in January, the jam is a deadline and a shot at the posted prizes. If you are only chasing the [$50,000](${PRIZES}), wait until entries open and the [final terms](${TERMS}) are up. Concord is a low bar. A draft rulebook is a bad reason to give away the month.`,
    },
  ],
  sources: [
    { title: "Asmongold on X: better game than Concord", url: TWEET },
    { title: "Asmongold on X: link to join", url: JOIN_REPLY },
    { title: "Asmongold's AI Game Jam", url: JAM },
    { title: "AI Game Jam: official rules", url: RULES },
    { title: "AI Game Jam: entry form", url: SUBMIT },
    { title: "AI Game Jam: FAQ", url: FAQ },
    { title: "AI Game Jam: draft entry terms", url: TERMS },
    { title: "AI Game Jam: privacy summary", url: PRIVACY },
    { title: "Asmongold's Dec 30 Twitch stream: jam announcement", url: `${VOD}2h5m3s` },
    { title: "Twitch stream: design docs before Jan 1", url: `${VOD}2h38m30s` },
    { title: "Twitch stream: file size limit", url: `${VOD}2h49m20s` },
    { title: "Twitch stream: unfinished games", url: `${VOD}2h42m33s` },
    { title: "Inven Global: Asmongold launches $100,000 AI game jam", url: INVEN },
    { title: "NDTV: Asmongold plans $100K AI gaming event", url: NDTV },
    { title: "Yahoo Taiwan: Asmongold previews AI game contest", url: YAHOO },
    { title: "Sportskeeda: Asmongold on developers who oppose AI", url: SPORTSKEEDA },
    { title: "The Verge: Sony taking Concord offline", url: VERGE },
    { title: "PC Gamer: Concord going offline", url: PCGAMER },
    { title: "Concord on Steam", url: STEAM },
  ],
};

export default article;
