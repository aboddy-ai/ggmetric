import type { Article } from "@/lib/articles";

const GAMESTALK =
  "https://gamestalk.net/yakuza-yokoyama-female-fans-development-philosophy/";
const NERDSTASH =
  "https://thenerdstash.com/like-a-dragons-female-player-base-skyrocketed-to-nearly-40-but-rgg-boss-wont-cater-to-them-its-fine-if-they-all-leave/";
const KOTAKU =
  "https://kotaku.com/the-head-of-the-like-a-dragon-series-is-totally-cool-if-all-us-women-left-the-fandom-as-long-as-men-replaced-us-2001010367";
const KOTAKU_APOLOGY =
  "https://kotaku.com/yakuza-boss-regrets-how-recent-comments-about-female-players-were-interpreted-says-studio-will-continue-making-games-we-hope-will-resonate-with-adult-men-2001011432";
const GI =
  "https://gameinformer.com/2026/12/21/update-im-truly-sorry-says-rgg-studio-head-in-response-to-backlash-at-recent-comments";
const GD =
  "https://www.gamedeveloper.com/marketing/-it-s-fine-if-they-all-leave-rgg-studio-head-dismisses-growing-female-fanbase-in-livestream-appearance";
const IGN =
  "https://in.ign.com/yakuza/279951/i-dont-pander-to-them-rgg-boss-masayoshi-yokoyama-sparks-backlash-over-comments-about-female-yakuza";
const IGN_REPLY =
  "https://in.ign.com/like-a-dragon-pirate-yakuza-in-hawaii/280060/yakuza-studio-head-responds-after-stirring-controversy-by-saying-he-wouldnt-mind-if-female-rgg-fans";
const DOT =
  "https://dotesports.com/general/news/yakuza-yokoyama-female-fans-apology";
const GR =
  "https://www.gamesradar.com/games/yakuza-like-a-dragon/yakuza-boss-is-truly-sorry-for-saying-he-didnt-care-if-female-like-a-dragon-fans-dropped-the-series/";
const SEGA_SAMMY =
  "https://www.segasammy.co.jp/en/ir/individual/interviews/archive/archive_20241105/";
const SEGA_DATE = "https://www.sega.co.jp/en/release/260608_3.html";
const ABEMA = "https://www.youtube.com/watch?v=Ws3YUoBNhp0";
const GG = "https://ggmetric.com/games/stranger-than-heaven";
const SHOT =
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4260840";
const SHOT_STREET = `${SHOT}/f65464e2f5e566b75133e70b66835eaa1426b346/ss_f65464e2f5e566b75133e70b66835eaa1426b346.1920x1080.jpg`;
const SHOT_TOWN = `${SHOT}/3e647a8f13db648173828e0ab5f98361b3695617/ss_3e647a8f13db648173828e0ab5f98361b3695617.1920x1080.jpg`;
const SHOT_NIGHT = `${SHOT}/dde75984ccd7f1a6c957174b23cd4344bd0dbe44/ss_dde75984ccd7f1a6c957174b23cd4344bd0dbe44.1920x1080.jpg`;

