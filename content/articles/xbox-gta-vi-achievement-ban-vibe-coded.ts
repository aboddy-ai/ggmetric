import type { Article } from "@/lib/articles";

const WC =
  "https://www.windowscentral.com/gaming/xbox/xbox-is-banning-users-for-no-reason-this-time-for-a-gta-6-achievement-update";
const GAMERANT =
  "https://gamerant.com/xbox-suspended-why-gta-6-chapter-2-achievement/";
const XBOX_ART =
  "https://cms-assets.xboxservices.com/assets/dc/a1/dca12e01-f367-4d86-a2c8-1ef23bfd593a.png";
const IGDB =
  "https://images.igdb.com/igdb/image/upload/t_1080p/cocv1v.jpg";

const article: Article = {
  slug: "xbox-gta-vi-achievement-ban-vibe-coded",
  title: "Xbox's Vibe-Coded Moderation Banned Players for a Real GTA VI Unlock",
  dek: "A story achievement with a dirty name hit the Xbox activity feed, and automated enforcement treated legitimate players like they'd tampered with the system. Microsoft now says the bans were wrong. I'm not surprised.",
  seoTitle: "Xbox Banned GTA VI Players for a Real Achievement",
  seoDescription:
    "Xbox suspended players after a vulgar GTA VI story achievement hit public feeds. Microsoft admits the bans were wrong.",
  published: "2026-12-14",
  author: "xebosley",
  purpose: "drama",
  verdict: {
    label: "Not Surprised",
    text: "Rockstar shipped an achievement Xbox's own filters can't stomach, default sharing put it on public feeds, and vibe-coded enforcement punished people for playing the game. Microsoft fixed it after the pile-on. Integrity still means unlocking it yourself — not trusting a black-box ban to know the difference.",
  },
  tags: [
    "Drama Check",
    "Xbox",
    "GTA VI",
    "Rockstar",
    "Microsoft",
    "Achievements",
    "Moderation",
  ],
  gameSlugs: ["grand-theft-auto-vi"],
  studioSlugs: ["rockstar"],
  highlightIds: [],
  heroGame: "grand-theft-auto-vi",
  blocks: [
    {
      type: "p",
      text: `Over the weekend, Xbox players hitting Chapter 2 in Grand Theft Auto VI started getting short "enforcement actions" with almost no explanation. The trigger wasn't a cheat tool or a forged Gamerscore dump. It was a real story achievement — "Tits Ass Drug Money" — that unlocks in the campaign and, by default, lands on a public Xbox activity feed ([Windows Central](${WC}); [GameRant](${GAMERANT})). Automated moderation treated a legitimate unlock like dirty laundry. Or worse: like someone had messed with the system.`,
    },
    {
      type: "callout",
      tone: "hot",
      title: "Microsoft already walked it back",
      text: `A Microsoft spokesperson told Windows Central the suspensions were incorrect: accounts were dinged after achievements with profanity were auto-shared online. Xbox says it shipped a fix and is reversing those suspensions ([Windows Central](${WC})).`,
    },
    {
      type: "stats",
      items: [
        {
          value: "Chapter 2",
          label: "When the achievement unlocks in GTA VI's story",
          url: GAMERANT,
        },
        {
          value: "~2 days",
          label: "Typical enforcement length players reported",
          url: WC,
        },
        {
          value: "59%",
          label: "Xbox unlock rate shown in one report's screenshot of the achievement",
          url: GAMERANT,
        },
        {
          value: "Reversed",
          label: "Microsoft: bans were wrong; fix shipping; suspensions being cleared",
          url: WC,
        },
      ],
    },
    { type: "game", slug: "grand-theft-auto-vi", note: "Solid on our board (Flop Risk 30). The call still tracks." },
    {
      type: "image",
      src: XBOX_ART,
      alt: "Grand Theft Auto VI key art with Lucia and Jason",
      caption: "GTA VI on Xbox: unlock the story beat, get the achievement, maybe get a ban notice. Image: Rockstar / Xbox.",
    },
    { type: "h2", text: "What Actually Happened" },
    {
      type: "p",
      text: `Players finished a story chapter. Xbox awarded the achievement. Default privacy settings share activity feed items publicly. The achievement's name is vulgar on purpose — it's a Rockstar joke sitting in Microsoft's own achievement catalog. Moderation systems then flagged the feed post. Some players got communication or account restrictions with "no details available," which is how Xbox likes to talk when it doesn't want to talk ([Windows Central](${WC})).`,
    },
    {
      type: "p",
      text: `GameRant notes the Reddit reports that kicked this off: suspensions tied to the activity feed, not to progress in the game itself, and advice to hide the feed item or lock down who can see activity ([GameRant](${GAMERANT})). That's the tell. The unlock was valid. The *sharing layer* is what the vibe-coded filter ate.`,
    },
    {
      type: "quote",
      text: "Some XBOX accounts were incorrectly suspended by our systems.",
      who: "Microsoft spokesperson, to Windows Central",
      url: WC,
    },
    {
      type: "image",
      src: IGDB,
      alt: "Grand Theft Auto VI cover art",
      caption: "Official cover: the game Microsoft sells, with the achievement Microsoft's filter then punished people for unlocking. Image: Rockstar, via IGDB.",
    },
    { type: "h2", text: "Vibe-Coded Moderation Meets Real Gamerscore" },
    {
      type: "p",
      text: `I've got over 250,000 Gamerscore on the same Xbox tag, all natural — no achievement unlockers, no save wizards, no "helpfully" vibe-coded scripts. So when a platform's automated enforcement treats a stock Rockstar unlock like tampering, I take it personally on behalf of everyone who still unlocks things the hard way. Cheaters exist. This wasn't that. This was a filter that can't tell a story beat from a ToS violation.`,
    },
    {
      type: "p",
      text: `Windows Central has a whole beat now on Xbox bans that make no sense: sexy Forza liveries, screenshots of scenes Microsoft literally sells, and now an achievement name Microsoft approved onto the dashboard ([Windows Central](${WC})). Call it vibe-coded moderation if you want — pattern-matched outrage with no receipt. The appeal UX stays Kafka. The fix arrives after the screenshot storm.`,
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "Xbox banned players for cheating or tampering with GTA VI achievements",
          verdict: "false",
          note: "Reports and Microsoft's own statement point to auto-shared achievement text with profanity, not forged unlocks.",
          url: WC,
        },
        {
          claim: "The achievement is a real story unlock in GTA VI on Xbox",
          verdict: "true",
          note: "It pops in Chapter 2 and shows a normal unlock rate on Xbox; outlets confirmed the name and flow.",
          url: GAMERANT,
        },
        {
          claim: "Microsoft has reversed the suspensions",
          verdict: "true",
          note: "Spokesperson: fix issued and suspensions for this reason are being removed.",
          url: WC,
        },
        {
          claim: "Hiding your activity feed is the only reliable way to avoid Xbox auto-mod false positives",
          verdict: "mixed",
          note: "It reduces exposure, and Windows Central published steps, but the real fix is moderation that understands first-party achievement text.",
          url: WC,
        },
      ],
    },
    {
      type: "checklist",
      title: "Red Flags in This Ban Spree",
      items: [
        {
          text: "Punished a legitimate first-party achievement unlock",
          hit: true,
          note: "Story progress awarded the achievement; that is not tampering.",
        },
        {
          text: "Default public sharing turned a joke name into a ban vector",
          hit: true,
          note: "Adult accounts share activity by default; the filter hit the feed, not the unlock.",
        },
        {
          text: "Enforcement with no usable explanation",
          hit: true,
          note: "Players reported actions with basically no details — hard to appeal what you can't read.",
        },
        {
          text: "Microsoft denied the problem",
          hit: false,
          note: "They confirmed the bans were incorrect and started reversing them.",
        },
        {
          text: "Rockstar forged the achievement after launch to troll Xbox",
          hit: false,
          note: "Nothing credible says that. It's a normal (vulgar) story achievement name.",
        },
      ],
    },
    {
      type: "timeline",
      items: [
        {
          date: "Weekend of Dec 12–13",
          text: "Players report short Xbox suspensions tied to the Chapter 2 achievement in activity feeds",
          url: GAMERANT,
        },
        {
          date: "Dec 13–14",
          text: "Outlets confirm the achievement name and the feed-moderation theory",
          url: WC,
        },
        {
          date: "Dec 14",
          text: "Microsoft: bans were incorrect; fix shipping; suspensions being cleared",
          url: WC,
        },
      ],
    },
    { type: "h2", text: "What You Should Do" },
    {
      type: "p",
      text: `If you got hit: check enforcement history, wait for the reversal Microsoft promised, and keep receipts ([Windows Central](${WC})). If you want less feed drama in general, lock "Others can see your activity feed" and related capture settings to Only me — Windows Central posted the click path. That shouldn't be required to finish a Rockstar campaign on a console Microsoft sells.`,
    },
    {
      type: "p",
      text: `And if you care about achievement integrity the way I do: keep earning them. The cheaters and unlocker tools are a different disease. This week the patient was Xbox's own filter, confusing a story pop for a crime.`,
    },
    {
      type: "poll",
      id: "xbox-gta-vi-achievement-ban",
      question: "Who failed this one hardest?",
      options: [
        "Xbox auto-mod",
        "Default public activity sharing",
        "Rockstar's achievement name",
        "All of the above",
      ],
    },
  ],
  sources: [
    {
      title: "Windows Central — Xbox bans for GTA 6 achievement; Microsoft responds",
      url: WC,
    },
    {
      title: "GameRant — GTA 6 achievement suspensions on Xbox",
      url: GAMERANT,
    },
  ],
  facts: [
    {
      id: "xbox-achievement-ban-wave",
      type: "controversy",
      game: "grand-theft-auto-vi",
      date: "2026-12-13",
      headline: "Xbox Suspends Players Over a GTA VI Story Achievement Feed Post",
      summary:
        "Automated Xbox enforcement hit accounts after a vulgar Chapter 2 achievement shared to public activity feeds; Microsoft later called the suspensions incorrect.",
      sources: [WC, GAMERANT],
    },
    {
      id: "microsoft-reversal",
      type: "patch",
      game: "grand-theft-auto-vi",
      date: "2026-12-14",
      headline: "Microsoft Says GTA VI Achievement Bans Were Wrong and Are Being Cleared",
      summary:
        "A Microsoft spokesperson said systems incorrectly suspended accounts after profane achievements auto-shared online, and that a fix and reversals are underway.",
      sources: [WC],
    },
  ],
};

export default article;
