import type { Article } from "@/lib/articles";

const KOTAKU = "https://kotaku.com/gta-is-for-the-girls-now-and-better-for-it-2001002679";
const YOUGOV = "https://yougov.com/en-us/articles/56047-half-young-men-have-played-grand-theft-auto-vi-or-plan-to-video-games-november-20-23-2026-economist-yougov-poll";
const ESA = "https://www.theesa.com/resources/essential-facts-about-the-us-video-game-industry/2026-data/";
const BRYTER = "https://gamedevreports.substack.com/p/bryter-women-gamers-in-2026-powered";
const SA_DATING = "https://www.gamesradar.com/gta-san-andreas-girlfriends/";
const FIVEM = "https://www.pcgamer.com/rockstar-buys-the-makers-of-the-gta-online-fivem-mod-it-banned-8-years-ago";
const PRICE = "https://windowscentral.com/gaming/grand-theft-auto-vi-price-confirmed-at-usd79-99-with-a-feature-locking-ultimate-edition-at-usd99-99-and-the-physical-edition-is-just-a-code-in-a-box";
const CUTSCENES = "https://gurugamer.com/pc-console/gta-vi-story-is-60-cutscenes-why-video-games-need-more-games-than-video-27673";
const PEANUT = "https://geeksandgamers.com/burnt-peanut-rips-gta-6s-six-hours-of-errand-missions/";
const PS = "https://image.api.playstation.com/vulcan/ap/rnd/";
const W = "?w=1920";

