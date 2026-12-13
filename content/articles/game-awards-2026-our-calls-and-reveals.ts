import type { Article } from "@/lib/articles";

const GR = "https://www.gamesradar.com/news/live/game-awards-2026-live-coverage-everything-announced/";
const POLYGON = "https://www.polygon.com/the-game-awards-2026-all-winners/";
const KOTAKU = "https://kotaku.com/here-are-all-of-the-2026-game-award-winners-and-losers-2001007151";
const PUREXBOX = "https://www.purexbox.com/news/2026/12/heres-the-full-list-of-award-winners-from-the-game-awards-2026";

const article: Article = {
  slug: "game-awards-2026-our-calls-and-reveals",
  title: "The Game Awards 2026: GTA 6 Swept, Our Calls Held, and Every Trailer Worth Your Time",
  dek: "GTA 6 took Game of the Year and seven awards total, which surprised nobody. Here's how the winners line up against the Flop Risk calls we made before launch, and the trailers and release dates that matter for 2027.",
  seoTitle: "The Game Awards 2026: Winners, Our Calls, Trailers",
  seoDescription: "GTA 6 won Game of the Year and seven awards. How every winner stacked up against our pre-launch Flop Risk calls, plus the 2027 trailers that matter.",
  published: "2026-12-10",
  updated: "2026-12-12",
  author: "xebosley",
  purpose: "reaction",
  verdict: {
    label: "Not Surprised",
    text: "GTA 6 winning Game of the Year was the safest bet of the night, and our Solid call on it is holding. The one we got wrong in public is Marvel's Wolverine: we said Mixed, it's landing Solid and walked out with an award. The trailers made 2027 look stacked.",
  },
  tags: ["The Game Awards", "GTA 6", "Awards", "Trailers", "2027"],
  gameSlugs: ["grand-theft-auto-vi", "marvels-wolverine", "the-witcher-iv", "phantom-blade-zero", "exodus", "the-duskbloods"],
  studioSlugs: [],
  highlightIds: [],
  heroGame: "grand-theft-auto-vi",
  blocks: [
    {
      type: "p",
      text: "Game of the Year went to Grand Theft Auto 6. Nobody fell out of their chair. Rockstar also took Best Performance (Manni L. Perez as Lucia), Best Score and Music, Best Audio Design, Best Narrative, Best Game Direction and Best Action/Adventure, for **seven awards** on [Polygon's winners list](" + POLYGON + "). The other GOTY nominees were 007 First Light, Control Resonant, Phantom Blade Zero, Resident Evil Requiem and The Legend of Zelda: Ocarina of Time.",
    },
    {
      type: "stats",
      items: [
        { value: "7", label: "Awards for GTA 6, including Game of the Year", url: POLYGON },
        { value: "30", label: "Our Flop Risk on GTA 6 (Solid), called Oct 22", url: "https://ggmetric.com/games/grand-theft-auto-vi" },
        { value: "6", label: "Game of the Year nominees", url: KOTAKU },
        { value: "3+ hrs", label: "Show length, per the GamesRadar live blog", url: GR },
      ],
    },
    { type: "h2", text: "The Callouts: Winners vs. Our Flop Risk Calls" },
    {
      type: "p",
      text: "This is the part we care about. GGMetric scores games before they launch, so awards night is a free report card. Here's every winner we had on the board.",
    },
    { type: "game", slug: "grand-theft-auto-vi", note: "Our call: Solid (Flop Risk 30). Landing: Solid so far. Won Game of the Year plus six more." },
    {
      type: "p",
      text: "**Grand Theft Auto VI.** We called it Solid with a Flop Risk of 30 back on October 22, and it's landing Solid so far from critic and player reviews. Seven awards is the ceiling of what that call could look like. We still graded it below Hit on purpose: two delays, the [labor trouble and leaks](/articles/gta-vi-99-metacritic-angry-players), and a 30fps cap on console were real risks. They just didn't matter to the voters. We grade it for good on February 17, 2027.",
    },
    { type: "game", slug: "marvels-wolverine", note: "Our call: Mixed (Flop Risk 47). Landing: Solid so far. Won Innovation in Accessibility." },
    {
      type: "p",
      text: "**Marvel's Wolverine.** This is our miss, and we'll say it. We called it Mixed (47). It's landing Solid so far, one band better than our call, with critics around 76 on our page, and it took [Innovation in Accessibility](" + POLYGON + "). Final grade lands December 14.",
    },
    {
      type: "p",
      text: "The award itself is legit. The Game Awards [added the category in 2020](https://thegameawards.com/news/innovation-in-accessibility-award-added-to-the-game-awards), and past winners include [Forza Motorsport](https://www.gtplanet.net/forza-motorsport-wins-accessibility-tga-20231208/) and [Doom: The Dark Ages](https://blog.acer.com/en/discussion/3911/all-games-that-won-an-award-at-the-game-awards-2025). Wolverine earned it on paper: [Insomniac's menu](https://www.pushsquare.com/news/2026/06/wolverine-ps5-will-win-awards-for-these-outstanding-accessibility-and-difficulty-options) has QTE autocomplete, a traversal assist that removes climbing and jumping inputs, skippable puzzles and game-speed sliders, all as settings you choose to turn on. That's exactly how it should work.",
    },
    {
      type: "p",
      text: "Here's the funny part. The menu has a toggle to let the game handle parts of itself, and critics say the default game already does that for everyone. Creative Bloq's verdict knocked it for [too many \"plays itself\" sections](https://www.creativebloq.com/entertainment/gaming/marvels-wolverine-review-visually-spectacular-but-frustratingly-safe), and VGC listed [over-the-top hand-holding](https://www.videogameschronicle.com/review/marvels-wolverine-review-uninspired-gameplay-leaves-logan-feeling-declawed-despite-a-strong-narrative/) as a con. If the whole game is on autopilot, an autopilot setting isn't much of an innovation. That's not accessibility, that's lazy design. It's like Insomniac forgot to switch off demo mode, the way an old arcade cabinet plays itself while it waits for somebody to drop in a quarter. Keep the options for the players who need them. Then make the default game ask something of the rest of us.",
    },
    { type: "game", slug: "the-witcher-iv", note: "Our call: Solid (Flop Risk 32). Won Most Anticipated Game." },
    {
      type: "p",
      text: "**The Witcher IV.** Won [Most Anticipated Game](" + KOTAKU + ") and showed a new cinematic trailer, World on the Brink. We have it at Solid (32). My read: CD Projekt RED has the track record, and the Cyberpunk 2077 launch is the reason I'd never call one of their games a lock. I've got 212 hours in Cyberpunk, and the patched version is why I trust this studio to land it eventually. Day one is a different question.",
    },
    {
      type: "image",
      src: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/5660540/12d1070d34bbbbe10c964935db09f0a0066e0bfe/ss_12d1070d34bbbbe10c964935db09f0a0066e0bfe.1920x1080.jpg",
      alt: "Ciri with white hair raises a sword in The Witcher 4",
      caption: "The Witcher 4 took Most Anticipated. Image: CD Projekt RED, via Steam.",
    },
    { type: "game", slug: "phantom-blade-zero", note: "Won Best Action Game. Tracked, but never given a Flop Risk." },
    {
      type: "p",
      text: "**Phantom Blade Zero.** Won [Best Action Game](" + GR + ") and was a GOTY nominee. We wrote it up as a [breakout](/articles/phantom-blade-zero-breakout-s-game), but it's on file as case context, not a scored call, so we don't get credit here. Same for Control Resonant and Big Walk (Games for Impact and Best Multiplayer): tracked, never scored.",
    },
    {
      type: "image",
      src: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4115450/f478e4ba5f5ba2e6c733be3a351c0b3e48af159d/ss_f478e4ba5f5ba2e6c733be3a351c0b3e48af159d.1920x1080.jpg",
      alt: "A swordsman mid-fight in Phantom Blade Zero",
      caption: "Phantom Blade Zero won Best Action. Image: S-GAME, via Steam.",
    },
    {
      type: "checklist",
      title: "Report card: how our calls held up",
      items: [
        { text: "GTA 6: call held", hit: false, note: "Called Solid (30). Landing Solid so far. GOTY plus six more awards." },
        { text: "Marvel's Wolverine: call missed", hit: true, note: "Called Mixed (47). Landing Solid so far, one band better. We were too harsh." },
        { text: "Forza Horizon 6: call missed", hit: true, note: "Called Hit (16), graded Solid. Not an award winner, but its January 21 update was on stage." },
        { text: "Big winners: never scored", hit: true, note: "Phantom Blade Zero, Control Resonant and Big Walk are tracked but were never given a Flop Risk." },
      ],
    },
    { type: "h2", text: "The Rest of the Winners" },
    {
      type: "p",
      text: "Per [Polygon](" + POLYGON + ") and [Kotaku](" + KOTAKU + "): The Blood of Dawnwalker won Best RPG. Mina the Hollower won Best Independent Game, and Orbitals won Best Debut Indie. Pokémon Pokopia took both Best Family and Best Sim/Strategy. Big Walk won Games for Impact and Best Multiplayer. The Witcher 3 won Best Ongoing Game, a decade-old game beating everything live-service, and The Legend of Zelda: Ocarina of Time won Best Art Direction. Marvel Tokon: Fighting Souls won Best Fighting, Star Wars: Galactic Racer won Sports/Racing, Crimson Desert won Community Support, Where Winds Meet won Best Mobile, and Resident Evil won Best Adaptation. On the esports side: League of Legends, Yatoro and Team Vitality. IShowSpeed was Content Creator of the Year.",
    },
    {
      type: "callout",
      tone: "info",
      title: "Xbox went home empty",
      text: "Pure Xbox points out Microsoft's first-party games won nothing, and argues Forza Horizon 6 and Gears of War: E-Day were overlooked. We have Gears of War: E-Day at Mixed (43), so we're not shocked.",
    },
    { type: "h2", text: "The Trailers: Games We Already Track" },
    {
      type: "p",
      text: "A Game Awards show is half awards, half ad break, and the ad break is where 2027 got its calendar. These are the ones already on GGMetric with a Flop Risk.",
    },
    { type: "game", slug: "exodus", note: "Solid (Flop Risk 32). Out April 7, 2027. Demo out now." },
    {
      type: "p",
      text: "**Exodus** is still dated for [April 7, 2027](https://www.gematsu.com/2026/08/exodus-launches-april-7-2027), the date it got at Gamescom in August, and its free demo is out now on Steam. The trailer leaned into time dilation, the hook that's been teased for years. We have it at Solid (32). A demo before launch is a confident move; we'll see if it holds up.",
    },
    {
      type: "image",
      src: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3230960/6aec2d8e03c0224a4feb02ba74457f8061cd8d54/ss_6aec2d8e03c0224a4feb02ba74457f8061cd8d54.1920x1080.jpg",
      alt: "A soldier in armor swings a glowing blade at an alien creature in Exodus",
      caption: "Exodus is out April 7, 2027. Image: Archetype Entertainment, via Steam.",
    },
    { type: "game", slug: "the-duskbloods", note: "Solid (Flop Risk 26). Out March 18, 2027." },
    {
      type: "p",
      text: "**The Duskbloods**, FromSoftware's Switch 2 multiplayer game, is dated [March 18, 2027](" + GR + "). Solid (26) is one of our lower-risk calls on the board.",
    },
    {
      type: "p",
      text: "Also on stage: **Forza Horizon 6** showed its January 21 update, and **Soulframe** showed its open preludes. Both are on our board ([Forza Horizon 6](/games/forza-horizon-6), [Soulframe](/games/soulframe)).",
    },
    { type: "h2", text: "The Trailers: New Games Coming" },
    {
      type: "image",
      src: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3669870/e9e5561bffc6ac8630ff63cbeb1fbb9e2d702e13/ss_e9e5561bffc6ac8630ff63cbeb1fbb9e2d702e13.1920x1080.jpg",
      alt: "A figure stands on a crumbling bridge as debris floats overhead in Control Resonant",
      caption: "Control Resonant, a GOTY nominee. Image: Remedy Entertainment, via Steam.",
    },
    {
      type: "timeline",
      items: [
        { date: "2027-01-26", text: "Street Fighter 6 adds Tifa.", url: GR },
        { date: "2027-02-04", text: "Metro 2039 releases.", url: GR },
        { date: "2027-03-04", text: "Windblown leaves Early Access.", url: GR },
        { date: "2027-03-18", text: "The Duskbloods releases on Switch 2.", url: GR },
        { date: "2027-04-07", text: "Exodus releases. Demo out now.", url: GR },
        { date: "2027-04-27", text: "Injustice 3 releases, from the Mortal Kombat team.", url: GR },
        { date: "Spring 2027", text: "Turok Origins.", url: GR },
        { date: "Summer 2027", text: "The Simpsons: Hit & Run returns.", url: GR },
        { date: "2027", text: "Judas, Ken Levine's next game, gets a 2027 window.", url: GR },
        { date: "2027", text: "Armored Core: Prisoner's Vigil, with co-op and crossplay.", url: GR },
        { date: "Late 2027", text: "Kingdom Hearts 4.", url: GR },
        { date: "2028", text: "Dead Rising Wreckoning.", url: GR },
      ],
    },
    {
      type: "p",
      text: "No dates yet, but worth a look: the **Knights of the Old Republic remake** finally re-surfaced, **Resident Evil Veronica** showed gameplay, Capcom teased **Ace Attorney: Next Chapter** in 3D, there was a short **Persona 6** tease, **Until Dawn 2** showed more, and **Spyro** is back. All per the [GamesRadar live blog](" + GR + ").",
    },
    {
      type: "factcheck",
      items: [
        { claim: "GTA 6 won every award it was up for.", verdict: "false", note: "It won seven on Polygon's list. Some outlets also list Players' Voice; we couldn't confirm that one.", url: POLYGON },
        { claim: "GTA 6 winning GOTY was an upset.", verdict: "false", note: "It was the most-nominated game and the clear favorite going in.", url: GR },
        { claim: "The show was mostly trailers.", verdict: "mixed", note: "Kotaku joked the awards got shoved between the ads. Fair, but the trailers are why half of you watch.", url: KOTAKU },
      ],
    },
    {
      type: "poll",
      id: "game-awards-2026-goty",
      question: "Did the right game win Game of the Year?",
      options: ["Yes, GTA 6 earned it", "Phantom Blade Zero should have won", "Control Resonant should have won", "Something else got robbed"],
    },
    {
      type: "poll",
      id: "game-awards-2026-best-reveal",
      question: "Best reveal of the night?",
      options: ["The Witcher 4", "Knights of the Old Republic remake", "Exodus release date", "Judas", "Injustice 3", "Armored Core: Prisoner's Vigil"],
    },
  ],
  sources: [
    { title: "Polygon: The Game Awards 2026 full winners list", url: POLYGON },
    { title: "Kotaku: Here are all of the 2026 Game Award winners (and losers)", url: KOTAKU },
    { title: "GamesRadar+: The Game Awards 2026 live coverage", url: GR },
    { title: "Pure Xbox: Full list of award winners from The Game Awards 2026", url: PUREXBOX },
    { title: "The Game Awards: Innovation in Accessibility award added", url: "https://thegameawards.com/news/innovation-in-accessibility-award-added-to-the-game-awards" },
    { title: "Push Square: Wolverine's accessibility and difficulty options", url: "https://www.pushsquare.com/news/2026/06/wolverine-ps5-will-win-awards-for-these-outstanding-accessibility-and-difficulty-options" },
    { title: "Creative Bloq: Marvel's Wolverine review", url: "https://www.creativebloq.com/entertainment/gaming/marvels-wolverine-review-visually-spectacular-but-frustratingly-safe" },
    { title: "VGC: Marvel's Wolverine review", url: "https://www.videogameschronicle.com/review/marvels-wolverine-review-uninspired-gameplay-leaves-logan-feeling-declawed-despite-a-strong-narrative/" },
    { title: "GGMetric: Grand Theft Auto VI", url: "https://ggmetric.com/games/grand-theft-auto-vi" },
    { title: "GGMetric: Marvel's Wolverine", url: "https://ggmetric.com/games/marvels-wolverine" },
  ],
  facts: [
    {
      id: "exodus-date",
      type: "reveal",
      game: "exodus",
      date: "2026-12-10",
      headline: "Exodus Dated for April 7, 2027",
      sources: [GR],
    },
    {
      id: "duskbloods-date",
      type: "reveal",
      game: "the-duskbloods",
      date: "2026-12-10",
      headline: "The Duskbloods Dated for March 18, 2027",
      sources: [GR],
    },
  ],
};

export default article;
