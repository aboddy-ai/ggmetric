import type { Article } from "@/lib/articles";

const PCG_GOTY =
  "https://www.pcgamer.com/games/puzzle/big-walks-jake-strasser-on-the-making-of-pc-gamers-2026-goty/";
const PCG_SPEECH =
  "https://www.pcgamer.com/games/puzzle/big-walk-developer-sounds-off-at-the-game-awards-free-palestine-cancel-your-game-pass-subscription-boycott-xbox-games/";
const STEAM_BW = "https://store.steampowered.com/app/1478500/Big_Walk/";
const OUR_BOYCOTT = "/articles/house-house-xbox-boycott-drama-check";
const OUR_TGA = "/articles/game-awards-2026-our-calls-and-reveals";
const SHOT_A =
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1478500/d593dcfbd88003db7081fab145543d9de18e7bc3/ss_d593dcfbd88003db7081fab145543d9de18e7bc3.1920x1080.jpg";
const SHOT_B =
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1478500/e0a0fcef59f6debeb39fc69ee52d0f20e3f0a659/ss_e0a0fcef59f6debeb39fc69ee52d0f20e3f0a659.1920x1080.jpg";

const article: Article = {
  slug: "pc-gamer-goty-big-walk-xbox-irony",
  title: "PC Gamer's GOTY Boycotts Xbox and Still Ships on Windows. Perfect.",
  dek: "Big Walk is PC Gamer's 2026 Game of the Year. GTA 6 already took the real trophy. The honest PC pick was modded GTA whenever Rockstar bothers to put it on PC. Instead we got the ironic timeline.",
  seoTitle: "PC Gamer GOTY: Big Walk's Xbox Boycott Irony",
  seoDescription:
    "PC Gamer named Big Walk its 2026 GOTY after the Xbox boycott speech. GTA 6 took the real award. The PC joke write-in was modded GTA.",
  published: "2026-12-16",
  author: "xebosley",
  purpose: "reaction",
  verdict: {
    label: "Ironic Timeline Unlocked",
    text: "Boycott Xbox, keep Windows, win PC Gamer GOTY because GTA already cleaned out the main trophy case. The only fairer PC pick was GTA 6 with 200 mods and a config folder named 'final_final2.'",
  },
  tags: [
    "Big Walk",
    "PC Gamer",
    "GOTY",
    "House House",
    "Xbox",
    "GTA 6",
    "Reaction",
  ],
  gameSlugs: ["big-walk"],
  studioSlugs: ["house-house"],
  highlightIds: [],
  heroGame: "big-walk",
  blocks: [
    {
      type: "p",
      text: `I didn't even know [PC Gamer still handed out its own Game of the Year](${PCG_GOTY}) until Big Walk won it. Then the timeline clicked into place like a bad patch note.`,
    },
    {
      type: "stats",
      items: [
        {
          value: "GOTY",
          label: "PC Gamer's 2026 pick: Big Walk",
          url: PCG_GOTY,
        },
        {
          value: "Xbox",
          label: "The platform House House told you to boycott",
          url: PCG_SPEECH,
        },
        {
          value: "PC",
          label: "Still for sale on Steam for Windows",
          url: STEAM_BW,
        },
        {
          value: "GTA 6",
          label: "Already took The Game Awards' actual GOTY",
          url: OUR_TGA,
        },
      ],
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "House House is boycotting Microsoft on PC too",
          verdict: "false",
          note: "The call was cancel Game Pass and boycott Xbox games. Big Walk still sells on Steam for Windows. We already walked through that in our boycott check.",
          url: OUR_BOYCOTT,
        },
        {
          claim: "PC Gamer inventing a separate GOTY is new",
          verdict: "false",
          note: "They do this every year. I just forgot outlets still run parallel trophy ceremonies after Geoff already emptied the room.",
          url: PCG_GOTY,
        },
        {
          claim: "Modded GTA 6 on PC was eligible",
          verdict: "unproven",
          note: "GTA 6 PC still isn't out. That didn't stop half the internet from mentally installing NaturalVision and a traffic overhaul the night console reviews dropped.",
          url: OUR_TGA,
        },
      ],
    },
    { type: "h2", text: "The Xbox Boycott, PC Edition" },
    {
      type: "p",
      text: `At The Game Awards, Jake Strasser told the room to cancel Game Pass and boycott Xbox games ([PC Gamer](${PCG_SPEECH})). A week later, the same outlet crowns Big Walk its [2026 GOTY](${PCG_GOTY}) and runs a long interview about endings, nubbins and Australian LiDAR scans. When they texted him about fallout from the speech, he said "nah." Of course he did. The boycott never touched the storefront that actually pays the bills.`,
    },
    {
      type: "quote",
      text: "nah",
      who: "Jake Strasser, on post-speech fallout, to PC Gamer",
      url: PCG_GOTY,
    },
    {
      type: "p",
      text: `We already [checked the boycott math](${OUR_BOYCOTT}): no Xbox launch to give up, Goose Game pulled from Xbox, both games still on Windows via Steam. PC Gamer putting a gold sticker on that exact arrangement is peak 2026. Microsoft's console is the villain. Microsoft's operating system is the parade float.`,
    },
    {
      type: "image",
      src: SHOT_A,
      alt: "Big Walk characters exploring a coastal landscape together",
      caption: "PC Gamer's Game of the Year, available on the Microsoft OS it did not boycott. Image: House House / Panic, via Steam.",
    },
    { type: "h2", text: "GTA Already Took the Real One" },
    {
      type: "p",
      text: `Grand Theft Auto VI won [Game of the Year at The Game Awards](${OUR_TGA}). Seven awards. The room was never going to hand the main belt to a 12-player pointing simulator, no matter how good the ending is. So the secondary trophies get creative. PC Gamer needed a PC story that wasn't "Rockstar again," and Big Walk was sitting right there: indie, co-op, quotable speech, already sold a million copies without Xbox.`,
    },
    {
      type: "callout",
      tone: "hot",
      title: "The Write-In PC Gamer Should've Run",
      text: "Grand Theft Auto VI (PC), Ultimate Chaos Edition: 47 Nexus mods, three reshades fighting each other, a 'realistic food' pack nobody asked for, and a readme that says disable WeaponDamage.asi or the game softlocks outside the barber. That is the PC hobby. That is the culture. That should've been the joke winner while we wait for Rockstar to announce the port.",
    },
    {
      type: "checklist",
      title: "Why This Timeline Is Cursed",
      items: [
        {
          text: "Boycott Microsoft's box, keep Microsoft's OS",
          hit: true,
          note: "Xbox out, Steam Windows in. The line was always the storefront, not the company.",
        },
        {
          text: "Real GOTY already claimed by GTA 6",
          hit: true,
          note: "PC Gamer is awarding the leftover narrative, not the year's actual gravity well.",
        },
        {
          text: "Honest PC crown goes to unreleased modded GTA",
          hit: true,
          note: "PC GTA isn't out. The community already drafted the load order in group chats.",
        },
        {
          text: "Big Walk being a good co-op game",
          hit: false,
          note: "It can be great and still be the funniest possible GOTY recipient this week.",
        },
      ],
    },
    {
      type: "image",
      src: SHOT_B,
      alt: "Players navigating Big Walk's island with improvised communication",
      caption: "A game about inventing your own language with friends, winning an award in a year that already spoke fluent GTA. Image: House House / Panic, via Steam.",
    },
    { type: "h2", text: "Our Take" },
    {
      type: "p",
      text: `I'm not mad Big Walk got a magazine trophy. I'm laughing at the seating chart. Boycott Xbox on Sunday, Windows GOTY profile on Wednesday, and the actual game of the year is still the one that made Metacritic look like a hostage note. If PC Gamer wanted a pure PC bit, they should've engraved the plaque for modded GTA 6 and left a blank year until Rockstar ships the installer.`,
    },
    {
      type: "poll",
      id: "pc-gamer-goty-big-walk-2026",
      question: "Who should PC Gamer have crowned?",
      options: [
        "Big Walk (what they did)",
        "Modded GTA 6 on PC (write-in)",
        "Literally anyone on Xbox, for the bit",
        "No second GOTY. Geoff already called it.",
      ],
    },
  ],
  sources: [
    {
      title: "PC Gamer — Big Walk's Jake Strasser on PC Gamer's 2026 GOTY",
      url: PCG_GOTY,
    },
    {
      title: "PC Gamer — Big Walk developer Game Awards speech coverage",
      url: PCG_SPEECH,
    },
    {
      title: "Steam — Big Walk",
      url: STEAM_BW,
    },
    {
      title: "GGMetric — House House Xbox boycott drama check",
      url: "https://ggmetric.com/articles/house-house-xbox-boycott-drama-check",
    },
    {
      title: "GGMetric — Game Awards 2026 our calls and reveals",
      url: "https://ggmetric.com/articles/game-awards-2026-our-calls-and-reveals",
    },
  ],
  facts: [
    {
      id: "pc-gamer-goty-2026",
      type: "review",
      game: "big-walk",
      date: "2026-12-16",
      headline: "PC Gamer Names Big Walk Its 2026 Game of the Year",
      summary:
        "PC Gamer awarded Big Walk its 2026 Game of the Year and published a Jake Strasser interview the same day.",
      sources: [PCG_GOTY],
    },
  ],
};

export default article;
