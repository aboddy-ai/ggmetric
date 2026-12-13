import type { Article } from "@/lib/articles";

const KOTAKU = "https://kotaku.com/bioware-closure-ea-dragon-age-mass-effect-solas-merchandise-2001006651";
const GAMEREACTOR = "https://www.gamereactor.eu/ea-shuts-down-bioware-cancels-mass-effect/";
const BLOOMBERG = "https://www.bloomberg.com/news/articles/2026-10-21/electronic-arts-to-cut-400-jobs-shut-down-bioware";
const VEILGUARD_MISS = "https://www.gamesradar.com/games/dragon-age/ea-says-dragon-age-the-veilguard-sales-are-down-nearly-50-percent-from-the-companys-expectations";
const VEILGUARD_PLAYERS = "https://www.windowscentral.com/gaming/dragon-age-the-veilguard-missed-expectations-half";
const ANDROMEDA = "https://www.gamespot.com/articles/ea-responds-to-mass-effect-andromedas-mixed-reacti/1100-6449917/";
const ANTHEM_MISS = "https://www.gamespot.com/articles/anthem-fails-to-meet-eas-expectations-but-company-/1100-6466719";
const ANTHEM_SALES = "https://www.pcgamer.com/anthem-sold-5-million-copies-which-sounds-good-until-you-compare-it-to-star-wars-battlefront";
const ANTHEM_FIFA = "https://www.gamesradar.com/games/third-person-shooter/mass-effect-veteran-says-open-world-bot-flop-anthem-gained-momentum-within-ea-because-the-pitch-was-what-if-bioware-game-but-it-could-do-fifa-numbers";
const SS_DA = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1845910/";
const SS_ME = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1328670/";

