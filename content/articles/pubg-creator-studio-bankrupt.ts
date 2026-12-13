import type { Article } from "@/lib/articles";

const article: Article = {
  slug: "pubg-creator-studio-bankrupt",
  title: "PUBG's Creator Went Broke Chasing a Planet-Sized Dream. We're Not Surprised.",
  dek: "PlayerUnknown Productions is bankrupt. The guy who turned battle royale into a genre ran into the oldest problem in game development: a giant vision with no game paying the bills.",
  seoTitle: "PUBG Creator's Studio Goes Bankrupt",
  seoDescription: "PlayerUnknown Productions is bankrupt. Brendan Greene chased a planet-sized game with nothing paying the bills, and the track record saw it coming.",
  published: "2026-12-05",
  author: "xebosley",
  purpose: "studio-call",
  verdict: {
    label: "Not Surprised",
    text: "Self-funded, a brand-new engine, and the real product a decade away. That's three red flags before anyone played a minute.",
  },
  tags: ["PUBG", "Brendan Greene", "Studio Closures", "Survival", "Elite Dangerous"],
  gameSlugs: [],
  studioSlugs: ["playerunknown-productions"],
  highlightIds: [],
  blocks: [
    {
      type: "p",
      text: "Brendan Greene, the PlayerUnknown in PlayerUnknown's Battlegrounds, built the template every battle royale since has copied. His own studio just went under. A Dutch court filing shows PlayerUnknown Productions was declared bankrupt in August, and [Kotaku found it this week](https://www.shacknews.com/article/151547/playerunknown-productions-bankruptcy).",
    },
    {
      type: "stats",
      items: [
        { value: "25", label: "Full-time staff let go at bankruptcy", url: "https://mlq.ai/news/pubg-creators-playerunknown-productions-went-bankrupt-with-25-staff/" },
        { value: "617", label: "Peak players for Prologue on Steam", url: "https://www.techpowerup.com/355488/pubg-creators-game-studio-files-for-bankruptcy-after-gen-ai-game-flops" },
        { value: "$20", label: "Early access price before it went free", url: "https://engadget.com/2186871/pubg-creator-is-downsizing-his-studio-and-ending-development-of-a-game" },
        { value: "~7 mo", label: "From early access launch to development halted", url: "https://pcgamer.com/games/survival-crafting/playerunknowns-survival-game-is-shutting-down-6-months-after-launch-i-have-reached-the-limits-of-how-far-i-can-continue-to-fund-this-journey" },
      ],
    },
    { type: "h2", text: "How It Fell Apart" },
    {
      type: "timeline",
      items: [
        { date: "2019", text: "Greene steps back from PUBG development to start what becomes PlayerUnknown Productions.", url: "https://en.wikipedia.org/wiki/PlayerUnknown" },
        { date: "Aug 2021", text: "He leaves Krafton and the Amsterdam studio goes independent.", url: "https://en.wikipedia.org/wiki/PlayerUnknown" },
        { date: "Dec 2024", text: "Preface ships as a free tech demo for the studio's Melba engine.", url: "https://en.wikipedia.org/wiki/PlayerUnknown" },
        { date: "Nov 2025", text: "Prologue: Go Wayback! hits early access on Steam and Epic.", url: "https://www.shacknews.com/article/151547/playerunknown-productions-bankruptcy" },
        { date: "Jun 2026", text: "Development halted, layoffs announced, the game is made free with one last update.", url: "https://wccftech.com/playerunknown-productions-halts-further-development-of-prologue-go-wayback-and-makes-it-free-as-the-studio-suffers-layoffs/amp/" },
        { date: "Aug 18, 2026", text: "Bankruptcy recorded in the Dutch insolvency register.", url: "https://unboxholics.com/en/news/gaming/140090-pubg-creators-studio-files-for-bankruptcy" },
        { date: "Dec 3, 2026", text: "Kotaku spots the filing and the news breaks.", url: "https://www.dualshockers.com/playerunknown-productions-has-officially-filed-for-bankruptcy/" },
      ],
    },
    {
      type: "quote",
      text: "Reached the limits of how far I can continue to fund this journey",
      who: "Brendan Greene, June 2026",
      url: "https://pcgamer.com/games/survival-crafting/playerunknowns-survival-game-is-shutting-down-6-months-after-launch-i-have-reached-the-limits-of-how-far-i-can-continue-to-fund-this-journey",
    },
    { type: "h2", text: "Why We Saw This Coming" },
    {
      type: "p",
      text: "Prologue was never the point. It was a showcase for Melba, a homegrown engine built to generate whole planets, and Melba was a stepping stone to Artemis, an Earth-sized open world Greene himself pitched as roughly 10 years out. That's a research lab with a storefront, not a game studio. And it was running on the founder's money.",
    },
    {
      type: "checklist",
      title: "The Red Flags We'd Have Scored",
      items: [
        { text: "Self-funded, no publisher behind it", hit: true, note: "When the founder's money ran out, so did the studio." },
        { text: "A brand-new in-house engine", hit: true, note: "New engines eat years before they ship anything." },
        { text: "The real product was a decade away", hit: true, note: "Artemis was the dream. Nothing was paying for the wait." },
        { text: "A crowded genre: early access survival", hit: true, note: "Players already have Valheim, Rust, Sons of the Forest and more." },
        { text: "A proven creator at the top", hit: false, note: "PUBG is a real legacy. But one hit isn't a studio track record." },
        { text: "Players hated it", hit: false, note: "Recent Steam reviews were Very Positive. The people who stayed liked it. There just weren't many." },
      ],
    },
    { type: "h2", text: "Even Elite Dangerous Couldn't Carry a Galaxy Everywhere" },
    {
      type: "p",
      text: "I have 2,604 hours in Elite Dangerous, so trust me: I would have loved a game like this if it was done right. A world too big to finish is the dream. But look at what it cost a studio that actually pulled it off. Frontier had decades of history and a real business behind its 1:1 Milky Way, and it still couldn't keep every version alive.",
    },
    {
      type: "timeline",
      items: [
        { date: "May 2021", text: "Odyssey, the on-foot expansion, launches on PC first and launches rough. Consoles are pushed back.", url: "https://www.pcgamer.com/au/elite-dangerous-console-development-halted-so-developers-can-focus-on-pc" },
        { date: "Mar 2022", text: "Frontier cancels all console development. Xbox and PlayStation get critical fixes only, no new content, no Odyssey, no next-gen versions.", url: "https://wccftech.com/elite-dangerous-odyssey-cancelled-consoles" },
        { date: "Mar 2022", text: "Console players can't even move their accounts to PC at the time. Frontier says it's only exploring transfers.", url: "https://pcgamer.com/elite-dangerous-console-development-halted-so-developers-can-focus-on-pc" },
      ],
    },
    {
      type: "p",
      text: "Frontier's reason was simple: running two codebases wasn't sustainable, so it picked PC and cut everyone else loose. That's a successful, funded studio, with a game people love, admitting it couldn't afford to maintain its ports. Now picture a self-funded team of 25 building a new engine, a tech demo, a survival game and a planet-sized dream all at once. If Elite had to shrink its scope to survive, PlayerUnknown never stood a chance at the scope it picked.",
    },
    {
      type: "callout",
      tone: "warn",
      title: "Bought Prologue?",
      text: "It's free for everyone now and stays playable. The studio said back in June it was looking into refunds for early buyers, but we haven't seen a refund program actually announced. Don't hold your breath now that the studio is bankrupt.",
    },
    { type: "h2", text: "What It Means for PUBG" },
    {
      type: "game",
      slug: "pubg-black-budget",
      note: "Different studio, different money. Greene isn't involved in PUBG Corp's next big swing, so his bankruptcy doesn't touch its score.",
    },
    {
      type: "p",
      text: "The lesson for the rest of the industry is the one we keep scoring: a famous name sells a trailer, not a game. Studios survive on shipping, on money that doesn't come from one person, and on scope that fits the runway. PlayerUnknown Productions had the name and none of the rest.",
    },
    {
      type: "poll",
      id: "greene-next-studio",
      question: "Would you back Brendan Greene's next studio?",
      options: [
        "Yes, the man invented a genre",
        "Only with a real publisher behind him",
        "No, one hit isn't a track record",
        "Just make PUBG 2",
      ],
    },
  ],
  sources: [
    { title: "Shacknews: PLAYERUNKNOWN Productions has filed for bankruptcy", url: "https://www.shacknews.com/article/151547/playerunknown-productions-bankruptcy" },
    { title: "Wccftech: PlayerUnknown Productions files for bankruptcy", url: "https://wccftech.com/pubg-creator-brendan-greene-playerunknown-productions-bankruptcy/" },
    { title: "PC Gamer: PlayerUnknown's survival game is shutting down", url: "https://pcgamer.com/games/survival-crafting/playerunknowns-survival-game-is-shutting-down-6-months-after-launch-i-have-reached-the-limits-of-how-far-i-can-continue-to-fund-this-journey" },
    { title: "TechPowerUp: PUBG creator's studio files for bankruptcy", url: "https://www.techpowerup.com/355488/pubg-creators-game-studio-files-for-bankruptcy-after-gen-ai-game-flops" },
    { title: "Unboxholics: PUBG creator's studio bankrupt", url: "https://unboxholics.com/en/news/gaming/140090-pubg-creators-studio-files-for-bankruptcy" },
    { title: "Engadget: PUBG's creator is downsizing his studio", url: "https://engadget.com/2186871/pubg-creator-is-downsizing-his-studio-and-ending-development-of-a-game" },
    { title: "PC Gamer: Elite Dangerous console development halted", url: "https://pcgamer.com/elite-dangerous-console-development-halted-so-developers-can-focus-on-pc" },
    { title: "Wccftech: Elite Dangerous: Odyssey cancelled for consoles", url: "https://wccftech.com/elite-dangerous-odyssey-cancelled-consoles" },
  ],
};

export default article;
