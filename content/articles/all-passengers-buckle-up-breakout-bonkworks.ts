import type { Article } from "@/lib/articles";

const STEAM_DEMO = "https://store.steampowered.com/app/5734740/ALL_PASSENGERS_BUCKLE_UP_Demo/";
const STEAM_FULL = "https://store.steampowered.com/app/5604610/ALL_PASSENGERS_BUCKLE_UP/";
const STEAMDB = "https://steamdb.info/app/5734740/charts/";
const NEWS_DEMO = "https://store.steampowered.com/news/app/5604610/view/1851729137120339";
const NEWS_10K = "https://store.steampowered.com/news/app/5604610/view/1851729137128266";
const NEWS_DATE = "https://store.steampowered.com/news/app/5604610/view/1852363463741453";
const NEWS_500K = "https://store.steampowered.com/news/app/5604610/view/1852363463765107";
const GGRECON = "https://www.ggrecon.com/articles/all-passengers-buckle-up-demo-steam/";
const HEADLINES = "https://gamerheadlines.com/all-passengers-buckle-up-demo-50000-players/";
const VANDAL = "https://vandal.elespanol.com/noticia/2026362007/casi-200000-jugadores-en-steam-esta-demo-gratis-y-cooperativa-esta-arrasando-en-pc/";
const AREA = "https://areajugones.sport.es/videojuegos/una-demo-gratuita-revoluciona-steam-con-casi-200-000-jugadores-simultaneos-pero-mas-de-la-mitad-de-sus-resenas-son-negativas/";
const GAMEMECA = "https://www.gamemeca.com/en/view.php?gid=1786482";
const AUTOMATON = "https://automaton-media.com/articles/newsjp/20261228-487437/";
const QUE = "https://www.que.es/2026/12/28/all-passengers-buckle-up-demo-steam/";
const DEAR = "https://store.steampowered.com/app/4534960/Dear_Passengers/";
const MAYDAY = "https://store.steampowered.com/app/5460910/Mayday_Airways/";
const SHOT = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/5734740";

