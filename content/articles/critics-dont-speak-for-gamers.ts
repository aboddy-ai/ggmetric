import type { Article } from "@/lib/articles";

const ZD_10K =
  "https://www.sec.gov/Archives/edgar/data/1084048/000108404826000021/annualreport2025.htm";
const FUTURE =
  "https://futureplc.com/wp-content/uploads/2025/12/FINAL-FY-2025-results-for-upload.pdf";
const FANDOM_ADS =
  "https://www.inc.com/ben-sherry/how-fandom-uses-ai-to-turn-your-obsessions-into-gold/91145315";
const TGA_SLOTS =
  "https://kotaku.com/game-awards-geoff-keighley-tickets-trailers-clair-obscur-2000652243";
const BADGES = "https://www.themarysue.com/pcmag-awards/";
const GERSTMANN_2007 =
  "https://www.gamespot.com/articles/gerstmann-gamespot-part-ways/1100-6183603/";
const GERSTMANN =
  "https://kotaku.com/yes-a-games-writer-was-fired-over-review-scores-5893785";
const PR =
  "https://www.gamedeveloper.com/business/pr-and-the-game-media-how-pr-shapes-what-you-think-about-games";
const STUDY = "https://doi.org/10.1145/3359242";
const IGN_POLICY = "https://corp.ign.com/review-practices";
const ART = "/articles/critics-dont-speak-for-gamers";

