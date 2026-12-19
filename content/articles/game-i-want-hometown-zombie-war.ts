import type { Article } from "@/lib/articles";

const article: Article = {
  slug: "game-i-want-hometown-zombie-war",
  title: "The Zombie Game I Want: Your Hometown, Real Players, and a Headcount That Decides Who Wins",
  dek: "An open world zombie survival game built on real maps, where you drop in near where you live, and every player who dies switches sides. When one side hits zero, the city resets.",
  seoTitle: "The Zombie Game I Want: Your Hometown, Real Players",
  seoDescription: "An open world zombie survival game on real maps of where you live, where every player who dies switches sides and the city resets when one side hits zero.",
  published: "2026-12-05",
  author: "xebosley",
  purpose: "concept",
  verdict: {
    label: "Build This and I'm In Day One",
    text: "Survival games end when you die. In this one, dying is when your second job starts.",
  },
  tags: ["Game Concept", "Zombies", "Survival", "Open World", "Multiplayer"],
  gameSlugs: [],
  studioSlugs: [],
  highlightIds: [],
  heroImage: "/articles/zombie-war/hero.svg",
  coverImage: "/articles/zombie-war/cover.jpg",
  blocks: [
    {
      type: "callout",
      tone: "info",
      title: "This Is a Concept",
      text: "Nobody is making this game. It's a design I want to see built. Steal it, studios. Just do it right.",
    },
    {
      type: "p",
      text: "I've been on the same gamertag for over 25 years, and zombie games all end the same way: you die, you respawn, nothing you did really mattered. Here's the one I actually want. A third person, open world zombie survival game built on the real world. You drop in near where you live. The streets, the stores and the landmarks are yours. The other survivors are real players, mixed with NPCs. Your job is simple: survive. Gather, build, find a compound, hold the line.",
    },
    { type: "h2", text: "The Pitch in 30 Seconds" },
    {
      type: "list",
      items: [
        "**Real world map.** Your region is built from real map data. You know the shortcuts because you drive them every day.",
        "**Real players and NPCs.** Survivors team up in compounds, the safe points of the map. Some of the people out there are players. Some aren't. You won't always know which.",
        "**Bitten isn't over.** A scarce drug holds the infection back. It buys you time, never a cure.",
        "**Dying switches your team.** Killed or turned, you come back as a zombie and hunt the people you were just playing with.",
        "**A live headcount.** Every region tracks active real human players vs. active real zombie players. NPCs fill the world on both sides but never count toward the win. Humans hit zero, zombies win. Zombies hit zero, humans win. Either way, the region resets and a new outbreak starts.",
        "**Two evolution trees.** Humans level up by surviving. Zombies evolve by eating, and they get weird.",
        "**Compounds and Hives.** Player-built safe zones for each side that can pop up anywhere, get upgraded, and get raided and burned to the ground.",
        "**Buy once.** Skins and battle passes, sure. Never pay to win.",
      ],
    },
    { type: "h2", text: "The Twist: Dying Doesn't Take You Out. It Switches Your Team." },
    {
      type: "p",
      text: "This is the part that makes it different. When a human player gets killed, or finally turns from a bite, they become a zombie. Now their job is to eat the humans. Every death moves the counter both ways: one less human, one more zombie. NPCs keep the world full on both sides, and an NPC survivor who gets bitten turns into an NPC zombie, but only real players count toward the end game. So even with 10 real survivors left against 100 real zombies, the city still feels alive and the game is still playable. Nobody is ever asked to pick a side. You start human, and the only way onto the zombie side is to die. That's what makes a region feel alive. Lose a firefight at the pharmacy and you've just made the horde stronger.",
    },
    {
      type: "image",
      src: "/articles/zombie-war/counter.svg",
      alt: "Diagram of the humans vs. zombies headcount, which counts real players only: killed humans join the zombies and feed the Hive, killed zombies cost Hive biomass to respawn, and a region resets when either side hits zero.",
      caption: "The headcount. The Hive's biomass is how zombie respawns can run out, so zombies can actually hit zero.",
    },
    {
      type: "p",
      text: "Zombies that get killed respawn weaker, but respawning isn't free. Every human the zombies eat adds biomass, and that biomass is stored inside the zombies' Hives. Every zombie respawn spends some, and so does every new NPC zombie the Hive spawns, so feeding the Hive grows the horde. Eating NPCs feeds it too, just a lot less than eating players. Humans don't win by killing every zombie once. They win by killing them faster than the horde can feed. Raid a Hive and you burn the biomass stored inside it. Starve the Hives, and the dead stay dead. That's how the zombie count can actually hit zero.",
    },
    { type: "h2", text: "Stay Active or Drop Off the Count" },
    {
      type: "p",
      text: "A headcount only works if it counts people who are actually playing. Otherwise 80 zombies who quit a month ago decide the war. So it works like DayZ's rule for buried stashes: you have to come back and dig it up and rebury it, or you lose it. Here, if you don't log in for 7 days, on either side, your spot in the count is forfeit. You don't lose your character. You just stop counting.",
    },
    {
      type: "timeline",
      items: [
        { date: "Start", text: "You have a 7 day window. Log in once and the clock resets." },
        { date: "1st forfeit", text: "Gone 7+ days, even a month. If the same game is still running when you come back, you're added back into the count with a fresh 7 days." },
        { date: "2nd forfeit", text: "Come back again and your window is cut in half: 3.5 days." },
        { date: "3rd forfeit", text: "Halved again: 1.75 days." },
        { date: "After that", text: "It keeps halving, with a 1 day minimum so it never hits zero." },
        { date: "New game", text: "When the region resets, everyone starts over at 7 days." },
      ],
    },
    {
      type: "callout",
      tone: "info",
      title: "Why It Works",
      text: "Taking a break is fine. Popping in once a week just to pad a side's numbers isn't. The more times you vanish during the same war, the less slack you get.",
    },
    { type: "h2", text: "Bitten Isn't Dead (Yet)" },
    {
      type: "p",
      text: "Bites are random. Any zombie hit has a chance to infect you, and your gear and skill tree lower that chance. Get bitten and you're still human, and you still count for the humans. But the clock is running. An inhibitor drug slows the infection down. It's scarce, it can be crafted, and every dose only buys you so long. There's no cure. That creates the best decisions in the game: do you burn your last doses to make it home, or spend your final hours on a suicide supply run so your compound survives without you?",
    },
    {
      type: "callout",
      tone: "hot",
      title: "The Rule That Makes It Work",
      text: "You always turn eventually. The drug doesn't save you. It decides **where** you are when it happens. Inside the walls is the worst place to turn.",
    },
    { type: "h2", text: "Compounds and Hives" },
    {
      type: "p",
      text: "Compounds are the humans' safe zones. Hives are the zombies' version. They work the same way for each side, and they can spring up anywhere on the map. Players pour resources into them to make them better: stronger defenses, better vendors, better supplies, more missions. A compound that's been built up for weeks feels completely different from one somebody threw together on day two.",
    },
    {
      type: "p",
      text: "Think of how Elite Dangerous runs its [background simulation](https://dpss.space/bgs), where factions shift between states like war, boom and famine based on what players do. Compounds and Hives should live the same way. A compound can be thriving, starving, under siege or fighting off an outbreak inside its walls, and what players do moves it from one state to the next. That's how you get real variety instead of a hundred copies of the same base.",
    },
    {
      type: "callout",
      tone: "warn",
      title: "Raids Are Real",
      text: "Compounds and Hives can be raided and destroyed. If you're logged off inside one, nobody can hurt you while it stands. But if it falls while you're gone, you wake up in a burning, destroyed safe zone that isn't safe anymore. Burning a Hive also burns the biomass stored inside, which is the humans' best weapon.",
    },
    { type: "h2", text: "Logging Off Is a Gamble" },
    {
      type: "list",
      items: [
        "**Log off inside a compound or Hive** and you're safe, as long as it's still standing when you come back.",
        "**Log off in the open world** and your character stays there. Another survivor who finds you can loot you. A zombie who finds you can eat you.",
        "**Makeshift structures** can go up anywhere, but every upgrade only lasts so long before it breaks down. That goes for both sides.",
      ],
    },
    { type: "h2", text: "Night Belongs to the Dead" },
    {
      type: "p",
      text: "A full day and night cycle, the way Dead Rising did it. In Dead Rising, [zombies were sluggish during the day and more aggressive, tougher and more numerous at night](https://handwiki.org/wiki/Software:Dead_Rising_%28video_game%29). Here, daytime is for supply runs and building. Night is when the horde comes out and zombie players hunt. Get caught outside the walls after dark and you'd better have a plan.",
    },
    { type: "h2", text: "Zombies Evolve, and They Get Weird" },
    {
      type: "p",
      text: "A fresh turn is a basic shambler. Eat and you evolve. I have 1,880 hours in Diablo II: Resurrected on console alone, plus thousands more on the original back in high school, so trust me: planning a build three respecs deep never gets old. Eating players is worth far more than eating NPCs, so the scariest zombies in a region are the ones that have been hunting real people. Four branches, three tiers each. You can mix two branches into a hybrid, so you'll run into things nobody has seen before. Get killed and you respawn, but you lose your top tier.",
    },
    {
      type: "image",
      src: "/articles/zombie-war/zombie-tree.svg",
      alt: "Zombie evolution tree with four branches: Brute (Bruiser, Juggernaut, Siege Breaker), Stalker (Runner, Leaper, Shade), Spreader (Spitter, Bloater, Plague Mother) and Hive (Screamer, Herald, Hive Mind).",
      caption: "Feed counts are starting points for balance, not final numbers.",
    },
    { type: "h2", text: "Humans Get a Tree Too" },
    {
      type: "p",
      text: "Humans level up by staying alive: surviving days, building, healing, scavenging and rescuing. The Medic line matters most, because the Chemist is the one who can brew inhibitor doses. A compound with a Virologist is a compound people will kill to join. You keep your tree until you turn. Then it's gone, and you start over on the other side.",
    },
    {
      type: "image",
      src: "/articles/zombie-war/human-tree.svg",
      alt: "Human evolution tree with five branches: Scavenger, Builder, Medic, Fighter and Leader, each with three tiers.",
    },
    { type: "h2", text: "Your City Is the Map" },
    {
      type: "image",
      src: "/articles/zombie-war/map.svg",
      alt: "Concept mockup of a region map: a drop-in point, a compound safe zone, loot spots like a hardware store and pharmacy, and red infection zones.",
      caption: "Concept mockup. You drop in near your city, never at your real address.",
    },
    {
      type: "p",
      text: "Each city or region runs its own outbreak with its own headcount, so Houston can fall while Dallas holds. NPC survivors and NPC zombies fill out the quiet areas, so a small town still feels like an outbreak even when few players are online. They make the world feel full. They just don't decide who wins. You drop into your region at a random spot near your city, never your actual address. Real world location games have to take privacy seriously or they're dead on arrival.",
    },
    { type: "h2", text: "Seasons, Caravans and the Rest" },
    {
      type: "list",
      items: [
        "**Seasons.** One outbreak is a season, and how long it runs depends on player counts. A busy city burns fast. A quiet one can grind on.",
        "**Winning pays.** When your side wins, you keep everything you have equipped and get extra skill points going into the next season.",
        "**Losing still counts.** The losing side starts over. That's the realism. But nobody leaves empty-handed: everyone's season score, like days survived, people rescued, humans eaten and Hives burned, turns into currency to spend on a head start next season, like a starter kit or a quicker first tier. It's earned only by playing and can never be bought with real money.",
        "**Caravans.** You can move between regions by caravan. Longer trips take more resources, or different ones, so heading across the country is a real expedition.",
        "**Player killing.** Allowed in certain zones. But when zombies are around, the game should push survivors to team up, not shoot each other in the back.",
        "**Voice chat.** Players will use Discord anyway, so talking is free. Proximity chat gets a twist: when a zombie talks, nearby humans only hear distorted grunts and screams. When a human talks, nearby zombies hear muffled pieces of a language they've forgotten.",
        "**Money.** Buy once. Skins and battle passes are fine. Nobody buys the bite drug, evolution, skill points or a win.",
      ],
    },
    { type: "h2", text: "Who Got Close" },
    {
      type: "list",
      items: [
        "**Left 4 Dead's Versus mode** proved playing the infected can be as much fun as surviving. Players took control of [special infected like Boomers, Hunters, Smokers and Tanks](https://www.giantbomb.com/games/3030-20690/) to hunt the survivors. It was round-based, though. Nobody switched sides by dying.",
        "**The Walking Dead: Our World** put zombies on a [real world map powered by Google Maps](https://variety.com/2018/tv/news/the-walking-dead-ar-interview-launch-1202871359). Then its servers [shut down in January 2023](https://giantfreakinrobot.com/?p=438344). Real maps alone weren't enough.",
        "**Microsoft Flight Simulator** showed you can build the whole planet from [Bing Maps data and Azure](https://www.axios.com/2020/08/19/microsoft-flight-simulators-lofty-aims). Even then, only about [400 cities got exact 1:1 replicas](https://techcrunch.com/2020/08/17/meet-the-startup-that-helped-microsoft-build-the-world-of-flight-simulator). The rest was generated.",
        "**ARC Raiders** is the closest thing I've been playing lately, and I'm 579 hours in. It's [PvPvE: AI machines and other players chasing the same loot](https://insider-gaming.com/is-arc-raiders-pvp-explained/), and when two strangers spot each other it turns into [a kind of prisoner's dilemma](https://kotaku.com/arc-raiders-review-extraction-loot-shooter-embark-2000642198). That tension, with NPCs keeping the world busy, is exactly what this game needs. ARC Raiders resets every raid, though. Nothing you do changes the war.",
        "**Call of Duty DMZ** is still one of my all-time favorites for the same reason: AI everywhere, and somewhere out there, a real squad. Imagine that squad being the guys who died on your side last night.",
        "**Dune: Awakening** shows the decay problem from the other side. Its bases stay [shielded as long as they're powered](https://www.pcgamer.com/games/mmo/dune-awakening-base-decay), but players have to [log in about every two weeks to refill power and pay taxes](https://mein-mmo.de/en/dune-awakening-entwickler-gehen-kritikpunkt-an-basis-tool,1536972), and that's been its biggest complaint. I put 92 hours into Conan Exiles, where [base pieces decay if you haven't been around for one to two weeks on official servers](https://inkl.com/news/here-s-what-happens-to-your-base-in-dune-awakening-if-you-take-a-long-break-from-arrakis), so I know the feeling. That's why makeshift builds here are supposed to be temporary and real compounds are a group effort.",
        "**DayZ and State of Decay 2** nailed survival tension and base building. I have 105 hours in DayZ and 45 in State of Decay 2, and neither one ever made dying the start of something new.",
      ],
    },
    { type: "h2", text: "What Would Make or Break It" },
    {
      type: "checklist",
      title: "The Hard Problems, and How I'd Solve Them",
      items: [
        {
          text: "Snowballing: once zombies lead, it's over",
          hit: true,
          note: "Last Stand mode: when humans drop under 15%, survivors get buffs, zombie respawns cost more biomass, and it becomes the most-watched fight in the game.",
        },
        {
          text: "New players joining a fallen city",
          hit: true,
          note: "New players always start human. Nobody gets asked to switch sides. During a Last Stand, a few reinforcement slots drop newcomers in at the last compounds, and NPC survivors keep the fight from feeling empty."
        },
        {
          text: "Turned players rage-quitting",
          hit: true,
          note: "The zombie side has to be fun on its own. Left 4 Dead proved it can be. Evolution and the hunt are the hook.",
        },
        {
          text: "Building the real world costs a fortune",
          hit: true,
          note: "Do it the Flight Simulator way: real streets, landmarks and store locations from map data, with generated interiors. Nobody needs your exact Walgreens aisle.",
        },
        {
          text: "Privacy and safety",
          hit: true,
          note: "Never drop at a real address, never show a player's real location, and never send anyone outside. This is a game on a map, not AR.",
        },
        {
          text: "Pay to win",
          hit: false,
          note: "Buy once, cosmetics only. Survival stuff can never be bought.",
        },
        {
          text: "Real stakes",
          hit: false,
          note: "This is the part that works. The headcount gives every death a meaning that most survival games never have.",
        },
      ],
    },
    {
      type: "p",
      text: "Honestly, this lives or dies on balance and server population, not the idea. The idea is the easy part. If a studio with real funding and a real live-service team picked this up, I'd be there for launch. If a five-person indie tries to build the whole planet on day one, check out [my PUBG creator write-up](/articles/pubg-creator-studio-bankrupt) for how that ends.",
    },
    {
      type: "poll",
      id: "zombie-war-name",
      question: "What should this game be called?",
      options: ["Headcount", "Patient Zero: Hometown", "Last Census", "Ground Zero"],
    },
    {
      type: "poll",
      id: "zombie-war-play",
      question: "Would you play this?",
      options: ["Day one", "Only if the zombie side is fun", "Only with friends in a compound", "Not for me"],
    },
  ],
  sources: [
    { title: "Giant Bomb: Left 4 Dead", url: "https://www.giantbomb.com/games/3030-20690/" },
    { title: "Variety: The Walking Dead: Our World launch", url: "https://variety.com/2018/tv/news/the-walking-dead-ar-interview-launch-1202871359" },
    { title: "Giant Freakin Robot: The Walking Dead: Our World shutting down", url: "https://giantfreakinrobot.com/?p=438344" },
    { title: "Axios: Microsoft Flight Simulator's lofty aims", url: "https://www.axios.com/2020/08/19/microsoft-flight-simulators-lofty-aims" },
    { title: "TechCrunch: The startup that helped build Flight Simulator's world", url: "https://techcrunch.com/2020/08/17/meet-the-startup-that-helped-microsoft-build-the-world-of-flight-simulator" },
    { title: "DPSS: Elite Dangerous BGS guide", url: "https://dpss.space/bgs" },
    { title: "Insider Gaming: Is ARC Raiders PvP?", url: "https://insider-gaming.com/is-arc-raiders-pvp-explained/" },
    { title: "Kotaku: ARC Raiders review", url: "https://kotaku.com/arc-raiders-review-extraction-loot-shooter-embark-2000642198" },
    { title: "PC Gamer: Dune: Awakening base decay", url: "https://www.pcgamer.com/games/mmo/dune-awakening-base-decay" },
    { title: "Mein-MMO: Dune: Awakening base power criticism", url: "https://mein-mmo.de/en/dune-awakening-entwickler-gehen-kritikpunkt-an-basis-tool,1536972" },
    { title: "HandWiki: Dead Rising", url: "https://handwiki.org/wiki/Software:Dead_Rising_(video_game)" },
  ],
};

export default article;