const article: Article = {
  slug: "all-passengers-buckle-up-breakout-bonkworks",
  title: "ALL PASSENGERS BUCKLE UP Hit 303,682 Players on a Free Demo. Can Bonkworks Keep Them?",
  dek: "A no-name studio put a free airline demo on Steam with no wishlists and no marketing. It passed 300,000 concurrent players, then sat at Mixed reviews. The full game is due January 12, and the studio still has no track record.",
  seoTitle: "ALL PASSENGERS BUCKLE UP Demo Hit 300K Players",
  seoDescription:
    "ALL PASSENGERS BUCKLE UP hit 303,682 concurrent players on a free demo. Reviews are Mixed at 41%, and the full game is due January 12.",
  published: "2026-12-28",
  author: "xebosley",
  purpose: "studio-call",
  verdict: {
    label: "Too Early to Trust the Peak",
    text: "The crowd is real. Bonkworks has no shipped game, Mixed reviews, and unanswered copycat and AI claims. Play the free demo. Wait for January 12 and a price before you spend.",
  },
  tags: ["Breakout", "Co-op", "Indie", "Demo"],
  gameSlugs: ["all-passengers-buckle-up-demo"],
  studioSlugs: ["bonkworks"],
  highlightIds: [
    "ae4b9562-686d-446d-8c07-027673019d90",
    "6ef0b002-c3a3-4097-b008-73467fd0ead0",
  ],
  heroGame: "all-passengers-buckle-up-demo",
  blocks: [
    {
      type: "p",
      text: `A free co-op demo from a studio with no shipped game hit [303,682 concurrent players on Steam on December 28](${STEAMDB}). ALL PASSENGERS BUCKLE UP is Bonkworks' 1-6 player budget-airline sim. The [demo went up December 11](${STEAM_DEMO}). The [full game is due January 12, 2027](${STEAM_FULL}). The crowd showed up. The reviews did not follow: Steam currently lists the demo at Mixed, 41% positive from 562 reviews.`,
    },
    {
      type: "stats",
      items: [
        { value: "303,682", label: "All-time peak concurrent players (Dec 28)", url: STEAMDB },
        { value: "41%", label: "Positive Steam reviews (562 reviews)", url: STEAM_DEMO },
        { value: "500,000", label: "Players Bonkworks says boarded the demo by Dec 26", url: NEWS_500K },
        { value: "85,000+", label: "Wishlists for the full game, per Bonkworks", url: NEWS_500K },
      ],
    },
    { type: "game", slug: "all-passengers-buckle-up-demo" },
    {
      type: "image",
      src: `${SHOT}/35d5683f4c4a2cb3d32e7e7ecc294fc0ae004d9b/ss_35d5683f4c4a2cb3d32e7e7ecc294fc0ae004d9b.1920x1080.jpg`,
      alt: "A bean-shaped clerk holds a passport and boarding pass at the Trash Jets check-in desk",
      caption: "Passport checks and bag scans happen before anyone flies. Image: Bonkworks, via Steam.",
    },
    { type: "h2", text: "How Trash Jets Plays" },
    {
      type: "p",
      text: `You and up to five friends are the whole staff of Trash Jets. You pick a route, check passports, scan bags, fly the plane, feed the cabin, and climb onto the roof when an engine catches fire. Miss the quota and the crew is fired. [GGRecon](${GGRECON}) and [AUTOMATON](${AUTOMATON}) both describe that loop. AUTOMATON also notes complaints about flight controls, small-crew difficulty, frame rate, and Steam connection hangs.`,
    },
    {
      type: "image",
      src: `${SHOT}/a1e0285fc8890170dc26399689562e16f7f1b856/ss_a1e0285fc8890170dc26399689562e16f7f1b856.1920x1080.jpg`,
      alt: "A purple crew member in a pilot cap sprays a fire extinguisher at a smoking engine from the plane roof",
      caption: "When an engine catches fire, someone has to climb outside and fix it. Image: Bonkworks, via Steam.",
    },
    { type: "h2", text: "Who Is Bonkworks?" },
    {
      type: "p",
      text: `Bonkworks says it put the demo out with no wishlists and no marketing, and that it has been building the game since the summer ([Steam news](${NEWS_500K}), [10,000 downloads post](${NEWS_10K})). GGMetric has no founders, location, or headcount on file. [Vandal](${VANDAL}) calls this the studio's first game. Until January 12, that is the whole track record.`,
    },
    {
      type: "quote",
      text: "no wishlists and no marketing",
      who: "Bonkworks, Steam news, December 26",
      url: NEWS_500K,
    },
    { type: "studio", slug: "bonkworks" },
    {
      type: "timeline",
      items: [
        { date: "2026-11-17", text: "Full-game Steam page created. Bonkworks listed as developer and publisher.", url: STEAM_FULL },
        { date: "2026-12-11", text: "Free demo goes up on Steam.", url: STEAMDB },
        { date: "2026-12-14", text: "Bonkworks says the demo passed 10,000 downloads.", url: NEWS_10K },
        { date: "2026-12-19", text: "Studio reports 50,000 downloads and 10,000 wishlists, and sets January 12.", url: NEWS_DATE },
        { date: "2026-12-26", text: "GGRecon logs 132,010 concurrent players. That is the number still on our highlight.", url: GGRECON },
        { date: "2026-12-27", text: "Areajugones reports a 199,611 concurrent peak.", url: AREA },
        { date: "2026-12-28", text: "SteamDB all-time peak reaches 303,682.", url: STEAMDB },
        { date: "2027-01-12", text: "Full game is due at 17:00 UTC. Price not announced.", url: NEWS_DATE },
      ],
    },
    { type: "h2", text: "Why It Hit, and Why the Reviews Did Not Follow" },
    {
      type: "image",
      src: `${SHOT}/53825e5d3e864e50d0ed0050e2d5b02007b499f8/ss_53825e5d3e864e50d0ed0050e2d5b02007b499f8.1920x1080.jpg`,
      alt: "A crew member in a teal cap hammers ice off a Trash Jets wing beside a running engine",
      caption: "Ice on the wing is a mid-flight repair job. Image: Bonkworks, via Steam.",
    },
    {
      type: "p",
      text: `The hit is easy to explain. It is free, it is loud, and it landed in a holiday week when friend groups wanted a chaos co-op. [Que.es](${QUE}) puts it in the Lethal Company and R.E.P.O. line of clip games. [Gamemeca](${GAMEMECA}) tracked the climb from under 10,000 players before December 24 to nearly 200,000 on December 27. FLEXUS announced [Dear Passengers](${DEAR}) in July, with a similar worst-airline co-op pitch, and that game is still due in Q1 2027 with no demo. [Mayday Airways](${MAYDAY}) already shipped December 1 from Lyngo Games. Similar genre is not the same thing as a proven copy.`,
    },
    {
      type: "checklist",
      title: "Can Bonkworks keep this crowd?",
      items: [
        { text: "No shipped game on the studio record", hit: true, note: "Vandal calls this Bonkworks' first game. We have no earlier titles on file." },
        { text: "Demo reviews sit at Mixed", hit: true, note: "Steam lists 41% positive from 562 reviews." },
        { text: "Copycat and AI claims still unanswered", hit: true, note: "Reviewers are making both claims. Bonkworks has not addressed them in its Steam posts." },
        { text: "Full game still unreleased", hit: true, note: "The paid game is due January 12. The peak is a free demo." },
        { text: "No console version", hit: true, note: "Steam lists Windows only." },
        { text: "Hard to try before paying", hit: false, note: "The demo is free and stays up until launch." },
        { text: "Weak clip potential", hit: false, note: "Fires, roof repairs, and passengers getting sucked out of the cabin are easy to clip." },
      ],
    },
    {
      type: "p",
      text: "Our call: do not treat 300,000 demo players as a studio win. Bonkworks has two weeks to turn a free crowd into a paid launch, with Mixed reviews already on the board.",
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "It hit about 200,000 players.",
          verdict: "mixed",
          note: "That was the December 27 peak reported by Areajugones and Gamemeca. SteamDB now shows 303,682 on December 28.",
          url: STEAMDB,
        },
        {
          claim: "500,000 people played the demo.",
          verdict: "mixed",
          note: "That is Bonkworks' own count from the December 26 Steam post. Valve does not publish demo uniques.",
          url: NEWS_500K,
        },
        {
          claim: "It copied Dear Passengers.",
          verdict: "unproven",
          note: "The pitches overlap, Dear Passengers was announced first, and reviewers are saying it. Nobody has shown copied assets or code. AUTOMATON raised the same comparison.",
          url: AUTOMATON,
        },
        {
          claim: "Bonkworks made it with generative AI.",
          verdict: "unproven",
          note: "Gamer Headlines counted AI claims in English reviews. The store page has no AI disclosure. The studio has not answered in its Steam posts.",
          url: HEADLINES,
        },
      ],
    },
    {
      type: "callout",
      tone: "info",
      title: "Play the demo first",
      text: "The full game has no announced price. The free demo stays up until January 12, so you can try Trash Jets before you spend anything.",
    },
    {
      type: "poll",
      id: "all-passengers-buckle-up-breakout-2026",
      question: "ALL PASSENGERS BUCKLE UP: are you buying on January 12?",
      options: ["Already wishlisted", "Playing the demo first", "Waiting for Dear Passengers", "Not my kind of chaos"],
    },
    {
      type: "p",
      text: "The peak is real. The studio is not proven yet. Play the free demo, then decide on January 12.",
    },
  ],
  sources: [
    { title: "Steam: ALL PASSENGERS BUCKLE UP Demo", url: STEAM_DEMO },
    { title: "Steam: ALL PASSENGERS BUCKLE UP", url: STEAM_FULL },
    { title: "SteamDB: ALL PASSENGERS BUCKLE UP Demo charts", url: STEAMDB },
    { title: "Bonkworks: The demo is now boarding", url: NEWS_DEMO },
    { title: "Bonkworks: 10,000 Downloads", url: NEWS_10K },
    { title: "Bonkworks: 50,000 Downloads + Release Date", url: NEWS_DATE },
    { title: "Bonkworks: 500,000 has boarded Trash Jets", url: NEWS_500K },
    { title: "GGRecon: A free airline demo just overtook Slay the Spire 2 on Steam", url: GGRECON },
    { title: "Gamer Headlines: All Passengers Buckle Up Demo Passes 50,000 Players", url: HEADLINES },
    { title: "Vandal: Casi 200.000 jugadores en Steam", url: VANDAL },
    { title: "Areajugones: Una demo gratuita revoluciona Steam", url: AREA },
    { title: "Gamemeca: Budget airline hits nearly 200k concurrent players with demo", url: GAMEMECA },
    { title: "AUTOMATON: ALL PASSENGERS BUCKLE UP demo hits about 200,000 concurrent players", url: AUTOMATON },
    { title: "Que.es: All Passengers Buckle Up revienta Steam", url: QUE },
    { title: "Steam: Dear Passengers", url: DEAR },
    { title: "Steam: Mayday Airways", url: MAYDAY },
  ],
  facts: [
    {
      id: "demo-reveal",
      type: "reveal",
      game: "all-passengers-buckle-up-demo",
      date: "2026-12-11",
      headline: "ALL PASSENGERS BUCKLE UP Free Demo Goes Up on Steam",
      summary: "Bonkworks released a free Windows demo of its 1-6 player co-op budget airline game.",
      sources: [STEAM_DEMO, STEAMDB, NEWS_DEMO],
    },
    {
      id: "copycat-ai-controversy",
      type: "controversy",
      game: "all-passengers-buckle-up-demo",
      date: "2026-12-26",
      headline: "Reviewers Accuse ALL PASSENGERS BUCKLE UP Demo of Copying Dear Passengers and Using AI",
      summary: "Steam reviews accused the demo of copying FLEXUS's unreleased Dear Passengers or of being made with AI tools. Those claims remain unproven.",
      sources: [HEADLINES, AUTOMATON, STEAM_DEMO],
    },
    {
      id: "full-game-date",
      type: "reveal",
      game: "all-passengers-buckle-up-demo",
      date: "2026-12-19",
      headline: "ALL PASSENGERS BUCKLE UP Sets January 12, 2027 Steam Release",
      summary: "Bonkworks announced the full game for January 12, 2027 at 17:00 UTC. No price was listed.",
      sources: [NEWS_DATE, STEAM_FULL],
    },
  ],
};

export default article;
