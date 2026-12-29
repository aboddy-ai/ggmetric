import type { Article } from "@/lib/articles";

const STEAM = "https://store.steampowered.com/app/1170970/Marbles_on_Stream/";
const DEXERTO =
  "https://www.dexerto.com/uncategorized/marbles-on-stream-review-bombed-as-streamers-quit-over-ai-disclosure-3439510/";
const THEGAMER =
  "https://www.thegamer.com/marbles-on-stream-ai-disclosure-review-bomb-ceo-statement/";
const DEXERTO_COD =
  "https://www.dexerto.com/call-of-duty/activision-has-sold-ai-created-weapon-skins-to-call-of-duty-players-report-2835710/";
const GAMESPOT_COD =
  "https://www.gamespot.com/articles/activision-reportedly-sold-call-of-duty-dlc-made-in-part-with-ai/1100-6525261/";
const THEGAMER_YOKAI =
  "https://www.thegamer.com/activision-reportedly-sold-an-artificial-intelligence-generated-skin-in-call-of-duty-game-development/";
const KOTAKU_BO7 =
  "https://kotaku.com/call-of-duty-black-ops-7-ai-art-activision-statement-blops7-steam-ps5-2000644397";
const THEGAMER_MW4 = "https://www.thegamer.com/call-of-duty-modern-warfare-4-ai-art/";
const GAMESRADAR_MWC =
  "https://www.gamesradar.com/games/survival/despite-ai-generated-textures-audio-and-music-steam-users-shower-hotly-anticipated-survival-game-in-11-000-95-percent-positive-reviews-in-just-a-few-days/";
const STEAM_TASTY = "https://store.steampowered.com/app/5019920/Tasty_Chef/";
const INDIETOOLING = "https://indietooling.com/posts/tasty-chef-ai-art-disclosure";
const STEAM_GEAR = "https://store.steampowered.com/app/5467120/GEARSMITH/";
const GOLEM =
  "https://www.golem.de/en/news/indie-games-99-ai-made-is-gearsmith-s-sales-pitch-thousands-gave-it-a-go-2612-216402.html";
const PCGAMER_XQC =
  "https://www.pcgamer.com/software/ai/xqc-streams-himself-cloning-someone-elses-game-with-ai-demonstrating-why-some-indies-no-longer-release-demos/";
const POLYGON_XQC =
  "https://www.polygon.com/xqc-basement-to-the-sky-indie-game-ai-copycat-controversy/";
const ART = "/articles/marbles-on-stream-ai-review-bomb";
const SHOT_SKINS =
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1170970/ss_3739c6a281ceb85db692fd51427b16379d0a0426.1920x1080.jpg";
const SHOT_ARENA =
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1170970/ss_d23e15f420483a1177c5fb1c4e18b34cf15d3daa.1920x1080.jpg";
const SHOT_FINISH =
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1170970/ss_03ac831591c03dc825ff03f5aa116ae73b241a91.1920x1080.jpg";

