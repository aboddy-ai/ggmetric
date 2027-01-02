import type { Article } from "@/lib/articles";

const PURE =
  "https://www.purexbox.com/features/game-of-the-year-pure-xbox-readers-20-most-anticipated-xbox-games-of-2027";
const FABLE_XBOX = "https://www.xbox.com/en-US/games/fable";
const FABLE_SITE = "https://www.fablethegame.com/news/fable-at-xbox-showcase-2026";
const CLOCKWORK = "https://www.xbox.com/en-US/games/clockwork-revolution";
const CLOCKWORK_IGN =
  "https://me.ign.com/en/clockwork-revolution/245251/clockwork-revolution-confirmed-as-xbox-console-exclusive-with-2027-launch";
const SIMPSONS_ACT = "https://blog.activision.com/hitandrunthegame/2026/12/simpsons-hit-and-run-is-coming-back";
const SIMPSONS_XBOX = "https://news.xbox.com/en-us/2026/12/10/the-simpsons-hit-run-returns-summer-2027/";
const VERONICA_CAPCOM = "https://www.residentevil.com/veronica/en-uk/";
const VERONICA_GEMATSU = "https://www.gematsu.com/2026/12/resident-evil-veronica-launches-in-fall-2027";
const TOMB = "https://www.tombraider.com/news/video-games/pre-orders-are-open-for-tomb-raider-legacy-of-atlantis";
const FF7 = "https://press.na.square-enix.com/en-US/FINAL-FANTASY-VII-REVELATION-RELEASES-APRIL-8-2027-ON-PHYSICAL-AND-DIG";
const METRO = "https://www.gematsu.com/2026/09/metro-2039-launches-february-4-2027";
const SPYRO = "https://blog.activision.com/spyro/2026/12/spyro-a-realm-beyond-launch-announcement";
const IRON = "https://news.ea.com/press-releases/press-releases-details/2026/EA-and-Marvel-Games-Announce-Marvels-Iron-Man-Arriving-in-2027/default.aspx";
const TAXI = "https://sega.co.jp/en/release/260608_1.html";
const KH4 = "https://press.na.square-enix.com/en-US/KINGDOM-HEARTS-IV-RELEASING-IN-LATE-2027";
const SOD3 = "https://news.xbox.com/en-us/2026/12/02/state-of-decay-3-xbox-pc-game-preview-march-2-2027/";
const HEMAN = "https://www.gematsu.com/2026/10/he-man-and-the-masters-of-the-universe-dragon-pearl-of-destruction-launches-february-4-2027";
const INJUSTICE = "https://warnerbrosgames.com/article/warner-bros-games-announces-injustice-3";
const JUDAS = "https://www.gematsu.com/2026/12/judas-launches-in-2027";
const EXPANSE = "https://osirisreborn.owlcat.games/news/en/5";
const WC =
  "https://www.windowscentral.com/gaming/xbox/our-12-most-anticipated-xbox-games-of-2027-release-dates-trailers-and-what-were-excited-for";
const GG_FABLE = "https://ggmetric.com/games/fable";
const GG_CLOCKWORK = "https://ggmetric.com/games/clockwork-revolution";
const GG_EXODUS = "https://ggmetric.com/games/exodus";
const GG_JUDAS = "https://ggmetric.com/games/judas";
const GG_EXPANSE = "https://ggmetric.com/games/the-expanse-osiris-reborn";
const GG_STRANGER = "https://ggmetric.com/games/stranger-than-heaven";
const GG_P4 = "https://ggmetric.com/games/persona-4-revival";
const GG_AC = "https://ggmetric.com/games/armored-core-prisoners-vigil";
const GG_SPYRO = "https://ggmetric.com/games/spyro-a-realm-beyond";
const FABLE_SHOT =
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2769570/6f4dc2bfc34f503b0cdd5f768c28970e7443956e/ss_6f4dc2bfc34f503b0cdd5f768c28970e7443956e.1920x1080.jpg";
const FABLE_FACE =
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2769570/ce5d833dac14d307e5843e6f136ee28fe4e01980/ss_ce5d833dac14d307e5843e6f136ee28fe4e01980.1920x1080.jpg";
const ART = "/articles/xbox-2027-most-anticipated-readers";

