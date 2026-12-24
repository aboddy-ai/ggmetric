import type { Article } from "@/lib/articles";

const OFFICIAL =
  "https://www.konami.com/games/corporate/ja/news/notice/20261217/";
const ITMEDIA =
  "https://www.itmedia.co.jp/news/article/2612/18/2000004169/";
const AUTOMATON =
  "https://automaton-media.com/en/news/konami-reports-security-breach-at-japan-online-store-with-2-24-million-accounts-potentially-affected-alongside-digital-game-codes/";
const SPORTS =
  "https://www.konami.com/sportsclub/corporate/notice/2026/12/17/";
const SHF_SHOT =
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2947440/93e420a6665b42229735a3495b86bd35b7cb8c53/ss_93e420a6665b42229735a3495b86bd35b7cb8c53.1920x1080.jpg";
const MGS_SHOT =
  "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2417610/ss_b63fda5d26ec95f8e12d78f5d23cb19484c73bf5.1920x1080.jpg";

const article: Article = {
  slug: "konami-style-data-breach-sold-as-leak",
  title: "Konami \"Breached\" 2.24M Shoppers. Or Just Sold the Spreadsheet.",
  dek: "Konami Style may have spilled up to 2.24 million customer records and 6 million shipping slips — names, addresses, purchase history, maybe even game codes. The official word is hackers. The internet joke writes itself: every breach is a data sale with better PR.",
  seoTitle: "Konami Style Breach: 2.24M Records, or a Sale?",
  seoDescription:
    "Konami Style may have exposed 2.24M records and 6M shipping slips. Cards and passwords safe per Konami. Our take: breaches look like data sales with PR.",
  published: "2026-12-17",
  author: "xebosley",
  purpose: "drama",
  verdict: {
    label: "Breach With a Receipt",
    text: "Konami says unauthorized access hit Konami Style. Maybe. What we know for sure is 23 years of shopper data was sitting there ready to walk out the door — and \"we got breached\" is still the cleanest way for any company to move a customer file without calling it a product.",
  },
  tags: [
    "Konami",
    "Konami Style",
    "Data Breach",
    "Privacy",
    "Drama",
    "Silent Hill",
  ],
  gameSlugs: ["silent-hill-f", "metal-gear-solid-delta-snake-eater"],
  studioSlugs: ["konami"],
  highlightIds: [],
  heroImage: "/articles/konami-style-data-breach-sold-as-leak/hero-sold.jpg",
  coverImage: "/articles/konami-style-data-breach-sold-as-leak/cover-sold.jpg",
  blocks: [
    {
      type: "p",
      text: `Konami Digital Entertainment says its Japan shop [Konami Style](${OFFICIAL}) took unauthorized access on Dec 16 and that customer data may have leaked. Up to about **2.24 million** registration records. Up to about **6 million** shipping transactions. Some PC/DLC digital codes too — including ones already sold. Passwords and credit cards, they say, were not in the dump.`,
    },
    {
      type: "stats",
      items: [
        {
          value: "2.24M",
          label: "Max customer registration records possibly exposed",
          url: OFFICIAL,
        },
        {
          value: "6M",
          label: "Max shipping / transaction records (cumulative)",
          url: OFFICIAL,
        },
        {
          value: "23 yrs",
          label: "Data window: July 24, 2003 → Dec 16, 2026",
          url: ITMEDIA,
        },
        {
          value: "0",
          label: "Passwords & cards in the Style dump (per Konami)",
          url: OFFICIAL,
        },
      ],
    },
    {
      type: "callout",
      tone: "hot",
      title: "The joke write-up",
      text: "Every mega-breach reads the same: sorry, hackers, please ignore phishing. The bit that never dies is the darker read — that \"breach\" is how you liquidate a customer database and blame a third party. We're saying the quiet part loud as a take. We are not claiming Konami ran a fire sale. Prove that and it's a different article.",
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "Konami sold the customer file and labeled it a breach to dodge heat",
          verdict: "unproven",
          note: "That's the meme, not the filing. Official notice says third-party unauthorized access on Dec 16, reported to Japan's Personal Information Protection Commission. No public evidence this was a sale dressed as a hack.",
          url: OFFICIAL,
        },
        {
          claim: "Up to ~2.24M registration records and ~6M shipping records may have leaked",
          verdict: "true",
          note: "Konami's Dec 17 notice lists those ceilings for Konami Style data from July 2003 through Dec 16, 2026. Caps, not a confirmed exact headcount.",
          url: OFFICIAL,
        },
        {
          claim: "Passwords and credit card numbers spilled from Konami Style",
          verdict: "false",
          note: "Konami says passwords were not included and card data was not leaked from the Style incident. Separate Konami Sports notice about an old shop is a different bucket.",
          url: OFFICIAL,
        },
        {
          claim: "Digital game / DLC codes may have been exposed, including sold ones",
          verdict: "true",
          note: "Konami lists some PC and add-on digital codes as possibly leaked, sold copies included. That's the part that can brick someone's key, not just their junk mail.",
          url: AUTOMATON,
        },
      ],
    },
    { type: "h2", text: "What Actually Walked" },
    {
      type: "p",
      text: `Per the [official apology](${OFFICIAL}) (and [ITmedia](${ITMEDIA}) / [Automaton](${AUTOMATON}) writeups), the registration dump can include name, date of birth, phone, address, email, purchase history (product ID, amount, date), and login ID. Shipping slips: name, phone, address. Same people can show up in both piles, so don't add 2.24M + 6M and call it unique humans.`,
    },
    {
      type: "list",
      items: [
        "Window starts **July 24, 2003** — if you bought a Konami hoodie when DVDs still mattered, you might still be in the spreadsheet",
        "Store went into emergency maintenance after Dec 16 access; investigation ongoing",
        "Affected customers get email when scope is confirmed — which means phishing season just unlocked \"Konami Style security notice\" as a costume",
        "Some digital codes may be burned; watch for fake \"reissue your key\" mail",
      ],
    },
    {
      type: "image",
      src: SHF_SHOT,
      alt: "A foggy path through a village in Silent Hill f",
      caption: "Konami still ships nightmares on purpose. This week the store backend did it by accident — allegedly. Image: Konami, via Steam.",
    },
    {
      type: "game",
      slug: "silent-hill-f",
      note: "Modern Konami shelf stock — not the breach, just the brand.",
    },
    { type: "h2", text: "Why the \"They Sold It\" Bit Lands" },
    {
      type: "p",
      text: `Nobody needs Konami to have an invoice for the joke to work. Look at the product that \"leaked\":`,
    },
    {
      type: "checklist",
      title: "What a buyer would pay for (problems if you're the customer)",
      items: [
        {
          text: "Names + home addresses + phones in one file",
          hit: true,
          note: "That's a marketing list with GPS coordinates.",
        },
        {
          text: "Purchase history with amounts and dates",
          hit: true,
          note: "Proof of what you buy, when you buy it, and how much you'll spend on plastic figures.",
        },
        {
          text: "23 years of retention so the file stays juicy",
          hit: true,
          note: "July 2003 to yesterday is not a \"we delete inactive accounts\" culture.",
        },
        {
          text: "Passwords and live cards included (instant identity nuke)",
          hit: false,
          note: "Konami says those stayed out of the Style dump. Convenient for the apology. Still leaves the sellable PII.",
        },
      ],
    },
    {
      type: "p",
      text: `If a broker paid for that CSV, they'd call it a lead list. When it walks out the side door, the press release says breach, the regulator gets a form, and the company gets to be the victim. That's why the joke hits. **Again: joke / pattern recognition, not a court filing.**`,
    },
    {
      type: "image",
      src: MGS_SHOT,
      alt: "Snake in camouflage moving through jungle foliage",
      caption: "Konami's other specialty: people sneaking into places they shouldn't. Image: Konami, via Steam.",
    },
    {
      type: "game",
      slug: "metal-gear-solid-delta-snake-eater",
      note: "Infiltration as brand identity. Store security as homework.",
    },
    { type: "h2", text: "The Sports Club Side Quest" },
    {
      type: "p",
      text: `[Konami Sports](${SPORTS}) posted the same day: their old online shop (run on the Digital Entertainment side) confirmed a leak of about **390,000** legacy customer records registered by April 15, 2018 — and about **2,800** expired card numbers with CVV that had already timed out before the incident. Different notice, same Tuesday. If you only read English headlines about \"2.24 million,\" you miss that the group is mopping more than one closet.`,
    },
    {
      type: "timeline",
      items: [
        {
          date: "2003-07-24",
          text: "Start of the Konami Style data window Konami says may have been exposed.",
          url: OFFICIAL,
        },
        {
          date: "2026-12-16",
          text: "Unauthorized access detected; Style access cut, shop into emergency maintenance.",
          url: OFFICIAL,
        },
        {
          date: "2026-12-17",
          text: "Konami Digital Entertainment and Konami Sports publish apology notices; regulators notified.",
          url: OFFICIAL,
        },
      ],
    },
    {
      type: "poll",
      id: "konami-style-breach-take",
      question: "When a company announces a mega-breach, what's your default read?",
      options: [
        "Real hack, real apology theater",
        "Data sale with a press release",
        "Incompetent security either way",
        "I just change passwords and move on",
      ],
    },
    { type: "h2", text: "Our Take" },
    {
      type: "p",
      text: `Believe the hack if you want — Konami wrote the notice, shut the store, and waved at the privacy commission. Fine. The part that should still make you laugh-cry is how perfectly the \"breached\" inventory matches a customer database somebody would buy: addresses, phones, 23 years of what you ordered, and maybe the Steam codes you already paid for. Passwords and cards left out so the apology can say \"but not the important stuff.\"`,
    },
    {
      type: "p",
      text: `If you ever shopped Konami Style, watch the inbox for both the real notice and the costume party of fakes. And next time any publisher says they got breached, ask what the file was worth — not just who they blame for walking out with it.`,
    },
  ],
  sources: [
    {
      title: "Konami Digital Entertainment — Konami Style unauthorized access notice",
      url: OFFICIAL,
    },
    {
      title: "ITmedia — Konami Style customer data leak report",
      url: ITMEDIA,
    },
    {
      title: "Automaton — Konami Style breach English writeup",
      url: AUTOMATON,
    },
    {
      title: "Konami Sports — old online shop personal information notice",
      url: SPORTS,
    },
  ],
  facts: [
    {
      id: "konami-style-breach-2026",
      type: "controversy",
      studio: "konami",
      date: "2026-12-16",
      headline: "Konami Style Breach May Expose Up to 2.24M Customer Records",
      summary:
        "Konami Digital Entertainment reported unauthorized access to Konami Style on Dec 16, 2026, with up to about 2.24 million registration records and 6 million shipping records possibly exposed. Passwords and cards were not included per the notice; some digital codes may have leaked.",
      sources: [OFFICIAL, ITMEDIA, AUTOMATON],
    },
  ],
};

export default article;
