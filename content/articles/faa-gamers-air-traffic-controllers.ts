import type { Article } from "@/lib/articles";

const article: Article = {
  slug: "faa-gamers-air-traffic-controllers",
  title: "The FAA Went Looking for Gamers to Run the Tower. Good Call.",
  dek: "A Fortnite-and-Madden recruiting ad drew 12,000 applicants in a day and helped the FAA hire a record 2,235 controller trainees. The headlines oversell the 'hired 2,000 gamers' part, but the idea is sound, and the flight sim crowd has been proving it for 25 years.",
  seoTitle: "The FAA Recruited Gamers for Air Traffic Control",
  seoDescription: "A Fortnite and Madden ad drew 12,000 applicants in a day and helped the FAA hire a record 2,235 controller trainees. What the headlines get wrong.",
  published: "2026-12-06",
  author: "xebosley",
  purpose: "reaction",
  verdict: {
    label: "Smart Move",
    text: "Gamers who can track ten things at once and stay calm on comms are exactly who the tower needs. Just don't believe the $155K starts on day one, or that a K/D ratio gets you certified.",
  },
  tags: ["FAA", "Air Traffic Control", "X-Plane", "VATSIM", "Flight Sims", "Elite Dangerous", "Gaming Careers"],
  gameSlugs: [],
  studioSlugs: [],
  highlightIds: [],
  blocks: [
    {
      type: "p",
      text: "In April the Transportation Department put out a recruiting video that opens like a hype reel: Fortnite, Madden and League of Legends footage, loud music, and a pitch that no college degree is required ([Jalopnik](https://www.jalopnik.com/2145259/faa-hire-gamers-as-air-traffic-controllers-ad-campaign)). The tagline was \"It's not a game. It's a career.\" ([Flying](https://www.flyingmag.com/faa-atc-recruiting-strategy-targets-gamers/)). The FAA says its gamer campaign pulled in more than 12,000 applicants in 24 hours, and in October it announced a record [2,235 controller trainees hired in fiscal 2026](https://www.faa.gov/newsroom/faa-breaks-all-time-record-air-traffic-controller-trainee-hiring).",
    },
    {
      type: "stats",
      items: [
        { value: "2,235", label: "Controller trainees hired in FY2026, an FAA record", url: "https://www.faa.gov/newsroom/faa-breaks-all-time-record-air-traffic-controller-trainee-hiring" },
        { value: "12,000+", label: "Applicants in the first 24 hours of the gamer campaign", url: "https://www.faa.gov/newsroom/faa-breaks-all-time-record-air-traffic-controller-trainee-hiring" },
        { value: "~2%", label: "Share of applicants who end up certified controllers, per GAO", url: "https://www.fortune.com/article/why-is-trump-administration-hiring-gen-z-video-gamers-for-air-traffic-control/" },
        { value: "~1,500", label: "Certified controllers still short of the FAA's target (as of August)", url: "https://www.flyingmag.com/faa-breaks-atc-hiring-record-more-work-remains/" },
      ],
    },
    { type: "h2", text: "Why I Think It's a Good Idea" },
    {
      type: "p",
      text: "I've known a few air traffic controllers from the Air Force. It's a tough job. You're holding a picture of everything in your sector in your head, talking constantly, and one bad call matters in a way no respawn fixes. So when the government says gamers have \"demonstrated high cognitive functions\" ([Jalopnik](https://www.jalopnik.com/2145259/faa-hire-gamers-as-air-traffic-controllers-ad-campaign)), I don't roll my eyes. Reading a busy screen, juggling inputs, making fast calls and staying cool on comms is what a lot of us have been practicing for years without getting paid for it.",
    },
    {
      type: "p",
      text: "The experts mostly agree, with a catch. A Syracuse aviation-safety researcher told [Fortune](https://www.fortune.com/article/why-is-trump-administration-hiring-gen-z-video-gamers-for-air-traffic-control/) recruiting gamers is a reasonable idea but no quick fix, because games don't fully replicate the real pressure. An aerospace consultant quoted by [Tom's Hardware](https://www.tomshardware.com/video-games/faa-courts-gamers-to-become-air-traffic-controllers-boasts-usd155k-average-annual-salary-after-three-years-as-the-agency-prepares-for-8-000-applicants) put it the same way: gaming gives you an edge, but it doesn't replace aptitude or discipline.",
    },
    { type: "h2", text: "The Flight Sim Crowd Has Been Doing This for Decades" },
    {
      type: "p",
      text: "Here's the part the ad skipped. There's already a whole community of people who play air traffic controller for fun. On networks like [VATSIM](https://en.wikipedia.org/wiki/Virtual_Air_Traffic_Simulation_Network), around since 2001 and free to join, volunteers staff towers and radar positions while sim pilots fly real procedures. X-Plane pilots connect through clients like xPilot, and paid networks like [PilotEdge](https://pilotedge.net/pages/how-it-works) support X-Plane 11 and 12 with controller screens built to look almost identical to real facilities.",
    },
    {
      type: "p",
      text: "Listening to the controllers and pilots in the X-Plane community is wild. The best part is the clash: someone who's treating it as training and taking every readback seriously, sharing a frequency with someone who just wants to goof around. And it works both ways. Sometimes the controller is the serious one and the pilot is the clown, sometimes it's the pilot calling everything by the book while ground control is having a laugh. If you want to know who'd survive a real tower, that's not a bad audition.",
    },
    {
      type: "checklist",
      title: "What Sim ATC Already Asks of Its Volunteers",
      items: [
        { text: "Mandatory training before you control live traffic", hit: false, note: "VATSIM controllers move up a rating ladder (S1 to C1 and beyond) and train before working traffic." },
        { text: "Real rules and procedures", hit: false, note: "PilotEdge applies real-world airspace rules and says it is not a classroom environment." },
        { text: "A code of conduct for the clowns", hit: false, note: "VATSIM has volunteer supervisors and a code of conduct, and new pilots take an orientation course with an exam." },
        { text: "A paycheck", hit: true, note: "It's a hobby. Nobody's getting $155K for working a Friday night push at a virtual JFK." },
      ],
    },
    { type: "h2", text: "Elite Dangerous Taught Me the Basics, Kind Of" },
    {
      type: "p",
      text: "I have 2,604 hours in Elite Dangerous, and its station traffic control is a tiny taste of the job from the pilot's seat. You request docking, get a pad number, and have [roughly 10 minutes to land](https://elite-dangerous.fandom.com/wiki/Station) before you have to ask again. Land on the wrong pad, dock without permission or hang around the entrance too long, and the station stops being polite fast. It's a cartoon version of a real tower, but it teaches you the core rule: listen to the controller, read back what you heard, and don't block the runway.",
    },
    {
      type: "p",
      text: "The difference is the controller in Elite is a computer handling one ship at a time. A real controller is handling dozens of real people who can make mistakes, and there's no reload.",
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "The FAA hired 2,000 gamers",
          verdict: "mixed",
          note: "The FAA hired a record 2,235 trainees in FY2026 and credits the gamer campaign with 12,000+ applicants in a day. Nobody has said how many of the hires actually came from that ad or call themselves gamers.",
          url: "https://www.faa.gov/newsroom/faa-breaks-all-time-record-air-traffic-controller-trainee-hiring",
        },
        {
          claim: "Gamers get paid $155K",
          verdict: "mixed",
          note: "The ad's figure is pay after about three years on the job, not a starting salary. Flying reports an average of about $158K for certified controllers.",
          url: "https://www.tomshardware.com/video-games/faa-courts-gamers-to-become-air-traffic-controllers-boasts-usd155k-average-annual-salary-after-three-years-as-the-agency-prepares-for-8-000-applicants",
        },
        {
          claim: "Anyone who games can apply",
          verdict: "false",
          note: "No degree is required, but you have to be under 31 to apply.",
          url: "https://www.flyingmag.com/faa-atc-recruiting-strategy-targets-gamers/",
        },
        {
          claim: "Hiring fixes the shortage",
          verdict: "false",
          note: "Not yet. GAO says only about 2% of applicants become certified controllers, and vetting and training takes two to five years. The FAA is still about 1,500 certified controllers short.",
          url: "https://www.flyingmag.com/faa-breaks-atc-hiring-record-more-work-remains/",
        },
      ],
    },
    { type: "h2", text: "How It Got Here" },
    {
      type: "timeline",
      items: [
        { date: "Apr 10, 2026", text: "DOT posts the gamer recruiting video: Fortnite, Madden and LoL clips, pitched as the training you already did.", url: "https://www.jalopnik.com/2145259/faa-hire-gamers-as-air-traffic-controllers-ad-campaign" },
        { date: "Apr 17, 2026", text: "The application window opens. The FAA says 12,000+ apply within 24 hours.", url: "https://www.flyingmag.com/faa-atc-recruiting-strategy-targets-gamers/" },
        { date: "Oct 1, 2026", text: "FAA announces a record 2,235 trainees for FY2026. The administrator calls it a milestone, \"not the finish line.\"", url: "https://www.faa.gov/newsroom/faa-breaks-all-time-record-air-traffic-controller-trainee-hiring" },
        { date: "Oct 2, 2026", text: "Flying notes the FAA is still about 1,500 certified controllers short and plans ~4,700 more trainees over two years.", url: "https://www.flyingmag.com/faa-breaks-atc-hiring-record-more-work-remains/" },
        { date: "Dec 5, 2026", text: "Fortune's 'Gen Z gamers' story goes around again and the $155K headline takes off.", url: "https://www.fortune.com/article/why-is-trump-administration-hiring-gen-z-video-gamers-for-air-traffic-control/" },
      ],
    },
    {
      type: "callout",
      tone: "info",
      title: "Want to Try the Job Before You Apply?",
      text: "Jump on a sim ATC network first. VATSIM is free and works with X-Plane through xPilot, and PilotEdge has a free trial and supports X-Plane 11 and 12. Even just listening to a busy frequency will tell you fast whether this is your thing.",
    },
    {
      type: "quote",
      text: "To reach the next generation of air traffic controllers, we need to adapt.",
      who: "Transportation Secretary Sean Duffy",
      url: "https://www.fortune.com/article/why-is-trump-administration-hiring-gen-z-video-gamers-for-air-traffic-control/",
    },
    {
      type: "poll",
      id: "faa-gamers-tower",
      question: "Would you actually apply to be an air traffic controller?",
      options: [
        "Already on VATSIM, sign me up",
        "Maybe, that $155K is tempting",
        "No way, too much pressure",
        "Too old, I'm over the cutoff",
        "I'll stick to yelling at my squad",
      ],
    },
  ],
  sources: [
    { title: "FAA: FAA Breaks All-Time Record for Air Traffic Controller Trainee Hiring", url: "https://www.faa.gov/newsroom/faa-breaks-all-time-record-air-traffic-controller-trainee-hiring" },
    { title: "Fortune: FAA hired 2,000 air traffic controllers after Gen Z video game campaign", url: "https://www.fortune.com/article/why-is-trump-administration-hiring-gen-z-video-gamers-for-air-traffic-control/" },
    { title: "Flying: FAA breaks ATC hiring record, more work remains", url: "https://www.flyingmag.com/faa-breaks-atc-hiring-record-more-work-remains/" },
    { title: "Flying: FAA's latest ATC recruiting strategy targets gamers", url: "https://www.flyingmag.com/faa-atc-recruiting-strategy-targets-gamers/" },
    { title: "Tom's Hardware: FAA courts gamers, boasts $155K average salary after three years", url: "https://www.tomshardware.com/video-games/faa-courts-gamers-to-become-air-traffic-controllers-boasts-usd155k-average-annual-salary-after-three-years-as-the-agency-prepares-for-8-000-applicants" },
    { title: "Jalopnik: FAA tries to convince gamers to become air traffic controllers", url: "https://www.jalopnik.com/2145259/faa-hire-gamers-as-air-traffic-controllers-ad-campaign" },
    { title: "Wikipedia: Virtual Air Traffic Simulation Network (VATSIM)", url: "https://en.wikipedia.org/wiki/Virtual_Air_Traffic_Simulation_Network" },
    { title: "PilotEdge: How it works", url: "https://pilotedge.net/pages/how-it-works" },
    { title: "Elite Dangerous Wiki: Station", url: "https://elite-dangerous.fandom.com/wiki/Station" },
  ],
};

export default article;
