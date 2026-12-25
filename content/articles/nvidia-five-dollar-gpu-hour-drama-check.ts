import type { Article } from "@/lib/articles";

const VERGE =
  "https://www.theverge.com/tech/1054033/jensen-huang-nvidia-house-intelligence-hearing";
const REUTERS =
  "https://www.investing.com/news/economy-news/analysisnvidia-trades-chip-sales-for-rentals-taking-on-risks-of-aging-hardware-5082576";
const TECHTARGET =
  "https://www.techtarget.com/news/nvidia-to-retain-ownership-of-ai-systems-sold-to-regional-cloud-providers/877117/";
const BLOOMBERG =
  "https://finance.yahoo.com/technology/ai/articles/nvidia-proposes-revenue-sharing-terms-184055921.html";
const TOMS =
  "https://www.tomshardware.com/tech-industry/artificial-intelligence/nvidia-will-charge-usd5-per-gpu-hour-to-rent-ai-servers-to-its-customers-instead-of-selling-them-to-curb-smuggling-to-china-cloud-providers-will-get-a-cut-of-usd3-per-hour-and-profit-sharing-above-usd8-but-nvidia-reportedly-retains-hardware-ownership";
const CNBC =
  "https://www.cnbc.com/2024/03/19/cnbc-exclusive-cnbc-transcript-nvidia-founder-and-ceo-jensen-huang-speaks-with-cnbcs-jim-cramer-on-squawk-on-the-street-today.html";
const MRKT = "https://mrkt30.com/h100-h200-b200-price/";
const AWS = "https://aws.amazon.com/ec2/capacityblocks/pricing/";
const SEC =
  "https://www.sec.gov/Archives/edgar/data/1854368/000121390026132452/ea0316074-8k_digi.htm";
const CONTRACT =
  "https://contracts.justia.com/companies/digi-power-x-inc-104411/contract/1395369/";
const ART = "/articles/nvidia-five-dollar-gpu-hour-drama-check";

