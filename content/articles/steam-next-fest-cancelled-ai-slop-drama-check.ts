import type { Article } from "@/lib/articles";

const ART = "/articles/steam-next-fest-cancelled-ai-slop-drama-check";

const article: Article = {
  slug: "steam-next-fest-cancelled-ai-slop-drama-check",
  title: "Valve Cancelled Steam Next Fest. Is AI Slop Really to Blame?",
  dek: "Valve scrapped February's Next Fest and then blocked developers from running their own. Players blame AI-made games. Valve never said the word. We checked who's right.",
  seoTitle: "Valve Cancels Steam Next Fest: Is AI Slop to Blame?",
  seoDescription: "Valve cancelled the Feb 2027 Steam Next Fest as releases hit 29,555 and half of October's games disclosed AI. Valve won't say AI. We fact-check the blame.",
  published: "2026-12-20",
  author: "xebosley",
  purpose: "drama",
  verdict: {
    label: "Mostly True, With an Asterisk",
    text: "The flood is real and AI-labeled games make up a big share of it. But Valve never blamed AI, and the people paying for the cleanup are human indies who lost their February launch plan.",
  },
  tags: ["Valve", "Steam", "Steam Next Fest", "AI", "Indie Games", "itch.io"],
  gameSlugs: [],
  studioSlugs: ["valve"],
  highlightIds: [
    "9fe9d7bb-3670-4a84-b2f8-8e2e7c2e9fa8",
    "55402b16-35ae-4ce6-b333-555018b3ce15",
  ],
  heroImage: `${ART}/hero.jpg`,
  coverImage: `${ART}/cover.jpg`,
  blocks: [
    {
      type: "p",
      text: "On November 30, Valve cancelled the Steam Next Fest that was set for February 22 to March 1, 2027 ([Inven Global](https://www.invenglobal.com/articles/29291/valve-cancels-february-2027-steam-next-fest)). Its reason: a surge in games, demos and DLC has backed up the review queue, and the fixes won't be ready by February ([TechRadar](https://www.techradar.com/gaming/pc-gaming/valve-cancels-next-fest-following-a-substantial-increase-in-games-flooding-onto-steam-as-pc-gamers-wonder-how-itll-fight-the-rising-tide-of-ai-slop)).",
    },
    {
      type: "p",
      text: "Players read that and filled in the blank themselves: AI slop. Valve's post doesn't mention AI once. Then on December 18 it told developers they can't fill the gap with their own demo events on Steam either ([GamesRadar+](https://www.gamesradar.com/games/valve-says-it-wont-let-steam-devs-set-up-alternatives-to-the-next-fest-it-canceled-as-ai-slop-floods-the-store/)).",
    },
    {
      type: "stats",
      items: [
        { value: "29,555", label: "Games released on Steam in 2026 by December 1, up from 21,170 in all of 2025", url: "https://godisageek.com/2026/12/steam-next-fest-cancelled-february-2027/" },
        { value: "49.9%", label: "Share of October 2026 Steam releases with an AI disclosure", url: "https://dexerto.com/gaming/almost-half-of-all-new-steam-games-use-ai-now-3423933" },
        { value: "Up to 12", label: "Business days for a build review in November, against a 3 to 5 day target", url: "https://godisageek.com/2026/12/steam-next-fest-cancelled-february-2027/" },
        { value: "June 14", label: "When the next Next Fest starts", url: "https://www.ggrecon.com/articles/steam-next-fest-february-2027-cancelled/" },
      ],
    },
    {
      type: "quote",
      text: "Canceling this edition to give us time to make improvements.",
      who: "Valve, Steamworks post, November 30",
      url: "https://exputer.com/news/industry/steam-next-fest-february-2027-cancelled/",
    },
    { type: "h2", text: "What Valve Actually Said" },
    {
      type: "p",
      text: "Valve gave three problems. Build reviews are running behind, more games than ever want into the fest, and new developers signing up through Steam Direct are waiting longer than normal to get set up ([Chip Dispatch](https://chipdispatch.com/articles/valve-cancels-next-fest-as-steam-drowns-in-ai-made-games)). It says it is hiring more review staff, building new tools, and adding more personal recommendations with a bit of randomness so new games still get seen.",
    },
    {
      type: "p",
      text: "That's it. No mention of AI, no mention of clones, no numbers. Games signed up for February were deregistered and can sign up for June, but only if they're still unreleased by then, because Next Fest is for upcoming games only ([Inven Global](https://www.invenglobal.com/articles/29291/valve-cancels-february-2027-steam-next-fest)).",
    },
    {
      type: "image",
      src: `${ART}/backlog.svg`,
      alt: "Bar chart: Steam releases rose from 21,170 in 2025 to 29,555 by December 1, 2026, and build reviews took up to 12 business days against Valve's 3 to 5 day target",
      caption: "Release counts from SteamDB and review times from Valve's November 3 Steamworks update, as reported by God is a Geek. Chart: GGMetric.",
    },
    { type: "h2", text: "Where the AI Blame Comes From" },
    {
      type: "p",
      text: "Steam has required developers to disclose generative AI content since January 2024. A fan analysis of about 63,600 Steam releases since then found 49.9% of October 2026 releases carried that label, up from 26.4% a year earlier and 1.7% when the rule started ([Dexerto](https://dexerto.com/gaming/almost-half-of-all-new-steam-games-use-ai-now-3423933)).",
    },
    {
      type: "p",
      text: "The same tally found disclosed games made up about 40% of 2026 releases but drew only about 12% of the reviews ([ShiftDelete](https://shiftdelete.net/en/steam-ai-disclosure)). In plain terms: a lot of AI-labeled games are going up, and very few people are playing them. GameDiscoverCo's Simon Carless says weekly releases are running three to four times last year's pace ([Tech or Coffee](https://techorcoffee.com/blog/valve-cancels-steam-next-fest-as-ai-games-flood-in)).",
    },
    {
      type: "image",
      src: `${ART}/ai-disclosure.svg`,
      alt: "Bar chart of the share of new Steam releases with an AI disclosure: 1.7% in January 2024, 13.2% across 2024, 24% across 2025, 26.4% in October 2025, 40.1% in 2026 through October and 49.9% in October 2026",
      caption: "Self-reported AI disclosures on new Steam releases, from a fan tally of Steam's public data reported by Dexerto. A label doesn't say how much of a game is AI-made. Chart: GGMetric.",
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "Valve blamed AI-made games for cancelling Next Fest",
          verdict: "false",
          note: "Valve's post blames review delays and the volume of games, demos and DLC. It doesn't mention AI. The AI link comes from players, press and the disclosure data.",
          url: "https://www.techradar.com/gaming/pc-gaming/valve-cancels-next-fest-following-a-substantial-increase-in-games-flooding-onto-steam-as-pc-gamers-wonder-how-itll-fight-the-rising-tide-of-ai-slop",
        },
        {
          claim: "Half of new Steam games are AI slop",
          verdict: "mixed",
          note: "49.9% of October releases carried an AI disclosure, but that's a self-reported label from a fan tally. Art is the most common use, and a label doesn't mean the whole game was generated.",
          url: "https://dexerto.com/gaming/almost-half-of-all-new-steam-games-use-ai-now-3423933",
        },
        {
          claim: "The AI flood is what broke the review queue",
          verdict: "mixed",
          note: "Volume is the documented cause, and AI-labeled games are a growing share of that volume. Valve hasn't said how much of the backlog they make up, so the exact share is unproven.",
          url: "https://godisageek.com/2026/12/steam-next-fest-cancelled-february-2027/",
        },
        {
          claim: "Developers can just run their own demo festival on Steam instead",
          verdict: "false",
          note: "On December 18 Valve said third-party events built broadly around demos won't qualify under its updated rules, citing the same review backlog.",
          url: "https://www.gamesradar.com/games/valve-says-it-wont-let-steam-devs-set-up-alternatives-to-the-next-fest-it-canceled-as-ai-slop-floods-the-store/",
        },
        {
          claim: "itch.io is running a February replacement",
          verdict: "true",
          note: "itch.io announced a festival for new games, demos and major updates in late February, with submissions open until February 15. It requires AI disclosure and bans bulk submissions.",
          url: "https://www.pcgamer.com/software/platforms/itch-io-steps-up-after-steam-steps-back-announces-a-games-festival-of-its-own-coming-in-february/",
        },
      ],
    },
    { type: "h2", text: "Who Pays for the Cleanup" },
    {
      type: "p",
      text: "Next Fest is where small games build wishlists before launch. Lose it, and a game launching between February and June has no fest at all: it can't join June once it's out. One Reddit developer called it brutal for anyone publishing in the first half of the year ([TechRadar](https://www.techradar.com/gaming/pc-gaming/valve-cancels-next-fest-following-a-substantial-increase-in-games-flooding-onto-steam-as-pc-gamers-wonder-how-itll-fight-the-rising-tide-of-ai-slop)).",
    },
    {
      type: "p",
      text: "The queue is already costing real launches. Studio Daimon says its tactical RPG Food Devils sat in review for nearly a month, slipped from November 3 to November 24, and saw Steam homepage views drop from at least 1.4 million to 17,000. Its director says he's selling his house to keep staff paid ([GamesRadar+](https://www.gamesradar.com/games/devs-of-fire-emblem-like-rpg-say-valves-screwups-cost-them-98-percent-of-their-steam-launch-momentum-im-now-selling-my-house/)).",
    },
    {
      type: "checklist",
      title: "Red Flags for an Indie Launching Between February and June",
      items: [
        { text: "February Next Fest is gone", hit: true, note: "Cancelled November 30, with no replacement Steam event." },
        { text: "Launching before June 14 locks you out of June too", hit: true, note: "Next Fest only takes unreleased games." },
        { text: "Third-party demo events on Steam are blocked", hit: true, note: "Valve won't accept broad demo showcases under its December 18 rules." },
        { text: "Reviews run past Valve's own target", hit: true, note: "Up to 12 business days in November, against 3 to 5." },
        { text: "Registration wiped for good", hit: false, note: "February sign-ups were deregistered, but unreleased games can sign up for June." },
        { text: "Nowhere else to show a demo", hit: false, note: "itch.io's late-February festival is open until February 15." },
      ],
    },
    {
      type: "quote",
      text: "As a result, we won't be accepting those submissions.",
      who: "Valve, on third-party demo events, December 18",
      url: "https://www.gamesradar.com/games/valve-says-it-wont-let-steam-devs-set-up-alternatives-to-the-next-fest-it-canceled-as-ai-slop-floods-the-store/",
    },
    { type: "h2", text: "How We Got Here" },
    {
      type: "timeline",
      items: [
        { date: "Jan 2024", text: "Steam starts requiring AI content disclosures. 1.7% of new releases carry one.", url: "https://shiftdelete.net/en/steam-ai-disclosure" },
        { date: "Oct 19, 2026", text: "October Next Fest opens. Players complain it's flooded with AI-made demos.", url: "https://www.techradar.com/gaming/pc-gaming/valve-cancels-next-fest-following-a-substantial-increase-in-games-flooding-onto-steam-as-pc-gamers-wonder-how-itll-fight-the-rising-tide-of-ai-slop" },
        { date: "Nov 3, 2026", text: "Valve says build reviews are taking up to 12 business days.", url: "https://godisageek.com/2026/12/steam-next-fest-cancelled-february-2027/" },
        { date: "Nov 30, 2026", text: "Valve cancels the February 2027 Next Fest.", url: "https://www.invenglobal.com/articles/29291/valve-cancels-february-2027-steam-next-fest" },
        { date: "Dec 1, 2026", text: "itch.io announces its own late-February festival.", url: "https://www.pcgamer.com/software/platforms/itch-io-steps-up-after-steam-steps-back-announces-a-games-festival-of-its-own-coming-in-february/" },
        { date: "Dec 2, 2026", text: "Food Devils' studio says review delays cost it most of its launch visibility.", url: "https://www.gamesradar.com/games/devs-of-fire-emblem-like-rpg-say-valves-screwups-cost-them-98-percent-of-their-steam-launch-momentum-im-now-selling-my-house/" },
        { date: "Dec 18, 2026", text: "Valve blocks third-party demo events meant to replace the fest.", url: "https://www.gamesradar.com/games/valve-says-it-wont-let-steam-devs-set-up-alternatives-to-the-next-fest-it-canceled-as-ai-slop-floods-the-store/" },
        { date: "Jun 14, 2027", text: "The next Steam Next Fest is scheduled to start.", url: "https://www.ggrecon.com/articles/steam-next-fest-february-2027-cancelled/" },
      ],
    },
    { type: "h2", text: "Our Take" },
    {
      type: "p",
      text: "The players are mostly right about the cause. Releases jumped by more than 8,000 in a year, and the AI-labeled share of October releases nearly doubled from a year earlier. You don't need Valve to say the word to see where the extra volume is coming from.",
    },
    {
      type: "p",
      text: "But Valve's fix punishes the wrong people. The AI shovelware doesn't care about Next Fest. The small human teams who planned a whole launch around it do. Game Oracle's Ross Burton suggested making games keep a store page for a set time before they can join the fest ([Tech or Coffee](https://techorcoffee.com/blog/valve-cancels-steam-next-fest-as-ai-games-flood-in)). That's the kind of filter that slows the spam without cancelling the show. June is the test.",
    },
    { type: "studio", slug: "valve", note: "Steam's owner. Next Fest returns June 14, 2027, if the fixes land in time." },
    {
      type: "poll",
      id: "steam-next-fest-ai-fix",
      question: "How should Steam deal with the flood before June?",
      options: [
        "Separate review queue for AI-labeled games",
        "Raise the $100 Steam Direct fee",
        "Require a store page months before Next Fest",
        "Hire more reviewers and change nothing else",
        "Let it burn, I'm on itch.io now",
      ],
    },
  ],
  sources: [
    { title: "Inven Global: Valve cancels February 2027 Steam Next Fest", url: "https://www.invenglobal.com/articles/29291/valve-cancels-february-2027-steam-next-fest" },
    { title: "TechRadar: Valve cancels Next Fest after a substantial increase in games", url: "https://www.techradar.com/gaming/pc-gaming/valve-cancels-next-fest-following-a-substantial-increase-in-games-flooding-onto-steam-as-pc-gamers-wonder-how-itll-fight-the-rising-tide-of-ai-slop" },
    { title: "eXputer: Valve cancels Steam Next Fest for February 2027", url: "https://exputer.com/news/industry/steam-next-fest-february-2027-cancelled/" },
    { title: "God is a Geek: Valve cancels February 2027 Next Fest over build review backlog", url: "https://godisageek.com/2026/12/steam-next-fest-cancelled-february-2027/" },
    { title: "GGRecon: Valve cancels February's Steam Next Fest", url: "https://www.ggrecon.com/articles/steam-next-fest-february-2027-cancelled/" },
    { title: "Chip Dispatch: Valve cancels Next Fest as Steam drowns in AI-made games", url: "https://chipdispatch.com/articles/valve-cancels-next-fest-as-steam-drowns-in-ai-made-games" },
    { title: "Dexerto: Almost half of all new Steam games use AI now", url: "https://dexerto.com/gaming/almost-half-of-all-new-steam-games-use-ai-now-3423933" },
    { title: "ShiftDelete: Steam AI disclosure labels now appear on half of new games", url: "https://shiftdelete.net/en/steam-ai-disclosure" },
    { title: "Tech or Coffee: Valve cancels Steam Next Fest as AI games flood in", url: "https://techorcoffee.com/blog/valve-cancels-steam-next-fest-as-ai-games-flood-in" },
    { title: "GamesRadar+: Valve won't let Steam devs set up alternatives to Next Fest", url: "https://www.gamesradar.com/games/valve-says-it-wont-let-steam-devs-set-up-alternatives-to-the-next-fest-it-canceled-as-ai-slop-floods-the-store/" },
    { title: "GamesRadar+: Food Devils devs say Valve's review delays cost them 98% of launch momentum", url: "https://www.gamesradar.com/games/devs-of-fire-emblem-like-rpg-say-valves-screwups-cost-them-98-percent-of-their-steam-launch-momentum-im-now-selling-my-house/" },
    { title: "PC Gamer: itch.io announces a games festival of its own in February", url: "https://www.pcgamer.com/software/platforms/itch-io-steps-up-after-steam-steps-back-announces-a-games-festival-of-its-own-coming-in-february/" },
  ],
};

export default article;