const article: Article = {
  slug: "yokoyama-female-fans-could-leave",
  title: "Yokoyama Said Female Fans Could Leave. Is the Backlash Fair?",
  dek: "RGG Studio head Masayoshi Yokoyama said on a November broadcast that female Like a Dragon fans could all go, as long as men replaced them and sales held. The clip hit in mid-December, three weeks before Stranger Than Heaven.",
  seoTitle: "Yokoyama Said Female Fans Could Leave",
  seoDescription:
    "RGG head Masayoshi Yokoyama said female Like a Dragon fans could leave if men replaced them. Stranger Than Heaven stays Solid at Flop Risk 25.",
  published: "2026-12-25",
  author: "xebosley",
  purpose: "drama",
  verdict: {
    label: "Backlash Is Fair",
    text: "The Japanese line is real. A studio can keep making the game it wants without rewriting it for a new crowd. Telling a huge share of your players they can leave, as long as men replace them, is the part that earned this. Our Solid call on Stranger Than Heaven stays at Flop Risk 25 until launch says otherwise.",
  },
  tags: [
    "Drama Check",
    "Masayoshi Yokoyama",
    "Ryu Ga Gotoku Studio",
    "Like a Dragon",
    "STRANGER THAN HEAVEN",
    "Sega",
  ],
  gameSlugs: ["stranger-than-heaven"],
  studioSlugs: ["ryu-ga-gotoku-studio"],
  highlightIds: ["daf1b48d-f0a5-4607-9baa-7582e53c8d80"],
  heroGame: "stranger-than-heaven",
  blocks: [
    {
      type: "p",
      text: `RGG Studio head Masayoshi Yokoyama said on the November 11 episode of ABEMA Prime that female Like a Dragon fans could all leave, as long as men took their place and sales did not drop ([Gamestalk](${GAMESTALK}); [Kotaku](${KOTAKU})). The clip sat for a month, then spread in mid-December, with Stranger Than Heaven due January 15, 2027 ([Sega](${SEGA_DATE})).`,
    },
    {
      type: "stats",
      items: [
        {
          value: "~40%",
          label: "Female players now, Yokoyama's own estimate on the show",
          url: GAMESTALK,
        },
        {
          value: "9 in 10",
          label: "Event attendees he said are women",
          url: GAMESTALK,
        },
        {
          value: "Jan 15",
          label: "Stranger Than Heaven launch, including Game Pass",
          url: SEGA_DATE,
        },
        {
          value: "25",
          label: "Our Flop Risk for Stranger Than Heaven (Solid)",
          url: GG,
        },
      ],
    },
    {
      type: "game",
      slug: "stranger-than-heaven",
      note: "Solid, Flop Risk 25. Out January 15, 2027. The controversy has not moved the score.",
    },
    {
      type: "image",
      src: SHOT_STREET,
      alt: "A standoff on a wet Japanese street with men in happi coats facing the player in Stranger Than Heaven",
      caption:
        "Stranger Than Heaven is a period crime story about men with nowhere to go. The fight this month is about who the studio thinks the audience is. Image: RGG Studio, via Steam.",
    },
    { type: "h2", text: "What He Actually Said" },
    {
      type: "p",
      text: `The host asked whether the studio had started aiming the games at women after the audience changed. Yokoyama said the shift came from swapping Kazuma Kiryu for Ichiban Kasuga and moving to party combat, not from chasing a new crowd ([Gamestalk](${GAMESTALK}); [IGN](${IGN})). Then he answered the pandering question in one blunt run of Japanese.`,
    },
    {
      type: "quote",
      text: "if they were to all disappear it would be fine",
      who: "Masayoshi Yokoyama, translated by James Galizio for Kotaku",
      url: KOTAKU,
    },
    {
      type: "p",
      text: `Gamestalk's Japanese transcript has the same beat: he does not pander, they can all leave, as long as men keep playing, because he does not want sales to fall ([Gamestalk](${GAMESTALK})). Kotaku's independent translation matches that. The Nerd Stash translation is a little sharper, with "I don't pander to them," but the replacement line is the same ([The Nerd Stash](${NERDSTASH})).`,
    },
    {
      type: "youtube",
      id: "Ws3YUoBNhp0",
      title: "ABEMA Prime: Yokoyama on why Like a Dragon has so many female fans",
    },
    {
      type: "p",
      text: `Yokoyama also put numbers on the shift. He said the first game was about 99 to 1 male, and that women are now over 30 percent and close to 40 percent of players. Game Informer called those figures unsubstantiated estimates, not a published Sega census ([Game Informer](${GI})). Treat them as his numbers.`,
    },
    { type: "h2", text: "The Apology Did Not Walk It Back" },
    {
      type: "image",
      src: SHOT_TOWN,
      alt: "A man in a white shirt and hat walks a busy early-1900s Japanese shopping street in Stranger Than Heaven",
      caption:
        "The next RGG game is three weeks out. The studio head spent last week explaining a November comment. Image: RGG Studio, via Steam.",
    },
    {
      type: "p",
      text: `On December 19, Yokoyama posted on X after Yakuza Kiwami 3 and Dark Ties won a PlayStation Game Music Award. He said part of what he said on a certain show had caused a stir he did not intend, and that he was truly sorry, especially to longtime fans ([GamesRadar+](${GR}); [Dot Esports](${DOT})).`,
    },
    {
      type: "quote",
      text: "We'll continue making games that resonate with grown men.",
      who: "Masayoshi Yokoyama, translated by Game Informer",
      url: GI,
    },
    {
      type: "p",
      text: `He also said he values fans regardless of gender or age, and that he would not have appeared on the show with two female fans if that were false ([Kotaku](${KOTAKU_APOLOGY})). Fans who were already angry said the apology never named the women he had dismissed, and that it restated the adult-men brief in the same post ([IGN](${IGN_REPLY}); [Dot Esports](${DOT})). Sega had not issued its own statement as of Game Informer's December 21 update, and Dot Esports still said the same on December 22 ([Game Informer](${GI}); [Dot Esports](${DOT})).`,
    },
    {
      type: "timeline",
      items: [
        {
          date: "Nov 5, 2024",
          text: "In a Sega Sammy interview, Yokoyama said he was grateful female players were rising and had no plan to change the game content for that.",
          url: SEGA_SAMMY,
        },
        {
          date: "Nov 11, 2026",
          text: "Yokoyama appears on ABEMA Prime with two female fans and says female players can leave if men replace them.",
          url: GAMESTALK,
        },
        {
          date: "Dec 16, 2026",
          text: "Gamestalk publishes the Japanese transcript. The Nerd Stash runs an English writeup the same day.",
          url: NERDSTASH,
        },
        {
          date: "Dec 17, 2026",
          text: "Kotaku publishes an independent translation. Backlash spreads in Japan and the West.",
          url: KOTAKU,
        },
        {
          date: "Dec 19, 2026",
          text: "Yokoyama apologizes on X, says the line was taken out of context, and restates the adult-men brief.",
          url: GR,
        },
      ],
    },
    { type: "h2", text: "Does This Change Stranger Than Heaven?" },
    {
      type: "p",
      text: `Not on our board. Stranger Than Heaven is still a Solid, Flop Risk 25. The controversy is on the game page, and nothing after the December 4 baseline has moved the score ([GGMetric](${GG})). A clumsy interview is not a delay, a layoff, or a review. The game still has to ship on January 15 and earn the grade.`,
    },
    {
      type: "image",
      src: SHOT_NIGHT,
      alt: "Neon signs light the Kamurocho gate at night as men walk into the district in Stranger Than Heaven",
      caption:
        "Kamurocho at night, the district this studio has been selling for 20 years. Image: RGG Studio, via Steam.",
    },
    {
      type: "p",
      text: `The 2024 Sega Sammy interview already had the milder version of the same stance. Yokoyama said he was grateful female players were increasing and had no intention of changing the game content because of that ([Sega Sammy](${SEGA_SAMMY})). Game Developer noted the substance overlaps. The tone does not ([Game Developer](${GD})).`,
    },
    {
      type: "checklist",
      title: "Red Flags Around This Comment",
      items: [
        {
          text: "Studio head said female fans could leave",
          hit: true,
          note: "The Japanese transcript and two English translations carry that line.",
        },
        {
          text: "Apology left the remark standing",
          hit: true,
          note: "He said sorry for the stir and restated games for grown men.",
        },
        {
          text: "No Sega statement on the comments",
          hit: true,
          note: "Game Informer and Dot Esports both said Sega had not commented.",
        },
        {
          text: "Flop Risk already moved on this controversy",
          hit: false,
          note: "Our page still shows Solid, Flop Risk 25, with no post-baseline move.",
        },
        {
          text: "Launch date slipped after the backlash",
          hit: false,
          note: "Sega still lists January 15, 2027.",
        },
      ],
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "Yokoyama said female fans could all leave if men replaced them.",
          verdict: "true",
          note: "Gamestalk's Japanese transcript and Kotaku's independent translation both carry that line.",
          url: GAMESTALK,
        },
        {
          claim: "The clip was a mistranslation.",
          verdict: "false",
          note: "The Japanese original includes the leave-and-replace line. Some English writeups dropped the surrounding talk about not changing the games. The wording itself is real.",
          url: KOTAKU,
        },
        {
          claim: "The apology retracted the remark.",
          verdict: "false",
          note: "He apologized for the stir, said the line was taken out of context, and restated that the studio makes games for grown men.",
          url: GI,
        },
        {
          claim: "Female fans are leaving the series in droves.",
          verdict: "unproven",
          note: "Dot Esports reported that some fans said they were leaving. Nobody has published sales or player data showing a mass exit.",
          url: DOT,
        },
      ],
    },
    {
      type: "studio",
      slug: "ryu-ga-gotoku-studio",
      note: "Yokoyama has run the studio since 2021. Stranger Than Heaven is the next game on our board.",
    },
    { type: "h2", text: "Our Take" },
    {
      type: "p",
      text: "A studio does not owe anyone a rewrite. Like a Dragon got bigger because the games were good, and women showed up without being chased. Yokoyama already said that in 2024, and he said it like a person who was glad they came.",
    },
    {
      type: "p",
      text: "The November line is a different sentence. If your pitch is \"we make the game we want,\" say that. Do not add that a huge share of the room can leave as long as someone else buys the same number of copies. Then do not apologize by repeating the grown-men brief. Our call on Stranger Than Heaven stays Solid at 25. Play it or skip it on the game, not on a bad interview. The grade still lands 60 days after launch.",
    },
    {
      type: "poll",
      id: "yokoyama-female-fans-could-leave",
      question: "Did Yokoyama's apology fix this?",
      options: [
        "No. He restated the same brief",
        "Yes. He said he values every fan",
        "The original line was fine",
        "I care about the next game, not the interview",
      ],
    },
  ],
  sources: [
    { title: "Gamestalk: Yokoyama on female Like a Dragon fans", url: GAMESTALK },
    { title: "The Nerd Stash: Yokoyama says female fans can leave", url: NERDSTASH },
    { title: "Kotaku: Like a Dragon studio head on female fans", url: KOTAKU },
    { title: "Kotaku: Yokoyama responds after the backlash", url: KOTAKU_APOLOGY },
    { title: "Game Informer: Yokoyama says he is truly sorry", url: GI },
    { title: "Game Developer: RGG head dismisses female fanbase", url: GD },
    { title: "IGN India: Yokoyama sparks backlash over female fans", url: IGN },
    { title: "IGN India: Yokoyama responds to the controversy", url: IGN_REPLY },
    { title: "Dot Esports: Yokoyama apologizes for female fan comments", url: DOT },
    { title: "GamesRadar+: Yokoyama says he is truly sorry", url: GR },
    { title: "Sega Sammy: 2024 interview on Ryu Ga Gotoku", url: SEGA_SAMMY },
    { title: "Sega: Stranger Than Heaven launches January 15, 2027", url: SEGA_DATE },
    { title: "ABEMA Prime: Yokoyama on Like a Dragon and female fans", url: ABEMA },
    { title: "GGMetric: Stranger Than Heaven", url: GG },
  ],
  facts: [
    {
      id: "yokoyama-female-fans-comment",
      type: "controversy",
      game: "stranger-than-heaven",
      date: "2026-12-17",
      headline: "Yokoyama Comments on Female Fans Draw Criticism",
      summary:
        "RGG Studio head Masayoshi Yokoyama said on a November ABEMA Prime broadcast that female Like a Dragon fans could leave as long as men took their place. He later apologized and restated that the studio makes games for grown men.",
      sources: [GAMESTALK, KOTAKU, GI],
    },
  ],
};

export default article;
