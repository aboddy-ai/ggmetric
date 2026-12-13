import type { Article } from "@/lib/articles";

const SS = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3230960/";
const VOID = "https://news.game2wins.com/news/former-bioware-devs-say-studios-closure-and-cancellation-of-mass-effect-5-was-sad-but-creates-a-void-for-their-game";
const VGC = "https://www.videogameschronicle.com/news/ea-is-closing-bioware-and-cancelling-the-next-mass-effect/";
const HUDSON = "https://www.gamesradar.com/games/mass-effect/former-mass-effect-and-star-wars-kotor-boss-calls-bioware-closure-sad-says-the-studios-legacy-will-live-on-through-those-who-were-part-of-it/";
const COCKS = "https://www.gamesradar.com/games/rpg/mass-effect-hasnt-been-great-in-a-long-time-but-d-and-d-in-space-rpg-exodus-can-fill-the-gap-according-to-hasbros-ceo/";
const OUTLOOK = "https://respawn.outlookindia.com/gaming/gaming-originals/ea-cancelled-mass-effect-hasbro-owlcat-still-want-its-audience";
const FPSREVIEW = "https://www.thefpsreview.com/2026/07/23/exodus-sci-rpg-from-ex-mass-effect-devs-survives-the-chopping-block-as-hasbro-cancels-multiple-projects/";
const DELAY = "https://www.engadget.com/gaming/exodus-is-delayed-to-early-2027-032610665.html";
const DATED = "https://www.gematsu.com/2026/08/exodus-launches-april-7-2027";
const OHLEN_OUT = "https://www.pcgamer.com/games/rpg/less-than-a-week-after-dropping-a-big-new-trailer-at-the-game-awards-exodus-studio-head-james-ohlen-has-stepped-down-because-he-felt-his-work-on-the-game-was-complete/";
const OHLEN_WHY = "https://www.pcgamer.com/games/rpg/it-nearly-killed-me-why-studio-head-james-ohlen-left-sci-fi-rpg-exodus-mid-development-and-why-ea-crushing-his-star-wars-the-old-republic-reboot-was-the-beginning-of-the-end-at-bioware/";
const OHLEN_OK = "https://www.pcgamesn.com/exodus/studio-head-departure-statement";
const HUNGER = "https://www.gamesradar.com/games/rpg/former-mass-effect-devs-know-theres-a-hunger-for-big-rpgs-so-theres-an-unbelievable-amount-of-pressure-when-making-their-upcoming-sci-fi-romp-exodus";
const OSIRIS = "https://www.gamesradar.com/games/rpg/mass-effect-inspired-sci-fi-rpg-the-expanse-osiris-reborn-gets-a-spring-2027-release-window-and-it-has-a-closed-beta-coming-next-month/";
const HANDS_ON = "https://mobilesyrup.com/2026/09/04/hands-on-demo-of-exodus-awes-delights-with-lofty-ambition/";
const STEAM = "https://store.steampowered.com/app/3230960/EXODUS/";
const DEMO = "https://store.steampowered.com/app/5008520/EXODUS_Demo/";

