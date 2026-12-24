import type { Article } from "@/lib/articles";

const ART = "/articles/gift-console-update-before-christmas";
const KOTAKU =
  "https://kotaku.com/do-this-one-important-thing-before-gifting-a-video-game-console-on-christmas-2001013036";
const NINTENDO_GIFT =
  "https://en-americas-support.nintendo.com/app/answers/detail/a_id/57389/~/tips-for-gifting-a-nintendo-switch%26nbsp%3B2-or-nintendo-switch";
const NINTENDO_TRANSFER =
  "https://en-americas-support.nintendo.com/app/answers/detail/a_id/68432/~/system-transfer-from-nintendo-switch-to-nintendo-switch%26nbsp%3B2-%28mt-10002%29";
const PS_SETUP = "https://www.playstation.com/en-us/support/hardware/ps5-get-started-set-up/";
const ASTRO = "https://www.playstation.com/en-us/games/astros-playroom/";
const XBOX_WIRE = "https://news.xbox.com/en-us/2022/12/16/getting-an-xbox-for-holidays-what-to-do-first/";
const XBOX_UPDATE = "https://support.xbox.com/en-US/help/hardware-network/settings-updates/system-update-overview";
const WINDOWS_CENTRAL =
  "https://www.windowscentral.com/gaming/xbox/should-you-set-up-the-xbox-youre-gifting-your-kids-as-a-parent-heres-my-advice-for-happy-holiday-gaming";
const LOADOUT = "https://loadoutdad.com/articles/christmas-eve-new-console-setup/";

