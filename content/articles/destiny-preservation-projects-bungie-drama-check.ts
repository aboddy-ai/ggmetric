import type { Article } from "@/lib/articles";

const SS = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1085660/";
const GR = "https://www.yahoo.com/entertainment/articles/destiny-2-preservation-projects-shut-221515063.html";
const MMOS = "https://mmos.com/news/destiny-2-preservation-projects-shut-down-bungie";
const SGV = "https://savegamevault.com/news/three-destiny-fan-preservation-projects-stop-work-after-bungie-visit/";
const END = "https://www.screenhub.com.au/news/games/destiny-2-development-end-staff-layoffs-2700354/";
const UNVAULT = "https://gameinformer.com/2026/09/21/bungie-announces-plans-to-restore-vaulted-destiny-2-content-and-substantial-reworks-to";
const UNCANCEL = "https://www.pcgamer.com/games/bungie-un-cancels-destiny-vaulted-content-is-coming-back-as-new-leadership-promises-destiny-is-foundational-to-our-future/";
const LIFE = "https://www.gamesradar.com/games/destiny/bungie-chief-says-when-destiny-2-went-end-of-service-i-will-say-it-was-a-life-mission-to-try-to-restore-it/";
const STEAM = "https://store.steampowered.com/app/1085660/Destiny_2/";

