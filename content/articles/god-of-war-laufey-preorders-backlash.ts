import type { Article } from "@/lib/articles";

const PS = "https://gmedia.playstation.com/is/image/SIEPDC/";
const PREORDERS = "https://wccftech.com/god-of-war-laufey-1-most-pre-ordered-playstation-5-2027/";
const REVEAL = "https://videogameschronicle.com/news/playstation-unveils-god-of-war-laufey-a-new-ps5-entry-starring-kratoss-dead-wife-faye/";
const STUDIO_REPLY = "https://www.vice.com/en/article/sony-santa-monica-responds-to-god-of-war-laufey-backlash/";
const JAFFE = "https://cosmicbook.news/god-of-war-laufey-backlash-david-jaffe";
const DIRECTOR = "https://www.levelup.com/en/news/god-of-war-laufey-director-defends-faye-against-criticism-says-new-protagonist-will-win-over-kratos-fans/";
const BOYCOTT = "https://www.digitalcitizen.life/vincent-donofrio-defends-deborah-ann-woll-amid-god-of-war-laufey-backlash/";
const WOLL = "https://www.vice.com/en/article/god-of-war-laufey-star-responds-kratos-backlash/";
const FEB_DATE = "https://www.gematsu.com/2026/07/god-of-war-laufey-launches-february-16-2027";
const PREORDERS_OPEN = "https://www.keengamer.com/articles/news/god-of-war-laufey-delayed-to-may-20-2027/";
const DELAY = "https://kotaku.com/god-of-war-laufey-delay-ps5-new-release-date-santa-monica-2000753374";
const DELAY_X = "https://beebom.com/god-of-war-laufey-delayed-to-may-2027/";
const TGA = "https://gameinformer.com/the-game-awards-2026/2026/12/10/god-of-war-laufey-trailer-reveals-new-story-and-gameplay-footage";
const TGA_KRATOS = "https://gamersocialclub.ca/2026/12/11/god-of-war-laufey-story-trailer-shown-at-the-game-awards/";
const TGA_GODS = "https://ppc.land/death-with-a-deadline-god-of-war-laufey-keeps-its-may-20-2027-date/";
const PS_PAGE = "https://www.playstation.com/en-us/games/god-of-war-laufey/";