const article: Article = {
  slug: "gift-console-update-before-christmas",
  title: "Update the Console Before You Wrap It",
  dek: "A new PS5, Xbox, or Switch can sit on a system update while everyone else is already playing. Do the download tonight, then put it back in the box.",
  seoTitle: "Update a Gifted Console Before Christmas",
  seoDescription:
    "Before you wrap a PS5, Xbox, or Switch, install the system update and download the games. Christmas morning should be play, not a progress bar.",
  published: "2026-12-24",
  author: "xebosley",
  purpose: "guide",
  verdict: {
    label: "Do It Tonight",
    text: "If the gift is for someone new to that console, update it and download the games before you wrap it. If they already own a Switch, leave the new one sealed and let them transfer after they open it.",
  },
  tags: ["Christmas", "PS5", "Xbox", "Nintendo Switch", "Switch 2", "Guide"],
  gameSlugs: [],
  studioSlugs: [],
  highlightIds: [],
  heroImage: `${ART}/cover.jpg`,
  coverImage: `${ART}/cover.jpg`,
  blocks: [
    {
      type: "p",
      text: `If you are giving a PS5, Xbox Series X/S, Switch, or Switch 2 tomorrow, plug it in tonight. Install the system update, download the games, charge the controllers, and put it back in the box ([Kotaku](${KOTAKU})). Christmas morning should be play, not a progress bar.`,
    },
    {
      type: "p",
      text: `New consoles are not ready the second they leave the wrap. PlayStation's setup guide has you connect the PS5, join the internet, and update the system software before you sign in ([PlayStation](${PS_SETUP})). Xbox says those updates download from the Xbox network and can be required before you play online ([Xbox Support](${XBOX_UPDATE})). Nintendo's gift guide says installing the latest update is part of getting a new Switch ready to play ([Nintendo](${NINTENDO_GIFT})).`,
    },
    {
      type: "stats",
      items: [
        { value: "Tonight", label: "Best time to run the system update, before the box goes under the tree", url: KOTAKU },
        { value: "PS5, Xbox, Switch", label: "The consoles Kotaku names for a Christmas update before gifting", url: KOTAKU },
        { value: "Free", label: "Astro's Playroom, pre-loaded on PS5", url: ASTRO },
        { value: "Sealed", label: "What to do with a Switch 2 if they already own a Switch", url: NINTENDO_GIFT },
      ],
    },
    {
      type: "image",
      src: `${ART}/night-before.svg`,
      alt: "Five night-before steps: connect the console, update the system, download the games, charge the controllers, and put it back in the box",
      caption: "The night-before order: connect, update, download, charge, then rebox. Chart: GGMetric.",
    },
    { type: "h2", text: "What to Do Tonight" },
    {
      type: "list",
      ordered: true,
      items: [
        "Hook the console up to the TV and your Wi-Fi. Have the password ready.",
        "Let the system update finish. Do not start wrapping while the bar is still moving.",
        "Download the games you are giving, including any disc or code that still needs an install.",
        "Charge the console and the controllers.",
        "Power it off, put everything back in the box, and wrap it.",
      ],
    },
    {
      type: "p",
      text: `Xbox's holiday setup note says the update can take a while, depending on your connection and how far behind the console is ([Xbox Wire](${XBOX_WIRE})). Windows Central's advice is the same for a kid's Xbox: do the downloads first, then rebox it, so the morning is not spent waiting ([Windows Central](${WINDOWS_CENTRAL})). Loadout Dad adds the practical bit: if a download is still going, leave the console on overnight and finish in the morning before anyone is up ([Loadout Dad](${LOADOUT})).`,
    },
    {
      type: "callout",
      tone: "info",
      title: "PS5 already has a game on it",
      text: "PlayStation lists Astro's Playroom as pre-loaded and free on PS5. You do not need to buy it. If it is missing after setup, it can be downloaded from the PlayStation Store.",
    },
    { type: "h2", text: "When to Leave the Box Alone" },
    {
      type: "p",
      text: `Nintendo draws a line Kotaku's holiday tip skips. If the person already has a Switch or Switch 2, leave the new system untouched. They can set it up and transfer their user, saves, and digital games after they open it ([Nintendo](${NINTENDO_GIFT})).`,
    },
    {
      type: "p",
      text: `A Switch 2 system transfer is not a quiet copy. Nintendo says data on the old console is deleted after the transfer, and if other people share that console, everyone should be told before it starts ([Nintendo Support](${NINTENDO_TRANSFER})). Doing that the night before, without them, can wipe the Switch they are still using.`,
    },
    {
      type: "image",
      src: `${ART}/switch-transfer.svg`,
      alt: "Card saying that if someone already owns a Switch, the new Switch 2 should stay sealed and the transfer should wait until they open it",
      caption: "Nintendo's gift guide says an existing Switch owner should get the new system untouched. Chart: GGMetric.",
    },
    {
      type: "checklist",
      title: "Don't Do This on Christmas Eve",
      items: [
        { text: "Leave the system update for Christmas morning", hit: true, note: "That is the wait this whole job is meant to skip." },
        { text: "Wrap it while a game is still downloading", hit: true, note: "Finish the download, or leave it running overnight and check it before anyone wakes up." },
        { text: "Secretly transfer a Switch they already play on", hit: true, note: "Nintendo says leave that gift sealed. A transfer can delete data on the old console." },
        { text: "Hand over dead controllers", hit: true, note: "Charge them while the update runs." },
        { text: "Sign the gift in only as yourself and stop there", hit: true, note: "A child gift needs the child's account. An adult can sign in after the update." },
        { text: "Put it back in the box once the update is done", hit: false, note: "They still get to tear the paper. The console is just ready." },
      ],
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "You should secretly move a Switch owner's games onto the new Switch 2 before they open it",
          verdict: "false",
          note: "Nintendo says if they already have a Switch, leave the new system untouched and transfer after they open it. A system transfer can delete data on the old console.",
          url: NINTENDO_GIFT,
        },
        {
          claim: "A new PS5 is useless until you download Astro's Playroom from the store",
          verdict: "false",
          note: "PlayStation says Astro's Playroom is pre-loaded on PS5 and free. A store download is the backup if it is not on the console.",
          url: ASTRO,
        },
        {
          claim: "A new console can need a system update before it is ready to play",
          verdict: "true",
          note: "PlayStation's setup steps include a system software update. Xbox updates come from the Xbox network. Nintendo's gift guide includes installing the latest Switch update.",
          url: PS_SETUP,
        },
      ],
    },
    { type: "h2", text: "Our Take" },
    {
      type: "p",
      text: "Do the boring part tonight. Update the console, download the games, charge the controllers, and wrap the same box. The surprise is the paper coming off, not the hour they spend watching a download.",
    },
    {
      type: "p",
      text: "Skip the secret Switch transfer. If they already play on one, let them open it and move their own saves. Everything else is just making sure the gift works when the wrapping hits the floor.",
    },
    {
      type: "poll",
      id: "gift-console-setup-before-christmas",
      question: "When do you set up a console you are giving?",
      options: [
        "The night before, then rebox it",
        "Earlier in the week",
        "I leave it sealed",
        "I am the one opening it",
      ],
    },
  ],
  sources: [
    { title: "Kotaku: Do this one important thing before gifting a console", url: KOTAKU },
    { title: "Nintendo Support: Tips for gifting a Switch 2 or Switch", url: NINTENDO_GIFT },
    { title: "Nintendo Support: System transfers to Nintendo Switch 2", url: NINTENDO_TRANSFER },
    { title: "PlayStation: Getting started with your new PS5", url: PS_SETUP },
    { title: "PlayStation: Astro's Playroom", url: ASTRO },
    { title: "Xbox Wire: Getting an Xbox Series X/S for the holidays", url: XBOX_WIRE },
    { title: "Xbox Support: About system updates on Xbox", url: XBOX_UPDATE },
    { title: "Windows Central: Should you set up the Xbox you're gifting?", url: WINDOWS_CENTRAL },
    { title: "Loadout Dad: Set up the new console before Christmas morning", url: LOADOUT },
  ],
};

export default article;