const article: Article = {
  slug: "gta-6-for-the-girls-stat-check",
  title: "Kotaku Says GTA 6 Is for the Girls Now. We Ran the Stats.",
  dek: "Kotaku argues Rockstar finally let women into Grand Theft Auto with chores, dates and dress-up. The polls say players love those features. They also say men love them just as much, and that none of it is new to GTA.",
  seoTitle: "Is GTA 6 for the Girls? We Ran the Stats",
  seoDescription: "Kotaku says GTA 6 finally lets women into Grand Theft Auto. Polls say players love the dates and dress-up, men just as much, and none of it is new to GTA.",
  published: "2026-12-10",
  author: "xebosley",
  purpose: "drama",
  verdict: {
    label: "Right Result, Wrong Story",
    text: "Players really do love GTA 6's chores and dress-up. But women didn't just show up, men like the cozy stuff just as much, and CJ was taking girlfriends on dates in 2004.",
  },
  tags: ["Drama Check", "GTA 6", "Rockstar", "Kotaku"],
  gameSlugs: ["grand-theft-auto-vi"],
  studioSlugs: [],
  highlightIds: [],
  heroGame: "grand-theft-auto-vi",
  blocks: [
    {
      type: "p",
      text: `Kotaku's [GTA Is For The Girls Now](${KOTAKU}) argues that Grand Theft Auto 6 is the first game in the series to make room for women, thanks to Lucia as a co-protagonist and side activities pulled from dating sims, life sims and dress-up games. It frames the "too woke" backlash as a loud minority and the new fanbase as the real story. It's a fun read. We wanted to know how much of it holds up, so we checked it against the numbers.`,
    },
    {
      type: "image",
      src: `${PS}202606/1818/1c8e3e304f0bad2d99ffed828ad460ebe5949608cb82a5dd.png${W}`,
      alt: "Lucia and Jason pose together against a pink Vice City skyline in official GTA 6 art",
      caption: "Lucia and Jason, the first co-protagonist couple in the series. Image: Rockstar Games, via PlayStation Store.",
    },
    {
      type: "stats",
      items: [
        { value: "66%", label: "Of GTA 6 players who say the chores make it better (9% say worse)", url: YOUGOV },
        { value: "46%", label: "Of US video game players who are women", url: ESA },
        { value: "52% vs 33%", label: "Men vs women under 45 who've played GTA 6 or plan to", url: YOUGOV },
        { value: "2004", label: "The year CJ started taking girlfriends on dates in San Andreas", url: SA_DATING },
      ],
    },
    { type: "h2", text: "Where Kotaku Is Right" },
    {
      type: "p",
      text: `The chores aren't a culture war loss. They're popular. In the [Economist/YouGov poll](${YOUGOV}) Kotaku cites, 66% of people who've played GTA 6 say the chore missions make the game better, and only 9% say worse. People still planning to play feel the same way. The jab about 65-year-old conservatives not playing GTA lands too: 71% of Americans 65 and older never play video games at all, and 88% of people 45 and up haven't played GTA 6 and don't plan to.`,
    },
    {
      type: "p",
      text: `Customization pulls people in, too. Bryter's [2026 Women Gamers study](${BRYTER}) found that for women aged 25 to 44, a deep story and expressing themselves through customization are the top reasons to play. A GTA with a great wardrobe and a real love story is aimed right at that.`,
    },
    {
      type: "image",
      src: `${PS}202505/0616/04c76fb93ac12cca381c9ae3b01ced760fcb9ffbd00bb296.jpg${W}`,
      alt: "Lucia throwing a punch in a dim gym in GTA 6",
      caption: "Lucia still throws hands. The crime didn't go anywhere. Image: Rockstar Games, via PlayStation Store.",
    },
    { type: "h2", text: "Where the Story Falls Apart" },
    {
      type: "p",
      text: `The same poll that backs Kotaku on chores undercuts the "for the girls" framing. YouGov found "little difference" between men and women on whether the chores make GTA 6 better. Men are the ones playing more: about half of men under 45 have played or plan to, compared with a third of women under 45. The cozy stuff isn't a girls' corner of the game. Everybody likes it.`,
    },
    {
      type: "p",
      text: `Women also aren't new to games like this. ESA's [2026 data](${ESA}) puts US players at 46% women, and Bryter's study of women who game on PC and console found Action-Adventure is their most-played genre at 52%, ahead of Life Simulation at 44%. Battle Royale is third at 39%. Women didn't need a salon to play a crime game.`,
    },
    {
      type: "checklist",
      title: "Lore check: is this stuff actually new to GTA?",
      items: [
        { text: "Dating with a relationship meter", hit: false, note: "San Andreas had six girlfriends, dates for dancing, driving and dinner, and relationship levels back in 2004." },
        { text: "Partners who care how you look", hit: false, note: "Some San Andreas girlfriends had preferences for how CJ looked." },
        { text: "Using GTA as a life and fashion sim", hit: false, note: "GTA 5 roleplay servers have been living everyday lives in Los Santos for years. Rockstar bought the team behind the FiveM roleplay mod in 2023." },
        { text: "A female co-protagonist in a mainline story", hit: true, note: "Lucia is a genuine first for the series." },
        { text: "Chores to keep your partner happy", hit: true, note: "Fixing up the house for Lucia is new, and players like it." },
      ],
    },
    {
      type: "image",
      src: `${PS}202505/0616/242b637ff99d939c66e2a66ac7ed703871d8178a5321d5dc.jpg${W}`,
      alt: "A vintage blue car cruising a colorful Vice City street under an overpass in GTA 6",
      caption: "Vice City: big enough for bank jobs and salon dates. Image: Rockstar Games, via PlayStation Store.",
    },
    { type: "h2", text: "My Take: I'm Waiting" },
    {
      type: "p",
      text: `I'm with [Burnt Peanut](${PEANUT}) on this one. He spent six hours of GTA 6 getting haircuts, buying groceries and picking out flowers without stealing a single car. I haven't played it, and I refused to preorder a [$100 game](${PRICE}) (the Ultimate Edition; standard is $80). Unlike most people, I have self control, and I'll wait for it to stop being a boyfriend simulator.`,
    },
    {
      type: "p",
      text: `If you follow the story, one second-by-second breakdown reported by [GuruGamer](${CUTSCENES}) found 60% of it isn't gameplay at all: 36.4% cutscenes and 23.6% interactive cutscenes, with only 18.5% real gameplay. That makes it an overpriced movie, and the chores just add to the disappointment. Will it be a solid, good game? Yes. But it's going to take time.`,
    },
    {
      type: "quote",
      text: "a Grand Theft Auto game that actually treats women like people",
      who: "Kotaku",
      url: KOTAKU,
    },
    {
      type: "factcheck",
      items: [
        { claim: "Most players like GTA 6's chores.", verdict: "true", note: "66% of players say they make the game better and 9% say worse.", url: YOUGOV },
        { claim: "The chores and dress-up are what women want.", verdict: "mixed", note: "Customization is a top draw for women 25 to 44, but YouGov found little difference between men and women on the chores.", url: YOUGOV },
        { claim: "Women are a new GTA audience.", verdict: "mixed", note: "Women are 46% of US players, but GTA 6's audience still leans male: 52% of men under 45 vs 33% of women.", url: ESA },
        { claim: "GTA 6 brought dating and dress-up to GTA.", verdict: "false", note: "San Andreas had dating and appearance preferences in 2004, and GTA 5 roleplay servers ran on it for years.", url: SA_DATING },
        { claim: "Older conservatives aren't really playing GTA.", verdict: "true", note: "71% of Americans 65 and older never play video games.", url: YOUGOV },
        { claim: "GTA 6's story is mostly cutscenes.", verdict: "mixed", note: "One second-by-second breakdown counted 60% non-gameplay, including interactive cutscenes, vs 42.1% for GTA 5. It isn't an official figure.", url: CUTSCENES },
        { claim: "Players are buying their real girlfriends flowers because of GTA 6.", verdict: "unproven", note: "Kotaku itself says it can't verify the screenshot.", url: KOTAKU },
      ],
    },
    {
      type: "image",
      src: `${PS}202505/0616/b3c84f0fb852eb9c6f42b2403f03682ae2e8aeb286445266.jpg${W}`,
      alt: "An aerial view of Leonida's islands and a long bridge in GTA 6",
      caption: "Leonida, room for heists and house projects alike. Image: Rockstar Games, via PlayStation Store.",
    },
    {
      type: "poll",
      id: "gta-6-chores-2026",
      question: "GTA 6's chores, dates and dress-up are...",
      options: ["The best part", "Fine, I skip them", "Ruining GTA", "Old news, CJ did it first"],
    },
    { type: "game", slug: "grand-theft-auto-vi", note: "Our GTA 6 score and launch take." },
  ],
  sources: [
    { title: "Kotaku: GTA Is For The Girls Now—And Better For It", url: KOTAKU },
    { title: "YouGov: Half of young men have played Grand Theft Auto VI or plan to", url: YOUGOV },
    { title: "ESA: 2026 Essential Facts About the U.S. Video Game Industry", url: ESA },
    { title: "GameDev Reports: Bryter Women Gamers in 2026", url: BRYTER },
    { title: "GamesRadar: GTA San Andreas girlfriends and how to have the perfect date", url: SA_DATING },
    { title: "PC Gamer: Rockstar buys the makers of the GTA Online FiveM mod", url: FIVEM },
    { title: "Windows Central: GTA VI price confirmed at $79.99, Ultimate Edition at $99.99", url: PRICE },
    { title: "GuruGamer: GTA VI story is 60% cutscenes", url: CUTSCENES },
    { title: "Geeks + Gamers: Burnt Peanut rips GTA 6's six hours of errand missions", url: PEANUT },
  ],
};

export default article;