const article: Article = {
  slug: "ea-bioware-merch-drama-check",
  title: "Is EA Really Looting BioWare? A Solas Plush Isn't the Crime Kotaku Says It Is",
  dek: "Kotaku says EA is shamelessly cashing in on BioWare's corpse with new Dragon Age merch. We checked what's actually happening. The anger is real, but the case is thin.",
  seoTitle: "Is EA Looting BioWare? The Dragon Age Merch Drama",
  seoDescription: "Kotaku says EA is cashing in on BioWare with new Dragon Age merch. We checked what's actually happening: the anger is real, the case is thin.",
  published: "2026-12-10",
  author: "xebosley",
  purpose: "drama",
  verdict: {
    label: "Reaching",
    text: "I don't like EA either, but a licensed store selling a plush of a game EA owns isn't looting. It's a business trying to earn back money after three straight BioWare games let it down.",
  },
  tags: ["Drama Check", "EA", "BioWare", "Dragon Age", "Mass Effect"],
  gameSlugs: ["dragon-age-the-veilguard", "mass-effect", "mass-effect-andromeda"],
  studioSlugs: ["bioware"],
  highlightIds: [],
  heroGame: "dragon-age-the-veilguard",
  blocks: [
    {
      type: "p",
      text: `Kotaku ran a column this week titled "[EA Can't Stop Looting BioWare's Corpse](${KOTAKU})." The trigger: the BioWare Gear Store, still open after EA closed BioWare in October, started selling a plush of Solas in his dreadwolf form from Dragon Age: The Veilguard. The writer calls it disrespectful and shameless, and quotes fans who are boycotting the store.`,
    },
    {
      type: "p",
      text: "Let me be clear about where I stand. I don't like EA. They ruin everything. But I get the business side of this, and I think the Kotaku piece is reaching.",
    },
    {
      type: "image",
      src: `${SS_DA}ss_a252774678fde933d4fbee722db855b731b0e627.1920x1080.jpg`,
      alt: "A sweeping view of a fantasy city under a stormy sky in Dragon Age: The Veilguard",
      caption: "Dragon Age: The Veilguard, the last game BioWare shipped. Image: BioWare/EA, via Steam.",
    },
    { type: "h2", text: "What Actually Happened" },
    {
      type: "timeline",
      items: [
        { date: "2017", text: "Mass Effect: Andromeda launches to review scores EA admits were lower than it wanted.", url: ANDROMEDA },
        { date: "2019", text: "Anthem sells about 5 million copies but misses EA's expectations.", url: ANTHEM_MISS },
        { date: "January 2025", text: "EA says Veilguard reached about 1.5 million players, nearly 50% below what it expected.", url: VEILGUARD_MISS },
        { date: "August 2026", text: "EA's $55 billion buyout closes, leaving about $18 billion of debt.", url: GAMEREACTOR },
        { date: "2026-10-21", text: "EA closes BioWare and cancels the next Mass Effect, cutting about 400 jobs.", url: BLOOMBERG },
        { date: "2026-11-07", text: "N7 Day, the yearly Mass Effect celebration, lands weeks after the closure, with merch deals likely already in motion.", url: KOTAKU },
        { date: "December 2026", text: "The BioWare Gear Store adds a Solas dreadwolf plush, and Kotaku calls it looting.", url: KOTAKU },
      ],
    },
    {
      type: "stats",
      items: [
        { value: "~50%", label: "How far Veilguard fell below EA's own sales expectations", url: VEILGUARD_MISS },
        { value: "~$18B", label: "Debt EA carries after its buyout", url: GAMEREACTOR },
        { value: "~$1.8B", label: "Yearly interest on that debt", url: GAMEREACTOR },
        { value: "~400", label: "EA jobs cut in October, about 50 of them at BioWare", url: GAMEREACTOR },
      ],
    },
    { type: "h2", text: "Who Actually Runs the Store" },
    {
      type: "callout",
      tone: "info",
      title: "It isn't EA's shop",
      text: `By Kotaku's own reporting, the BioWare Gear Store is run by DPI Merchandising. EA earns money through the licensing deal. So the plush isn't EA deciding to cash in after the closure. It's a licensee selling products under a contract.`,
    },
    {
      type: "p",
      text: "That matters for the timing complaint. My take: merch deals like this are usually signed and scheduled long before anything hits the store, and Kotaku itself admits the N7 Day items were probably in motion before the closure. EA very likely agreed to this months ago, and either doesn't care or forgot to pull it. Neither one is the evil mastermind move the headline suggests.",
    },
    {
      type: "image",
      src: `${SS_DA}ss_89d0a2e20fd17f28f78bffefc563d2ff246f0e65.1920x1080.jpg`,
      alt: "Three Veilguard companions ready for a fight in a rain-soaked street",
      caption: "Veilguard's companions. Licensed merch keeps characters like these on shelves. Image: BioWare/EA, via Steam.",
    },
    { type: "h2", text: "The Business Case Kotaku Skips" },
    {
      type: "p",
      text: `EA owns Mass Effect and Dragon Age. It just watched three straight BioWare games let it down. EA admitted [Mass Effect: Andromeda's](${ANDROMEDA}) reviews came in lower than it wanted, Anthem sold about [5 million copies](${ANTHEM_SALES}) after being pitched inside EA as a BioWare game that could do [FIFA numbers](${ANTHEM_FIFA}), and Veilguard landed about [half as well as EA expected](${VEILGUARD_MISS}). Now it's carrying around $18 billion in buyout debt. If my studio missed that badly, I'd want my money back too, and licensing the characters I already own is the cheapest way to get some of it.`,
    },
    {
      type: "callout",
      tone: "warn",
      title: "Our napkin math (an estimate, not EA's numbers)",
      text: `EA said Veilguard reached about 1.5 million players, nearly 50% below what it expected ([GamesRadar](${VEILGUARD_MISS})). That puts EA's target around 3 million, so roughly 1.5 million sales never happened. At a $70 full price, that's about $105 million in sales EA planned on and didn't get, or about $73 million after a typical 30% storefront cut. That's Veilguard alone, before discounts, and it counts subscription players as sales, so treat it as a rough ceiling. We can't do the same math for Andromeda or Anthem, or call any of it a loss, because EA never shared their budgets or targets.`,
    },
    {
      type: "p",
      text: "There's also a twist the boycott misses. A franchise that still sells plushes is a franchise that's still worth something. If fans want Mass Effect handed to a new studio someday, a brand with a living merch line is an easier sell than one EA has quietly shelved.",
    },
    {
      type: "image",
      src: `${SS_ME}ss_3cfdbd8a5d94f9005d33ba17bb6b163dc458ddf7.1920x1080.jpg`,
      alt: "Garrus in blue armor in Mass Effect Legendary Edition",
      caption: "Garrus, one of the faces fans want to see again. Image: BioWare/EA, via Steam.",
    },
    { type: "h2", text: "Where the Critics Have a Point" },
    {
      type: "p",
      text: "The optics are bad. EA has said almost nothing publicly about closing BioWare, and the brand's loudest activity since has been products for sale. That reads as cold, and the people being sold the plushes are the same fans who are grieving the studio. Just business can still be bad business if it burns the audience you'd need for a revival.",
    },
    {
      type: "quote",
      text: "Give up the IPs already, you don't deserve it any longer.",
      who: "A BioWare fan, quoted by Kotaku",
      url: KOTAKU,
    },
    {
      type: "factcheck",
      items: [
        { claim: "EA profits from BioWare merch.", verdict: "true", note: "EA earns through the licensing deal with DPI Merchandising, per Kotaku.", url: KOTAKU },
        { claim: "EA is selling the merch itself.", verdict: "false", note: "The store is run by DPI Merchandising under license.", url: KOTAKU },
        { claim: "The Solas plush is a new cash grab made after the closure.", verdict: "unproven", note: "Nothing shows when the product was approved. Merch is normally planned months ahead.", url: KOTAKU },
        { claim: "BioWare's last three games were all flops.", verdict: "mixed", note: "Anthem and Veilguard missed EA's sales expectations. Andromeda's problem was reviews, not reported sales. EA never published a loss on any of them.", url: ANDROMEDA },
        { claim: "EA is looting BioWare's corpse.", verdict: "mixed", note: "That's an opinion, not a fact. EA is earning from IP it owns, which is how licensing works.", url: KOTAKU },
      ],
    },
    {
      type: "image",
      src: `${SS_ME}ss_117821694b8c388c702e5628c047b5ad7392b28d.1920x1080.jpg`,
      alt: "A Reaper firing a red beam in Mass Effect Legendary Edition",
      caption: "Mass Effect's next game was cancelled with BioWare in October. Image: BioWare/EA, via Steam.",
    },
    {
      type: "poll",
      id: "ea-bioware-merch-2026",
      question: "EA selling BioWare merch after closing the studio is...",
      options: ["Just business", "Shameless", "Bad optics, but fair", "I'm buying the Solas plush"],
    },
    { type: "studio", slug: "bioware", note: "BioWare's full track record, including our closure call." },
  ],
  sources: [
    { title: "Kotaku: EA Can't Stop Looting BioWare's Corpse", url: KOTAKU },
    { title: "Gamereactor: EA shuts down BioWare two months after taking on $18 billion of debt", url: GAMEREACTOR },
    { title: "Bloomberg: Electronic Arts to shed 400 jobs, shut down BioWare", url: BLOOMBERG },
    { title: "GamesRadar: Veilguard sales down nearly 50% from EA's expectations", url: VEILGUARD_MISS },
    { title: "Windows Central: Veilguard pulled in 1.5 million players", url: VEILGUARD_PLAYERS },
    { title: "GameSpot: EA responds to Mass Effect: Andromeda's mixed reaction", url: ANDROMEDA },
    { title: "GameSpot: Anthem fails to meet EA's expectations", url: ANTHEM_MISS },
    { title: "PC Gamer: Anthem sold 5 million copies", url: ANTHEM_SALES },
    { title: "GamesRadar: Anthem pitched as a BioWare game that could do FIFA numbers", url: ANTHEM_FIFA },
  ],
};

export default article;
