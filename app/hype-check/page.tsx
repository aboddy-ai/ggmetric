import type { Metadata } from "next";
import Link from "next/link";
import { gameArt } from "@/lib/artwork";
import { loadDbCovers } from "@/lib/db-covers";
import { HypeHubPanel, type HubQuestion } from "@/components/hype-hub-panel";
import { HYPE_KINDS, hypePath, hypeQuestion, hypeSlug, hypeStage, openKinds, QUESTION_LABEL } from "@/lib/hype-check";
import { hypeGames } from "@/lib/hype-queries";
import { siteOrigin } from "@/lib/search";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hype Check: Will These Games Be Good? · GGMetric",
  description:
    "One-tap questions on the most hyped upcoming games: will it be good, is it worth full price, will it slip, will it launch broken. Answer and see what gamers think.",
  alternates: { canonical: `${siteOrigin()}/hype-check` },
};

const today = () => new Date().toISOString().slice(0, 10);

export default async function HypeCheckHub() {
  await loadDbCovers();
  const games = await hypeGames(today());
  // Every open question, in the order the hub lists them, for the "New for You" panel.
  const questions: HubQuestion[] = games.flatMap((g) => {
    const stage = hypeStage({ releaseDate: g.release_date, graded: g.outcome != null }, today());
    const cover = gameArt(g.slug)?.cover ?? null;
    return openKinds(stage).map((k) => ({ slug: hypeSlug(k, g.slug), question: hypeQuestion(k, g.title, stage), cover }));
  });
  return (
    <main className="mx-auto w-full max-w-5xl px-4 pt-8 pb-16 sm:px-6">
      <p className="font-mono text-xs tracking-[0.18em] text-[#5ee08a] uppercase">Hype Check</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">Will These Games Be Good?</h1>
      <p className="mt-3 max-w-2xl text-base text-white/75">
        The most hyped games on our radar, one quick question at a time. Tap an answer, see what everyone else said,
        and keep going. Every count is a real answer.
      </p>
      <HypeHubPanel questions={questions} />
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {games.map((g) => {
          const stage = hypeStage({ releaseDate: g.release_date, graded: g.outcome != null }, today());
          const kinds = HYPE_KINDS.filter((k) => stage === "upcoming" || openKinds(stage).includes(k));
          const art = gameArt(g.slug);
          return (
            <li key={g.slug} className="relative flex gap-3 rounded-lg bg-card p-3 ring-1 ring-white/10 transition hover:ring-white/30">
              {art?.cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={art.cover} alt={`${g.title} cover`} className="w-16 shrink-0 rounded-sm object-cover" style={{ aspectRatio: "3 / 4" }} />
              ) : null}
              <div className="min-w-0">
                <Link href={hypePath("good", g.slug)} prefetch={false} className="block text-sm font-extrabold text-white after:absolute after:inset-0 after:rounded-lg hover:text-[#5ee08a]">
                  {hypeQuestion("good", g.title, stage)}
                </Link>
                <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                  {kinds
                    .filter((k) => k !== "good")
                    .map((k) => (
                      <Link key={k} href={hypePath(k, g.slug)} prefetch={false} className="relative z-10 text-xs font-semibold text-white/60 hover:text-white">
                        {QUESTION_LABEL[k]}
                      </Link>
                    ))}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