const article: Article = {
  slug: "critics-dont-speak-for-gamers",
  title: "Critics Don't Speak for Gamers. The Score Is a Product.",
  dek: "A critic number looks like a public verdict. The sites that print it still live on ads, and they also sell the badge, the trailer slot, and the buy link around that number. That is a different job from the person who paid for the game.",
  seoTitle: "Critic Scores Sit Next to Ads and Badges",
  seoDescription:
    "Ziff Davis gaming took $124.2 million in ads and performance marketing in 2025. The critic score sits next to products a publisher can buy.",
  published: "2026-12-19",
  author: "xebosley",
  purpose: "drama",
  verdict: {
    label: "The Score Is Inventory",
    text: "Critics can be honest and still not speak for gamers. The number gathers an audience that gets sold through ads, and the badge and trailer around it are products a publisher can buy.",
  },
  tags: [
    "Drama Check",
    "Reviews",
    "Critics",
    "Metacritic",
    "IGN",
    "The Game Awards",
  ],
  gameSlugs: [],
  studioSlugs: [],
  highlightIds: [],
  heroImage: `${ART}/cover.jpg`,
  coverImage: `${ART}/cover.jpg`,
  blocks: [
    {
      type: "p",
      text: `Ziff Davis, the company that owns IGN, booked [\$124.2 million](${ZD_10K}) in advertising and performance marketing from Gaming and Entertainment in 2025. That is the business. The review gathers the audience. The audience is what gets sold.`,
    },
    {
      type: "stats",
      items: [
        {
          value: "$124.2M",
          label: "Ziff Davis gaming ads and performance marketing, 2025",
          url: ZD_10K,
        },
        {
          value: "29%",
          label: "Future consumer revenue from digital ads, year to Sept 2025",
          url: FUTURE,
        },
        {
          value: "$450K",
          label: "Reported top price for a 60-second Game Awards trailer, 2025",
          url: TGA_SLOTS,
        },
        {
          value: "35%+",
          label: "Metacritic games where critic and user scores split by two grades or more",
          url: STUDY,
        },
      ],
    },
    { type: "h2", text: "Ads Did Not Go Away" },
    {
      type: "p",
      text: `The idea that big review sites no longer make money from ads and traffic does not match the filings. Ziff Davis gaming took [\$124.2 million](${ZD_10K}) from ads and performance marketing in 2025, against [\$59.3 million](${ZD_10K}) from subscriptions and licensing. Future, which owns PC Gamer and GamesRadar, still lists digital ads as [29 percent](${FUTURE}) of consumer revenue and affiliate sales as [16 percent](${FUTURE}). Fandom, which owns GameSpot and Metacritic, has said ads are about [80 percent](${FANDOM_ADS}) of its revenue.`,
    },
    {
      type: "image",
      src: `${ART}/money.png`,
      alt: "Portrait chart comparing Ziff Davis gaming ad revenue with subscription revenue, plus badges, trailers and buy links",
      caption:
        "Ziff Davis gaming ads and subscriptions in 2025, with badges, trailers and buy links listed under them. Illustration: GGMetric, from the Ziff Davis 10-K.",
      portrait: true,
    },
    {
      type: "p",
      text: "Ads are still the main line in those filings. Badges, trailers and buy links are the extra product sitting on the same shelf as the score.",
    },
    { type: "h2", text: "What Gets Sold Around the Number" },
    {
      type: "p",
      text: `The Game Awards is the loud version. Kotaku reported that a 60-second trailer at the 2025 show could cost up to [\$450,000](${TGA_SLOTS}), and a three-minute slot could cost over [\$1 million](${TGA_SLOTS}). Some award categories are sponsored. Developers told Kotaku that nominated studios often get [two tickets](${TGA_SLOTS}) and have to buy the rest. The show sells the stage.`,
    },
    {
      type: "p",
      text: `The quiet version is the badge. In 2013, Ziff Davis told Minecraft creator Markus Persson that PCMag had given the game a pile of awards, including Game of the Year, then offered the logo files at [\$500 each](${BADGES}), or \$6,000 for all 13. He posted the email and called them scam artists. The award was real. The right to print it was a product.`,
    },
    {
      type: "image",
      src: `${ART}/awards.png`,
      alt: "Portrait card listing a reported $450,000 Game Awards trailer slot and a $500 PCMag award logo",
      caption:
        "A reported Game Awards trailer price and the 2013 PCMag logo offer. Illustration: GGMetric, from Kotaku and The Mary Sue.",
      portrait: true,
    },
    {
      type: "timeline",
      items: [
        {
          date: "2007",
          text: "GameSpot fires editorial director Jeff Gerstmann. The company says the exit was unrelated to any advertiser.",
          url: GERSTMANN_2007,
        },
        {
          date: "2012",
          text: "Gerstmann and Kotaku say the firing followed fights over review scores, including threats to pull ad money.",
          url: GERSTMANN,
        },
        {
          date: "2013",
          text: "Ziff Davis offers Minecraft award logos at $500 each.",
          url: BADGES,
        },
        {
          date: "2025",
          text: "Game Awards trailer slots are reported at up to $450,000 for 60 seconds.",
          url: TGA_SLOTS,
        },
      ],
    },
    { type: "h2", text: "Access Is the Pressure" },
    {
      type: "p",
      text: `IGN says ads do not touch scores and that sales and editorial are separate ([IGN](${IGN_POLICY})). That can be true for the person writing the review. Our take is that the job still runs on review copies, embargoes, and the next invite. A former Rockstar publicist told Game Developer that PR can move a score by [about half a point](${PR}), and that the company tracked reviewers one by one.`,
    },
    {
      type: "quote",
      text: "I think PR can influence scores, definitely.",
      who: "Todd Zuniga, former Rockstar publicist, via Game Developer",
      url: PR,
    },
    {
      type: "p",
      text: `The hard case is still Gerstmann. GameSpot said in 2007 that his firing had nothing to do with an advertiser ([GameSpot](${GERSTMANN_2007})). In 2012, Kotaku reported that he confirmed the exit came after clashes with management and advertisers over review scores ([Kotaku](${GERSTMANN})). One firing is not every critic. It shows the score can have a cost.`,
    },
    {
      type: "checklist",
      title: "Red Flags on a Critic Score",
      items: [
        {
          text: "The site still lives on publisher ads",
          hit: true,
          note: "Ziff Davis gaming ads and performance marketing were $124.2 million in 2025.",
        },
        {
          text: "Award logos have been licensed for a fee",
          hit: true,
          note: "PCMag asked $500 a badge in 2013.",
        },
        {
          text: "The awards show sells trailer time",
          hit: true,
          note: "Reported at up to $450,000 for 60 seconds in 2025.",
        },
        {
          text: "Review scores sold for cash",
          hit: false,
          note: "No filing or reported case shows a publisher buying the number itself.",
        },
        {
          text: "Critics and players split by two grades on more than a third of games",
          hit: true,
          note: "A 2019 study found that gap on more than 35 percent of the games it counted.",
        },
      ],
    },
    {
      type: "image",
      src: `${ART}/split.png`,
      alt: "Portrait card saying more than 35 percent of counted Metacritic games split critic and user scores by two grades or more",
      caption:
        "Critic and user scores split by two grades or more on more than 35 percent of games in a 2019 Metacritic study. Illustration: GGMetric.",
      portrait: true,
    },
    {
      type: "factcheck",
      items: [
        {
          claim:
            "Review sites make their money from selling awards and reviews, not from ads.",
          verdict: "false",
          note: "Ziff Davis gaming ads and performance marketing were $124.2 million in 2025. Future still gets 29 percent of consumer revenue from digital ads. Fandom has said ads are about 80 percent of revenue.",
          url: ZD_10K,
        },
        {
          claim: "Critics are bought.",
          verdict: "mixed",
          note: "Cash bribes across the press are unproven. Access, ads, badge licenses, and trailer slots are on the record. GameSpot denied advertiser pressure in the Gerstmann firing. He later tied the exit to review-score fights.",
          url: GERSTMANN,
        },
        {
          claim: "The Game Awards is more of a trailer show than an awards show.",
          verdict: "mixed",
          note: "A Guardian writer reckoned about two hours of a three-hour 2022 show were ads or trailers. Keighley has said the show balances awards and announcements. Nobody has shown that Game of the Year itself is for sale.",
          url: "https://www.theguardian.com/games/2022/dec/14/pushing-buttons-the-game-awards",
        },
        {
          claim: "A critic score tells you what players think.",
          verdict: "false",
          note: "Expert and amateur ratings split by two grades or more on more than 35 percent of 14,111 games in a 2019 study of Metacritic reviews.",
          url: STUDY,
        },
      ],
    },
    { type: "h2", text: "Use the Number. Don't Marry It." },
    {
      type: "p",
      text: "I still read reviews. A critic who finishes the game and names the flaw is useful. I just don't treat the score as a gamer verdict. The person who paid, waited for the patch, and lives with the frame rate is scoring a different thing.",
    },
    {
      type: "callout",
      tone: "info",
      title: "Before you spend the money",
      text: "Read the review text, not just the number. Check whether the site discloses a review copy. Look at store ratings from people who own the game. If the critic score and the player score are miles apart, believe the gap until you know why.",
    },
    {
      type: "poll",
      id: "critics-dont-speak-for-gamers-trust",
      question: "Before you buy, whose number do you trust more?",
      options: [
        "The critic score",
        "Store ratings from people who own it",
        "A friend who plays my genre",
        "I wait and watch a long play",
      ],
    },
    {
      type: "p",
      text: "Critics don't speak for gamers because their number is built for a different customer. The score can still be useful. It is not a receipt from the person who spent the money.",
    },
  ],
  sources: [
    {
      title: "Ziff Davis Form 10-K for the year ended December 31, 2025",
      url: ZD_10K,
    },
    {
      title: "Future plc full year results for the year ended 30 September 2025",
      url: FUTURE,
    },
    {
      title: "Inc.: Fandom says about 80 percent of revenue comes from advertising",
      url: FANDOM_ADS,
    },
    {
      title: "Kotaku: The Game Awards trailer slots and ticket prices",
      url: TGA_SLOTS,
    },
    {
      title: "The Mary Sue: PCMag asked Minecraft to pay for award logos",
      url: BADGES,
    },
    {
      title: "GameSpot: Gerstmann and GameSpot part ways",
      url: GERSTMANN_2007,
    },
    {
      title: "Kotaku: Gerstmann says he was fired over review scores",
      url: GERSTMANN,
    },
    {
      title: "Game Developer: how PR shapes game coverage",
      url: PR,
    },
    {
      title: "Santos, Lemmerich, Strohmaier and Helić, What's in a Review, 2019",
      url: STUDY,
    },
    {
      title: "The Guardian: the Game Awards as a trailer show",
      url: "https://www.theguardian.com/games/2022/dec/14/pushing-buttons-the-game-awards",
    },
    {
      title: "IGN review practices",
      url: IGN_POLICY,
    },
  ],
};

export default article;
