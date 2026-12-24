import type { Article } from "@/lib/articles";

const TGA_WINNERS =
  "https://www.gamespot.com/articles/the-game-awards-2026-winners-nominees/";
const TGA_POLYGON =
  "https://www.polygon.com/gta-6-game-awards-2026-wins-categories-goty-best-direction-narrative/";
const IGN_GOTY = "https://www.ign.com/articles/the-best-game-of-2026";
const GS_GOTY =
  "https://www.gamespot.com/articles/grand-theft-auto-6-is-gamespots-game-of-the-year-2026/";
const GR_GOTY =
  "https://www.gamesradar.com/games/gamesradar-goty-the-25-best-games-of-2026/";
const PCG_GOTY =
  "https://www.pcgamer.com/games/pc-gamers-game-of-the-year-awards-2026/";
const GJA_BBC = "https://www.bbc.co.uk/news/articles/cmg46y76kz5no";
const GJA_CAPCOM =
  "https://www.capcom.co.jp/ir/english/news/html/e261112.html";
const STEAM_AWARDS = "https://store.steampowered.com/steamawards/2026";
const GOTY_RECAP = "https://www.gotyrecap.com/years/2026";
const ROCKSTAR_OUT =
  "https://www.rockstargames.com/VI/out-now";
const HLTB_NOTE =
  "https://www.gamesradar.com/games/grand-theft-auto/gta-6-how-long-to-beat-length/";
const DICE =
  "https://www.interactive.org/awards/30th_annual_dice_awards_submissions_now_open.asp";
const GDCA = "https://gamechoiceawards.com/ceremony/";
const BAFTA =
  "https://www.bafta.org/media-centre/press-releases/2027-games-awards-longlist/";
const JAPAN =
  "https://awards.cesa.or.jp/en/year/prize/index.html";
const OUR_TGA = "/articles/game-awards-2026-our-calls-and-reveals";
const OUR_PCG = "/articles/pc-gamer-goty-big-walk-xbox-irony";
const GTA_SHOT =
  "https://store-images.s-microsoft.com/image/apps.50264.14542422611289128.2df5f2de-8c5b-4180-adca-60031b66133a.1d964ed6-7f23-4079-99d0-f2bdc2620e29?w=1920";
const RE_SHOT =
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3764200/08af4e9398b8e45152bfbedce3bc24d22e2c0990/ss_08af4e9398b8e45152bfbedce3bc24d22e2c0990.1920x1080.jpg";
const BW_SHOT =
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1478500/d593dcfbd88003db7081fab145543d9de18e7bc3/ss_d593dcfbd88003db7081fab145543d9de18e7bc3.1920x1080.jpg";