const article: Article = {
  slug: "marbles-on-stream-ai-review-bomb",
  title: "Marbles on Stream Got Review Bombed After Its AI Disclosure",
  dek: "Pixel by Pixel put a generative AI note on the Steam page. Recent reviews fell to 11% positive, and streamers started walking. The note names seasonal art and promo images. It does not say the studio is selling AI skins.",
  seoTitle: "Marbles on Stream Review Bombed Over AI",
  seoDescription:
    "Marbles on Stream's recent Steam reviews are 11% positive after its AI disclosure. The store page names promo art, not paid skins.",
  published: "2026-12-29",
  author: "xebosley",
  purpose: "drama",
  verdict: {
    label: "Bombed, But Not for AI Skins",
    text: "The review bomb and the streamer walkout are real. The Steam note covers seasonal art, loading screens, and promo images, and the studio says its artists still make the cosmetics. Paying for a prompt skin is a fair line to hate. Marbles has not admitted it is selling one.",
  },
  tags: ["Drama Check", "Marbles on Stream", "Steam", "AI", "Twitch", "Call of Duty"],
  gameSlugs: [],
  studioSlugs: [],
  highlightIds: [],
  heroImage: `${ART}/hero.jpg`,
  coverImage: `${ART}/cover.jpg`,
  blocks: [
    {
      type: "p",
      text: `Marbles on Stream is getting review bombed after Pixel by Pixel Studios added a generative AI disclosure to the Steam page. When we checked on Dec 29, recent reviews sat at [Overwhelmingly Negative, 11% of 469 positive](${STEAM}). English reviews were still Mixed, 67% of 2,034 positive.`,
    },
    {
      type: "p",
      text: `The game is free to play, with in-app purchases, and it lives on Twitch. Viewers type into chat and drop in as their own marble ([Steam](${STEAM})). [Dexerto](${DEXERTO}) reported that streamers started boycotting once the disclosure went up. [TheGamer](${THEGAMER}) said the same fight had turned into a walkout, and that CEO Unknown Marbler answered by saying the studio would keep the tools.`,
    },
    {
      type: "stats",
      items: [
        {
          value: "11%",
          label: "Recent Steam reviews positive, 469 in the last 30 days, checked Dec 29",
          url: STEAM,
        },
        {
          value: "67%",
          label: "English Steam reviews positive, 2,034 total",
          url: STEAM,
        },
        {
          value: "21",
          label: "New reviews in about 35 hours after the disclosure, 20 of them negative",
          url: DEXERTO,
        },
        {
          value: "2018",
          label: "Year Marbles on Stream released on Steam",
          url: STEAM,
        },
      ],
    },
    {
      type: "image",
      src: SHOT_SKINS,
      alt: "Custom marbles, including a panda face and a raccoon, rolling on a low-poly airport track.",
      caption: "Viewers race as their own marble, and the Steam page sells skins for that marble. Image: Pixel by Pixel Studios, via Steam.",
    },
    { type: "h2", text: "What the Steam Page Actually Says" },
    {
      type: "p",
      text: `The disclosure is short. Pixel by Pixel says it uses generative AI to support development, including seasonal artwork, loading screens, and promotional imagery. The team says it directs, reviews, and refines that content so it can deliver more to the community ([Steam](${STEAM})).`,
    },
    {
      type: "p",
      text: `That note does not mention skins, trails, or any other paid cosmetic. The store page does sell those. It lists in-app purchases, and it talks up unlockable skins, evolving skins, trails, and effects. A new season lands every six weeks ([Steam](${STEAM})). Selling cosmetics and disclosing AI art are both true. The page does not say those two things are the same thing.`,
    },
    {
      type: "callout",
      tone: "info",
      title: "Free to join, not free of spending",
      text: "Nobody has to buy Marbles to drop into a race. The Steam page still sells skins and other cosmetics, and streamers are the ones who put that shop in front of chat.",
    },
    { type: "h2", text: "The Studio Says the Marbles Are Still Handmade" },
    {
      type: "p",
      text: `On Dec 26 the studio posted that it had received 21 Steam reviews in just over 35 hours after the disclosure. Twenty were negative, and all of them mentioned AI. The same count over the previous 30 days had been 15 positive ([Dexerto](${DEXERTO})). Dexerto's story that night had recent reviews at Very Negative, 17% of 87. The pile kept growing after that.`,
    },
    {
      type: "quote",
      text: "We have not cut a single job because of AI.",
      who: "Pixel by Pixel Studios, via Dexerto",
      url: DEXERTO,
    },
    {
      type: "p",
      text: `The studio also said its artists still create the models, textures, maps, cosmetics, and animations. It said AI had helped fix a crash that had hung around for several years, and that the review swing did not by itself prove a coordinated campaign ([Dexerto](${DEXERTO})).`,
    },
    {
      type: "p",
      text: `Unknown Marbler then posted that AI is one of the most empowering tools a small team can have, and that the studio would not drop tools that help it build just because people are pushing it to stop ([TheGamer](${THEGAMER})). TheGamer also treated the Christmas art on the store page as obviously generated. That is TheGamer's read of the picture, not a second admission from the studio.`,
    },
    {
      type: "timeline",
      items: [
        {
          date: "Mar 28, 2018",
          text: "Marbles on Stream releases on Steam.",
          url: STEAM,
        },
        {
          date: "Dec 26, 2026",
          text: "The studio says 21 reviews landed in about 35 hours after the AI disclosure, 20 of them negative.",
          url: DEXERTO,
        },
        {
          date: "Dec 27, 2026",
          text: "Dexerto reports streamers quitting, with recent reviews at 17% of 87.",
          url: DEXERTO,
        },
        {
          date: "Dec 29, 2026",
          text: "The CEO says the studio will keep using the tools.",
          url: THEGAMER,
        },
      ],
    },
    { type: "h2", text: "Streamers Are the Ones Who Can Kill This Game" },
    {
      type: "p",
      text: `Dexerto, citing the developer, said more than 22,000 Twitch streamers had played Marbles in the past year ([Dexerto](${DEXERTO})). That is the distribution. If the people who run subathons and giveaways pull the game, the Steam chart is only half the damage.`,
    },
    {
      type: "p",
      text: `MurphyObv said the game had gone all in on AI and that they would stop using it, and told other streamers to find alternatives. SnootyDeath apologized to viewers who spent money because of the stream and a creator code. Charity streamer BlairBears claimed a promo image of them was run through generative AI twice for Marble Fest, including once after they objected. BlairBears also said they had not found evidence the game itself was made with AI ([Dexerto](${DEXERTO})). The promo-image claim is BlairBears' account. We have not seen the studio confirm it.`,
    },
    {
      type: "image",
      src: SHOT_ARENA,
      alt: "Patterned marbles flying through rain above a stone arena and a curved ramp.",
      caption: "The fight is about a chat game streamers kept on screen for years. Image: Pixel by Pixel Studios, via Steam.",
    },
    { type: "h2", text: "Call of Duty Is the Paid-Skin Case. This Page Is Not." },
    {
      type: "p",
      text: `The anger people bring to AI skins has a real older case. In July 2024, Dexerto and GameSpot, citing a WIRED investigation, reported that Activision had sold a Modern Warfare 3 cosmetic made at least in part with generative AI. The reports tied that to the Yokai's Wrath bundle, which cost 1,500 COD Points. Dexerto put that at roughly $15. Which piece of the bundle was generated was never pinned down: the operator skin, a blueprint, a calling card, a sticker, or a loading screen ([Dexerto](${DEXERTO_COD}), [GameSpot](${GAMESPOT_COD})). TheGamer later wrote that the Yokai skin itself was the reported AI piece, and noted that 2,400 COD Points cost $19.99 on the PlayStation Store ([TheGamer](${THEGAMER_YOKAI})).`,
    },
    {
      type: "p",
      text: `Black Ops 7 got a different version of the same heat in November 2025. Players flagged banners, calling cards, and campaign art they believed was generated. The Steam page already said the team uses generative AI tools for some in-game assets, and Activision's comment did not deny using AI tools ([Kotaku](${KOTAKU_BO7})). In August 2026, TheGamer said Modern Warfare 4's Steam page again discloses generative AI for some assets. The beta pictures fans flagged were accusations. TheGamer said it could not confirm those specific images were generated ([TheGamer](${THEGAMER_MW4})).`,
    },
    {
      type: "p",
      text: `That is the fair comparison on principle. A huge publisher charging for a cosmetic after a report that AI helped make it is the thing people mean when they say nobody should pay for a prompt. Marbles is being judged in that neighborhood. The public record we have does not put it in the same box. The disclosure names seasonal art, loading screens, and promo images. The studio says cosmetics are still made by its artists.`,
    },
    {
      type: "checklist",
      title: "Red flags in the Marbles AI fight",
      items: [
        {
          text: "Recent Steam reviews collapsed after the disclosure",
          hit: true,
          note: "11% of 469 recent reviews were positive on Dec 29.",
        },
        {
          text: "Streamers said they would stop running the game",
          hit: true,
          note: "Dexerto and TheGamer both reported a boycott.",
        },
        {
          text: "The Steam disclosure says paid skins are AI-made",
          hit: false,
          note: "It names seasonal artwork, loading screens, and promotional imagery.",
        },
        {
          text: "The studio said AI replaced its artists",
          hit: false,
          note: "Pixel by Pixel said artists still make models, textures, maps, cosmetics, and animations.",
        },
        {
          text: "The disclosure failed to stop the review drop",
          hit: true,
          note: "The AI note is on the Steam page, and recent reviews still fell to Overwhelmingly Negative.",
        },
      ],
    },
    { type: "h2", text: "Some AI Disclosures Get Roasted. Some Get Bought Anyway." },
    {
      type: "p",
      text: `Being upfront did not save Marbles. The note is on the page, and recent reviews still fell. Other games said more about AI than Marbles did and kept a positive score.`,
    },
    {
      type: "list",
      items: [
        `Tasty Chef says generative AI made all of its visual art and music. On Dec 29 Steam showed Very Positive, 91% of 581 reviews ([Steam](${STEAM_TASTY})). Indie Tooling wrote in October that the game was upfront and still at 92% of 513, and that players were harsher when a game cost more or felt misleading ([Indie Tooling](${INDIETOOLING})).`,
        `Gearsmith's store page says 99% of the game was created with generative AI, and the disclosure says code and pixel art were made with AI help ([Steam](${STEAM_GEAR})). On Dec 29 it was Mostly Positive, 77% of 387. Golem reported a first-weekend peak of 5,086 concurrent players, and said how the studio got to 99% is unknown ([Golem](${GOLEM})).`,
        `My Winter Car disclosed AI base textures, TV imagery and speech, and some radio music. GamesRadar counted 11,051 reviews at 95% positive on Jan 6, 2026, and said the AI was not a deal-breaker for that crowd ([GamesRadar](${GAMESRADAR_MWC})).`,
      ],
    },
    {
      type: "quote",
      text: "Gen AI was demonstrably not a deal-breaker in this case.",
      who: "GamesRadar, on My Winter Car",
      url: GAMESRADAR_MWC,
    },
    {
      type: "p",
      text: `Those three are not a permission slip. They are proof that a disclosure and a decent game can survive together. Marbles had the disclosure. The recent reviews say a lot of the people who showed up this month did not shrug it off. A free chat game also has a different audience than a survival sim GamesRadar said launched at $15, or a cooking game people bought on purpose ([GamesRadar](${GAMESRADAR_MWC})). The streamer is the storefront.`,
    },
    {
      type: "image",
      src: SHOT_FINISH,
      alt: "A stitched teal marble crossing a glowing FINISH line above a rocky canyon.",
      caption: "Chat games live or die on whether the streamer keeps hitting play. Image: Pixel by Pixel Studios, via Steam.",
    },
    { type: "h2", text: "Streamers Making Games With AI Are a Different Mess" },
    {
      type: "p",
      text: `The other AI fight this month is not a studio disclosure. It is a huge streamer treating someone else's demo like a prompt. On a recent stream, xQc looked at Basement to the Sky, an upcoming rocket game, and set about cloning the idea with AI ([PC Gamer](${PCGAMER_XQC})). Polygon reported that more than half a million people were watching, and that the developer had spent over a year on the game ([Polygon](${POLYGON_XQC})).`,
    },
    {
      type: "p",
      text: `The developer said ideas are hard to protect and that the clip was discouraging, because a public demo can now get cloned on stream before launch. PC Gamer said xQc had not released a Basement to the Sky clone, and that the indie game itself is labeled AI-assisted on itch.io ([PC Gamer](${PCGAMER_XQC})). That controversy is about copying a small game in public. It is not evidence about what Marbles put in its skin shop.`,
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "Marbles on Stream is being review bombed and boycotted over AI",
          verdict: "true",
          note: "Steam shows recent reviews at 11% of 469. Dexerto and TheGamer both tied the drop and the streamer walkout to the AI disclosure.",
          url: STEAM,
        },
        {
          claim: "Marbles is getting roasted for selling AI skins, the same way Call of Duty did",
          verdict: "mixed",
          note: "Call of Duty has a reported paid-cosmetic case from 2024. The Marbles disclosure does not name skins, and the studio says artists still make the cosmetics. The roast is real. The same-reason claim is not what the store page says.",
          url: DEXERTO,
        },
        {
          claim: "If a studio is upfront about AI, players will accept it",
          verdict: "mixed",
          note: "Tasty Chef, Gearsmith, and My Winter Car kept positive scores after disclosing AI. Marbles disclosed and recent reviews still collapsed.",
          url: STEAM_TASTY,
        },
        {
          claim: "BlairBears' Marble Fest promo image was run through generative AI after they objected",
          verdict: "unproven",
          note: "Dexerto reported the claim. We have not seen the studio confirm it, and BlairBears said they found no evidence the game itself was made with AI.",
          url: DEXERTO,
        },
      ],
    },
    {
      type: "poll",
      id: "marbles-ai-disclosure-line-dec-2026",
      question: "Where do you draw the line on AI in a game?",
      options: [
        "Small studios can use it if they say so",
        "Promo art made with AI is already too far",
        "Selling an AI skin is the line I will not cross",
        "If the stream is fun, I am still dropping in",
      ],
    },
    { type: "h2", text: "Our Take" },
    {
      type: "p",
      text: "A six-week cosmetic season is already a treadmill. If a studio can prompt a skin onto a frame and sell it, nobody should be asked to treat that like a hand-painted drop. That is the Call of Duty complaint, and it still holds.",
    },
    {
      type: "p",
      text: "Marbles is a messier case. The studio was upfront on the Steam page, late in the game's life, and the recent score fell off a cliff anyway. Being honest did not save it. The page also never said the paid marbles were prompted. If you are spending in that shop, ask what you are buying. Do not fill in a skin scandal the disclosure does not make. And if you stream this game, your viewers are spending because you put it on screen. That is why the walkout matters more than another angry Steam paragraph.",
    },
  ],
  sources: [
    { title: "Steam: Marbles on Stream store page and AI disclosure", url: STEAM },
    { title: "Dexerto: Marbles on Stream review bombed as streamers quit", url: DEXERTO },
    { title: "TheGamer: Marbles on Stream review bombed over AI, CEO responds", url: THEGAMER },
    { title: "Dexerto: Activision reportedly sold AI-created Call of Duty skins", url: DEXERTO_COD },
    { title: "GameSpot: Activision reportedly sold Call of Duty DLC made in part with AI", url: GAMESPOT_COD },
    { title: "TheGamer: Call of Duty reportedly had an AI-generated Modern Warfare 3 skin", url: THEGAMER_YOKAI },
    { title: "Kotaku: Activision responds to Black Ops 7 AI artwork", url: KOTAKU_BO7 },
    { title: "TheGamer: Modern Warfare 4 AI art accusations", url: THEGAMER_MW4 },
    { title: "Steam: Tasty Chef store page and AI disclosure", url: STEAM_TASTY },
    { title: "Indie Tooling: Tasty Chef AI art disclosure and reviews", url: INDIETOOLING },
    { title: "Steam: Gearsmith store page and AI disclosure", url: STEAM_GEAR },
    { title: "Golem: Gearsmith's 99% AI sales pitch", url: GOLEM },
    { title: "GamesRadar: My Winter Car reviews despite AI content", url: GAMESRADAR_MWC },
    { title: "PC Gamer: xQc streams an AI clone of Basement to the Sky", url: PCGAMER_XQC },
    { title: "Polygon: xQc under fire after vibe coding an indie copycat", url: POLYGON_XQC },
  ],
};

export default article;
