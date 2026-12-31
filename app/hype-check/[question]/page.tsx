import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { HypeCard } from "@/components/hype-card";
import { gameArt } from "@/lib/artwork";
import { loadDbCovers } from "@/lib/db-covers";
import { formatLongUtc, formatNumber } from "@/lib/format";
import {
  HYPE_ANSWERS,
  HYPE_KINDS,
  type HypeKind,
  hypePath,
  hypeQuestion,
  hypeStage,
  openKinds,
  ourGoodAnswer,
  parseHypeSlug,
  priceAnswers,
  QUESTION_LABEL,
} from "@/lib/hype-check";
import { hypeCandidates, hypeGame, hypeGames, type HypeGame } from "@/lib/hype-queries";
import { siteOrigin } from "@/lib/search";
import { LEGACY_GAME_SLUGS } from "@/lib/snapshot-link";

export const dynamic = "force-dynamic";

const today = () => new Date().toISOString().slice(0, 10);

function compact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return formatNumber(n);
}

async function load(questionSlug: string) {
  const parsed = parseHypeSlug(questionSlug);
  if (!parsed) return null;
  const game = await hypeGame(parsed.gameSlug);
  if (!game) return { parsed, game: null };
  const stage = hypeStage({ releaseDate: game.release_date, graded: game.outcome != null }, today());
  return { parsed, game, stage };
}

function releaseLine(game: HypeGame): string {
  if (!game.release_date) return "Release date TBA";
  const date = formatLongUtc(game.release_date);
  return game.release_date.slice(0, 10) > today() ? `Out ${date}` : `Released ${date}`;
}

/** Our side of the answer: plain words for "Will it be good?", the facts we track for the rest. */
function ourTake(kind: HypeKind, game: HypeGame): string | null {
  const call = game.band ? `Our call is ${game.band}, Flop Risk ${game.flop_risk ?? "—"}/100 (lower is safer).` : null;
  if (kind === "good") return ourGoodAnswer(game.band, game.flop_risk);
  if (kind === "delay") {
    const slips = game.delays === 0 ? "No confirmed delays so far" : `${game.delays} confirmed ${game.delays === 1 ? "delay" : "delays"} so far`;
    return `${slips}. ${game.release_date ? `Currently dated ${formatLongUtc(game.release_date)}.` : "No firm date yet."}`;
  }
  if (kind === "broken") return call ? `${call} Rough launches are one of the risks it weighs.` : null;
  return call;
}

export async function generateMetadata({ params }: { params: Promise<{ question: string }> }): Promise<Metadata> {
  const { question } = await params;
  const found = await load(question);
  if (!found?.game) return { title: "Hype Check · GGMetric", robots: { index: false, follow: true } };
  const { parsed, game, stage } = found;
  const q = hypeQuestion(parsed.kind, game.title, stage);
  const take = ourTake(parsed.kind, game);
  const description = `${q} ${take ?? ""} Answer in one tap and see what other gamers think.`.replace(/\s+/g, " ").trim().slice(0, 158);
  // Index only pages with something of ours to say: our call, or what gamers are saying elsewhere.
  const indexable = Boolean(take || game.mood);
  return {
    title: `${q} · GGMetric`,
    description,
    alternates: { canonical: `${siteOrigin()}${hypePath(parsed.kind, game.slug)}` },
    robots: indexable ? undefined : { index: false, follow: true },
    openGraph: { title: q, description, type: "website" },
    twitter: { card: "summary_large_image", title: q, description },
  };
}

