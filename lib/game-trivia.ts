import type { FaqItem } from "./search";

/**
 * The fun half of a game's FAQ: questions people actually type ("how long has it been in development?",
 * "what would it take to be a Hit?"), answered only from what's on file. A question with nothing behind it
 * is left out rather than padded.
 */
export type TriviaInput = {
  title: string;
  studioName: string;
  stage: "upcoming" | "landing" | "final" | "cancelled";
  today: string;
  flopRisk: number | null;
  band: string | null;
  devStart: string | null;
  releaseDate: string | null;
  delays: { count: number; latest: string | null };
  directors: string[];
  topRisk: { name: string; value: number; reason: string | null } | null;
  rank: { rank: number; of: number } | null;
  studio: {
    founded: string | null;
    location: string | null;
    graded: { Hit: number; Solid: number; Mixed: number; Flop: number };
    last: { title: string; band: string; year: string | null } | null;
  };
  services: { gamePass: boolean; psPlus: { tier: string; month: string | null } | null };
  critic: number | null;
  players: { value: number; from: string } | null;
  steamPeak: number | null;
  read: string | null;
  lockLabel: string | null;
};

export const MAX_TRIVIA = 8;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function year(date: string | null): number | null {
  return date ? Number(date.slice(0, 4)) : null;
}

function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

function sentenceEnd(text: string): string {
  const t = text.trim();
  return /[.!?]$/.test(t) ? t : `${t}.`;
}

