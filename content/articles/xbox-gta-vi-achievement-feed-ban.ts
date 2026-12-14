import type { Article } from "@/lib/articles";

const WC =
  "https://www.windowscentral.com/gaming/xbox/xbox-is-banning-users-for-no-reason-this-time-for-a-gta-6-achievement-update";
const GAMERANT = "https://gamerant.com/xbox-suspended-why-gta-6-chapter-2-achievement/";
const XR = "https://learn.microsoft.com/en-us/gaming/gdk/docs/store/policies/console/certification-requirements";
const CERT =
  "https://learn.microsoft.com/en-au/gaming/game-publishing/concepts/certification/certification-overview";
const SHOT = "https://store-images.s-microsoft.com/image/apps";
const VICE_SIGN = `${SHOT}.25809.14542422611289128.2df5f2de-8c5b-4180-adca-60031b66133a.d99a5c5c-f12e-4bda-b529-1a4eab1b5093?w=1920`;
const STREET = `${SHOT}.50264.14542422611289128.2df5f2de-8c5b-4180-adca-60031b66133a.1d964ed6-7f23-4079-99d0-f2bdc2620e29?w=1920`;
const ART = "/articles/xbox-gta-vi-achievement-feed-ban";

const article: Article = {
  slug: "xbox-gta-vi-achievement-feed-ban",
  title: "Xbox Suspended Players for a GTA VI Achievement Its Own Rules Should Have Blocked",
  dek: "A Chapter 2 story achievement with a profane name auto-posted to players' Xbox profiles, and Xbox's moderation flagged it like the players wrote it. Microsoft says the suspensions were wrong. This is bad design on both ends, not a cheating crackdown.",
  seoTitle: "Xbox Suspended Players Over a GTA VI Achievement",
  seoDescription:
    "Xbox suspended players after a profane GTA VI achievement auto-shared to their feeds. Microsoft says the bans were wrong. Its own rules ban the name.",
  published: "2026-12-14",
  author: "xebosley",
  purpose: "drama",
  verdict: {
    label: "Bad Design, Not a Crackdown",
    text: "Nobody cheated. Rockstar shipped an achievement name Xbox's own rules don't allow, Xbox let it through, then Xbox's feed filter punished players for unlocking it. Microsoft fixed it fast, but players shouldn't need to hide their profile to finish a story mission.",
  },
  tags: ["Drama Check", "Xbox", "GTA VI", "Rockstar", "Achievements", "Moderation"],
  gameSlugs: ["grand-theft-auto-vi"],
  studioSlugs: ["rockstar"],
  highlightIds: [],
  heroGame: "grand-theft-auto-vi",
  blocks: [
    {
      type: "p",
      text: `Over the weekend, Xbox players who reached Chapter 2 of Grand Theft Auto VI started getting short "enforcement actions" with no real explanation. The trigger wasn't a cheat tool. It was a story achievement called "Tits Ass Drug Money" that unlocks on its own during the chapter and, by default, posts to your Xbox profile ([Windows Central](${WC}); [GameRant](${GAMERANT})). Xbox's moderation saw profanity on a player's feed and acted like the player had written it.`,
    },
    {
      type: "callout",
      tone: "hot",
      title: "Microsoft says the suspensions were wrong",
      text: `A Microsoft spokesperson told Windows Central the accounts were suspended after achievements containing profanity were automatically shared online. Microsoft says it has issued a fix and started removing those suspensions ([Windows Central](${WC})).`,
    },
    {
      type: "stats",
      items: [
        { value: "Chapter 2", label: "Where the achievement unlocks in GTA VI's story", url: GAMERANT },
        { value: "59.11%", label: "Xbox unlock rate in a player's screenshot, per GameRant", url: GAMERANT },
        { value: "2 days", label: "Suspension length in the reports so far (how widespread is unclear)", url: GAMERANT },
        { value: "PEGI 12 / E10+", label: "Highest rating Xbox's rules allow for achievement names", url: XR },
      ],
    },
    { type: "game", slug: "grand-theft-auto-vi" },
    {
      type: "image",
      src: VICE_SIGN,
      alt: "A plane flies over a giant Vice City sign at sunset in Grand Theft Auto VI",
      caption: "Welcome to Vice City. Finish Chapter 2 and your profile might say something you didn't. Image: Rockstar Games, via the Xbox Store.",
    },
    { type: "h2", text: "What Actually Happened" },
    {
      type: "image",
      src: `${ART}/flow.svg`,
      alt: "Five-step diagram: finish Chapter 2, achievement auto-shares, filter flags the name, suspension, Microsoft reverses it",
      caption: "Each piece did its job. Together they punished people for playing the game. Diagram: GGMetric.",
    },
    {
      type: "p",
      text: `Players finished a mission. Xbox awarded the achievement. Default privacy settings shared it to their profile. Xbox's moderation then flagged the post for its language, and some players got a 2-day enforcement notice with no details at all ([Windows Central](${WC})). GameRant traced the first reports to Reddit, where the suspension lined up with the achievement showing in the player's activity feed, not with anything they did in the game ([GameRant](${GAMERANT})).`,
    },
    { type: "h2", text: "Whose Fault Is It? Both of Them" },
    {
      type: "p",
      text: `Here's the funny part. Every Xbox game has to be [reviewed and approved by the Xbox Certification team](${CERT}) against Microsoft's own rules, and one of those rules, [XR-055](${XR}), says achievement names can't contain profanity "in a clear text or redacted form" and can't go past a PEGI 12 or ESRB E10+ rating. "Tits Ass Drug Money" is not E10+. So Rockstar submitted a name that breaks Xbox's rule, Xbox's certification let it ship anyway, and then a different Xbox system caught it on players' profiles and blamed the players.`,
    },
    {
      type: "p",
      text: `We don't know whether certification missed the name or Microsoft waived the rule for GTA VI. Neither company has said. Either way, the left hand approved what the right hand bans. I've had the same gamertag for 25 years and 250,000+ Gamerscore on it. Achievements are supposed to reward playing the game, and that's all these players did.`,
    },
    {
      type: "image",
      src: STREET,
      alt: "A blue lowrider drives under a mural-covered overpass on a busy Vice City street in Grand Theft Auto VI",
      caption: "The game Microsoft sells, certified for Xbox. Image: Rockstar Games, via the Xbox Store.",
    },
    {
      type: "checklist",
      title: "Red Flags in This Ban Wave",
      items: [
        { text: "Achievement name breaks Xbox's own profanity rule", hit: true, note: "XR-055 bans profanity in achievement names. This one shipped anyway." },
        { text: "Shared to your public profile by default", hit: true, note: "Players didn't post anything. The console did it for them." },
        { text: "Ban notice with no explanation", hit: true, note: "Players said the notice gave no details, which is hard to appeal." },
        { text: "Players cheated or tampered with achievements", hit: false, note: "It's a normal story unlock with a 59% unlock rate in one player's screenshot." },
        { text: "Microsoft refused to fix it", hit: false, note: "It called the suspensions incorrect, issued a fix and started removing them." },
      ],
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "Xbox banned these players for cheating.",
          verdict: "false",
          note: "Microsoft tied the suspensions to profane achievements being auto-shared, not to cheating.",
          url: WC,
        },
        {
          claim: "AI moderation caused the bans.",
          verdict: "unproven",
          note: "Windows Central blamed Microsoft's AI. Microsoft only said \"our systems\" and hasn't said what kind.",
          url: WC,
        },
        {
          claim: "Xbox's rules allow profanity in achievement names.",
          verdict: "false",
          note: "XR-055 says names and descriptions can't contain profanity and can't go past PEGI 12 / ESRB E10+.",
          url: XR,
        },
        {
          claim: "Everyone who unlocked it got a 2-day ban.",
          verdict: "unproven",
          note: "2-day suspensions were reported, but GameRant says there's no sign yet of how widespread they were.",
          url: GAMERANT,
        },
        {
          claim: "Microsoft has reversed the suspensions.",
          verdict: "true",
          note: "A spokesperson said a fix was issued and suspensions for this reason are being removed.",
          url: WC,
        },
      ],
    },
    {
      type: "timeline",
      items: [
        { date: "Weekend of Dec 12-13", text: "Xbox players report suspensions after the Chapter 2 achievement posts to their feeds.", url: WC },
        { date: "2026-12-13", text: "GameRant reports the suspensions, traced to a Reddit post.", url: GAMERANT },
        { date: "2026-12-14", text: "Microsoft tells Windows Central the suspensions were incorrect, a fix is out and suspensions are being removed.", url: WC },
      ],
    },
    { type: "h2", text: "What You Should Do" },
    {
      type: "image",
      src: `${ART}/privacy.svg`,
      alt: "Xbox privacy settings illustration with activity feed, game history and captures each set to Only me",
      caption: "Optional, and you shouldn't have to. Illustration: GGMetric, setting names per Windows Central.",
    },
    {
      type: "p",
      text: `If you got hit, check your enforcement history and wait for Microsoft's reversal. If you want to be safe in the meantime, set "Others can see your activity feed" and your game history and captures to Only me. Windows Central has the full click path ([Windows Central](${WC})). The real fix is on Microsoft's side: don't let a name through certification that your own moderation will punish later.`,
    },
    {
      type: "poll",
      id: "xbox-gta-vi-achievement-feed-ban",
      question: "Who dropped the ball hardest?",
      options: ["Xbox's moderation", "Xbox certification", "Rockstar's achievement name", "All of the above"],
    },
  ],
  sources: [
    { title: "Windows Central: Xbox bans players over a GTA 6 achievement; Microsoft responds", url: WC },
    { title: "GameRant: Why Xbox players are being suspended for a GTA 6 Chapter 2 achievement", url: GAMERANT },
    { title: "Microsoft: Xbox Requirements for Xbox console games (XR-055)", url: XR },
    { title: "Microsoft: Certification overview", url: CERT },
  ],
  facts: [
    {
      id: "xbox-achievement-ban-wave",
      type: "controversy",
      game: "grand-theft-auto-vi",
      date: "2026-12-13",
      headline: "Xbox Suspends Players Over a Profane GTA VI Achievement on Their Feeds",
      summary:
        "Xbox moderation suspended accounts after a Chapter 2 achievement with profanity in its name auto-shared to activity feeds. Microsoft called the suspensions incorrect, issued a fix and is removing them.",
      sources: [WC, GAMERANT],
    },
  ],
};

export default article;
