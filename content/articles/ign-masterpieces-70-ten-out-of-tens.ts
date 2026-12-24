import type { Article } from "@/lib/articles";

const PLAYLIST =
  "https://www.ign.com/playlist/igneditorial/lists/masterpieces";
const SCALE =
  "https://www.ign.com/articles/announcement-igns-review-scale-just-got-simpler";
const SCALE_SLIDE =
  "https://www.ign.com/gallery/156602/ign-games-review-scale";
const WORTHY =
  "https://www.ign.com/articles/1010-scores-what-makes-a-game-worthy-to-you";
const BG3_SHOT =
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1086940/ss_cf936d31061b58e98e0c646aee00e6030c410cda.1920x1080.jpg";
const ELDEN_SHOT =
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1245620/ss_943bf6fe62352757d9070c1d33e50b92fe8539f1.1920x1080.jpg";

const article: Article = {
  slug: "ign-masterpieces-70-ten-out-of-tens",
  title: "IGN Has 70 Masterpieces. GTA 6 Is One. So Is Checkered Flag on Lynx.",
  dek: "IGN's Masterpieces playlist is every game a reviewer scored 10/10: 70 titles, 2.6k hours of HowLongToBeat. It's less a hall of fame than a museum that never threw anything out.",
  seoTitle: "IGN's 70 Masterpieces: Every 10/10, Checked",
  seoDescription:
    "IGN's Masterpieces playlist lists 70 games scored 10/10. GTA 6 leads a club that also includes Pokémon colors, remasters and a Lynx racer.",
  published: "2026-12-17",
  author: "xebosley",
  purpose: "reaction",
  verdict: {
    label: "A Club, Not a Measurement",
    text: "A 10 at IGN means 'masterpiece,' not perfect. Once you see GTA 6, five Pokémon versions and Checkered Flag on the same list, you stop treating the number like a ruler and start treating it like a membership card.",
  },
  tags: [
    "IGN",
    "Masterpieces",
    "Reviews",
    "GTA 6",
    "Elden Ring",
    "Reaction",
    "10/10",
  ],
  gameSlugs: ["elden-ring"],
  studioSlugs: [],
  highlightIds: [],
  heroImage: "/articles/ign-masterpieces-70-ten-out-of-tens/hero-shelf.jpg",
  coverImage: "/articles/ign-masterpieces-70-ten-out-of-tens/cover-shelf.jpg",
  blocks: [
    {
      type: "p",
      text: `IGN just waved around its [Masterpieces playlist](${PLAYLIST}): every game various reviewers have scored 10/10 over the years. Seventy games. About 2,600 hours if you believe HowLongToBeat. GTA 6 sits at the top. Checkered Flag for the Atari Lynx is still on the sheet. That sentence should be enough.`,
    },
    {
      type: "stats",
      items: [
        { value: "70", label: "Games on IGN's Masterpieces playlist", url: PLAYLIST },
        { value: "2.6k hrs", label: "HowLongToBeat total for the list", url: PLAYLIST },
        { value: "10 ≠ perfect", label: "IGN's own label is Masterpiece, not flawless", url: WORTHY },
        { value: "3", label: "Grand Theft Autos with a 10: IV, V and VI", url: PLAYLIST },
      ],
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "An IGN 10 means the game is perfect",
          verdict: "false",
          note: "IGN says a Masterpiece is its highest recommendation and may not be flawless. The point is influence and that 'hard to imagine better' feeling, not a bug-free certificate.",
          url: WORTHY,
        },
        {
          claim: "The playlist is only modern AAA",
          verdict: "false",
          note: "It runs from Ocarina of Time and Game Boy Pokémon to GTA 6, Valheim's late 10, and a Lynx racer. Remasters and a Dead Cells DLC pack are in there too.",
          url: PLAYLIST,
        },
        {
          claim: "GTA 6 being on the list is the surprise",
          verdict: "false",
          note: "After a 99 Metacritic and Game Awards GOTY, the 10 was the expected stamp. The surprise is what else still shares the room.",
          url: PLAYLIST,
        },
      ],
    },
    { type: "h2", text: "What a 10 Actually Means at IGN" },
    {
      type: "p",
      text: `IGN will tell you straight: a 10 is a [Masterpiece](${SCALE_SLIDE}), not a claim that the game has zero flaws. Their scale talk says these are classics in the making that should shape design for years. Fine. That definition is looser than the internet hears when someone tweets "10/10."`,
    },
    {
      type: "quote",
      text: "There's no such thing as a truly perfect game.",
      who: "IGN, on the Masterpiece score",
      url: SCALE_SLIDE,
    },
    {
      type: "p",
      text: `Once you accept that, the playlist stops being a leaderboard and starts being a scrapbook. Different reviewers, different decades, different moods. One person's masterpiece is another person's "I can't believe Overwatch is still on here."`,
    },
    {
      type: "image",
      src: BG3_SHOT,
      alt: "A party of adventurers in Baldur's Gate 3",
      caption: "Baldur's Gate III is on the Masterpieces list too — without needing to be the share-card mascot. Image: Larian Studios, via Steam.",
    },
    { type: "h2", text: "The Museum That Never Declutters" },
    {
      type: "p",
      text: `Franchise stacking is the funniest part. Three GTA mains with 10s. A pile of Zeldas. Pokémon Red, Blue, Yellow, Gold and Silver all counted separately. The Last of Us, The Last of Us Remastered and The Last of Us Part II. Elden Ring and Shadow of the Erdtree. God of War and Ragnarök. Forza Horizon 5 and 6.`,
    },
    {
      type: "p",
      text: `Then the "is this its own masterpiece?" shelf: Metroid Prime Remastered, Resident Evil 4 (the remake), Dead Cells: Return to Castlevania, Disco Elysium: The Final Cut. I get scoring a remake that rewires the game. I also get why a casual reader sees padding.`,
    },
    {
      type: "callout",
      tone: "hot",
      title: "Same List Energy",
      text: "Grand Theft Auto VI and Checkered Flag on Atari Lynx. Baldur's Gate III and Magical Tetris Challenge. Hades II and Infinity Blade II. If your hall of fame needs a platform filter to make sense, it's a archive, not a Mount Rushmore.",
    },
    {
      type: "image",
      src: ELDEN_SHOT,
      alt: "A rider on horseback in Elden Ring's open world at dusk",
      caption: "Elden Ring and its expansion both have IGN 10s. Image: FromSoftware / Bandai Namco, via Steam.",
    },
    { type: "h2", text: "Late 10s and Living Games" },
    {
      type: "p",
      text: `Stardew Valley and Valheim getting Masterpiece labels years into updates is the modern version of the club. The review isn't always "day-one perfect." Sometimes it's "this thing became undeniable." That's more honest than pretending every 10 arrived on launch night with a press kit bow on it.`,
    },
    {
      type: "p",
      text: `I've got 313 hours in Elden Ring. It belongs on any serious list. That doesn't mean I need five Pokémon color variants to complete the set. Abundance isn't the same as standards.`,
    },
    {
      type: "checklist",
      title: "What the Playlist Quietly Admits",
      items: [
        {
          text: "Treating 10 as a universal perfection score",
          hit: true,
          note: "IGN already says Masterpiece ≠ flawless.",
        },
        {
          text: "Counting remasters, DLC packs and color variants as separate masterpieces",
          hit: true,
          note: "It inflates the club without explaining the rules to readers.",
        },
        {
          text: "Keeping ancient and modern 10s in one feed",
          hit: false,
          note: "As history, it's useful. As a 'best games' argument, it's chaos.",
        },
        {
          text: "Putting GTA 6 on the list in 2026",
          hit: false,
          note: "That one was always walking in the door.",
        },
      ],
    },
    { type: "h2", text: "The Full Club (Author Rank)" },
    {
      type: "p",
      text: `Order below matches IGN's playlist as of the current Masterpieces page. No platform tags on most cards, so titles are as listed.`,
    },
    {
      type: "list",
      items: [
        "Grand Theft Auto VI",
        "Fire Emblem: Fortune's Weave",
        "Valheim",
        "Onimusha: Way of the Sword",
        "Mina the Hollower",
        "Forza Horizon 6",
        "Mixtape",
        "Hades II",
        "Donkey Kong Bananza",
        "Elden Ring: Shadow of the Erdtree",
        "Stardew Valley",
        "Asgard's Wrath 2",
        "Baldur's Gate III",
        "The Legend of Zelda: Tears of the Kingdom",
        "Resident Evil 4",
        "Dead Cells: Return to Castlevania",
        "Metroid Prime: Remastered",
        "Dwarf Fortress",
        "Pentiment",
        "God of War: Ragnarök",
        "Elden Ring",
        "Forza Horizon 5",
        "Deathloop",
        "Disco Elysium: The Final Cut",
        "Spelunky 2",
        "Crusader Kings III",
        "Microsoft Flight Simulator",
        "The Last of Us Part II",
        "Persona 5 Royal",
        "Half-Life: Alyx",
        "Red Dead Redemption 2",
        "Undertale",
        "God of War",
        "Celeste",
        "Super Mario Odyssey",
        "The Legend of Zelda: Breath of the Wild",
        "Overwatch",
        "Inside",
        "The Witness",
        "Metal Gear Solid V: The Phantom Pain",
        "The Last of Us Remastered",
        "Grand Theft Auto V",
        "The Last of Us",
        "Infinity Blade II",
        "The Legend of Zelda: Skyward Sword",
        "Uncharted 3: Drake's Deception",
        "Chrono Trigger",
        "Pac-Man Championship Edition DX",
        "Red Dead Redemption: Undead Nightmare",
        "Super Mario Galaxy 2",
        "Metal Gear Solid 4: Guns of the Patriots",
        "Grand Theft Auto IV",
        "Dragon Quest III",
        "The Legend of Zelda: Oracle of Ages",
        "The Legend of Zelda: Oracle of Seasons",
        "Pokémon Gold Version",
        "Pokémon Silver Version",
        "Metal Gear Solid (GBC)",
        "Magical Tetris Challenge",
        "SNK vs. Capcom: Match of the Millennium",
        "Sonic The Hedgehog: Pocket Adventure",
        "Pokémon Yellow: Special Pikachu Edition",
        "Mario Golf (GBC)",
        "Soulcalibur",
        "The Legend of Zelda: Link's Awakening DX",
        "Super Mario Bros. Deluxe",
        "Checkered Flag (Lynx)",
        "Pokémon Red Version",
        "Pokémon Blue Version",
        "The Legend of Zelda: Ocarina of Time",
      ],
    },
    { type: "h2", text: "Our Take" },
    {
      type: "p",
      text: `Use the playlist as a scavenger hunt, not scripture. Log which ones you finished. Argue about Overwatch. Laugh that GTA 6 and a Lynx cart share a label. A 10 from IGN is still a big deal for the person who wrote that review. Seventy of them in one feed is what happens when a magazine never empties the trophy case.`,
    },
    {
      type: "poll",
      id: "ign-masterpieces-finished-2026",
      question: "How many IGN Masterpieces have you actually finished?",
      options: ["Under 10", "10–25", "26–40", "41+", "I'm not counting Pokémon colors separately"],
    },
  ],
  sources: [
    { title: "IGN — Masterpieces playlist", url: PLAYLIST },
    { title: "IGN — 10/10 scores: what makes a game worthy", url: WORTHY },
    { title: "IGN — Games review scale (Masterpiece definition)", url: SCALE_SLIDE },
    { title: "IGN — Review scale announcement", url: SCALE },
    {
      title: "GGMetric — GTA VI 99 Metacritic and angry players",
      url: "https://ggmetric.com/articles/gta-vi-99-metacritic-angry-players",
    },
  ],
};

export default article;