const article: Article = {
  slug: "goty-2026-honest-vs-deceitful",
  title: "GTA 6 Won GOTY After 43 Days. That's Not a Year. That's a Heist.",
  dek: "Every outlet has a Game of the Year now. We put them on one scoreboard, crown a true GOTY with the math shown, then grade which award is the most honest and which one is selling a calendar cheat.",
  seoTitle: "GOTY 2026: Honest vs Deceitful Awards",
  seoDescription:
    "GTA 6 won GOTY after 43 days in 2026 and 22 before The Game Awards. Our mid-December scorecard grades true GOTY, most honest award, and most deceitful.",
  published: "2026-12-17",
  author: "xebosley",
  purpose: "reaction",
  verdict: {
    label: "Calendar Cheat",
    text: "GTA 6 is probably the best game that shipped in 2026. Calling it Game of the Year after 43 days on the calendar — and crowning it at The Game Awards before most players finished the story — is still a procedural foul. Best game and fairest year-long race are not the same trophy.",
  },
  tags: [
    "GOTY",
    "GTA 6",
    "The Game Awards",
    "Golden Joystick",
    "PC Gamer",
    "Reaction",
    "Awards",
  ],
  gameSlugs: ["big-walk", "resident-evil-requiem", "grand-theft-auto-vi"],
  studioSlugs: [],
  highlightIds: [],
  // Local scorecard art only — do not set heroGame (keeps GTA off the cover / share backdrop).
  heroImage: "/articles/goty-2026-honest-vs-deceitful/hero-trophies.jpg",
  coverImage: "/articles/goty-2026-honest-vs-deceitful/cover-trophies.jpg",
  blocks: [
    {
      type: "p",
      text: `Everybody under the sun has a Game of the Year now. Geoff has one. Magazines have one. Steam is still voting. Japan already picked a Pokémon life sim. So instead of pretending one gold sticker settles 2026, we lined them up, weighed the methods, and asked two uglier questions: which game actually earned the year, and which awards are being honest about what they measure.`,
    },
    {
      type: "stats",
      items: [
        {
          value: "43 days",
          label: "GTA 6 in 2026 (Nov 19 → Dec 31, inclusive)",
          url: ROCKSTAR_OUT,
        },
        {
          value: "22 days",
          label: "On shelves when TGA named it GOTY (Dec 10)",
          url: TGA_POLYGON,
        },
        {
          value: "~50–80 hrs",
          label: "Typical story length before most players hit credits",
          url: HLTB_NOTE,
        },
        {
          value: "73+",
          label: "Critic lists already tracked on GOTY Recap",
          url: GOTY_RECAP,
        },
      ],
    },
    {
      type: "callout",
      tone: "info",
      title: "This is a mid-December scorecard",
      text: "Steam Awards land Jan 2, 2027. D.I.C.E. Feb 18. Game Developers Choice Mar 2. BAFTA Apr 14. We'll edit after Steam / D.I.C.E. / GDCA, then run a final BAFTA pass. Pending awards don't get a free honesty grade.",
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "GTA 6 spent most of 2026 available to players",
          verdict: "false",
          note: "Rockstar launched it Nov 19, 2026. Inclusive calendar math to Dec 31 is 43 days. From launch to The Game Awards on Dec 10 is 22 calendar days.",
          url: ROCKSTAR_OUT,
        },
        {
          claim: "The Game Awards waited until people finished the story",
          verdict: "false",
          note: "Guides put a typical story run around 40–80+ hours. Twenty-two days after launch, reviewers and day-one grinders could be done. Most of the audience was still mid-Leonida when the trophy hit the stage.",
          url: HLTB_NOTE,
        },
        {
          claim: "Golden Joystick also crowned GTA 6",
          verdict: "false",
          note: "Ultimate Game of the Year went to Resident Evil Requiem on Nov 11 — eight days before GTA 6 shipped. Different race, different calendar.",
          url: GJA_BBC,
        },
        {
          claim: "Every 'GOTY' measures the same thing",
          verdict: "false",
          note: "Staff taste, public votes, peer academies, platform blogs and store ballots are different sports wearing the same jersey.",
          url: GOTY_RECAP,
        },
      ],
    },
    { type: "h2", text: "The Scoreboard So Far" },
    {
      type: "p",
      text: `Here's the mid-December pile, not a vibes bracket. Consensus aggregators already have [GTA 6 running away with critic #1 finishes](${GOTY_RECAP}), with the Zelda: Ocarina of Time remake and Resident Evil Requiem filling out the podium. The outliers are the story.`,
    },
    {
      type: "list",
      items: [
        `[The Game Awards](${TGA_WINNERS}) — GTA 6 (jury + fan blend; near sweep)`,
        `[IGN](${IGN_GOTY}) — GTA 6 (staff vote)`,
        `[GameSpot](${GS_GOTY}) — GTA 6 (staff editorial)`,
        `[GamesRadar+](${GR_GOTY}) — GTA 6 (staff ranked list)`,
        `[Golden Joystick](${GJA_BBC}) — Resident Evil Requiem (public vote, pre-GTA)`,
        `[PC Gamer](${PCG_GOTY}) — Big Walk (staff debate; PC lane)`,
        `[Japan Game Awards](${JAPAN}) — Pokémon Pokopia (committee + public; Jun 2025–May 2026 window)`,
        `[Steam Awards](${STEAM_AWARDS}) — pending Jan 2 (finalists exclude GTA 6 entirely)`,
      ],
    },
    { type: "h2", text: "True GOTY: The Formula" },
    {
      type: "p",
      text: `We're not doing "trust me, bro." Weighted scorecard across games that won something or lived in top fives:`,
    },
    {
      type: "list",
      ordered: true,
      items: [
        "Critic consensus (30%) — #1 finishes and top-5 frequency",
        "Industry / peer weight (25%) — TGA now; D.I.C.E., GDCA, BAFTA when they land",
        "Player voice (20%) — Golden Joystick, Steam, Players' Voice (fan-campaign risk noted)",
        "Platform breadth (15%) — multi-platform reach vs one store / one region",
        "Eligibility honesty (10%) — cutoffs, remakes, could the year's biggest game even enter?",
      ],
    },
    {
      type: "p",
      text: `**Mid-December call: Grand Theft Auto VI still wins the weighted "true GOTY"** — with a permanent asterisk. Critic consensus and TGA are a landslide. Player voice is split because Golden Joystick ran before it existed and Steam's ballot can't include it. Eligibility honesty is where it loses points on purpose: a 43-day resident should not get a clean 10/10 on "year-long race fairness," even if the game itself is a monster.`,
    },
    {
      type: "callout",
      tone: "warn",
      title: "Best game ≠ fairest GOTY race",
      text: "Sales, Metacritic and category sweeps are not the cheat. The cheat is selling a November release as the champion of a twelve-month season, then engraving 'Game of the Year' like the other ten months were a warm-up act.",
    },
    {
      type: "image",
      src: GTA_SHOT,
      alt: "Vice City streets and neon in Grand Theft Auto VI",
      caption: "Consensus champ on the weighted card — still carrying the 43-day asterisk. Image: Rockstar Games, via Xbox Store.",
    },
    {
      type: "game",
      slug: "grand-theft-auto-vi",
      note: "True GOTY on our weighted card — asterisk for the calendar.",
    },
    {
      type: "timeline",
      items: [
        {
          date: "2026-11-11",
          text: "Golden Joystick crowns Resident Evil Requiem Ultimate GOTY (public vote).",
          url: GJA_BBC,
        },
        {
          date: "2026-11-19",
          text: "GTA 6 launches on PS5 and Xbox Series X|S.",
          url: ROCKSTAR_OUT,
        },
        {
          date: "2026-11-20",
          text: "TGA eligibility cutoff — GTA 6 barely makes the ballot.",
          url: TGA_POLYGON,
        },
        {
          date: "2026-12-10",
          text: "The Game Awards names GTA 6 Game of the Year on day 22.",
          url: TGA_WINNERS,
        },
        {
          date: "2026-12-16",
          text: "PC Gamer names Big Walk its GOTY.",
          url: PCG_GOTY,
        },
        {
          date: "2027-01-02",
          text: "Steam Awards winners (our first edit target).",
          url: STEAM_AWARDS,
        },
        {
          date: "2027-02-18",
          text: "D.I.C.E. Awards — peer academy GOTY.",
          url: DICE,
        },
        {
          date: "2027-03-02",
          text: "Game Developers Choice Awards.",
          url: GDCA,
        },
        {
          date: "2027-04-14",
          text: "BAFTA Games Awards — final industry pass.",
          url: BAFTA,
        },
      ],
    },
    { type: "h2", text: "Most Honest Award" },
    {
      type: "p",
      text: `Honesty isn't "picked the game I like." It's: transparent method, fair eligibility for what it claims to be, and owning its lane instead of cosplaying as the one true GOTY.`,
    },
    {
      type: "p",
      text: `**Mid-December crown: PC Gamer** — for [Big Walk](${PCG_GOTY}). Why we call that honest:`,
    },
    {
      type: "list",
      ordered: true,
      items: [
        `**They publish the method.** Staff nominate, then argue it out on a call and assign awards to games — not a mystery "academy" with no split disclosed ([PC Gamer](${PCG_GOTY})).`,
        "**They own the lane.** The badge is PC Gamer's Game of the Year, not 'the planet has spoken.' Niche taste with a label that matches the niche.",
        "**They voted after the year actually got its late bombs.** GTA 6 was out. TGA had already happened. No early-bird crown pretending the November slate didn't exist.",
        `**The pick can be weird without lying.** Big Walk is a contrarian PC magazine choice. Contrarian ≠ deceitful. You can clown the Xbox-boycott / Windows-store irony ([we did](${OUR_PCG})) and still admit the process isn't laundering a three-week release into 'the year.'`,
        "**Honorable mention: Golden Joystick.** Openly a public popularity contest. That's honest branding — with the hard asterisk that GTA 6 couldn't enter because the show was Nov 11.",
      ],
    },
    {
      type: "checklist",
      title: "Honesty report card — problems we looked for (red = failed)",
      items: [
        {
          text: "Hides how winners are picked",
          hit: false,
          note: "PC Gamer spells out nominations + debate. Pass.",
        },
        {
          text: "Sells a niche pick as universal GOTY",
          hit: false,
          note: "Branded as PC Gamer's awards. Pass.",
        },
        {
          text: "Runs before the year's biggest game can enter, then pretends the race was complete",
          hit: false,
          note: "Voted after GTA 6 and TGA. Pass.",
        },
        {
          text: "Pretends one magazine's taste is the same as a peer academy",
          hit: false,
          note: "They don't. That's why they get the honest crown.",
        },
      ],
    },
    {
      type: "image",
      src: BW_SHOT,
      alt: "Players exploring the coastal island in Big Walk",
      caption: "PC Gamer's GOTY: niche lane, open process. Image: House House / Panic, via Steam.",
    },
    {
      type: "game",
      slug: "big-walk",
      note: "Not our true GOTY — the honest PC magazine pick.",
    },
    { type: "h2", text: "Most Deceitful Award" },
    {
      type: "p",
      text: `Deceitful here means the trophy marketing outruns the method. Not "GTA 6 is bad." Not "fans are stupid." The jersey says Game of the *Year* while the stopwatch says otherwise.`,
    },
    {
      type: "p",
      text: `**Mid-December crown: The Game Awards.** Why we call that deceitful (we already [logged the night](${OUR_TGA})):`,
    },
    {
      type: "list",
      ordered: true,
      items: [
        "**Calendar sleight.** GTA 6 launched Nov 19. TGA crowned it GOTY on Dec 10 — **22 calendar days** later, with only **43 days** of 2026 on the board by year-end. That is not a year-long race; it's a late entry stamped as the season.",
        "**Finished-the-story problem.** Typical story length lands around 40–80+ hours. Crowning GOTY before most of the audience hits credits sells a verdict most voters couldn't have earned the long way.",
        "**Mushy method, definitive branding.** Jury ballots plus a smaller fan slice get marketed as the night that settles the medium — without a clear published split that would let you audit how much was taste vs heat.",
        "**Spectacle is the product.** Trailers, categories and stage time are the show. The GOTY sticker is brand fuel for an ad broadcast that needed a coronation, not a patient peer review.",
        `**Barely eligible, fully crowned.** Coverage noted GTA 6 barely cleared the [Nov 20 cutoff](${TGA_POLYGON}). Scraping under the wire and then sweeping the top prize is legal. Selling it as a clean Game of the *Year* is the foul.`,
      ],
    },
    {
      type: "p",
      text: `**Runner-up for deceit: Steam Awards (pending Jan 2).** Why it already earns the side-eye before winners drop:`,
    },
    {
      type: "list",
      items: [
        `The [GOTY finalist ballot](${STEAM_AWARDS}) excludes GTA 6 entirely — fine as a Steam contest, deceitful if the internet treats the winner like the same universal belt.`,
        "Calling it Game of the Year while the year's defining release can't appear is scope bait with a trophy attached.",
      ],
    },
    {
      type: "checklist",
      title: "Deceit red flags — problems that stuck (red = failed)",
      items: [
        {
          text: "Calendar sleight: crowns a game that barely lived in the eligibility year",
          hit: true,
          note: "TGA: 22 days from launch to the envelope.",
        },
        {
          text: "Mushy methodology sold as definitive",
          hit: true,
          note: "Jury + fans, marketed as settled fact.",
        },
        {
          text: "Spectacle dilutes the top prize",
          hit: true,
          note: "The show needs a coronation more than a slow audit.",
        },
        {
          text: "Scope bait: store ballot sold as universal GOTY",
          hit: true,
          note: "Steam's finalists lock GTA 6 out of its own 'GOTY' race.",
        },
      ],
    },
    {
      type: "image",
      src: RE_SHOT,
      alt: "A tense corridor scene from Resident Evil Requiem",
      caption: "Golden Joystick's Ultimate GOTY — won before GTA 6 existed. Image: Capcom, via Steam.",
    },
    {
      type: "game",
      slug: "resident-evil-requiem",
      note: "Public-vote champion of the pre-GTA race.",
    },
    { type: "h2", text: "What Still Matters Later" },
    {
      type: "p",
      text: `Peer academies are the slow ones, and that's fine. [D.I.C.E.](${DICE}), [GDCA](${GDCA}) and [BAFTA](${BAFTA}) get months with the games. If they rubber-stamp GTA 6 after a full season of play, the asterisk shrinks. If they don't, the mid-December consensus looks even more like a rush job. Steam on Jan 2 is the first patch: whatever wins, remember the ballot never had GTA 6 on it.`,
    },
    {
      type: "poll",
      id: "goty-2026-true-goty",
      question: "Mid-December: which game is the true 2026 GOTY?",
      options: [
        "GTA 6 (with the calendar asterisk)",
        "Resident Evil Requiem",
        "Big Walk",
        "Something else still cooking",
      ],
    },
    {
      type: "poll",
      id: "goty-2026-most-honest",
      question: "Most honest GOTY award so far?",
      options: [
        "PC Gamer (staff, owns the PC lane)",
        "Golden Joystick (public vote, early)",
        "The Game Awards (jury + fans)",
        "Japan Game Awards",
      ],
    },
    {
      type: "poll",
      id: "goty-2026-most-deceitful",
      question: "Most deceitful GOTY branding so far?",
      options: [
        "The Game Awards (22-day champion)",
        "Steam Awards (no GTA 6 on the ballot)",
        "Golden Joystick (pre-GTA 'ultimate')",
        "They're all marketing",
      ],
    },
    { type: "h2", text: "Our Take" },
    {
      type: "p",
      text: `I'm not here to argue GTA 6 is mid. The reviews, the sales and the craft case are real. I'm here to argue that **"Game of the Year" should mean more than "best thing that shipped before Geoff's teleprompter."** Forty-three days is not a year. Twenty-two days is not enough for most players to finish a 50-hour story and then vote like elders. Call it the best launch of 2026. Call it the frontrunner. Carve the asterisk into the plaque until spring's peer awards have actually lived with it.`,
    },
  ],
  sources: [
    {
      title: "Rockstar — Grand Theft Auto VI: Out Now (Nov 19, 2026)",
      url: ROCKSTAR_OUT,
    },
    {
      title: "GameSpot — The Game Awards 2026 winners and nominees",
      url: TGA_WINNERS,
    },
    {
      title: "Polygon — GTA 6 Game Awards wins and eligibility cutoff",
      url: TGA_POLYGON,
    },
    {
      title: "IGN — The Best Game of 2026",
      url: IGN_GOTY,
    },
    {
      title: "GameSpot — Grand Theft Auto 6 Is GameSpot's GOTY 2026",
      url: GS_GOTY,
    },
    {
      title: "GamesRadar+ — The 25 best games of 2026",
      url: GR_GOTY,
    },
    {
      title: "PC Gamer — Game of the Year Awards 2026",
      url: PCG_GOTY,
    },
    {
      title: "BBC — Resident Evil Requiem sweeps Golden Joystick Awards",
      url: GJA_BBC,
    },
    {
      title: "Capcom — Resident Evil Requiem Golden Joystick wins",
      url: GJA_CAPCOM,
    },
    {
      title: "Steam Awards 2026 voting page",
      url: STEAM_AWARDS,
    },
    {
      title: "GOTY Recap — 2026 critic lists",
      url: GOTY_RECAP,
    },
    {
      title: "GamesRadar+ — How long is GTA 6?",
      url: HLTB_NOTE,
    },
    {
      title: "AIAS — 30th Annual D.I.C.E. Awards",
      url: DICE,
    },
    {
      title: "Game Developers Choice Awards — 2027 ceremony",
      url: GDCA,
    },
    {
      title: "BAFTA — 2027 Games Awards longlist",
      url: BAFTA,
    },
    {
      title: "Japan Game Awards — prize page",
      url: JAPAN,
    },
  ],
  facts: [
    {
      id: "tga-goty-2026",
      type: "review",
      game: "grand-theft-auto-vi",
      date: "2026-12-10",
      headline: "GTA 6 Wins Game of the Year at The Game Awards 2026",
      summary:
        "Rockstar's Grand Theft Auto VI took GOTY at The Game Awards on Dec 10, 2026, 22 calendar days after its Nov 19 launch.",
      sources: [TGA_WINNERS, TGA_POLYGON, ROCKSTAR_OUT],
    },
    {
      id: "gja-requiem-2026",
      type: "review",
      game: "resident-evil-requiem",
      date: "2026-11-11",
      headline: "Resident Evil Requiem Wins Golden Joystick Ultimate GOTY",
      summary:
        "Capcom's Resident Evil Requiem took Ultimate Game of the Year at the Golden Joystick Awards on Nov 11, 2026, before GTA 6 launched.",
      sources: [GJA_BBC, GJA_CAPCOM],
    },
    {
      id: "pcg-big-walk-2026",
      type: "review",
      game: "big-walk",
      date: "2026-12-16",
      headline: "PC Gamer Names Big Walk Its 2026 Game of the Year",
      summary:
        "PC Gamer's staff awards named House House's Big Walk Game of the Year for 2026.",
      sources: [PCG_GOTY],
    },
  ],
};

export default article;