export default async function HypeCheckPage({ params }: { params: Promise<{ question: string }> }) {
  const { question } = await params;
  const parsed = parseHypeSlug(question);
  if (!parsed) notFound();
  const legacy = LEGACY_GAME_SLUGS[parsed.gameSlug];
  if (legacy) permanentRedirect(hypePath(parsed.kind, legacy));
  await loadDbCovers();
  const found = await load(question);
  if (!found?.game) notFound();
  const { game, stage } = found;
  const kind = parsed.kind;
  const q = hypeQuestion(kind, game.title, stage);
  const answers = kind === "price" ? priceAnswers(game.platforms) : HYPE_ANSWERS[kind];
  const art = gameArt(game.slug);
  const take = ourTake(kind, game);
  const others = (await hypeGames(today())).filter((g) => g.slug !== game.slug).slice(0, 6);
  const otherKinds = HYPE_KINDS.filter((k) => k !== kind && (openKinds(stage).includes(k) || stage === "upcoming"));
  const released = stage !== "upcoming";

  const candidates = await hypeCandidates(today());

  return (
    <main className="relative isolate">
      {art?.cover ? (
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={art.cover} alt="" className="size-full scale-125 object-cover opacity-75 blur-2xl" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-[var(--background)]/45 to-[var(--background)]/90" />
        </div>
      ) : null}
      <div className="relative mx-auto w-full max-w-3xl px-4 pt-3 pb-16 sm:px-6 sm:pt-6">
        <nav className="hidden text-xs text-white/60 sm:block">
          <Link href="/hype-check" prefetch={false} className="font-semibold text-[#5ee08a] hover:underline">
            Hype Check
          </Link>{" "}
          / {game.title}
        </nav>

        <div className="sm:mt-5">
          <HypeCard
            key={question}
            q={question}
            kind={kind}
            gameSlug={game.slug}
            question={q}
            title={game.title}
            subline={`${game.studio} · ${releaseLine(game)}`}
            cover={art?.cover ?? null}
            answers={answers}
            candidates={candidates}
            breakdownHref={`/games/${game.slug}`}
          />
        </div>

        <section className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-card/85 p-5 ring-1 ring-white/10 backdrop-blur">
            <h2 className="font-mono text-[10px] tracking-[0.18em] text-white/55 uppercase">Our Take</h2>
            <p className="mt-2 text-base font-semibold text-white">{take ?? "We haven't scored this one yet."}</p>
            <Link href={`/games/${game.slug}`} className="mt-3 inline-block text-sm font-semibold text-[#5ee08a] hover:underline">
              How we got there →
            </Link>
          </div>
          <div className="rounded-lg bg-card/85 p-5 ring-1 ring-white/10 backdrop-blur">
            <h2 className="font-mono text-[10px] tracking-[0.18em] text-white/55 uppercase">What Gamers Are Saying</h2>
            <ul className="mt-2 flex flex-col gap-1.5 text-sm text-white/85">
              {game.trailer_views ? <li>Biggest trailer: {compact(game.trailer_views)} views on YouTube</li> : null}
              {game.twitch_peak ? <li>Twitch peak: {compact(game.twitch_peak)} viewers</li> : null}
              {game.mood ? <li>{game.mood}</li> : null}
              {!game.trailer_views && !game.twitch_peak && !game.mood ? (
                <li className="text-white/60">We haven&apos;t summed up the chatter on this one yet.</li>
              ) : null}
            </ul>
            {game.mood_sources?.length ? (
              <p className="mt-2 text-[11px] text-white/50">
                From:{" "}
                {game.mood_sources.map((s, i) => (
                  <span key={s.url}>
                    {i ? ", " : ""}
                    <a href={s.url} rel="nofollow noopener" target="_blank" className="underline hover:text-white">
                      {s.title}
                    </a>
                  </span>
                ))}
              </p>
            ) : null}
          </div>
        </section>

        {otherKinds.length ? (
          <section className="mt-8">
            <h2 className="text-lg font-extrabold text-white">More Questions About {game.title}</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {otherKinds.map((k) => (
                <Link
                  key={k}
                  prefetch={false}
                  href={hypePath(k, game.slug)}
                  className="rounded-full px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/20 hover:bg-white/10"
                >
                  {QUESTION_LABEL[k]}
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {others.length ? (
          <section className="mt-8">
            <h2 className="text-lg font-extrabold text-white">More Hype Checks</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {others.map((g) => (
                <li key={g.slug}>
                  <Link
                    prefetch={false}
                    href={hypePath("good", g.slug)}
                    className="block rounded-md bg-card px-4 py-3 text-sm font-semibold text-white ring-1 ring-white/10 hover:ring-white/30"
                  >
                    {hypeQuestion("good", g.title, hypeStage({ releaseDate: g.release_date, graded: g.outcome != null }, today()))}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {released ? (
          <p className="mt-8 text-xs text-white/50">
            Questions that need you to have played it, like whether the story lands, live on the{" "}
            <Link href={`/games/${game.slug}`} className="text-[#5ee08a] hover:underline">
              full breakdown
            </Link>
            .
          </p>
        ) : null}
      </div>
    </main>
  );
}