const article: Article = {
  slug: "nvidia-five-dollar-gpu-hour-drama-check",
  title: "The Reported $5 GPU Hour Is the Landlord's Cut",
  dek: "Jensen Huang told the House that NVIDIA would keep Vera Rubin systems rented to regional cloud providers. The $5 hour in the break-even math is a reported slice of the bill, and that math is counting the wrong price.",
  seoTitle: "Reported $5 GPU Hour Is the Landlord Cut",
  seoDescription:
    "Huang told the House NVIDIA would keep Vera Rubin systems. The reported $5 hour is NVIDIA's proposed cut, not the rent a customer pays.",
  published: "2026-12-25",
  author: "xebosley",
  purpose: "drama",
  verdict: {
    label: "The $5 Is the Landlord's Cut",
    text: "NVIDIA's proposed model keeps the Vera Rubin systems. The $5 hour is the reported first slice of the rent, not the bill a customer signs. Break-even math that treats $5 as a purchase clock is counting the wrong price.",
  },
  tags: ["Drama Check", "NVIDIA", "AI GPUs", "Vera Rubin", "Cloud"],
  gameSlugs: [],
  studioSlugs: [],
  highlightIds: [],
  heroImage: `${ART}/hero-gpu-vending.jpg`,
  coverImage: `${ART}/cover-gpu-vending.jpg`,
  blocks: [
    {
      type: "p",
      text: `NVIDIA CEO Jensen Huang told the House Intelligence Committee that the company would keep ownership of the computer systems it supplies to regional cloud providers, for their entire useful life ([The Verge](${VERGE})). A week later, Bloomberg reported a proposed split: NVIDIA takes roughly the first **$5** per GPU-hour, and the cloud keeps the slice up to about $8 ([Bloomberg](${BLOOMBERG})). Those are two different numbers. One is who holds the title. The other is a reported cut, not the rent.`,
    },
    {
      type: "stats",
      items: [
        {
          value: "$5",
          label: "Reported first share NVIDIA wants per GPU-hour",
          url: BLOOMBERG,
        },
        {
          value: "Useful life",
          label: "How long Huang said NVIDIA would retain the systems",
          url: VERGE,
        },
        {
          value: "$25.834",
          label: "AWS Capacity Block reservation per Rubin GPU-hour in Oregon",
          url: AWS,
        },
        {
          value: "About $6.80",
          label: "Our math on a five-year US Rubin contract for 576 GPUs",
          url: SEC,
        },
      ],
    },
    { type: "h2", text: "What Huang Actually Said" },
    {
      type: "p",
      text: `The Dec 10 remarks were prepared for a closed House Intelligence hearing. Huang said NVIDIA would supply complete systems to regional cloud providers and retain ownership, with physical inspections and software meant to check GPU identity and location ([TechTarget](${TECHTARGET})). Providers would have to name end users and get any required Commerce licenses. He tied the new rule to Vera Rubin, which he said was already in volume production, and said it would start immediately, in coordination with the U.S. government.`,
    },
    {
      type: "quote",
      text: "A cloud provider cannot resell systems it does not own.",
      who: "Jensen Huang, prepared remarks",
      url: VERGE,
    },
    {
      type: "p",
      text: `He said that model would have addressed the diversion concerns raised about Megaspeed ([Reuters](${REUTERS})). Reuters described the plan as renting rather than selling to overseas cloud providers. Huang did not put a rental price in those remarks. TechTarget noted he also did not define which companies count as regional cloud providers, or say whether the model covers the big U.S. clouds.`,
    },
    {
      type: "timeline",
      items: [
        {
          date: "Mar 19, 2024",
          text: "Huang tells CNBC a Blackwell chip will cost $30,000 to $40,000.",
          url: CNBC,
        },
        {
          date: "Dec 10, 2026",
          text: "Huang's House Intelligence remarks: NVIDIA keeps regional Vera Rubin systems.",
          url: VERGE,
        },
        {
          date: "Dec 17, 2026",
          text: "Bloomberg reports the proposed $5 and $8 split. NVIDIA declines to comment.",
          url: BLOOMBERG,
        },
        {
          date: "Dec 17, 2026",
          text: "Digi Power X signs a five-year US rental for 576 Rubin GPUs worth $171.6 million.",
          url: SEC,
        },
      ],
    },
    { type: "h2", text: "The $5 Is a Proposed Cut" },
    {
      type: "p",
      text: `Bloomberg's sources said NVIDIA is seeking multiyear commitments on Vera Rubin 200 chips, mainly for shipments outside the U.S. The provider would keep revenue above $5, up to about $8. Above $8, the extra would be split. The people said the details could still change, and a NVIDIA representative declined to comment ([Bloomberg](${BLOOMBERG})). Tom's Hardware, writing from that report, put the cloud's slice at about $3 if the rack bills $8 ([Tom's Hardware](${TOMS})).`,
    },
    {
      type: "image",
      src: `${ART}/split.svg`,
      alt: "Bar chart splitting an $8 GPU hour into a $5 NVIDIA cut and a $3 cloud slice",
      caption: "The reported split if a cloud bills $8. Chart: GGMetric, from Bloomberg.",
    },
    {
      type: "callout",
      tone: "warn",
      title: "This is not a price sheet",
      text: "Huang announced the ownership model. The $5 figure came later, from people familiar with private talks. NVIDIA has not published the rate, and the people Bloomberg spoke to said the terms could change.",
    },
    { type: "h2", text: "The Break-Even Clock Uses the Wrong Price" },
    {
      type: "p",
      text: `The break-even treats a data center GPU like a card you buy back. NVIDIA does not publish a list price. A Dec 10 market note put a new H100 near **$31,000** as an estimate, and an eight-GPU H100 server at $250,000 to $320,000 ([MRKT](${MRKT})). In March 2024, Huang told CNBC a Blackwell chip would cost $30,000 to $40,000 ([CNBC](${CNBC})). Those chip figures are not the rack: the CPUs, memory, networking, and cooling sit on top.`,
    },
    {
      type: "p",
      text: `Divide the $31,000 estimate by $5 and you get 6,200 hours. Run that around the clock and it is 258 days, about 8.5 months. The same division on Huang's 2024 Blackwell range is 6,000 to 8,000 hours, about 250 to 333 days. That arithmetic is ours. It only answers a question nobody in this proposal is offering: how long a $5 hour would take to equal an old chip estimate.`,
    },
    {
      type: "image",
      src: `${ART}/break-even.svg`,
      alt: "Bar chart comparing hours to match a $31,000 H100 estimate at $5, at $8, and at the AWS H100 rate",
      caption: "Hours to match a $31,000 estimate, if the machine ran every hour. Chart: GGMetric.",
    },
    {
      type: "list",
      items: [
        `If the renter paid $8, the $31,000 estimate is 3,875 hours, about 161 days. The $8 figure is an inference from the reported split, not a posted customer rate.`,
        `AWS lists an H100 Capacity Block at $5.97 per GPU-hour. Against the same estimate, that is about 5,193 hours, or 216 days ([AWS](${AWS})).`,
        `A signed US Rubin rental works out to about $6.80 an hour by our math. AWS lists a Rubin Capacity Block at $25.834 in Oregon. Neither number is the reported $5 cut.`,
        `None of the sources for this piece published a Vera Rubin purchase price, so a Rubin break-even has no sourced chip number to divide.`,
      ],
    },
    { type: "h2", text: "What a Renter Can Already Pay" },
    {
      type: "p",
      text: `On Dec 17, Digi Power X agreed to rent Modal Labs eight Vera Rubin racks, 576 GPUs, in Buffalo, New York, for 60 months. The filing puts the contract at about $171.6 million, billed whether or not the GPUs are used, with power, cooling, and the building included ([SEC](${SEC})). The contract text sets the total at $171,555,840 and blacks out the hourly rate and the hours in a billing month ([contract](${CONTRACT})). Using 730 hours a month, that total is about $6.80 an hour. That hourly figure is our arithmetic. That deal is in the U.S. It is not the overseas ownership proposal.`,
    },
    {
      type: "p",
      text: `AWS lists a p7-rubin.48xlarge Capacity Block in Oregon at $206.67 an hour, or $25.834 per Rubin GPU, as a reservation fee paid up front ([AWS](${AWS})). A 72-GPU Vera Rubin rack in Virginia is listed at $28.93 per accelerator. Short bookings and five-year contracts are different products. The point for the $5 story is simpler: a customer rate already on a public page is several times the reported NVIDIA cut.`,
    },
    {
      type: "callout",
      tone: "info",
      title: "Why a cloud still signs",
      text: "Reuters reported the model could ease financing for smaller clouds that have been borrowing to buy chips. The same story quoted an analyst saying many customers would still want to own the machines. Renting spreads the bill. It does not hand over the title.",
    },
    {
      type: "checklist",
      title: "Where the $5 Math Goes Wrong",
      items: [
        {
          text: "Counting $5 as the price a renter pays",
          hit: true,
          note: "Bloomberg reported it as NVIDIA's proposed first share, not the cloud's bill.",
        },
        {
          text: "Treating every H100 and B200 as a GPU nobody can own",
          hit: true,
          note: "Huang tied the ownership rule to regional cloud providers and Vera Rubin.",
        },
        {
          text: "Using a chip estimate as the whole rack bill",
          hit: true,
          note: "The machines ship as systems. An eight-GPU H100 server was estimated at $250,000 to $320,000.",
        },
        {
          text: "Calling the reported split a finished price sheet",
          hit: true,
          note: "Bloomberg said the terms could change, and NVIDIA declined to comment.",
        },
        {
          text: "Missing a public rate above the $5 cut",
          hit: false,
          note: "AWS lists $25.834, and a filed US contract works out near $6.80.",
        },
      ],
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "You would never own one of these GPUs",
          verdict: "mixed",
          note: "Huang said NVIDIA would retain ownership of systems supplied to regional cloud providers, starting with Vera Rubin. He did not say every H100, B200, or U.S. hyperscaler sale is over.",
          url: VERGE,
        },
        {
          claim: "$5 an hour is what it costs to rent the GPU",
          verdict: "false",
          note: "Bloomberg reported $5 as NVIDIA's proposed first cut of the hourly revenue. The cloud keeps more, and customers pay the cloud. NVIDIA declined to comment.",
          url: BLOOMBERG,
        },
        {
          claim: "Huang announced the $5 rate in his House testimony",
          verdict: "false",
          note: "The Dec 10 remarks covered ownership, inspections, and end-user disclosure. TechTarget noted he did not disclose pricing.",
          url: TECHTARGET,
        },
        {
          claim: "A renter will pay about $8 an hour under this model",
          verdict: "unproven",
          note: "The reported split uses about $8 as the line where sharing starts. A US Rubin contract works out near $6.80, and AWS lists $25.834. No final customer rate has been published for the overseas model.",
          url: AWS,
        },
      ],
    },
    { type: "h2", text: "Our Take" },
    {
      type: "p",
      text: "The ownership line is the real change. If NVIDIA keeps the rack, a regional cloud is renting a machine it cannot resell, and that is the smuggling answer Huang put in front of the House. The $5 hour is a different sentence. It is a reported landlord cut inside a bill the customer has not been shown.",
    },
    {
      type: "p",
      text: "I would not use 8 months of $5 hours as the price of a GPU. Check who owns the rack, then check the rate on the invoice. Those two numbers are not the same, and only one of them is what you pay.",
    },
    {
      type: "poll",
      id: "nvidia-gpu-rent-or-own-dec-2026",
      question: "If NVIDIA keeps the rack, which bill do you care about?",
      options: [
        "Show me the customer rate first",
        "I want to own the machine",
        "Renting is fine if the title stays put",
        "I just need the games and tools to run",
      ],
    },
  ],
  sources: [
    { title: "The Verge: Huang says NVIDIA will retain ownership", url: VERGE },
    { title: "Reuters: NVIDIA trades chip sales for rentals", url: REUTERS },
    { title: "TechTarget: NVIDIA to retain ownership for regional clouds", url: TECHTARGET },
    { title: "Bloomberg: proposed revenue-sharing terms", url: BLOOMBERG },
    { title: "Tom's Hardware: reported $5 GPU-hour split", url: TOMS },
    { title: "CNBC transcript: Blackwell cost, March 2024", url: CNBC },
    { title: "MRKT: H100, H200, and B200 prices, December 2026", url: MRKT },
    { title: "AWS: EC2 Capacity Blocks pricing", url: AWS },
    { title: "SEC: Digi Power X Form 8-K, Modal GPU rental", url: SEC },
    { title: "Digi Power X and Modal GPU rental agreement", url: CONTRACT },
  ],
};

export default article;
