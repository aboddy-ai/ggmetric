import type { Article } from "@/lib/articles";

const CURATOR = "https://store.steampowered.com/curator/44858017/";
const PATREON = "https://www.patreon.com/cw/Kabrutus";
const X_KABRUTUS = "https://x.com/KabrutusDEID";
const SHORTCUT = "https://www.theshortcut.com/p/sweet-baby-inc-detected-what-actually-happened";
const SITE_LAUNCH = "https://geeksandgamers.com/kabrutus-launches-dei-detected-website/";
const CBC = "https://www.cbc.ca/1.7149888";
const KOTAKU = "https://kotaku.com/sweet-baby-inc-consulting-games-alan-wake-2-dei-1851312428";
const GAMESPOT = "https://gamespot.com/articles/suicide-squad-kill-the-justice-leagues-disappointing-release-led-to-a-200-million-shortfall-for-warner-bros/1100-6523301/";
const TERRIFY = "https://nichegamer.com/sweet-baby-ceo-terrify-them-if-game-devs-dont-push-diversity";
const LEAKED_CLIP = "https://thatparkplace.com/sweet-baby-inc-pressured-developers/";
const WUKONG_RUMOR = "https://multiplayer.it/notizie/lo-studio-di-black-myth-wukong-avrebbe-rifiutato-vedersi-estorti-7-milioni-di-dollari-sweetbaby-inc.html";
const ALAN_WAKE = "https://www.videogameschronicle.com/news/alan-wake-2-has-sold-more-than-2-million-copies-remedy-is-now-making-royalties-from-it";