const article: Article = {
  slug: "xbox-2027-most-anticipated-readers",
  title: "Xbox Readers Picked Fable First for 2027. Our Call Is Still Mixed.",
  dek: "Pure Xbox readers cast 2,955 votes and put Fable at No. 1. We score 8 of those 20 games. Fable is Mixed at Flop Risk 46, and 11 of the reader picks are not on GGMetric yet.",
  seoTitle: "Xbox 2027: Fable Leads, Our Call Is Mixed",
  seoDescription:
    "Pure Xbox readers cast 2,955 votes and put Fable first. We score 8 of the 20. Fable is Mixed at Flop Risk 46.",
  published: "2027-01-02",
  author: "xebosley",
  purpose: "plug",
  verdict: {
    label: "Hype Is Not a Score",
    text: "Fable winning the poll does not make it a safe buy. We still have it Mixed at Flop Risk 46. Wait for February 23 and the first reviews. Clockwork Revolution, Exodus, and Stranger Than Heaven are the scored games on this list we would actually watch.",
  },
  tags: ["Xbox", "2027", "Fable", "Most Anticipated", "Game Pass"],
  gameSlugs: [
    "fable",
    "clockwork-revolution",
    "exodus",
    "spyro-a-realm-beyond",
    "judas",
    "the-expanse-osiris-reborn",
    "stranger-than-heaven",
    "persona-4-revival",
    "armored-core-prisoners-vigil",
  ],
  studioSlugs: [
    "playground",
    "inxile-entertainment",
    "archetype-entertainment",
    "ghost-story-games",
    "owlcat-games",
    "ryu-ga-gotoku-studio",
    "atlus",
    "fromsoftware",
  ],
  highlightIds: [],
  heroImage: `${ART}/hero.jpg`,
  coverImage: `${ART}/cover.jpg`,
  blocks: [
    {
      type: "p",
      text: `Pure Xbox readers cast **2,955 votes** and put Fable first among the Xbox games they want in 2027 ([Pure Xbox](${PURE})). Fable took 358 votes, 12.12% of the poll. Our call on that same game is Mixed, Flop Risk 46 ([GGMetric](${GG_FABLE})). A reader poll tells you what people want. It does not tell you whether the studio can ship it.`,
    },
    {
      type: "stats",
      items: [
        { value: "2,955", label: "Votes in the Pure Xbox reader poll", url: PURE },
        { value: "358", label: "Votes for Fable, 12.12% of the poll", url: PURE },
        { value: "46", label: "Our Flop Risk for Fable, a Mixed call", url: GG_FABLE },
        { value: "8 of 20", label: "Reader picks we currently score", url: GG_FABLE },
      ],
    },
    {
      type: "image",
      src: FABLE_SHOT,
      alt: "A rider on horseback looks toward a castle town in Fable.",
      caption: "Fable is due February 23, 2027, on Xbox, PC, and PS5. Image: Playground Games, via Steam.",
    },
    { type: "h2", text: "The Top of the Poll" },
    {
      type: "p",
      text: `Fable launches February 23, 2027, day one on Game Pass ([Xbox](${FABLE_XBOX}); [Playground](${FABLE_SITE})). Playground has spent years on a game outside the Forza lane, and our page still lists delays, leadership churn, and a racing studio building an open-world RPG. That is why the call is Mixed. Day-one Game Pass makes it easy to try. It does not make the launch safe.`,
    },
    {
      type: "game",
      slug: "fable",
      note: "Mixed, Flop Risk 46. Out February 23, 2027. The poll winner, and the riskiest scored game on this list.",
    },
    {
      type: "p",
      text: `Clockwork Revolution finished second with 194 votes ([Pure Xbox](${PURE})). Xbox still lists it for 2027 with no day, as an Xbox console exclusive that also comes to PC ([Xbox](${CLOCKWORK}); [IGN](${CLOCKWORK_IGN})). We have it Solid at Flop Risk 33 ([GGMetric](${GG_CLOCKWORK})). inXile has shipped RPGs before. This one is first-person, and the calendar is still a year, not a date.`,
    },
    {
      type: "game",
      slug: "clockwork-revolution",
      note: "Solid, Flop Risk 33. Window is 2027. Xbox console exclusive.",
    },
    {
      type: "p",
      text: `Third through sixth on the reader list are remakes and a trilogy finale: The Simpsons: Hit & Run, Resident Evil Veronica, Tomb Raider: Legacy of Atlantis, and Final Fantasy VII Revelation ([Pure Xbox](${PURE})). None of those four is on GGMetric yet. Hit & Run is a Beenox remaster due summer 2027 ([Activision](${SIMPSONS_ACT}); [Xbox Wire](${SIMPSONS_XBOX})). Veronica is Capcom's Code Veronica remake, due fall 2027 ([Capcom](${VERONICA_CAPCOM}); [Gematsu](${VERONICA_GEMATSU})). Legacy of Atlantis is dated February 12, 2027 ([Tomb Raider](${TOMB})). Revelation is dated April 8, 2027 ([Square Enix](${FF7})).`,
    },
    {
      type: "image",
      src: FABLE_FACE,
      alt: "A Fable hero in a feathered hat faces a carved stone face in a rock wall.",
      caption: "Playground's Fable is the game Xbox readers voted for. Image: Playground Games, via Steam.",
    },
    { type: "h2", text: "The Rest of the Reader Top 20" },
    {
      type: "list",
      ordered: true,
      items: [
        "7. Exodus: 119 votes. Solid, Flop Risk 32. Out April 7, 2027.",
        "8. Spyro: A Realm Beyond: 107 votes. On GGMetric, but the page still treats the June 7, 2026 reveal as a launch. Activision says April 2, 2027.",
        "9. Metro 2039: 101 votes. Not on GGMetric. Dated February 4, 2027.",
        "10. Judas: 98 votes. Solid, Flop Risk 38. Window is 2027.",
        "11. Marvel's Iron Man: 85 votes. Not on GGMetric. Window is 2027.",
        "12. Crazy Taxi: World Tour: 84 votes. Not on GGMetric. Window is 2027.",
        "13. The Expanse: Osiris Reborn: 75 votes. Solid, Flop Risk 38. Spring 2027.",
        "14. Stranger Than Heaven: 74 votes. Solid, Flop Risk 25. Out January 15, 2027.",
      ],
    },
    {
      type: "list",
      ordered: true,
      items: [
        "15. Kingdom Hearts IV: 66 votes. Not on GGMetric. Late 2027.",
        "16. State of Decay 3: 63 votes. Not on GGMetric. PC early access March 2, 2027.",
        "17. Persona 4 Revival: 60 votes. Solid, Flop Risk 33. Out February 18, 2027.",
        "18. Armored Core: Prisoner's Vigil: 45 votes. Solid, Flop Risk 26. Window is 2027.",
        "19. He-Man: Dragon Pearl of Destruction: 43 votes. Not on GGMetric. Dated February 4, 2027.",
        "20. Injustice 3: 40 votes. Not on GGMetric. Dated April 27, 2027.",
      ],
    },
    {
      type: "game",
      slug: "exodus",
      note: "Solid, Flop Risk 32. Out April 7, 2027. The safest scored game in the reader top 10.",
    },
    {
      type: "game",
      slug: "stranger-than-heaven",
      note: "Solid, Flop Risk 25. Out January 15, 2027. Lowest Flop Risk among the scored picks.",
    },
    {
      type: "game",
      slug: "judas",
      note: "Solid, Flop Risk 38. Still a 2027 window, after earlier slips.",
    },
    {
      type: "timeline",
      items: [
        { date: "Jan 15, 2027", text: "Stranger Than Heaven launches.", url: GG_STRANGER },
        { date: "Feb 4, 2027", text: "Metro 2039 and He-Man: Dragon Pearl of Destruction are dated for this day.", url: METRO },
        { date: "Feb 12, 2027", text: "Tomb Raider: Legacy of Atlantis launches.", url: TOMB },
        { date: "Feb 18, 2027", text: "Persona 4 Revival launches.", url: GG_P4 },
        { date: "Feb 23, 2027", text: "Fable launches.", url: FABLE_XBOX },
        { date: "Mar 2, 2027", text: "State of Decay 3 enters PC early access.", url: SOD3 },
        { date: "Apr 2, 2027", text: "Spyro: A Realm Beyond launches.", url: SPYRO },
        { date: "Apr 8, 2027", text: "Final Fantasy VII Revelation launches.", url: FF7 },
      ],
    },
    { type: "h2", text: "Games We Still Need to Add" },
    {
      type: "p",
      text: "Eleven of the 20 reader picks have no GGMetric page, so they have no Flop Risk. That is a catalog hole, not a verdict. We are adding them: The Simpsons: Hit & Run, Resident Evil Veronica, Tomb Raider: Legacy of Atlantis, Final Fantasy VII Revelation, Metro 2039, Marvel's Iron Man, Crazy Taxi: World Tour, Kingdom Hearts IV, State of Decay 3, He-Man: Dragon Pearl of Destruction, and Injustice 3. Spyro is already on the site, and that page needs the April 2, 2027 date.",
    },
    {
      type: "callout",
      tone: "warn",
      title: "Spyro's Page Is Wrong",
      text: "GGMetric currently lists Spyro: A Realm Beyond as launched on June 7, 2026. That was the Xbox Showcase reveal. Activision dated the game for April 2, 2027, day one on Game Pass. Until that page is fixed, do not treat Spyro as a finished 2026 game.",
    },
    {
      type: "checklist",
      title: "Risks on the Xbox 2027 List",
      items: [
        { text: "Poll winner has a safe Flop Risk", hit: true, note: "Fable is Mixed at 46." },
        { text: "More than half the list is unscored", hit: true, note: "8 of 20 have a Flop Risk. Spyro is on the site with no score." },
        { text: "Clockwork Revolution has a locked date", hit: true, note: "Xbox still says 2027." },
        { text: "Judas has a locked date", hit: true, note: "Ghost Story still says 2027, after earlier slips." },
        { text: "State of Decay 3 has a console date", hit: true, note: "March 2 is PC early access. The console launch is later." },
        { text: "Stranger Than Heaven is unscored", hit: false, note: "Solid, Flop Risk 25, out January 15." },
        { text: "Exodus is unscored", hit: false, note: "Solid, Flop Risk 32, out April 7." },
      ],
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "Fable is the most anticipated Xbox game of 2027.",
          verdict: "true",
          note: "That is true of this Pure Xbox reader poll. 358 of 2,955 votes put it first. It is not a sales forecast.",
          url: PURE,
        },
        {
          claim: "Clockwork Revolution is the only Xbox console exclusive on the list.",
          verdict: "mixed",
          note: "Xbox confirmed Clockwork as a 2027 Xbox console exclusive. Other games on the list, including Fable, are also coming to PS5.",
          url: CLOCKWORK_IGN,
        },
        {
          claim: "Spyro: A Realm Beyond already launched in 2026.",
          verdict: "false",
          note: "June 7, 2026 was the reveal. Activision dated the launch for April 2, 2027.",
          url: SPYRO,
        },
      ],
    },
    {
      type: "p",
      text: `Windows Central's own 12-game Xbox list also leads with Dark Heresy, Metro 2039, and Fable, and it still had Dark Heresy on January 28 ([Windows Central](${WC})). Owlcat has since moved that game to February 25. Dates on a year-ahead list go stale. Our scores move with the confirmed news.`,
    },
    {
      type: "poll",
      id: "xbox-2027-readers-spend",
      question: "Which Xbox 2027 game are you actually waiting to spend on?",
      options: [
        "Fable, even with the Mixed call",
        "Clockwork Revolution",
        "A remake: Veronica, Hit & Run, or Tomb Raider",
        "I'm waiting for reviews on all of them",
      ],
    },
    {
      type: "callout",
      tone: "info",
      title: "Our Take",
      text: "Vote totals are a wishlist. Fable can still be the game people talk about and still launch Mixed. Play it on Game Pass if you have it. Buy the ones with a date, a studio record, and a Flop Risk you can live with. We will add the 11 missing games so the next version of this list has a score on every row.",
    },
  ],
  sources: [
    { title: "Pure Xbox: Readers' 20 most anticipated Xbox games of 2027", url: PURE },
    { title: "Xbox: Fable, February 23, 2027", url: FABLE_XBOX },
    { title: "Playground Games: Fable launch date", url: FABLE_SITE },
    { title: "Xbox: Clockwork Revolution, 2027", url: CLOCKWORK },
    { title: "IGN: Clockwork Revolution Xbox console exclusive", url: CLOCKWORK_IGN },
    { title: "Activision: The Simpsons: Hit & Run returns summer 2027", url: SIMPSONS_ACT },
    { title: "Xbox Wire: The Simpsons: Hit & Run, summer 2027", url: SIMPSONS_XBOX },
    { title: "Capcom: Resident Evil Veronica", url: VERONICA_CAPCOM },
    { title: "Gematsu: Resident Evil Veronica, fall 2027", url: VERONICA_GEMATSU },
    { title: "Tomb Raider: Legacy of Atlantis, February 12, 2027", url: TOMB },
    { title: "Square Enix: Final Fantasy VII Revelation, April 8, 2027", url: FF7 },
    { title: "Gematsu: Metro 2039, February 4, 2027", url: METRO },
    { title: "Activision: Spyro: A Realm Beyond, April 2, 2027", url: SPYRO },
    { title: "EA: Marvel's Iron Man, 2027", url: IRON },
    { title: "Sega: Crazy Taxi: World Tour, 2027", url: TAXI },
    { title: "Square Enix: Kingdom Hearts IV, late 2027", url: KH4 },
    { title: "Xbox Wire: State of Decay 3 PC early access, March 2, 2027", url: SOD3 },
    { title: "Gematsu: He-Man: Dragon Pearl of Destruction, February 4, 2027", url: HEMAN },
    { title: "WB Games: Injustice 3, April 27, 2027", url: INJUSTICE },
    { title: "Gematsu: Judas, 2027", url: JUDAS },
    { title: "Owlcat: The Expanse: Osiris Reborn, spring 2027", url: EXPANSE },
    { title: "Windows Central: 12 most anticipated Xbox games of 2027", url: WC },
    { title: "GGMetric: Fable", url: GG_FABLE },
    { title: "GGMetric: Clockwork Revolution", url: GG_CLOCKWORK },
    { title: "GGMetric: Exodus", url: GG_EXODUS },
    { title: "GGMetric: Judas", url: GG_JUDAS },
    { title: "GGMetric: The Expanse: Osiris Reborn", url: GG_EXPANSE },
    { title: "GGMetric: Stranger Than Heaven", url: GG_STRANGER },
    { title: "GGMetric: Persona 4 Revival", url: GG_P4 },
    { title: "GGMetric: Armored Core Prisoner's Vigil", url: GG_AC },
    { title: "GGMetric: Spyro: A Realm Beyond", url: GG_SPYRO },
  ],
  facts: [
    {
      id: "stranger-launch",
      type: "launch",
      game: "stranger-than-heaven",
      date: "2027-01-15",
      headline: "Stranger Than Heaven Set for January 15, 2027",
      sources: [GG_STRANGER],
    },
    {
      id: "persona-4-launch",
      type: "launch",
      game: "persona-4-revival",
      date: "2027-02-18",
      headline: "Persona 4 Revival Set for February 18, 2027",
      sources: [GG_P4],
    },
    {
      id: "fable-launch",
      type: "launch",
      game: "fable",
      date: "2027-02-23",
      headline: "Fable Set for February 23, 2027",
      sources: [FABLE_XBOX, FABLE_SITE],
    },
    {
      id: "exodus-launch",
      type: "launch",
      game: "exodus",
      date: "2027-04-07",
      headline: "Exodus Set for April 7, 2027",
      sources: [GG_EXODUS],
    },
  ],
};

export default article;