const article: Article = {
  slug: "exodus-mass-effect-void-bioware-gone",
  title: "With BioWare Gone, Can Exodus Fill the Mass Effect Void?",
  dek: "EA closed BioWare and cancelled the next Mass Effect in October. Now the ex-BioWare team making Exodus says out loud what everyone was thinking: there's a hole in the market, and their game is shaped exactly like it.",
  seoTitle: "Can Exodus Fill the Mass Effect Void After BioWare?",
  seoDescription: "With BioWare closed and Mass Effect cancelled, ex-BioWare devs say Exodus is built for the hole left behind. Our Flop Risk call and the record.",
  published: "2026-12-12",
  author: "xebosley",
  purpose: "reaction",
  verdict: {
    label: "Not Surprised",
    text: "Of course they said it. Exodus is the closest thing left to a new Mass Effect, and a demo is already out. But an empty lane doesn't win the race for you: a first game from a young studio whose founding head already left still has to be good on April 7.",
  },
  tags: ["Exodus", "Archetype Entertainment", "BioWare", "Mass Effect", "Sci-Fi RPG"],
  gameSlugs: ["exodus"],
  studioSlugs: ["archetype-entertainment", "bioware"],
  highlightIds: [],
  heroGame: "exodus",
  blocks: [
    {
      type: "p",
      text: `On October 21, EA [closed BioWare and ended work on the next Mass Effect](${VGC}). Seven weeks later, the team making Exodus, a lot of them ex-BioWare, said the closure was sad for them personally, but that there is "a void to fill" now ([Game2Wins](${VOID})). Translation: Mass Effect fans have nowhere to go, and Exodus would like a word.`,
    },
    {
      type: "callout",
      tone: "info",
      title: "We got this one wrong first",
      text: "Our news feed first filed this story as Archetype Entertainment closing. It isn't. Archetype is open, Exodus is dated, and the closure in the story is BioWare's. We've merged that highlight into BioWare's closure and logged it in our [Corrections Log](/methodology#corrections).",
    },
    {
      type: "stats",
      items: [
        { value: "Apr 7, 2027", label: "Exodus release date (PS5, Xbox Series X|S, PC)", url: DATED },
        { value: "Dec 10", label: "The Exodus demo went live on Steam", url: DEMO },
        { value: "Oct 21", label: "EA closed BioWare and cancelled the next Mass Effect", url: VGC },
        { value: "32", label: "Our Flop Risk for Exodus (Solid)", url: "/games/exodus" },
      ],
    },
    { type: "game", slug: "exodus", note: "Solid (Flop Risk 32). Out April 7, 2027. Demo on Steam now." },
    {
      type: "image",
      src: `${SS}e931ee1f3e55d7d6968e164c8ebe2a77119d3517/ss_e931ee1f3e55d7d6968e164c8ebe2a77119d3517.1920x1080.jpg`,
      alt: "Three Exodus crew members in worn spacesuits look out from a cockpit",
      caption: "A crew you pick and keep, the part of Mass Effect people miss most. Image: Archetype Entertainment, via Steam.",
    },
    { type: "h2", text: "The Lane Really Is Wide Open" },
    {
      type: "p",
      text: `This isn't a new pitch. In May, Hasbro CEO Chris Cocks told GamesRadar+ that Mass Effect hasn't been great in a long time and that Exodus, "D&D in space" from former BioWare people, can fill that gap ([GamesRadar+](${COCKS})). That was five months before BioWare closed. The people making it have said the quiet part too: narrative director Drew Karpyshyn, who wrote on the first two Mass Effect games, told GamesRadar+ in February that the team knows players are hungry for big RPGs and feels the pressure ([GamesRadar+](${HUNGER})).`,
    },
    {
      type: "p",
      text: `Not everyone from that era is talking business. Casey Hudson, who directed the original Mass Effect trilogy and is now on Star Wars: Fate of the Old Republic, called the closure sad and said BioWare's legacy lives on through the people who made it ([GamesRadar+](${HUDSON})). Exodus is the most direct version of that: ex-BioWare people shipping a crew-and-choices space RPG.`,
    },
    {
      type: "quote",
      text: "Time will tell if it's a good financial bet.",
      who: "Hasbro CEO Chris Cocks, on Exodus",
      url: OUTLOOK,
    },
    { type: "h2", text: "How Exodus Got Here" },
    {
      type: "timeline",
      items: [
        { date: "Dec 2023", text: "Exodus is revealed at The Game Awards.", url: DELAY },
        { date: "2025-12-11", text: "At The Game Awards 2025, Exodus slips from 2026 to early 2027.", url: DELAY },
        { date: "Dec 2025", text: "Studio head James Ohlen steps down. Hasbro says he felt his work on the game was complete.", url: OHLEN_OUT },
        { date: "May 2026", text: "Ohlen says running the studio and leading Exodus creatively at once burned him out.", url: OHLEN_WHY },
        { date: "May 2026", text: "Hasbro's CEO pitches Exodus as the fix for the Mass Effect gap.", url: COCKS },
        { date: "Jul 2026", text: "Hasbro cancels several unannounced games. Exodus survives the cuts.", url: FPSREVIEW },
        { date: "2026-08-25", text: "Exodus is dated for April 7, 2027 at Gamescom Opening Night Live.", url: DATED },
        { date: "2026-10-21", text: "EA closes BioWare and cancels the next Mass Effect.", url: VGC },
        { date: "2026-12-10", text: "The Exodus demo goes live on Steam.", url: DEMO },
        { date: "2026-12-11", text: "The Exodus team calls BioWare's closure sad and the gap it leaves an opportunity.", url: VOID },
      ],
    },
    {
      type: "image",
      src: `${SS}3b7f21f766e517fdaf34866c41798a1c96fc2e89/ss_3b7f21f766e517fdaf34866c41798a1c96fc2e89.1920x1080.jpg`,
      alt: "Exodus squad members fire energy weapons at a towering armored alien in a burning ruin",
      caption: "Squad combat with abilities and guns, the shape Mass Effect 2 and 3 made famous. Image: Archetype Entertainment, via Steam.",
    },
    { type: "h2", text: "It's Not the Only Ship Heading There" },
    {
      type: "p",
      text: `Exodus isn't alone. Owlcat's The Expanse: Osiris Reborn, another crew-driven space RPG, is set for spring 2027 on PC, PS5 and Xbox, day one on Game Pass ([GamesRadar+](${OSIRIS})). Outlets have already lined up Exodus, Osiris Reborn and Hasbro's other surviving game, Warlock, as the games chasing the Mass Effect crowd ([Outlook Respawn](${OUTLOOK})). A void with three games headed into it inside a few months isn't much of a void.`,
    },
    {
      type: "checklist",
      title: "Red flags for Exodus",
      items: [
        { text: "Founding studio head left before launch", hit: true, note: "Ohlen stepped down in December 2025, citing burnout. He says Exodus is in good shape, and co-founder Jesse Sky stayed." },
        { text: "Release date slipped", hit: true, note: "From 2026 to April 7, 2027." },
        { text: "First game from a young studio", hit: true, note: "Archetype was set up in 2019. Exodus is its first game, even if the team is BioWare-trained." },
        { text: "Crowded spring 2027", hit: true, note: "The Expanse: Osiris Reborn lands in the same season, on Game Pass." },
        { text: "Owner pulled the plug on it", hit: false, note: "Hasbro cancelled other games in July and kept this one." },
        { text: "Hidden from players until launch day", hit: false, note: "A Steam demo went live December 10, four months early." },
        { text: "Team that's never made this kind of game", hit: false, note: "Karpyshyn wrote on Mass Effect 1 and 2. This is the genre they know best." },
      ],
    },
    {
      type: "factcheck",
      items: [
        { claim: "Archetype Entertainment has closed.", verdict: "false", note: "Archetype is open. Exodus is dated for April 7, 2027, and its demo went live December 10.", url: STEAM },
        { claim: "The next Mass Effect is cancelled.", verdict: "true", note: "EA ended early development when it closed BioWare on October 21.", url: VGC },
        { claim: "Exodus is made by former Mass Effect developers.", verdict: "true", note: "Narrative director Drew Karpyshyn wrote on Mass Effect 1 and 2, and the studio was founded by BioWare veteran James Ohlen.", url: HUNGER },
        { claim: "Exodus will fill the Mass Effect void.", verdict: "unproven", note: "Early hands-on impressions were good, but nobody can call it until the full game ships in April.", url: HANDS_ON },
      ],
    },
    {
      type: "image",
      src: `${SS}e51ff177a4a7964bb7cfff206995c91763fbb72c/ss_e51ff177a4a7964bb7cfff206995c91763fbb72c.1920x1080.jpg`,
      alt: "An Exodus character in a parka stands beside a large tank holding an octopus-like crewmate",
      caption: "Yes, one of the crew is an octopus. Image: Archetype Entertainment, via Steam.",
    },
    { type: "h2", text: "Our Take" },
    {
      type: "p",
      text: "Saying it out loud is just honest marketing. Mass Effect fans really do have nowhere to go, and Exodus is the only game in the lane that's already playable. We have it at Solid (32), and nothing this week changes that. The red flags are the usual ones for a debut (a leader who left, a slip into 2027), not the ones that sink games. The opening is real. What it can't do is make the game good for them. April 7 decides that.",
    },
    {
      type: "poll",
      id: "exodus-mass-effect-void-2026",
      question: "With Mass Effect 5 cancelled, are you buying Exodus?",
      options: ["Day one", "After reviews", "Trying the demo first", "Waiting for Osiris Reborn", "Not my kind of game"],
    },
    { type: "studio", slug: "archetype-entertainment" },
  ],
  sources: [
    { title: "Game2Wins: Former BioWare devs say the closure was sad but creates a void for Exodus", url: VOID },
    { title: "VGC: EA is closing BioWare and cancelling the next Mass Effect", url: VGC },
    { title: "GamesRadar+: Casey Hudson calls BioWare's closure sad", url: HUDSON },
    { title: "GamesRadar+: Hasbro's CEO says Exodus can fill the Mass Effect gap", url: COCKS },
    { title: "GamesRadar+: Former Mass Effect devs know there's a hunger for big RPGs", url: HUNGER },
    { title: "Outlook Respawn: EA cancelled Mass Effect, but Hasbro and Owlcat still want its audience", url: OUTLOOK },
    { title: "The FPS Review: Exodus survives as Hasbro cancels multiple projects", url: FPSREVIEW },
    { title: "Engadget: Exodus is delayed to early 2027", url: DELAY },
    { title: "Gematsu: Exodus launches April 7, 2027", url: DATED },
    { title: "PC Gamer: James Ohlen steps down as Archetype's studio head", url: OHLEN_OUT },
    { title: "PC Gamer: Why James Ohlen left Archetype", url: OHLEN_WHY },
    { title: "PCGamesN: Exodus is in a good place, says its former studio head", url: OHLEN_OK },
    { title: "GamesRadar+: The Expanse: Osiris Reborn gets a spring 2027 window", url: OSIRIS },
    { title: "MobileSyrup: Hands-on with the Exodus demo", url: HANDS_ON },
    { title: "Steam: EXODUS", url: STEAM },
    { title: "Steam: EXODUS Demo", url: DEMO },
  ],
  facts: [
    {
      id: "delay-2027",
      type: "delay",
      game: "exodus",
      date: "2025-12-11",
      headline: "Exodus Slips From 2026 to Early 2027",
      sources: [DELAY],
    },
    {
      id: "ohlen-steps-down",
      type: "departure",
      studio: "archetype-entertainment",
      date: "2025-12-18",
      datePrecision: "month",
      headline: "Studio Head James Ohlen Steps Down at Archetype Entertainment",
      summary: "Hasbro said he felt his work on Exodus was complete; he later cited burnout. He stays on at Wizards of the Coast as a tabletop consultant.",
      sources: [OHLEN_OUT, OHLEN_OK],
    },
    {
      id: "release-date",
      type: "reveal",
      game: "exodus",
      date: "2026-08-25",
      headline: "Exodus Is Dated for April 7, 2027",
      sources: [DATED],
    },
  ],
};

export default article;