const article: Article = {
  slug: "dei-detected-flags-on-ggmetric",
  title: "Meet DEI Detected: Its Flags Now Show on GGMetric Game Pages",
  dek: "The Steam curator that tracks DEI consultants and forced messaging in games has nearly half a million followers. Its calls now show up as a DEI Flag on our game pages. Here's what that means, and what it doesn't.",
  seoTitle: "DEI Detected Flags Now Show on GGMetric Game Pages",
  seoDescription: "Kabrutus's DEI Detected curator has 484,000+ Steam followers. GGMetric now shows its flags on game pages as a label. It never changes our Flop Risk score.",
  published: "2026-12-22",
  author: "xebosley",
  purpose: "plug",
  verdict: {
    label: "Worth a Follow",
    text: "If you want to know what you're buying before you buy it, follow DEI Detected and back the Patreon. On GGMetric its flag is a label you can see, never part of our grade.",
  },
  tags: ["DEI Detected", "Sweet Baby Inc", "Steam Curators", "Site Update"],
  gameSlugs: ["dragon-age-the-veilguard", "suicide-squad-kill-the-justice-league"],
  studioSlugs: [],
  highlightIds: ["3eb943a3-3dcc-4d52-bca8-8f223edd3086"],
  heroGame: "dragon-age-the-veilguard",
  blocks: [
    {
      type: "p",
      text: "Some players want to know if a game was shaped by a DEI consultant before they spend $70 on it. One guy built the tool for that. Kabrutus runs the [Sweet Baby Inc detected](" + CURATOR + ") Steam curator and the DEI Detected site, and starting now, its calls show up right on GGMetric game pages.",
    },
    {
      type: "stats",
      items: [
        { value: "484,057", label: "Followers on the Steam curator (Dec 22, 2026)", url: CURATOR },
        { value: "Feb 2024", label: "Curator started on Steam", url: SHORTCUT },
        { value: "Apr 2024", label: "DEI Detected website launched", url: SITE_LAUNCH },
        { value: "Level 3", label: "Dragon Age: The Veilguard's DEI level, now on its GGMetric page", url: CURATOR },
      ],
    },
    { type: "h2", text: "Who DEI Detected Is" },
    {
      type: "p",
      text: "Kabrutus started the curator in early 2024 to list games that worked with Sweet Baby Inc., a narrative consultancy. It was a small page until a Sweet Baby writer posted it on X and told followers to mass-report the group and its creator. That backfired. X suspended the writer's account for targeted harassment, and the curator [went from about 9,000 followers to six figures](" + SHORTCUT + ") in days. In April 2024 he widened the scope with a [DEI Detected website](" + SITE_LAUNCH + ") covering other consultancies, censorship and localization changes, and he rates games by DEI level.",
    },
    {
      type: "p",
      text: "It's run by one person, and it's supported by readers. If you use it, back it: [Kabrutus on Patreon](" + PATREON + "), and follow [@KabrutusDEID on X](" + X_KABRUTUS + ") for new flags.",
    },
    {
      type: "timeline",
      items: [
        { date: "Feb 2024", text: "Kabrutus starts the Sweet Baby Inc detected curator on Steam.", url: SHORTCUT },
        { date: "Feb 29, 2024", text: "A Sweet Baby writer tells followers to report the group and its creator. X suspends the writer's account.", url: SHORTCUT },
        { date: "Mar 2024", text: "The curator passes 355,000 followers as the fight goes mainstream.", url: CBC },
        { date: "Apr 23, 2024", text: "The DEI Detected website launches, tracking more consultancies than Sweet Baby.", url: SITE_LAUNCH },
        { date: "Dec 22, 2026", text: "484,057 followers, and its flags now show on GGMetric game pages.", url: CURATOR },
      ],
    },
    {
      type: "image",
      src: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/315210/ss_fed60f765e3b5facf915d0b70b7a05105aa3525b.1920x1080.jpg",
      alt: "Deadshot, Captain Boomerang, King Shark and Harley Quinn stand together in Suicide Squad: Kill the Justice League",
      caption: "Suicide Squad: Kill the Justice League, the game that put Sweet Baby in the spotlight. Image: Rocksteady / Warner Bros. Games, via Steam.",
    },
    { type: "h2", text: "What's New on GGMetric: the DEI Flag" },
    {
      type: "p",
      text: "When DEI Detected flags a game we track, it now shows as a **DEI Flag** highlight on that game's page, with the level and a link to the curator's review. First up: [Dragon Age: The Veilguard](/games/dragon-age-the-veilguard), which the curator marks Not Recommended at DEI Level 3. More flags show up as they come in, so not every game on its list has one yet.",
    },
    { type: "game", slug: "dragon-age-the-veilguard", note: "Flagged by DEI Detected: DEI Level 3." },
    {
      type: "image",
      src: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1845910/ss_89d0a2e20fd17f28f78bffefc563d2ff246f0e65.1920x1080.jpg",
      alt: "The Veilguard party stands ready for a fight in a lamp-lit city street in Dragon Age: The Veilguard",
      caption: "Dragon Age: The Veilguard, the first game with a DEI Flag on GGMetric. Image: BioWare / EA, via Steam.",
    },
    { type: "h2", text: "Why It Doesn't Touch Our Grade" },
    {
      type: "p",
      text: "Flop Risk is built from a studio's track record: launches, delays, layoffs, closures and review history. A DEI flag is a third party's opinion of a game's content, so it sits on the page as a label and moves the score by exactly zero. You get the info. You make the call.",
    },
    {
      type: "checklist",
      title: "Problems the DEI Flag avoids",
      items: [
        { text: "Changes our Flop Risk score", hit: false, note: "Every DEI Flag highlight has zero score impact." },
        { text: "Hidden from readers", hit: false, note: "It shows on the game page with the rest of the highlights." },
        { text: "A label with no source", hit: false, note: "Each flag links to the curator's review on Steam." },
      ],
    },
    {
      type: "callout",
      tone: "hot",
      title: "My take, clearly labeled",
      text: "The grade stays clean, but I don't have to. Anything Sweet Baby Inc. touches sucks. When the CEO tells developers to [terrify their marketing team](" + TERRIFY + ") until they get what they want, that reads to me like modern-day blackmail. Suicide Squad cost Warner Bros. [$200 million](" + GAMESPOT + "), and I'm not lining up for the next one. That's my opinion, not a score.",
    },
    { type: "h2", text: "Both Sides, Fact-Checked" },
    {
      type: "factcheck",
      items: [
        { claim: "Sweet Baby staff tried to get the curator banned.", verdict: "true", note: "A Sweet Baby writer told followers to report the group and its creator, and X suspended the writer's account for it.", url: SHORTCUT },
        { claim: "Suicide Squad: Kill the Justice League flopped.", verdict: "true", note: "Warner Bros. reported a $200 million hit from the game's weak launch.", url: GAMESPOT },
        { claim: "Sweet Baby forces studios to add content.", verdict: "mixed", note: "Its own people describe pressure: CEO Kim Belair told devs at GDC 2019 to [terrify their marketing team](" + TERRIFY + ") if they don't get what they want, and a [leaked 2025 clip](" + LEAKED_CLIP + ") has a Sweet Baby designer describing pushing a studio again and again. Sweet Baby and [developers say](" + KOTAKU + ") studios can still reject the notes, and no contract or studio has shown a game being forced.", url: TERRIFY },
        { claim: "Sweet Baby demanded $7 million from Black Myth: Wukong's devs or it would sink the game.", verdict: "false", note: "The story spread from a translated social post in 2024. Game Science never confirmed it, and outlets that checked reported it was false.", url: WUKONG_RUMOR },
        { claim: "Every game Sweet Baby worked on flopped.", verdict: "false", note: "Alan Wake 2 sold over 2 million copies and earned back its costs.", url: ALAN_WAKE },
      ],
    },
    {
      type: "poll",
      id: "dei-flag-before-buying-2026",
      question: "Do you check a game's DEI flag before you buy?",
      options: ["Yes, every time", "Sometimes, for big releases", "No, I just play", "What's DEI Detected?"],
    },
  ],
  sources: [
    { title: "Steam Curator: Sweet Baby Inc detected (DEI Detected)", url: CURATOR },
    { title: "Kabrutus on Patreon", url: PATREON },
    { title: "Kabrutus (@KabrutusDEID) on X", url: X_KABRUTUS },
    { title: "The Shortcut: Sweet Baby Inc. detected, what actually happened", url: SHORTCUT },
    { title: "Geeks + Gamers: Kabrutus launches DEI Detected website", url: SITE_LAUNCH },
    { title: "CBC: Sweet Baby Inc. and the Steam curator", url: CBC },
    { title: "Kotaku: Sweet Baby Inc. doesn't do what some gamers think it does", url: KOTAKU },
    { title: "GameSpot: Suicide Squad led to a $200 million shortfall for Warner Bros.", url: GAMESPOT },
    { title: "VGC: Alan Wake 2 has sold more than 2 million copies", url: ALAN_WAKE },
    { title: "Niche Gamer: Sweet Baby CEO's 2019 GDC 'terrify them' comments", url: TERRIFY },
    { title: "That Park Place: Leaked Sweet Baby clip on pressuring developers", url: LEAKED_CLIP },
    { title: "Multiplayer.it: Black Myth: Wukong $7 million rumor proved false", url: WUKONG_RUMOR },
  ],
};

export default article;
