import type { Article } from "@/lib/articles";

const SS = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3333850/";
const FAREWELL = "https://arkheron.com/en_US/news/a-farewell-to-the-arkheron-community/";
const FULLCLEARED = "https://fullcleared.com/news/bonfire-studios-is-closing-10-days-after-arkherons-launch/";
const GAMESBEAT_CLOSE = "https://gamesbeat.com/arkheron-dev-bonfire-studios-is-shutting-down/";
const GAMESBEAT_REVEAL = "https://gamesbeat.com/bonfire-studios-announces-debut-game-arkheron-after-8-years";
const WIKI = "https://en.wikipedia.org/wiki/Bonfire_Studios";
const FENWICK = "https://www.fenwick.com/insights/experience/fenwick-represents-bonfire-studios-in-series-b-funding-and-hybe-publishing-agreement";
const STEAM = "https://store.steampowered.com/app/3333850/Arkheron/";

const article: Article = {
  slug: "bonfire-studios-closes-arkheron",
  title: "Bonfire Studios Shut Down 10 Days After Arkheron Launched. Ten Years, One Shot.",
  dek: "Rob Pardo's studio spent a decade building one PvP game, launched it into Early Access on November 27, and announced it was closing on December 7. The game was good. Almost nobody knew it existed.",
  seoTitle: "Bonfire Studios Shuts Down 10 Days After Arkheron",
  seoDescription: "Rob Pardo's Bonfire spent a decade on one PvP game, Arkheron, then announced its closure 10 days after launch. What went wrong, and what the record said.",
  published: "2026-12-08",
  author: "xebosley",
  purpose: "studio-call",
  verdict: {
    label: "Not Surprised",
    text: "Arkheron was fun, but a studio burning its last money on a late, barely marketed launch in a crowded PvP market needed a miracle. Good reviews from 371 people isn't one.",
  },
  tags: ["Studio Closure", "Arkheron", "Bonfire Studios", "PvP", "Early Access"],
  gameSlugs: ["arkheron"],
  studioSlugs: ["bonfire-studios"],
  highlightIds: ["360ed345-0b03-443e-8c37-cd916473e60b"],
  heroGame: "arkheron",
  blocks: [
    {
      type: "p",
      text: `Bonfire Studios is closing. CEO Rob Pardo, the former Blizzard chief creative officer, [announced on December 7](${FAREWELL}) that Arkheron's Early Access launch "fell well short" of the players and revenue the studio needed, that Bonfire is out of funding, and that the servers go dark on December 31. Arkheron [entered Early Access on November 27](${FULLCLEARED}). That's 10 days from launch to lights out.`,
    },
    {
      type: "stats",
      items: [
        { value: "10 days", label: "From Early Access launch to the closure announcement", url: FULLCLEARED },
        { value: "Dec 31", label: "Servers shut down", url: FAREWELL },
        { value: "371", label: "Steam user reviews, 85% positive (Dec 8)", url: STEAM },
        { value: "70", label: "People on the team when Arkheron was revealed in 2025", url: WIKI },
      ],
    },
    { type: "game", slug: "arkheron", note: "Arkheron's page on GGMetric." },
    {
      type: "image",
      src: `${SS}fa2b6a2d0123e7a14d86690a23b4ca6b1de78d63/ss_fa2b6a2d0123e7a14d86690a23b4ca6b1de78d63.1920x1080.jpg`,
      alt: "Three of Arkheron's Eternals standing side by side in a torch-lit room",
      caption: "Arkheron's Eternals. Two more arrive in the final update on December 9. Image: Bonfire Studios, via Steam.",
    },
    {
      type: "callout",
      tone: "info",
      title: "Still want to play it?",
      text: `Every mode is free through December 31 with the Friend Pass on Steam, PS5 and Xbox Series X|S. Don't buy a paid edition that's still listed. Bonfire says it intends to [fully refund](${FAREWELL}) every purchase, including the Supporter Edition and DLC, and is still working out how with the platforms.`,
    },
    { type: "h2", text: "How It Fell Apart" },
    {
      type: "timeline",
      items: [
        { date: "2016", text: "Rob Pardo co-founds Bonfire Studios after leaving Blizzard, later raising $25 million from Andreessen Horowitz and Riot Games.", url: WIKI },
        { date: "2018", text: "Work on Arkheron begins.", url: WIKI },
        { date: "2025-01-15", text: "Arkheron is finally revealed, eight years into development.", url: GAMESBEAT_REVEAL },
        { date: "2025-01-15", text: "Bonfire closes a Series B led by Andreessen Horowitz and signs a publishing deal with HYBE.", url: FENWICK },
        { date: "End of October 2026", text: "Per Pardo, everyone at Bonfire knows the studio's future rides on the launch.", url: FAREWELL },
        { date: "2026-11-27", text: "Early Access launches on PC, PS5 and Xbox Series X|S.", url: FULLCLEARED },
        { date: "2026-12-07", text: "Pardo announces Bonfire is closing and refunds are coming.", url: GAMESBEAT_CLOSE },
        { date: "2026-12-09", text: "One final update: two new Eternals, all cosmetics free, mouse and keyboard on consoles.", url: FAREWELL },
        { date: "2026-12-31", text: "Servers shut down.", url: FAREWELL },
      ],
    },
    { type: "h2", text: "Why We Saw This Coming" },
    {
      type: "p",
      text: "Pardo was unusually honest about what went wrong, and most of it lines up with the red flags we score for Flop Risk. The money was running out before launch, so the game shipped before it was ready, and it shipped quietly.",
    },
    {
      type: "quote",
      text: "We're clearly much better at making games than we are at marketing them.",
      who: "Rob Pardo, Bonfire Studios CEO",
      url: FAREWELL,
    },
    {
      type: "checklist",
      title: "Red flags",
      items: [
        { text: "Long development with a late reveal", hit: true, note: "Work started in 2018. Nobody saw the game until January 2025." },
        { text: "Runway ran out before launch", hit: true, note: "Pardo says the team stretched the last of its funding to buy time." },
        { text: "Launched before it was ready", hit: true, note: "Pardo's words: it shipped before it was where the team wanted it." },
        { text: "Low awareness at launch", hit: true, note: "Players who loved it told the team they'd never heard of it." },
        { text: "Crowded PvP market", hit: true, note: "Our take: a new PvP game has to pull players off the ones they already play every night." },
        { text: "Bad reviews", hit: false, note: "85% positive on Steam. Players who found it liked it." },
        { text: "Inexperienced leadership", hit: false, note: "Pardo was lead designer on World of Warcraft. Talent was never the problem." },
      ],
    },
    {
      type: "image",
      src: `${SS}fd144c09c0b460d6f8c7c2f115817dd596242eb3/ss_fd144c09c0b460d6f8c7c2f115817dd596242eb3.1920x1080.jpg`,
      alt: "A top-down Arkheron team fight inside a glowing circular arena",
      caption: "Top-down action that plays more like a shooter, which Pardo called one of the team's big creative risks. Image: Bonfire Studios, via Steam.",
    },
    { type: "h2", text: "I Liked It. I Also Saw the Wall." },
    {
      type: "p",
      text: "I actually liked this one. I played a few hours chasing achievements, and it's fun. But the level felt lacking, and I could see it getting repetitive pretty quickly. That's the risk with any PvP game built around one space: once you've learned it, the only thing left to keep it fresh is the other players, and there weren't many of them.",
    },
    {
      type: "p",
      text: "Compare that to the games I've sunk real time into: 1,880 hours in Diablo II: Resurrected, 579 in ARC Raiders and 137 in Hunt: Showdown. Each one gives you a reason to run it back, whether that's a loot chase or a raid that plays out differently every time. Arkheron was fun. It didn't have enough reasons to keep coming back yet, and it ran out of time to build them.",
    },
    {
      type: "image",
      src: `${SS}ee02ed4c0ba558e08a61edde8dd33e91f8f3d601/ss_ee02ed4c0ba558e08a61edde8dd33e91f8f3d601.1920x1080.jpg`,
      alt: "An Arkheron fight in a sandstone chamber of the Tower ringed by lava",
      caption: "A room in the Tower. New areas were planned as the story unfolded. Image: Bonfire Studios, via Steam.",
    },
    {
      type: "factcheck",
      items: [
        { claim: "Bonfire closed because Arkheron was a bad game.", verdict: "false", note: "It sits at 85% positive on Steam. Pardo blames too few players and too little revenue, not the game.", url: STEAM },
        { claim: "Arkheron shut down 10 days after launch.", verdict: "mixed", note: "The closure was announced 10 days after Early Access began. The servers stay up until December 31.", url: FULLCLEARED },
        { claim: "Buyers are getting their money back.", verdict: "true", note: "Bonfire says it intends to fully refund every purchase. The how and when are still being worked out with the platforms.", url: FAREWELL },
        { claim: "Nobody knew Arkheron existed.", verdict: "mixed", note: "It had a 2025 reveal and press coverage, but Pardo says awareness at launch was far lower than the team hoped.", url: FAREWELL },
      ],
    },
    {
      type: "poll",
      id: "arkheron-shutdown-2026",
      question: "Had you heard of Arkheron before it announced its shutdown?",
      options: ["Played it", "Heard of it, never tried it", "First I'm hearing of it", "Downloading the Friend Pass now"],
    },
    { type: "studio", slug: "bonfire-studios" },
  ],
  sources: [
    { title: "Arkheron: A Farewell to the Arkheron Community", url: FAREWELL },
    { title: "FullCleared: Bonfire Studios is closing 10 days after Arkheron's launch", url: FULLCLEARED },
    { title: "GamesBeat: Arkheron dev Bonfire Studios is shutting down", url: GAMESBEAT_CLOSE },
    { title: "GamesBeat: Bonfire Studios announces debut game Arkheron after 8 years", url: GAMESBEAT_REVEAL },
    { title: "Wikipedia: Bonfire Studios", url: WIKI },
    { title: "Fenwick: Bonfire Studios Series B funding and HYBE publishing agreement", url: FENWICK },
    { title: "Steam: Arkheron", url: STEAM },
  ],
  facts: [
    {
      id: "early-access",
      type: "launch",
      game: "arkheron",
      date: "2026-11-27",
      headline: "Arkheron Enters Early Access",
      sources: [FULLCLEARED],
    },
    {
      id: "closure",
      type: "shutdown",
      game: "arkheron",
      date: "2026-12-07",
      headline:
        "Bonfire Studios Is Closing; Arkheron Servers Go Dark December 31",
      summary:
        "Ten days after Arkheron's Early Access launch, CEO Rob Pardo said the launch fell well short and the studio is out of funding.",
      sources: [FAREWELL, GAMESBEAT_CLOSE],
    },
  ],
};

export default article;
