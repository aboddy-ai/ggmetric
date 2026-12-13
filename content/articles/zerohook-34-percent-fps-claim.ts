import type { Article } from "@/lib/articles";

const article: Article = {
  slug: "zerohook-34-percent-fps-claim",
  title: "ZeroHook Promised 34% More FPS. The Dev Already Took It Back.",
  dek: "A free tool that blocks overlays and background bloat went viral for a 34% FPS boost in Red Dead Redemption 2. That number came from one unverified run, and the developer pulled it a day later. The real gains are smaller, and there's a fake download to dodge.",
  seoTitle: "ZeroHook's 34% FPS Boost Claim, Checked",
  seoDescription: "ZeroHook went viral for a 34% FPS boost in Red Dead Redemption 2. The number came from one unverified run and was pulled. Real gains and a fake download.",
  published: "2026-12-06",
  author: "xebosley",
  purpose: "drama",
  verdict: {
    label: "Overhyped, Not Useless",
    text: "The 34% is dead. What's left is a few percent more FPS and steadier 1% lows, which is nice on a gaming-only PC. Make a restore point, keep it away from anti-cheat games if you're nervous, and only download it from GS-ZeroHook.",
  },
  tags: ["ZeroHook", "PC Gaming", "FPS", "Overlays", "Windows 11", "Fact Check", "Security"],
  gameSlugs: [],
  studioSlugs: [],
  highlightIds: [],
  blocks: [
    {
      type: "p",
      text: "Confession: right before this story landed in my feed, I was in Task Manager ending processes I didn't recognize, and I accidentally killed explorer.exe. That's the manual version of \"blocking background bloat,\" and it ends with your taskbar vanishing. So a free tool that promises to do it safely, and hand you 34% more FPS on top, got my attention. Then I read the repo.",
    },
    {
      type: "p",
      text: "[ZeroHook](https://github.com/GS-ZeroHook/ZeroHook) is a free, GPL-3.0 PowerShell tool for Windows 10 and 11 from a solo developer who goes by GS. It blocks overlay DLLs (Steam, Discord, NVIDIA, AMD, OBS and more), Vulkan layers, Xbox Game Bar capture, telemetry and the RGB and motherboard apps that run in the background while you play. The viral post that blew it up said it can boost performance by up to 34%, with 33.7% more FPS in Red Dead Redemption 2 ([Pirat_Nation on X](https://x.com/Pirat_Nation/status/2129380309913256199)).",
    },
    {
      type: "stats",
      items: [
        { value: "33.7%", label: "The viral RDR2 number: one user's run, since removed", url: "https://github.com/GS-ZeroHook/ZeroHook/commit/b902d68340b65b7e2caec79e5f04e42737dfda94" },
        { value: "+1–8%", label: "Average FPS gains the README claims now", url: "https://github.com/GS-ZeroHook/ZeroHook#benchmarks" },
        { value: "+4–8%", label: "1% low gains in the current benchmarks", url: "https://github.com/GS-ZeroHook/ZeroHook#benchmarks" },
        { value: "1–5 GB", label: "More free RAM at idle, per the developer", url: "https://github.com/GS-ZeroHook/ZeroHook#benchmarks" },
      ],
    },
    { type: "h2", text: "Where the 34% Came From" },
    {
      type: "p",
      text: "On December 4 the developer added a benchmark table to the README. One row was Red Dead Redemption 2 on Vulkan: 102.5 FPS without ZeroHook, 137.0 with it, a 33.7% jump. It was sent in by a user, and the developer's own note under it says the screenshots don't show the PC or the settings ([commit](https://github.com/GS-ZeroHook/ZeroHook/commit/b902d68340b65b7e2caec79e5f04e42737dfda94)).",
    },
    {
      type: "p",
      text: "A day later, in the README update for version 1.2.5, that row was gone, and so was the line about 34% in one RDR2 run ([commit](https://github.com/GS-ZeroHook/ZeroHook/commit/252c25ba30644a8c2069278112bce7b03f086007)). The developer didn't post a reason. My read: one run, no settings, no hardware listed is not a benchmark, and the dev knew it. Credit where it's due for cleaning it up. The internet just didn't get the memo.",
    },
    {
      type: "timeline",
      items: [
        { date: "Nov 26, 2026", text: "ZeroHook's first commit lands on GitHub.", url: "https://github.com/GS-ZeroHook/ZeroHook/commits/main" },
        { date: "Dec 4, 2026", text: "Benchmarks added to the README, including the 33.7% RDR2 run with no PC or settings shown.", url: "https://github.com/GS-ZeroHook/ZeroHook/commit/b902d68340b65b7e2caec79e5f04e42737dfda94" },
        { date: "Dec 5, 2026", text: "The RDR2 row and the 34% line are removed in the 1.2.5 README.", url: "https://github.com/GS-ZeroHook/ZeroHook/commit/252c25ba30644a8c2069278112bce7b03f086007" },
        { date: "Dec 6, 2026", text: "The 34% post keeps spreading anyway. VideoCardz now headlines it as up to 8%.", url: "https://videocardz.com/newz/zerohook-claims-up-to-34-higher-gaming-fps-by-blocking-overlays" },
        { date: "Dec 6, 2026", text: "A lookalike ZeroHook repo from a different, brand-new account shows up offering its own EXE download." },
      ],
    },
    {
      type: "factcheck",
      items: [
        {
          claim: "ZeroHook boosts performance by up to 34%",
          verdict: "false",
          note: "It was a single user-submitted RDR2 run with no hardware or settings shown, and the developer removed it from the README a day after adding it.",
          url: "https://github.com/GS-ZeroHook/ZeroHook/commit/252c25ba30644a8c2069278112bce7b03f086007",
        },
        {
          claim: "It improves FPS at all",
          verdict: "mixed",
          note: "The developer's and users' runs show +1–8% average FPS and bigger gains in 1% and 0.1% lows. But they're mostly single runs on high-end PCs, and nobody has independently tested it yet.",
          url: "https://github.com/GS-ZeroHook/ZeroHook#benchmarks",
        },
        {
          claim: "It frees up RAM",
          verdict: "true",
          note: "Idle tests in the README show 2.4 to 6.2 GB less memory in use. How much you get depends on how much RGB, launcher and vendor junk you have installed.",
          url: "https://github.com/GS-ZeroHook/ZeroHook#benchmarks",
        },
        {
          claim: "It's completely safe and reversible",
          verdict: "unproven",
          note: "The developer says nothing is deleted and Restore Everything undoes it all. It also runs as admin, adds scheduled tasks and changes DLL permissions, and the README warns this can trip anti-cheat or launcher checks in some online games.",
          url: "https://github.com/GS-ZeroHook/ZeroHook",
        },
        {
          claim: "It's vibe-coded",
          verdict: "unproven",
          note: "The account that spread the 34% post later called it vibe-coded. We didn't find evidence either way, and it doesn't change what the benchmarks show.",
          url: "https://x.com/Pirat_Nation/status/2129565470441505222",
        },
      ],
    },
    {
      type: "callout",
      tone: "hot",
      title: "Watch Out for the Fake Download",
      text: "The real project lives at github.com/GS-ZeroHook/ZeroHook and installs as a PowerShell script or ZeroHook.exe from that repo's Releases page. A second repo from a different account, created December 6 under the name ZeroHook-desktop, copies the README but leaves out the script and points you to a .7z download instead. That's how a lot of GitHub malware spreads. We can't prove what's in it, but it isn't the developer's. Don't run it.",
    },
    { type: "h2", text: "What It Actually Does Well" },
    {
      type: "p",
      text: "Strip out the hype and the idea is solid. Overlays inject themselves into your game, and RGB suites and motherboard apps poll your hardware in the background. Cutting them can smooth out frame pacing, which is why the best numbers in the README are in the 1% and 0.1% lows rather than average FPS. The developer is upfront that a GPU-limited game won't get faster: in Black Myth: Wukong at 4K full ray tracing, FPS stayed the same and only VRAM use dropped ([README](https://github.com/GS-ZeroHook/ZeroHook#benchmarks)).",
    },
    {
      type: "p",
      text: "It's also a lot smarter than me in Task Manager. It asks which overlays you want to keep, has an exclusions list, and a Restore Everything button. Nobody's taskbar disappears.",
    },
    {
      type: "checklist",
      title: "Before You Run It",
      items: [
        { text: "Download it from GS-ZeroHook only", hit: false, note: "Not a mirror, not a lookalike, not a .7z from a stranger." },
        { text: "Make a Windows restore point first", hit: false, note: "Restore Everything should cover you. A restore point covers you if it doesn't." },
        { text: "Know it runs as admin and bypasses the script policy", hit: false, note: "The official install line runs PowerShell as Administrator with ExecutionPolicy Bypass. Open source means you can read it first." },
        { text: "Keep overlays you actually use", hit: false, note: "Discord voice overlay, the Steam overlay, RivaTuner: you pick what stays." },
        { text: "Expect a miracle on a GPU-bound PC", hit: true, note: "If your graphics card is maxed out, you'll free memory, not frames." },
        { text: "Run it blind on a PC you play anti-cheat games on", hit: true, note: "The README warns that changing launcher or overlay DLL permissions can trigger anti-cheat or integrity warnings in some online games." },
      ],
    },
    {
      type: "poll",
      id: "zerohook-would-you-run-it",
      question: "Would you run ZeroHook on your gaming PC?",
      options: [
        "Already did",
        "Yes, with a restore point",
        "Only after someone independent tests it",
        "No, I don't run admin scripts from strangers",
        "I'll keep killing explorer.exe by hand",
      ],
    },
  ],
  sources: [
    { title: "GitHub: GS-ZeroHook/ZeroHook", url: "https://github.com/GS-ZeroHook/ZeroHook" },
    { title: "GitHub: ZeroHook commit adding benchmarks (Dec 4)", url: "https://github.com/GS-ZeroHook/ZeroHook/commit/b902d68340b65b7e2caec79e5f04e42737dfda94" },
    { title: "GitHub: ZeroHook README for 1.2.5, RDR2 run removed (Dec 5)", url: "https://github.com/GS-ZeroHook/ZeroHook/commit/252c25ba30644a8c2069278112bce7b03f086007" },
    { title: "VideoCardz: ZeroHook claims up to 8% higher gaming FPS by blocking overlays", url: "https://videocardz.com/newz/zerohook-claims-up-to-34-higher-gaming-fps-by-blocking-overlays" },
    { title: "WindowsForum: ZeroHook blocks gaming overlays, FPS benchmarks and risks", url: "https://windowsforum.com/news/zerohook-blocks-gaming-overlays-on-windows-10-and-11-fps-benchmarks-and-risks.455529/" },
    { title: "Pirat_Nation on X: the 34% post", url: "https://x.com/Pirat_Nation/status/2129380309913256199" },
    { title: "Pirat_Nation on X: \"Yeah its vibe-coded\"", url: "https://x.com/Pirat_Nation/status/2129565470441505222" },
  ],
};

export default article;
