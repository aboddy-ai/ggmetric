import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { chicagoDate } from "@/lib/awards";
import { giftGuideOpen } from "@/lib/gift-guide";
import { GameArt } from "@/components/game-art";
import { JsonLd } from "@/components/json-ld";
import { StoreFinePrint, StoreLinks } from "@/components/store-buttons";
import { loadDbCovers } from "@/lib/db-covers";
import { formatLongUtc } from "@/lib/format";
import { giftPicks } from "@/lib/hero-slides";
import { loadHeroFacts } from "@/lib/queries";
import { bandFromFlopRisk } from "@/lib/scoring";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";
import { loadStoreInfo } from "@/lib/store-info";
import { storeButtons, type StoreButton } from "@/lib/stores";

const YEAR = new Date().getUTCFullYear();
const DESCRIPTION = `The safest video game gifts for ${YEAR}, picked by Flop Risk and how recent games actually landed. Plus the honest truth: your gamer probably already bought it.`;

export const metadata: Metadata = pageMeta({
  title: `Best Video Game Gifts for ${YEAR}: The Safe Bets · GGMetric`,
  description: DESCRIPTION,
  path: "/gift-guide",
});

const BAND_COLOR: Record<string, string> = {
  Hit: "var(--hit)",
  Solid: "var(--solid)",
  Mixed: "var(--mixed)",
  Flop: "var(--flop)",
};

export default async function GiftGuidePage() {
  // Seasonal: open Thanksgiving through Christmas. Out of season it sends people to Free Games (temporary, so the URL keeps its history).
  if (!giftGuideOpen(chicagoDate(new Date()))) redirect("/free-games");
  const today = new Date().toISOString().slice(0, 10);
  const [facts] = await Promise.all([loadHeroFacts(), loadDbCovers()]);
  const picks = giftPicks(facts.games, today, 12);
  const stores = new Map<string, StoreButton[]>(
    await Promise.all(
      picks.map(async (game) => {
        const info = await loadStoreInfo(game.slug).catch(() => null);
        return [game.slug, info ? storeButtons(info) : []] as [string, StoreButton[]];
      }),
    ),
  );

  return (
    <article className="mx-auto flex max-w-6xl flex-col gap-10">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Gift Guide", path: "/gift-guide" },
        ])}
      />
      <header className="relative overflow-hidden rounded-xl px-6 py-10 ring-1 ring-white/10 md:px-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 15% 0%, rgba(200,16,46,0.55), transparent 60%), radial-gradient(ellipse at 95% 100%, rgba(16,124,16,0.5), transparent 55%), #120708",
          }}
        />
        <div aria-hidden className="hero-snow pointer-events-none absolute inset-0 opacity-60" />
        <div aria-hidden className="hero-candy pointer-events-none absolute inset-x-0 top-0 h-2" />
        <div className="relative">
          <p className="inline-flex items-center gap-2 rounded-full bg-[#c8102e] px-3 py-1 text-[11px] font-extrabold tracking-[0.18em] text-white uppercase">
            <span aria-hidden>🎄</span> Holiday gift guide {YEAR}
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight md:text-6xl">The Perfect Gift for Your Gamer</h1>
          <p className="mt-4 max-w-3xl text-lg text-white/80">
            First, the bad news: they probably already bought it. Publishers ship the big holiday games in October and
            November, so most gamers have them before you start shopping. If they haven&apos;t, these are the safest picks
            under the tree, sorted by how they actually landed and our Flop Risk.
          </p>
        </div>
      </header>

      <section>
        <p className="font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">Safe bets</p>
        <h2 className="text-2xl font-extrabold tracking-tight">Gifts We&apos;d Bet On</h2>
        <p className="mt-1 max-w-3xl text-sm text-white/60">
          Out in the last four months or before Christmas, Flop Risk 40 or lower, and nothing that landed Mixed or Flop.
          Graded games come first.
        </p>
        {picks.length === 0 ? (
          <p className="mt-4 text-sm text-white/55">No recent game clears the bar yet. Check back as December releases land.</p>
        ) : (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {picks.map((game, index) => {
              const risk = game.launchFlopRisk ?? game.flopRisk;
              const band = game.outcomeBand ?? game.calledBand ?? (risk == null ? null : bandFromFlopRisk(risk));
              const out = game.releaseDate!.slice(0, 10);
              const buy = stores.get(game.slug) ?? [];
              return (
                <li
                  key={game.slug}
                  className="flex h-full flex-col overflow-hidden rounded-md bg-[#1a1a1a] ring-1 ring-white/10 transition hover:-translate-y-1 hover:ring-[#c8102e]/70"
                >
                  <Link href={`/games/${game.slug}`} className="group flex flex-1 flex-col">
                    <div className="relative">
                      <GameArt slug={game.slug} title={game.title} sizes="(min-width: 1024px) 270px, 50vw" className="w-full shadow-none" />
                      <span aria-hidden className="absolute inset-y-0 right-6 w-2 bg-[#c8102e]/90" />
                      <span aria-hidden className="absolute inset-x-0 top-6 h-2 bg-[#c8102e]/90" />
                      <span aria-hidden className="absolute top-6 right-6 translate-x-1/2 -translate-y-1/2 text-2xl drop-shadow">🎀</span>
                      <span className="absolute top-2 left-2 rounded-sm bg-black/80 px-2 py-0.5 text-xs font-extrabold text-[#f5c451]">
                        #{index + 1}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <div className="font-extrabold leading-tight group-hover:text-[#5ee08a]">{game.title}</div>
                      <div className="mt-0.5 text-xs text-white/55">{game.studioName}</div>
                      <div className="mt-auto flex items-end justify-between pt-3 text-sm">
                        <span className="text-xs text-white/55">
                          Out {formatLongUtc(out)}
                        </span>
                        <span className="font-extrabold" style={{ color: band ? BAND_COLOR[band] : "white" }}>
                          {game.outcomeBand ? `Landed ${game.outcomeBand}` : `${risk} ${band ?? ""}`}
                        </span>
                      </div>
                    </div>
                  </Link>
                  {buy.length > 0 ? (
                    <div className="border-t border-white/10 px-4 py-3">
                      <p className="mb-1.5 font-mono text-[10px] tracking-[0.14em] text-white/45 uppercase">Get it on</p>
                      <StoreLinks buttons={buy} title={game.title} released={out <= today} compact />
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
        {picks.length > 0 ? <StoreFinePrint className="mt-3" /> : null}
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-white/10 bg-card p-5">
          <h2 className="text-xl font-extrabold">They Already Own Everything?</h2>
          <p className="mt-2 text-sm text-white/70">
            A subscription is the gift that keeps showing up. See what&apos;s joining{" "}
            <Link href="/game-pass" className="font-semibold text-[#5ee08a] hover:underline">
              Game Pass
            </Link>{" "}
            and{" "}
            <Link href="/ps-plus" className="font-semibold text-[#5ee08a] hover:underline">
              PlayStation Plus
            </Link>{" "}
            this month, ranked by our score. Or a gift card. Nobody has ever returned a gift card.
          </p>
        </div>
        <div className="rounded-lg border border-white/10 bg-card p-5">
          <h2 className="text-xl font-extrabold">Shopping Early for Next Year?</h2>
          <p className="mt-2 text-sm text-white/70">
            The{" "}
            <Link href="/calendar" className="font-semibold text-[#5ee08a] hover:underline">
              release calendar
            </Link>{" "}
            has every dated game with its Flop Risk, so you can spot the safe bets before they ship.
          </p>
        </div>
      </section>
    </article>
  );
}