const article: Article = {
  slug: "destiny-preservation-projects-bungie-drama-check",
  title: "Bungie Flew in the Destiny Preservationists. Then They Quit.",
  dek: "Three fan projects keeping old Destiny alive stopped work the day after a meeting at Bungie's Seattle HQ. Everyone involved says nobody was forced. Here's what's actually on the record.",
  seoTitle: "Destiny Fan Projects Quit After Bungie Meeting",
  seoDescription: "Three fan projects keeping old Destiny playable stopped the day after meeting Bungie. Nobody says they were forced. Here's what's actually on the record.",
  published: "2026-12-12",
  author: "xebosley",
  purpose: "drama",
  verdict: {
    label: "Mixed",
    text: "No evidence Bungie strong-armed anyone: all three teams say they chose to stop, and nobody reports a legal threat. But fans gave up working fan versions for a promise with no date on it. Bungie earned the benefit of the doubt in September. Now it has to ship.",
  },
  tags: ["Destiny 2", "Bungie", "Game Preservation", "Drama Check"],
  gameSlugs: ["destiny-2"],
  studioSlugs: ["bungie"],
  highlightIds: ["5c891697-38e0-41cd-a648-7e44b016a6fd"],
  heroGame: "destiny-2",
  blocks: [
    {
      type: "p",
      text: `On December 10, three fan projects built to keep old Destiny playable all stopped work: **Dawn**, which ran the original Red War campaign on its own servers; **Sunrise**, which started as a way to replay removed seasonal content; and **Golden Age**, an attempt to get the original Destiny running on PC ([GamesRadar+ via Yahoo](${GR}), [SaveGameVault](${SGV})). All three had just been flown to Bungie's Seattle headquarters to meet its leaders. Naturally, the internet did the math.`,
    },
    {
      type: "stats",
      items: [
        { value: "3", label: "Fan preservation projects that stopped on Dec 10", url: SGV },
        { value: "Jun 9", label: "Destiny 2's final content update", url: END },
        { value: "Sep 21", label: "Bungie promised to bring vaulted content back", url: UNVAULT },
        { value: "0", label: "Reported legal threats against the projects", url: SGV },
      ],
    },
    {
      type: "image",
      src: `${SS}d01f2b8da7c45f28011349fe023ffad3cedfa7a1/ss_d01f2b8da7c45f28011349fe023ffad3cedfa7a1.1920x1080.jpg`,
      alt: "Overgrown wrecked cars and trees in Destiny 2's European Dead Zone",
      caption: "The EDZ, where the Red War campaign Dawn kept alive played out. Image: Bungie, via Steam.",
    },
    { type: "h2", text: "What Everyone Actually Said" },
    {
      type: "p",
      text: `The teams all tell the same story. Dawn said it was stopping of its own accord, out of respect for Bungie's IP. Golden Age's lead called it an amicable conversation and said neither Bungie nor Sony forced the call. Sunrise said nobody asked it to stop, asked fans not to pick the project back up, and said its work might have been hurting the game ([SaveGameVault](${SGV})). Bungie's community lead Dylan "dmg04" Gafner replied to Dawn that he was looking forward to the future ([MMOs.com](${MMOS})).`,
    },
    {
      type: "quote",
      text: "We are stopping development of Sunrise, and this is actually the best possible outcome.",
      who: "The Sunrise team",
      url: GR,
    },
    {
      type: "p",
      text: `What nobody has said is what Bungie offered in that room. Dawn says the meeting covered "unvaulting and the future of Destiny," and that's as specific as it gets ([MMOs.com](${MMOS})). No new date, no new announcement.`,
    },
    { type: "h2", text: "How Destiny Got Here" },
    {
      type: "timeline",
      items: [
        { date: "2026-05-21", text: "Bungie announces Destiny 2 development is ending, with layoffs. The servers stay up.", url: END },
        { date: "2026-06-09", text: "Destiny 2's final content update.", url: END },
        { date: "2026-09-21", text: "New studio heads Poria Torkan and Josh Deane reverse course: vaulted campaigns, destinations and raids are coming back. No date.", url: UNVAULT },
        { date: "2026-12-07", text: "Deane calls restoring Destiny a life mission for him.", url: LIFE },
        { date: "2026-12-10", text: "Dawn, Sunrise and Golden Age all stop after meeting Bungie in Seattle.", url: GR },
      ],
    },
    {
      type: "image",
      src: `${SS}514d9e7e54a361d66877d0af31a6c3a8e2c95382/ss_514d9e7e54a361d66877d0af31a6c3a8e2c95382.1920x1080.jpg`,
      alt: "A Cabal war machine looms over a burning city in Destiny 2",
      caption: "The Cabal, Destiny 2's original villains. Image: Bungie, via Steam.",
    },
    {
      type: "factcheck",
      items: [
        { claim: "Bungie shut the fan projects down.", verdict: "unproven", note: "All three teams say the decision was theirs, and no cease-and-desist or takedown has been reported. The timing is the only evidence, and timing isn't proof.", url: SGV },
        { claim: "Destiny 2 is dead.", verdict: "mixed", note: "New development ended in June, but Bungie said the game stays playable, and in September it said it's returning to Destiny.", url: END },
        { claim: "Bungie promised to bring the vaulted content back.", verdict: "true", note: "Announced September 21: campaigns, destinations and raids, reworked to fit the current game.", url: UNVAULT },
        { claim: "There's an official way to play the removed content now.", verdict: "false", note: "Bungie gave no date. It says the work takes time and promised updates in the coming months.", url: UNVAULT },
      ],
    },
    {
      type: "checklist",
      title: "Red flags for Destiny players",
      items: [
        { text: "No date for the unvaulting", hit: true, note: "Three months after the promise, still no timeline." },
        { text: "Fan versions gone before the official one exists", hit: true, note: "Dawn was already running the Red War. Now it isn't." },
        { text: "Legal threats against fans", hit: false, note: "None reported. Bungie flew the teams in and talked." },
        { text: "Studio leaders ignoring the community", hit: false, note: "The new heads keep talking about restoring Destiny, on the record." },
      ],
    },
    {
      type: "image",
      src: `${SS}9ae9e66d390ec9f2fd1996b62b8459b44071c8e5/ss_9ae9e66d390ec9f2fd1996b62b8459b44071c8e5.1920x1080.jpg`,
      alt: "A rocky lunar landscape in Destiny 2 with the Earth's crescent in the sky",
      caption: "Destiny's Moon. Players want back what they paid for. Image: Bungie, via Steam.",
    },
    { type: "h2", text: "Our Take" },
    {
      type: "p",
      text: "Destiny 2 is one of my most-played games at 205 hours, so I get why fans see a fan project vanish the day after a Bungie meeting and assume the worst. But the record doesn't support a takedown story: three separate teams, three separate statements, all saying they chose to stop, and nobody showing a legal letter. The likeliest read is that Bungie showed them enough of the official plan that they felt they could step back. That's fine, as long as the plan shows up. Until there's a date, players have traded something that worked for a promise.",
    },
    {
      type: "poll",
      id: "destiny-preservation-stop-2026",
      question: "Fan Destiny projects stopped after meeting Bungie. What's your read?",
      options: ["Bungie pressured them", "They saw the official plan and trusted it", "Good call, protect the IP", "I just want my content back"],
    },
    { type: "game", slug: "destiny-2", note: "Destiny 2 on GGMetric." },
    { type: "studio", slug: "bungie" },
  ],
  sources: [
    { title: "GamesRadar+ (via Yahoo): Destiny 2 preservation projects shut down after meeting with Bungie", url: GR },
    { title: "MMOs.com: Destiny 2 preservation projects end after Bungie visit", url: MMOS },
    { title: "SaveGameVault: Three Destiny fan preservation projects stop work after Bungie visit", url: SGV },
    { title: "ScreenHub: Destiny 2 development is ending", url: END },
    { title: "Game Informer: Bungie plans to restore vaulted Destiny 2 content", url: UNVAULT },
    { title: "PC Gamer: Bungie un-cancels Destiny", url: UNCANCEL },
    { title: "GamesRadar+: Bungie chief calls restoring Destiny a life mission", url: LIFE },
    { title: "Steam: Destiny 2", url: STEAM },
  ],
  facts: [
    {
      id: "unvaulting-announced",
      type: "revival",
      game: "destiny-2",
      date: "2026-09-21",
      headline: "Bungie Returns to Destiny 2 and Promises to Restore Vaulted Content",
      sources: [UNVAULT, UNCANCEL],
    },
  ],
};

export default article;