export function gameTrivia(input: TriviaInput): FaqItem[] {
  const t = input.title;
  const s = input.studioName;
  const out: FaqItem[] = [];
  const open = input.stage === "upcoming";

  // What would it take (the "crazy" one people love to argue about).
  if (open && input.flopRisk != null) {
    out.push({
      q: `What would it take for ${t} to be a Hit?`,
      a:
        input.flopRisk <= 20
          ? `It's already in Hit territory: a Flop Risk of ${input.flopRisk} is under our Hit line of 20. It just has to get to launch without bad news.`
          : `Its Flop Risk has to fall from ${input.flopRisk} to 20 or lower, a ${input.flopRisk - 20}-point swing. Good news moves it down: a warm reaction to trailers, no delays, and no key people leaving the studio.`,
    });
  } else if (input.stage === "landing") {
    out.push({
      q: `Can ${t} still turn into a Hit?`,
      a:
        input.read === "Hit"
          ? `It's tracking as one right now. To stay there, its Final Flop Score has to stay at 20 or lower when we grade it${input.lockLabel ? ` on ${input.lockLabel}` : ""}, once sales and the studio's next moves count too.`
          : `It needs a Final Flop Score of 20 or lower when we grade it${input.lockLabel ? ` on ${input.lockLabel}` : ""}. ${input.read ? `Reviews alone put it at ${input.read} so far; strong sales and good news from the studio can still lift it.` : "Reviews aren't in yet, so it's wide open."}`,
    });
  }

  // The single biggest risk.
  if ((open || input.stage === "landing") && input.topRisk) {
    out.push({
      q: open ? `What's the biggest thing that could sink ${t}?` : `What was the biggest risk going into ${t}'s launch?`,
      a:
        input.topRisk.value >= 5
          ? `${input.topRisk.name}, which we rate ${input.topRisk.value} out of 10 for risk.${input.topRisk.reason ? ` ${sentenceEnd(input.topRisk.reason)}` : ""}`
          : `Nothing big. None of our eight risk signals is above ${Math.ceil(input.topRisk.value)} out of 10; the highest is ${input.topRisk.name}.`,
    });
  }

  // Studio record.
  const g = input.studio.graded;
  const graded = g.Hit + g.Solid + g.Mixed + g.Flop;
  if (graded > 0) {
    const parts = [
      g.Hit ? plural(g.Hit, "Hit") : null,
      g.Solid ? `${g.Solid} Solid` : null,
      g.Mixed ? `${g.Mixed} Mixed` : null,
      g.Flop ? plural(g.Flop, "Flop") : null,
    ].filter(Boolean) as string[];
    const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0];
    const last = input.studio.last
      ? ` Its most recent graded game, ${input.studio.last.title}${input.studio.last.year ? ` (${input.studio.last.year})` : ""}, landed ${input.studio.last.band}.`
      : "";
    out.push({
      q: `Does ${s} usually make good games?`,
      a: `Of the ${plural(graded, `${s} game`)} we've graded, the results were ${list}.${last}`,
    });
  }

  // Development time.
  const devYear = year(input.devStart);
  const releaseYear = year(input.releaseDate);
  const nowYear = year(input.today)!;
  if (devYear && devYear <= nowYear) {
    if (releaseYear && input.releaseDate! <= input.today) {
      const span = releaseYear - devYear;
      if (span >= 1) {
        out.push({
          q: `How long was ${t} in development?`,
          a: `About ${plural(span, "year")}, from around ${devYear} until it came out in ${releaseYear}.`,
        });
      }
    } else if (input.stage !== "cancelled") {
      const span = nowYear - devYear;
      if (span >= 1) {
        out.push({
          q: `How long has ${t} been in development?`,
          a:
            `Since around ${devYear}, so about ${plural(span, "year")} and counting.` +
            (span >= 6 ? " That's a long stretch, and long development is one of the things our score watches." : ""),
        });
      }
    }
  }

  // Delays.
  if (input.delays.count > 0 || open) {
    out.push({
      q: `Has ${t} been delayed?`,
      a:
        input.delays.count > 0
          ? `Yes, ${input.delays.count === 1 ? "once" : `${input.delays.count} times`} on our record.${input.delays.latest ? ` The latest: ${sentenceEnd(input.delays.latest)}` : ""}`
          : "Not that we have on record. A delay would show up here and in the red flags above.",
    });
  }

  // The cheeky one, which also points at Your Call.
  if (open) {
    out.push({
      q: `Can I bet on ${t} flopping?`,
      a: "Not with money here. But you can make your own call under Your Call on this page, and we grade every reader 90 days after launch, the same way we grade ourselves.",
    });
  }

  // Who's in charge.
  if (input.directors.length) {
    out.push({
      q: `Who is directing ${t}?`,
      a: `${input.directors.length === 1 ? input.directors[0] : `${input.directors.slice(0, -1).join(", ")} and ${input.directors.at(-1)}`}, according to the credits we have on file.`,
    });
  }

  // Subscriptions.
  if (input.services.gamePass) {
    out.push({ q: `Is ${t} on Game Pass?`, a: `Yes. It's in the Xbox Game Pass catalog we track.` });
  }
  if (input.services.psPlus) {
    const m = input.services.psPlus.month;
    const when = m ? ` in ${MONTHS[Number(m.slice(5, 7)) - 1]} ${m.slice(0, 4)}` : "";
    out.push({
      q: `Is ${t} on PlayStation Plus?`,
      a: `Yes. It was part of PlayStation Plus ${input.services.psPlus.tier}${when}.`,
    });
  }

  // Critics vs players.
  if (input.critic != null && input.players) {
    const gap = Math.round(input.critic - input.players.value);
    out.push({
      q: `Do critics and players agree on ${t}?`,
      a:
        Math.abs(gap) < 10
          ? `Mostly. Critics average ${Math.round(input.critic)} and players ${Math.round(input.players.value)} (${input.players.from}).`
          : gap > 0
            ? `Not really. Critics average ${Math.round(input.critic)}, players only ${Math.round(input.players.value)} (${input.players.from}). Critics like it more.`
            : `Not really. Players rate it ${Math.round(input.players.value)} (${input.players.from}), critics ${Math.round(input.critic)}. Players like it more.`,
    });
  }

  // Players on Steam.
  if (input.steamPeak && input.steamPeak >= 100) {
    out.push({
      q: `How many people are playing ${t}?`,
      a: `The most we've seen on Steam at once is ${input.steamPeak.toLocaleString("en-US")} players. Console players aren't counted.`,
    });
  }

  // Where it ranks.
  if (input.rank && input.stage !== "final" && input.stage !== "cancelled") {
    out.push({
      q: `Is ${t} one of the riskiest games right now?`,
      a:
        `It ranks #${input.rank.rank} of ${input.rank.of} games we score, riskiest first.` +
        (input.rank.rank <= 10 ? " That's top 10." : input.rank.rank > input.rank.of * 0.8 ? " That's near the safe end." : ""),
    });
  }

  // Studio age.
  const founded = year(input.studio.founded);
  if (founded && founded < nowYear) {
    out.push({
      q: `How old is ${s}?`,
      a: `${s} was founded in ${founded}${input.studio.location ? ` in ${input.studio.location}` : ""}, so it's about ${plural(nowYear - founded, "year")} old.`,
    });
  }

  return out.slice(0, MAX_TRIVIA);
}
