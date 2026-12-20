import type { Article } from "@/lib/articles";

const SHOT = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3017860";

const article: Article = {
  slug: "id-software-layoffs-new-game-studio-call",
  title: "Doom Studio Lost 136 Jobs, Then Confirmed a New Game. Will It Survive?",
  dek: "Xbox's July reset cut 136 roles at id Software, about three quarters of the studio by the filing's numbers. Four months later, Xbox confirmed a new id game with Hugo Martin directing. Here's our call.",
  seoTitle: "id Software Cut 136 Jobs. Can the Doom Studio Survive?",
  seoDescription: "Xbox cut 136 roles at id Software in July, then confirmed a new game directed by Hugo Martin in November. Our call on whether the Doom studio makes it.",
  published: "2026-12-20",
  author: "xebosley",
  purpose: "studio-call",
  verdict: {
    label: "It Survives, Smaller",
    text: "id kept its game director, its two offices and a run of hits nobody argues with. What it lost is depth and veterans. Expect the next game to take longer and aim tighter, but expect it.",
  },
  tags: ["id Software", "Doom", "Doom: The Dark Ages", "Xbox", "Bethesda", "Layoffs"],
  gameSlugs: [],
  studioSlugs: ["id-software"],
  highlightIds: [],
  heroGame: "doom-the-dark-ages",
  blocks: [
    {
      type: "p",
      text: "In July, Xbox's reset hit id Software hard. A Texas WARN notice confirmed 136 job cuts at the Doom studio: 96 at its Richardson headquarters and 40 remote roles ([Game Developer](https://gamedeveloper.com/business/report-around-half-of-the-id-software-team-have-been-laid-off)). On November 12, Xbox CEO Asha Sharma confirmed id is making a new game anyway, from its Texas and Frankfurt teams, directed by Hugo Martin ([games.gg](https://games.gg/news/id-software-new-game-after-layoffs/)).",
    },
    {
      type: "p",
      text: "So is this the studio that made Doom coming back, or a smaller team living off the name? GGMetric hasn't graded an id game yet (only the Doom Eternal DLCs are on our board, unscored), so this call runs on the red flags we use for Flop Risk.",
    },
    {
      type: "stats",
      items: [
        { value: "136", label: "Jobs cut at id in July, per a Texas WARN notice", url: "https://www.videogameschronicle.com/news/id-software-dev-claims-its-been-relegated-to-support-studio-size-as-136-layoffs-confirmed/" },
        { value: "~185", label: "id's reported headcount before the cuts", url: "https://tbreak.com/id-software-loses-staff-former-dev-says-doom/" },
        { value: "3M", label: "Doom: The Dark Ages players in about a week, id's biggest launch", url: "https://www.windowscentral.com/gaming/xbox/doom-the-dark-ages-3-million-players" },
        { value: "91", label: "Metacritic score for the Revelations expansion, released the same week as the cuts", url: "https://en.wikipedia.org/wiki/2026_in_video_games" },
      ],
    },
    {
      type: "image",
      src: `${SHOT}/ss_18de5ba08a6468e26bdc7a991fb00d3383e36d0c.1920x1080.jpg`,
      alt: "A siege battlefield in Doom: The Dark Ages, with cannons on a ruined wall above a valley full of demons",
      caption: "Doom: The Dark Ages, id's last full game, launched in May 2025. Image: id Software / Bethesda, via Steam.",
    },
    { type: "h2", text: "How Deep the Cuts Went" },
    {
      type: "p",
      text: "Early reports said id lost about half its staff ([Game Informer](https://gameinformer.com/2026/07/07/doom-developer-id-software-reportedly-loses-roughly-half-its-staff-to-layoffs)). The WARN filing points higher. Against a reported 185 people, 136 cuts is closer to three quarters ([TBreak](https://tbreak.com/id-software-loses-staff-former-dev-says-doom/)). Kotaku reported that Jerry Keehan, a designer going back to Doom 3, was among those let go ([Kotaku](https://kotaku.com/the-cuts-at-doom-maker-id-software-go-shockingly-deep-i-dont-see-how-they-make-a-game-with-that-team-2000713860)).",
    },
    {
      type: "quote",
      text: "Relegated to support studio size",
      who: "A laid-off id Software artist",
      url: "https://www.videogameschronicle.com/news/id-software-dev-claims-its-been-relegated-to-support-studio-size-as-136-layoffs-confirmed/",
    },
    {
      type: "p",
      text: "It also lost its old parent: id moved from ZeniMax Media to Bethesda Softworks in 2026 ([Wikipedia](https://en.wikipedia.org/wiki/Id_Software)). id pushed back days later. It said the cuts were spread across teams and that it still has the crew to build its games and tech. Microsoft said dozens of people still work on the id Tech engine across several locations ([games.gg](https://games.gg/news/id-software-responds-xbox-layoffs/)).",
    },
    {
      type: "quote",
      text: "The team today is about the same size we were when making Doom (2016).",
      who: "id Software, July 11, 2026",
      url: "https://games.gg/news/id-software-responds-xbox-layoffs/",
    },
    { type: "h2", text: "What id Still Has" },
    {
      type: "p",
      text: "The track record is the strongest thing on the sheet. The Dark Ages hit 3 million players about a week after launch, seven times faster than Doom Eternal ([Windows Central](https://www.windowscentral.com/gaming/xbox/doom-the-dark-ages-3-million-players)). Its Revelations expansion scored 91 on Metacritic, one of a handful of 2026 releases at 90 or higher ([Wikipedia](https://en.wikipedia.org/wiki/2026_in_video_games)). Hugo Martin, who led Doom Eternal and The Dark Ages, is directing the next one ([This Week in Video Games](https://thisweekinvideogames.com/news/id-software-confirms-work-on-a-new-game-following-layoffs/)).",
    },
    {
      type: "image",
      src: `${SHOT}/ss_bbb5ead71b9321c6ba9bfc8941917136f9961fdb.1920x1080.jpg`,
      alt: "First-person view in Doom: The Dark Ages, holding a shield saw and a heavy gun as horned demons charge across a burned field",
      caption: "Doom: The Dark Ages combat, the work Hugo Martin's team is building on. Image: id Software / Bethesda, via Steam.",
    },
    {
      type: "p",
      text: "Studio co-director Marty Stratton said in October there had been a very deliberate effort to keep id viable after the cuts ([games.gg](https://games.gg/news/id-software-new-game-after-layoffs/)). id also kept supporting Revelations, with a free wave-based Slaughter Mode on November 16. Studios on their way out don't usually ship free modes.",
    },
    {
      type: "checklist",
      title: "The Red Flags We'd Score on id Today",
      items: [
        { text: "Veterans walked out the door", hit: true, note: "136 roles cut, including people going back to the Doom 3 era." },
        { text: "The team was gutted", hit: true, note: "Roughly three quarters of a reported 185 people, by the WARN numbers. id says it's Doom (2016) sized." },
        { text: "The owner keeps reshuffling", hit: true, note: "Xbox's reset, and id now sits under Bethesda Softworks instead of ZeniMax Media." },
        { text: "Lost its game director", hit: false, note: "Hugo Martin is directing the new game." },
        { text: "Recent games missed", hit: false, note: "Biggest launch in id's history, then a 91 on Metacritic for the expansion." },
        { text: "Nothing in development", hit: false, note: "Xbox confirmed a new game on November 12." },
      ],
    },
    { type: "h2", text: "What People Are Claiming" },
    {
      type: "factcheck",
      items: [
        {
          claim: "id lost half its staff",
          verdict: "mixed",
          note: "That was the first report. The WARN notice shows 136 cuts, which is closer to three quarters of the reported 185 headcount. id says the team is about Doom (2016) size.",
          url: "https://tbreak.com/id-software-loses-staff-former-dev-says-doom/",
        },
        {
          claim: "id is dropping id Tech for Unreal",
          verdict: "unproven",
          note: "A laid-off artist claimed it. Microsoft says dozens of people still work on id Tech. Nothing official says id is switching.",
          url: "https://games.gg/news/id-software-responds-xbox-layoffs/",
        },
        {
          claim: "The new game is Doom",
          verdict: "unproven",
          note: "The Verge's Tom Warren reported it is. id's own statement only named the director and the two offices.",
          url: "https://gagadget.com/en/734057-id-software-is-making-a-new-game-but-wont-say-what/",
        },
        {
          claim: "Xbox is shutting id down",
          verdict: "false",
          note: "id isn't on Microsoft's closure or divestment lists, and Xbox confirmed a new id game in November.",
          url: "https://games.gg/news/id-software-responds-xbox-layoffs/",
        },
      ],
    },
    { type: "h2", text: "The Timeline" },
    {
      type: "timeline",
      items: [
        { date: "May 2025", text: "Doom: The Dark Ages launches and reaches 3 million players in about a week.", url: "https://www.windowscentral.com/gaming/xbox/doom-the-dark-ages-3-million-players" },
        { date: "Jul 6, 2026", text: "Xbox announces its reset: 3,200 jobs to go, 1,600 of them right away.", url: "https://gameinformer.com/2026/07/07/doom-developer-id-software-reportedly-loses-roughly-half-its-staff-to-layoffs" },
        { date: "Jul 2026", text: "The Revelations expansion launches the same week. It later scores 91 on Metacritic.", url: "https://en.wikipedia.org/wiki/2026_in_video_games" },
        { date: "Jul 8, 2026", text: "A Texas WARN notice confirms 136 cuts at id.", url: "https://gamedeveloper.com/business/report-around-half-of-the-id-software-team-have-been-laid-off" },
        { date: "Jul 11, 2026", text: "id says the team is about the size it was for Doom (2016).", url: "https://games.gg/news/id-software-responds-xbox-layoffs/" },
        { date: "Nov 12, 2026", text: "Xbox confirms a new id game from Texas and Frankfurt, directed by Hugo Martin.", url: "https://games.gg/news/id-software-new-game-after-layoffs/" },
        { date: "Nov 16, 2026", text: "Free Slaughter Mode update for Revelations owners.", url: "https://games.gg/news/id-software-new-game-after-layoffs/" },
      ],
    },
    { type: "h2", text: "Our Call" },
    {
      type: "p",
      text: "id makes it. Three of our six red flags hit, and they're the ones that slow a studio down, not the ones that kill it. The director, the series, the engine and a fanbase that just showed up in record numbers are all still there.",
    },
    {
      type: "p",
      text: "The risk is time. A team cut this hard ships slower, and Xbox just showed it will cut a studio right after a hit. If the next game lands before 2029 and looks like The Dark Ages, this call holds. If it slips for years or quietly becomes a support studio, the artist who said support studio size was right and we were wrong.",
    },
    {
      type: "image",
      src: `${SHOT}/ss_16b0964c1f3cd34f6952deafc0d82d7a1ec0a90e.1920x1080.jpg`,
      alt: "The Doom Slayer in spiked armor with a shield on his arm, standing in a burning forest",
      caption: "The Doom Slayer in Doom: The Dark Ages. Image: id Software / Bethesda, via Steam.",
    },
    { type: "studio", slug: "id-software", note: "Richardson, Texas, and Frankfurt. New game confirmed November 2026, director Hugo Martin." },
    {
      type: "poll",
      id: "id-software-next-game",
      question: "What should id's next game be?",
      options: [
        "More Doom, keep the medieval stuff",
        "A brand-new Quake",
        "Something new, not Doom or Quake",
        "A smaller, weirder side project",
      ],
    },
  ],
  sources: [
    { title: "Game Developer: 136 workers laid off at id Software", url: "https://gamedeveloper.com/business/report-around-half-of-the-id-software-team-have-been-laid-off" },
    { title: "VGC: id dev says studio relegated to support studio size as 136 layoffs confirmed", url: "https://www.videogameschronicle.com/news/id-software-dev-claims-its-been-relegated-to-support-studio-size-as-136-layoffs-confirmed/" },
    { title: "TBreak: id Software loses 136 staff", url: "https://tbreak.com/id-software-loses-staff-former-dev-says-doom/" },
    { title: "Game Informer: id reportedly loses roughly half its staff", url: "https://gameinformer.com/2026/07/07/doom-developer-id-software-reportedly-loses-roughly-half-its-staff-to-layoffs" },
    { title: "Kotaku: The cuts at id Software go shockingly deep", url: "https://kotaku.com/the-cuts-at-doom-maker-id-software-go-shockingly-deep-i-dont-see-how-they-make-a-game-with-that-team-2000713860" },
    { title: "games.gg: id Software responds to Xbox layoffs", url: "https://games.gg/news/id-software-responds-xbox-layoffs/" },
    { title: "games.gg: id Software confirms a new game after layoffs", url: "https://games.gg/news/id-software-new-game-after-layoffs/" },
    { title: "This Week in Video Games: id confirms work on a new game", url: "https://thisweekinvideogames.com/news/id-software-confirms-work-on-a-new-game-following-layoffs/" },
    { title: "Gagadget: id Software is making a new game, but won't say what", url: "https://gagadget.com/en/734057-id-software-is-making-a-new-game-but-wont-say-what/" },
    { title: "Windows Central: Doom: The Dark Ages reaches 3 million players", url: "https://www.windowscentral.com/gaming/xbox/doom-the-dark-ages-3-million-players" },
    { title: "Wikipedia: 2026 in video games", url: "https://en.wikipedia.org/wiki/2026_in_video_games" },
    { title: "Wikipedia: id Software", url: "https://en.wikipedia.org/wiki/Id_Software" },
  ],
  facts: [
    {
      id: "layoffs",
      type: "layoffs",
      studio: "id-software",
      date: "2026-07-08",
      headline: "WARN Notice Confirms 136 Layoffs at id Software",
      summary: "96 roles at the Richardson, Texas headquarters and 40 remote roles, part of Xbox's July reset.",
      sources: [
        "https://gamedeveloper.com/business/report-around-half-of-the-id-software-team-have-been-laid-off",
        "https://www.videogameschronicle.com/news/id-software-dev-claims-its-been-relegated-to-support-studio-size-as-136-layoffs-confirmed/",
      ],
    },
    {
      id: "new-game",
      type: "reveal",
      studio: "id-software",
      date: "2026-11-12",
      headline: "Xbox Confirms a New id Software Game Directed by Hugo Martin",
      summary: "The unnamed project comes from id's Texas and Frankfurt teams.",
      sources: [
        "https://games.gg/news/id-software-new-game-after-layoffs/",
        "https://thisweekinvideogames.com/news/id-software-confirms-work-on-a-new-game-following-layoffs/",
      ],
    },
  ],
};

export default article;