const article: Article = {
  slug: "god-of-war-laufey-preorders-backlash",
  title: "God of War Laufey Is the #1 Pre-Order of 2027. So Much for the Boycott.",
  dek: "Six months of \"a God of War game without the God of War\" posts, a boycott call and a three-month delay. An analyst now says Faye's game leads every PS5 pre-order chart for 2027 anyway.",
  seoTitle: "God of War Laufey Is the #1 PS5 Pre-Order of 2027",
  seoDescription: "An analyst puts God of War Laufey at about $20M in pre-orders, #1 for PS5 in 2027, despite the Faye backlash and a delay to May 20. Our Flop Risk call.",
  published: "2026-12-22",
  author: "xebosley",
  purpose: "reaction",
  verdict: {
    label: "Not Surprised",
    text: "The loudest posts never match the checkout line, and God of War is Sony's safest name. Pre-orders prove people trust the logo, not that the game is good. We still rate it Solid at Flop Risk 38, and the real test is May 20. Remember kids: no pre-orders.",
  },
  tags: ["God of War Laufey", "Santa Monica Studio", "PlayStation", "Pre-Orders", "Faye"],
  gameSlugs: ["god-of-war-laufey"],
  studioSlugs: ["santa-monica-studio"],
  highlightIds: [],
  heroGame: "god-of-war-laufey",
  blocks: [
    {
      type: "p",
      text: `God of War Laufey is the most pre-ordered PS5 game of 2027, at around $20 million, according to Alinea Analytics analyst Rhys Elliott ([Wccftech](${PREORDERS})). That's the game people spent six months calling a God of War without Kratos, five months before it even comes out.`,
    },
    {
      type: "stats",
      items: [
        { value: "~$20M", label: "Estimated pre-orders, per Alinea Analytics (Dec 18)", url: PREORDERS },
        { value: "#1", label: "Most pre-ordered PS5 game of 2027 in Alinea's ranking", url: PREORDERS },
        { value: "May 20, 2027", label: "Launch date after the delay from February 16", url: DELAY },
        { value: "38", label: "Our Flop Risk for God of War Laufey (Solid)", url: "/games/god-of-war-laufey" },
      ],
    },
    { type: "game", slug: "god-of-war-laufey", note: "Solid (Flop Risk 38). PS5, out May 20, 2027." },
    {
      type: "image",
      src: `${PS}god-of-war-laufey-wm-screenshot-battle-en-30may26?$1600px$`,
      alt: "Faye, sword in hand, faces a burning fire creature in a ruined hall",
      caption: "Faye squares up to a fire creature in the Everywhen. Image: Santa Monica Studio, via PlayStation.",
    },
    { type: "h2", text: "The Internet Said No. The Pre-Order Chart Said Yes." },
    {
      type: "p",
      text: `The backlash started the night of the June reveal. Some players were angry the game stars Faye instead of Kratos, and posted that it was a God of War game without the God of War ([VICE](${STUDIO_REPLY})). Series creator David Jaffe called it uninspired and dull ([Cosmic Book News](${JAFFE})). By fall it had turned into arguments over how Faye looks, plus a boycott call that actor Vincent D'Onofrio publicly pushed back on ([Digital Citizen](${BOYCOTT})).`,
    },
    {
      type: "p",
      text: `Elliott's estimate also puts Laufey ahead of Ghost of Yotei's pace: Ghost hit about $20M in pre-orders two weeks before launch, and Laufey got there with five months to go ([Wccftech](${PREORDERS})). It's one analyst's estimate, not Sony's sales data, but it's the only number anyone has published, and it points the opposite way from the timeline posts.`,
    },
    {
      type: "quote",
      text: "This proves how bulletproof (arrowproof?) the God of War IP is.",
      who: "Rhys Elliott, Alinea Analytics",
      url: PREORDERS,
    },
    {
      type: "image",
      src: `${PS}god-of-war-laufey-wm-screenshot-02-en-1oct26?$1600px$`,
      alt: "Faye and Kratos face each other in a courtyard lit by braziers",
      caption: "Faye and Kratos, together on screen. Image: Santa Monica Studio, via PlayStation.",
    },
    { type: "h2", text: "How We Got Here" },
    {
      type: "timeline",
      items: [
        { date: "Jun 2, 2026", text: `Revealed at State of Play with about 20 minutes of gameplay, Faye as the lead ([VGC](${REVEAL}))` },
        { date: "Jun 2026", text: `"A God of War game without the God of War" backlash; the studio responds ([VICE](${STUDIO_REPLY}))` },
        { date: "Jul 2026", text: `Dated for February 16, 2027 at San Diego Comic-Con ([Gematsu](${FEB_DATE}))` },
        { date: "Sep 29, 2026", text: `Pre-orders open: Standard, Digital Deluxe and a Collector Box ([KeenGamer](${PREORDERS_OPEN}))` },
        { date: "Oct 2026", text: `A boycott call over Faye's design; Vincent D'Onofrio defends Deborah Ann Woll ([Digital Citizen](${BOYCOTT}))` },
        { date: "Nov 4, 2026", text: `Delayed three months to May 20, 2027 for "finishing touches" ([Kotaku](${DELAY}))` },
        { date: "Dec 10, 2026", text: `Story trailer at The Game Awards: Flora Magic, two war gods, and Kratos ([Game Informer](${TGA}))` },
        { date: "Dec 18, 2026", text: `Alinea Analytics: #1 pre-ordered PS5 game of 2027, about $20M ([Wccftech](${PREORDERS}))` },
      ],
    },
    { type: "h2", text: "What the Pre-Orders Don't Tell You" },
    {
      type: "p",
      text: `Pre-orders measure trust in a name. Our Flop Risk measures whether the studio can deliver this game. Santa Monica made the last two God of War games, which is why we start this one at Solid. But a delay after pre-orders opened is a real flag, and a new lead is a real unknown, so we don't call it a Hit yet.`,
    },
    {
      type: "checklist",
      title: "Red Flags (a red X is a problem that applies)",
      items: [
        { text: "Delayed after pre-orders opened", hit: true },
        { text: "New lead character fans haven't played as before", hit: true },
        { text: "Studio with no hit record in this genre", hit: false },
        { text: "Weak demand before launch", hit: false },
        { text: "No gameplay shown before launch", hit: false },
      ],
    },
    {
      type: "image",
      src: `${PS}god-of-war-laufey-wm-screenshot-gods-en-30may26?$1600px$`,
      alt: "Two towering war gods, one feathered and one horned, stand together in a dark city",
      caption: "Sekhmet and Begtse, the war gods who rule the Everywhen. Image: Santa Monica Studio, via PlayStation.",
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "\"A God of War game without Kratos will flop.\"",
          verdict: "unproven",
          note: "Pre-orders lead the 2027 chart, but pre-orders aren't reviews or sales. Nobody knows until it ships on May 20.",
          url: PREORDERS,
        },
        {
          claim: "\"The boycott is hurting pre-orders.\"",
          verdict: "false",
          note: "The only published estimate has it at #1 for 2027 with about $20M. It's an analyst estimate, not Sony data, but nothing shows the opposite.",
          url: PREORDERS,
        },
        {
          claim: "\"Kratos isn't in it at all.\"",
          verdict: "false",
          note: "Kratos shows up in the Game Awards story trailer, and Faye and Kratos share the screen in official screenshots.",
          url: TGA_KRATOS,
        },
      ],
    },
    {
      type: "p",
      text: `The trailer side is real, too. The Game Awards story trailer named Sekhmet and Begtse as the villains and showed Flora Magic, Magic Specials and a serpent bow ([PPC Land](${TGA_GODS})). Game director Ariel Lawrence has defended Faye against the criticism ([LevelUp](${DIRECTOR})), and Deborah Ann Woll said the backlash affected her less than she expected ([VICE](${WOLL})).`,
    },
    { type: "h2", text: "Our Take" },
    {
      type: "p",
      text: `We're not surprised. The loudest corner of the internet and the people who actually buy God of War are not the same crowd, and pre-order charts keep proving it. Our score stays Solid at 38: the pre-order number is logged on the game page, but a demand estimate doesn't change whether the studio can ship a great game, and a delay is still a delay. The next real data point is reviews in May.`,
    },
    {
      type: "callout",
      tone: "warn",
      title: "Remember Kids: No Pre-Orders",
      text: "People who pre-order games are a special kind of person. True gamers don't pre-order. They wait for reviews, read our grade 60 days after launch, and then buy it on sale like civilized people.",
    },
    {
      type: "poll",
      id: "god-of-war-laufey-preorder-2026-12",
      question: "Where are you on God of War Laufey?",
      options: [
        "Already pre-ordered (special kind of person)",
        "Buying day one, no pre-order",
        "Waiting for reviews",
        "Waiting for GGMetric's grade",
        "Skipping it, no Kratos no deal",
      ],
    },
    { type: "studio", slug: "santa-monica-studio" },
  ],
  sources: [
    { title: "Wccftech: God of War Laufey estimated #1 most pre-ordered PS5 game of 2027", url: PREORDERS },
    { title: "VGC: PlayStation unveils God of War Laufey", url: REVEAL },
    { title: "VICE: Sony Santa Monica responds to God of War Laufey backlash", url: STUDIO_REPLY },
    { title: "Cosmic Book News: David Jaffe calls Laufey uninspired and dull", url: JAFFE },
    { title: "LevelUp: Laufey director defends Faye against criticism", url: DIRECTOR },
    { title: "Digital Citizen: Vincent D'Onofrio defends Deborah Ann Woll amid boycott call", url: BOYCOTT },
    { title: "VICE: Deborah Ann Woll responds to the backlash", url: WOLL },
    { title: "Gematsu: God of War Laufey launches February 16, 2027", url: FEB_DATE },
    { title: "KeenGamer: Pre-orders opened September 29; delay to May 20", url: PREORDERS_OPEN },
    { title: "Kotaku: God of War Laufey delayed to May 20", url: DELAY },
    { title: "Beebom: Santa Monica confirms the delay on X", url: DELAY_X },
    { title: "Game Informer: Laufey's Game Awards story trailer", url: TGA },
    { title: "Gamer Social Club: Kratos appears in the story trailer", url: TGA_KRATOS },
    { title: "PPC Land: Sekhmet, Begtse and Flora Magic", url: TGA_GODS },
    { title: "PlayStation: God of War Laufey", url: PS_PAGE },
  ],
  facts: [
    {
      id: "delay-may-2027",
      type: "delay",
      game: "god-of-war-laufey",
      date: "2026-11-04",
      headline: "God of War Laufey Delayed From February 16 to May 20, 2027",
      sources: [DELAY, DELAY_X],
    },
    {
      id: "tga-story-trailer",
      type: "reveal",
      game: "god-of-war-laufey",
      date: "2026-12-10",
      headline: "God of War Laufey Story Trailer Shown at The Game Awards 2026",
      sources: [TGA, TGA_GODS],
    },
  ],
};

export default article;
