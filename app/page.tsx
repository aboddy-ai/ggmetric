import { loadDbCovers } from "@/lib/db-covers";
import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import type { ReactNode } from "react";
import { GameArt } from "@/components/game-art";
import { ScoreRing } from "@/components/score-ring";
import { HeroSlider, type HeroSlideView } from "@/components/hero-slider";
import { StudioMark } from "@/components/studio-mark";
import { ArrowSlider } from "@/components/studio-slider";
import { orderStudios } from "@/lib/studio-order";
import { gameArt } from "@/lib/artwork";
import { coverPalette, type CoverPalette } from "@/lib/cover-palette";
import { isCancelledPhase } from "@/lib/cancelled";
import {
  bandsOff,
  bandsOffLabel,
  displayRelease,
  formatPrecision,
  scoreChangeLine,
} from "@/lib/format";
import {
  buildHeroSlides,
  heroStartIndex,
  type HeroLineupItem,
  type HeroServiceMonth,
} from "@/lib/hero-slides";
import { selectHighlights } from "@/lib/highlights";
import { countdownLabel, livePredictionCalls } from "@/lib/predictions";
import { listGames, listStudios, loadHeroFacts } from "@/lib/queries";
import { listLiveCalls } from "@/lib/seo-queries";
import { bandMatchRate, splitRankings } from "@/lib/rankings";
import { crumbGraph, pageMeta, siteOrigin, organizationNode } from "@/lib/search";
import { JsonLd } from "@/components/json-ld";
import { ARTICLES } from "@/content/articles";
import {
  gamePassEntry,
  listGamePass,
  rankEntries,
  type GamePassEntry,
} from "@/lib/gamepass";
import { listPsPlus, psPlusEntry } from "@/lib/psplus";
import { openCrowdSplits } from "@/lib/crowd";
import { EPIC_JOKES, epicGoHref, epicVerdict, listEpicBoard } from "@/lib/epic";

const HOME_DESCRIPTION =
  "Know if a game will flop before it launches. Review sites score games after they ship; we make a dated call months ahead and grade it in public.";

export const metadata: Metadata = pageMeta({
  title: "Scoreboard · GGMetric",
  description: HOME_DESCRIPTION,
  path: "/",
  image: "/opengraph-image",
});

const CLOSED = new Set(["Hit", "Solid", "Mixed", "Flop"]);
const BAND_COLOR: Record<string, string> = {
  Hit: "var(--hit)",
  Solid: "var(--solid)",
  Mixed: "var(--mixed)",
  Flop: "var(--flop)",
};

type GameRow = Awaited<ReturnType<typeof listGames>>[number];

/** A game in a hero lineup: our score if we have one, and a short tag ("Day One", "Dec 9", "Extra"). */
function lineupItem(
  slug: string | null,
  title: string,
  poster: string | null,
  score: GamePassEntry["score"],
  tag: string | null,
): HeroLineupItem {
  const shown = /^\d{4}-\d{2}-\d{2}$/.test(tag ?? "")
    ? `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(tag!.slice(5, 7)) - 1]} ${Number(tag!.slice(8, 10))}`
    : tag;
  if (score.kind === "call")
    return {
      slug,
      title,
      poster,
      flopRisk: score.value,
      band: score.band,
      tag: shown,
    };
  if (score.kind === "graded")
    return {
      slug,
      title,
      poster,
      flopRisk: null,
      band: score.band,
      tag: shown,
    };
  return { slug, title, poster, flopRisk: null, band: null, tag: shown };
}

function heroWash(palette: CoverPalette | null): string {
  if (!palette)
    return "linear-gradient(100deg, rgba(6,6,6,0.92), rgba(6,6,6,0.45))";
  return [
    "linear-gradient(100deg, rgba(6,6,6,0.92) 0%, rgba(6,6,6,0.72) 38%, rgba(6,6,6,0.45) 100%)",
    `linear-gradient(120deg, ${palette.deep}cc, transparent 52%)`,
    `radial-gradient(60% 120% at 72% 42%, ${palette.bright}88, transparent 62%)`,
  ].join(", ");
}

export default async function HomePage() {
  await loadDbCovers();
  const today = new Date().toISOString().slice(0, 10);
  const [studios, games, facts, gamePass, psPlus] = await Promise.all([
    listStudios(),
    listGames(),
    loadHeroFacts(),
    listGamePass(),
    listPsPlus(),
  ]);
  const [crowd, epicBoard, liveCalls] = await Promise.all([
    openCrowdSplits().catch(() => []),
    listEpicBoard(),
    listLiveCalls().catch(() => []),
  ]);
  const epicShort = (iso: string) =>
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago",
      month: "short",
      day: "numeric",
    }).format(new Date(iso));
  const epic = {
    freeNow: epicBoard.now.length,
    nextDrop: epicBoard.nextDrop,
    mystery: epicBoard.next.some((row) => row.mystery),
    items: [...epicBoard.now, ...epicBoard.next].map((row) => {
      const verdict = epicVerdict(row.game);
      const live = epicBoard.now.includes(row);
      return {
        slug: row.game?.slug ?? null,
        title: row.mystery ? "Mystery game" : row.title,
        poster: row.image,
        flopRisk: null,
        band: verdict.band,
        tag: live
          ? `Free till ${epicShort(row.endAt)}`
          : `Unlocks ${epicShort(row.startAt)}`,
        href: live && row.pageSlug ? epicGoHref(row.pageSlug) : "/free-games",
      };
    }),
  };
  const gpEntries = gamePass.rows.map((row) =>
    gamePassEntry(row, today, gamePass.firstLook),
  );
  const psEntries = psPlus.rows.map((row) => psPlusEntry(row, today));
  const psMonth = psEntries[0]?.month ?? null;
  const psThisMonth = psEntries.filter((entry) => entry.month === psMonth);
  const scored = games.filter((game) => game.flop_risk != null);
  const open = scored.filter(
    (game) =>
      game.phase !== "cancelled" &&
      (!game.outcome_band || !CLOSED.has(game.outcome_band)),
  );
  // Back-catalog games (post_launch or locked, no call) are records, not games waiting for a score.
  const unscored = games.filter(
    (game) =>
      game.flop_risk == null &&
      game.phase !== "locked" &&
      game.phase !== "post_launch" &&
      game.phase !== "cancelled",
  );
  const calls = livePredictionCalls(
    games.flatMap((game) => {
      if (
        !game.release_date ||
        game.flop_risk == null ||
        game.phase === "cancelled"
      )
        return [];
      if (
        game.phase === "locked" ||
        (game.outcome_band != null && CLOSED.has(game.outcome_band))
      )
        return [];
      return [
        {
          slug: game.slug,
          title: game.title,
          releaseDate: game.release_date,
          releaseWindow: displayRelease(game.release_date, game.release_window),
          flopRisk: game.flop_risk,
          band: game.predicted_band,
          studioName: game.studio_name,
          phase: game.phase,
          trailerViews: game.trailer_views,
        },
      ];
    }),
    today,
  );
  const record = splitRankings(games);
  const byRisk = [...open].sort(
    (x, y) =>
      (y.flop_risk ?? 0) - (x.flop_risk ?? 0) || x.title.localeCompare(y.title),
  );
  const riskiest = byRisk.slice(0, 9);
  const safest = [...byRisk].reverse().slice(0, 9);
  const matchRate = bandMatchRate(record.calledIt.length, record.graded.length);
  // Real receipts: calls on file before release, then graded. Everything else is hindsight from case files.
  const liveRate = bandMatchRate(
    liveCalls.filter((call) => call.calledBand === call.outcome).length,
    liveCalls.length,
  );
  const thisMonth = today.slice(0, 7);
  // Scored games first (best bet first), then Day One launches, then the rest; games with art ahead of blanks.
  const heroOrder = <
    T extends { score: GamePassEntry["score"]; title: string; tags: string[] },
  >(
    entries: T[],
    poster: (entry: T) => string | null,
  ) => {
    const ranked = rankEntries(entries);
    const scored = ranked.filter(
      (entry) => entry.score.kind === "call" || entry.score.kind === "graded",
    );
    const rest = ranked.filter((entry) => !scored.includes(entry));
    const tier = (entry: T) =>
      (entry.tags.includes("Day One") ? 0 : 1) + (poster(entry) ? 0 : 2);
    return [
      ...scored,
      ...rest.sort(
        (a, b) => tier(a) - tier(b) || a.title.localeCompare(b.title),
      ),
    ];
  };
  const gpMonth = heroOrder(
    gpEntries.filter((entry) => entry.month === thisMonth && !entry.leaving),
    (entry) =>
      entry.poster_url ??
      (entry.slug ? (gameArt(entry.slug)?.cover ?? null) : null),
  );
  const psRanked = heroOrder(psThisMonth, (entry) => entry.poster);
  const services: HeroServiceMonth[] = [
    {
      service: "Game Pass",
      month: thisMonth,
      total: gpMonth.length,
      dayOne: gpMonth
        .filter((entry) => entry.tags.includes("Day One"))
        .map((entry) => entry.title),
      items: gpMonth.map((entry) =>
        lineupItem(
          entry.slug,
          entry.title,
          entry.poster_url,
          entry.score,
          entry.tags.includes("Day One") ? "Day One" : entry.day,
        ),
      ),
    },
    {
      service: "PS Plus",
      month: psMonth ?? thisMonth,
      total: psRanked.length,
      dayOne: psRanked
        .filter((entry) => entry.tags.includes("Day One"))
        .map((entry) => entry.title),
      items: psRanked.map((entry) =>
        lineupItem(
          entry.slug,
          entry.title,
          entry.poster,
          entry.score,
          entry.tier,
        ),
      ),
    },
  ];
  const slides = buildHeroSlides(facts, today, {
    seed: Date.now(),
    services: services.filter((service) => service.month === thisMonth),
    crowd,
    epic,
    epicJokes: EPIC_JOKES,
  });
  const highlights = selectHighlights(facts.events, today);
  // Games already on a store-sale slide, so the next store shows different ones.
  const saleShown = new Set<string>();
  const heroSlides: HeroSlideView[] = (
    await Promise.all(
      slides.map(async (slide) => {
        let lineup = slide.lineup.map((item) => ({
          ...item,
          poster: (item.slug ? gameArt(item.slug)?.cover : null) ?? item.poster,
        }));
        // Store sales pick extra games; show only ones with box art, four or two so the grid stays full, and none
        // another store's slide already shows (Steam and Epic are both PC).
        if (slide.type === "store-sale") {
          const withArt = lineup.filter(
            (item) => item.poster && !(item.slug && saleShown.has(item.slug)),
          );
          lineup = withArt.slice(0, withArt.length >= 4 ? 4 : withArt.length >= 2 ? 2 : 0);
          for (const item of lineup) if (item.slug) saleShown.add(item.slug);
        }
        // All-stores sale slide: each column keeps its best pick with box art that no other column shows.
        const sales = slide.sales?.map((panel) => {
          const pick = panel.picks
            .map((item) => ({
              ...item,
              poster: (item.slug ? gameArt(item.slug)?.cover : null) ?? item.poster,
            }))
            .find((item) => item.poster && !(item.slug && saleShown.has(item.slug)));
          if (pick?.slug) saleShown.add(pick.slug);
          return { ...panel, picks: pick ? [pick] : [] };
        });
        const cover = slide.artSlug
          ? (gameArt(slide.artSlug)?.cover ?? null)
          : (lineup.find((item) => item.poster)?.poster ?? null);
        const palette = cover ? await coverPalette(cover) : null;
        return { ...slide, lineup, sales, cover, wash: heroWash(palette) };
      }),
    )
  ).filter((slide) => slide.type !== "now-tracked" || slide.cover !== null);
  const [rankedWash, openWash] = await Promise.all([
    sectionWash(riskiest[0]?.slug),
    sectionWash(safest[0]?.slug),
  ]);

  if (studios.length === 0 && games.length === 0 && heroSlides.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-white/15 px-4 py-16 text-center text-muted-foreground">
        No games are in the database yet.
      </p>
    );
  }

  return (
    <>
      <JsonLd
        data={crumbGraph(siteOrigin(), [{ name: "Scoreboard", path: "/" }], {
          "@type": "WebSite",
          name: "GGMetric",
          description: HOME_DESCRIPTION,
          url: siteOrigin(),
          publisher: organizationNode(siteOrigin()),
        })}
      />
      <div className="flex flex-col gap-6 md:gap-10">
        {/* The page's one h1, rendered on the server: the hero slider only has h2s, so crawlers saw no h1. */}
        <h1 className="sr-only">GGMetric: Video Game Flop Risk Scores and Hit or Flop Grades</h1>
        {heroSlides.length ? (
          <HeroSlider
            slides={heroSlides}
            startIndex={heroStartIndex(heroSlides)}
          />
        ) : null}

        <section
          data-home-band="prelaunch"
          className="relative left-1/2 w-[100vw] max-w-[100vw] -translate-x-1/2 bg-[#141414] py-8"
        >
          <div className="mx-auto w-full max-w-7xl px-4">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="text-2xl font-extrabold tracking-tight">
                Coming Up
              </h2>
              <Link
                href="/calendar"
                className="text-sm font-semibold text-[#5ee08a] hover:underline"
              >
                Full calendar →
              </Link>
            </div>
            <p className="mt-1 mb-3 text-sm text-muted-foreground">
              The next games out, with the call we&apos;re making before launch.
            </p>
            {calls.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No open game has a release date still ahead.
              </p>
            ) : (
              <div className="grid gap-3 lg:grid-cols-3">
                {calls.slice(0, 3).map((game) => (
                  <Link
                    key={game.slug}
                    href={`/games/${game.slug}`}
                    className="flex items-center gap-4 rounded-md bg-[#1a1a1a] p-4 ring-1 ring-white/10 transition hover:ring-white/40"
                  >
                    <GameArt
                      slug={game.slug}
                      title={game.title}
                      window={game.releaseWindow}
                      band={game.band}
                      sizes="80px"
                      className="w-20 shrink-0 shadow-none"
                      cancelled={isCancelledPhase(game.phase)}
                    />
                    <ScoreRing
                      value={game.flopRisk}
                      caption="FLOP RISK"
                      band={game.band}
                    />
                    <div className="min-w-0">
                      <p className="text-lg font-extrabold leading-6">
                        {game.title}
                      </p>
                      <p className="truncate text-sm text-white/55">
                        {game.studioName}
                      </p>
                      {game.band ? (
                        <p
                          className="mt-2 text-sm font-extrabold tracking-tight uppercase"
                          style={{ color: BAND_COLOR[game.band] ?? "white" }}
                        >
                          {game.band}
                        </p>
                      ) : null}
                      <p className="mt-1 text-2xl font-extrabold tabular-nums">
                        {countdownLabel(game.releaseDate, today)}
                      </p>
                      <p className="text-xs text-white/55">
                        {displayRelease(game.releaseDate, game.releaseWindow)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="flex flex-wrap items-center gap-x-4 gap-y-1 border-y border-white/10 py-4 text-sm">
          <span className="font-mono text-[11px] tracking-[0.16em] text-[#5ee08a] uppercase">
            Our Track Record
          </span>
          <span>
            {liveCalls.length ? (
              <>
                Called before launch <strong>{liveRate}</strong> across{" "}
                <strong>{liveCalls.length}</strong> graded
              </>
            ) : (
              <>
                Called before launch: <strong>first grades land in January</strong>
              </>
            )}{" "}
            · Hindsight match <strong>{matchRate ?? "—"}</strong> across{" "}
            <strong>{record.graded.length}</strong> games ·{" "}
            <strong>{record.misses.length}</strong> landed worse
          </span>
          <Link
            href="/receipts"
            className="ml-auto font-semibold text-[#5ee08a] hover:underline"
          >
            See the receipts →
          </Link>
        </section>

        {/* New articles had no link from anywhere but /articles, so Google found them only in the sitemap
            ("Discovered - currently not indexed", no referring page). The homepage links the newest four. */}
        <section className="flex flex-col gap-2 border-b border-white/10 pb-4 text-sm">
          <div className="flex items-center gap-4">
            <span className="font-mono text-[11px] tracking-[0.16em] text-[#5ee08a] uppercase">
              Latest Articles
            </span>
            <Link
              href="/articles"
              className="ml-auto font-semibold text-[#5ee08a] hover:underline"
            >
              All articles →
            </Link>
          </div>
          <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
            {ARTICLES.slice(0, 4).map((article) => (
              <li key={article.slug} className="min-w-0 truncate">
                <Link href={`/articles/${article.slug}`} className="hover:underline">
                  {article.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <Shelf
          id="studios"
          title="Studios"
          note="The studios we track, with their latest games."
        >
          {studios.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No studios are in the database yet.
            </p>
          ) : (
            <ArrowSlider label="studios">
              {orderStudios(studios, today).map((studio) => {
                const recent = games
                  .filter((game) => game.studio_slug === studio.slug)
                  .slice()
                  .sort((a, b) =>
                    (b.release_date ?? "").localeCompare(a.release_date ?? ""),
                  )
                  .slice(0, 3);
                return (
                  <Link
                    key={studio.slug}
                    href={`/studios/${studio.slug}`}
                    className="flex w-72 shrink-0 flex-col overflow-hidden rounded-md bg-[#1a1a1a] p-4 ring-1 ring-white/10 transition duration-200 hover:-translate-y-1 hover:bg-[#2a2a2a] hover:shadow-[0_16px_32px_rgba(0,0,0,0.45)] hover:ring-white/40"
                  >
                    <div className="h-12 w-full min-w-0">
                      <StudioMark
                        slug={studio.slug}
                        name={studio.name}
                        presentation="card"
                        className="h-12 w-full"
                      />
                    </div>
                    <p className="mt-2 text-xs leading-5 text-white/55">
                      {[studio.location, studio.owner_name]
                        .filter(Boolean)
                        .join(" · ") || "Location not in the case file"}
                    </p>
                    <p className="mt-1 truncate text-xs font-semibold tracking-wide text-white/70 uppercase">
                      {studio.game_count} games
                      {studio.low_sample ? " · Low sample" : ""}
                    </p>
                    {/* mt-auto pins the box art to the card bottom so it lines up across cards, however long the location line runs. */}
                    <div className="mt-auto flex h-28 flex-nowrap items-end gap-2 pt-4 pr-3">
                      {recent.map((game) => (
                        <GameArt
                          key={game.slug}
                          slug={game.slug}
                          title={game.title}
                          window={displayRelease(
                            game.release_date,
                            game.release_window,
                          )}
                          band={game.outcome_band ?? game.predicted_band}
                          sizes="76px"
                          className="h-full w-[4.75rem] shrink-0 shadow-none"
                          cancelled={isCancelledPhase(game.phase)}
                        />
                      ))}
                    </div>
                  </Link>
                );
              })}
            </ArrowSlider>
          )}
        </Shelf>

        <CoverBand
          id="ranked"
          title="Biggest Open Risks"
          note="Games still in development, highest Flop Risk first. Lower is safer."
          cover={rankedWash.cover}
          wash={rankedWash.wash}
        >
          {riskiest.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No open game has a Flop Risk yet.
            </p>
          ) : (
            <>
              <GameRow games={riskiest} ranked />
              <p className="mt-3">
                <Link
                  href="/rankings"
                  className="text-sm font-semibold text-[#5ee08a] hover:underline"
                >
                  See all in Rankings →
                </Link>
              </p>
            </>
          )}
        </CoverBand>

        <Shelf
          title="Major Highlights"
          note="Layoffs, leads leaving, delays, restarts, live-service pivots, acquisitions, sales, closures, launches, and controversies. Newest first."
        >
          <p className="-mt-1 mb-3">
            <Link
              href="/highlights"
              className="text-sm font-semibold text-[#5ee08a] hover:underline"
            >
              All highlights →
            </Link>
          </p>
          {highlights.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No major highlights are on file yet.
            </p>
          ) : (
            <ArrowSlider label="highlights">
              {highlights.slice(0, 10).map((item) => {
                const scoredGame = item.gameSlug
                  ? games.find((game) => game.slug === item.gameSlug)
                  : null;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="flex h-[17.5rem] w-72 shrink-0 flex-col overflow-hidden rounded-md bg-[#1a1a1a] p-4 ring-1 ring-white/10 transition duration-200 hover:-translate-y-1 hover:bg-[#2a2a2a] hover:shadow-[0_16px_32px_rgba(0,0,0,0.45)] hover:ring-white/40"
                  >
                    <p className="font-mono text-[11px] tracking-[0.16em] text-[#5ee08a] uppercase">
                      {item.label}
                    </p>
                    {item.gameSlug ? (
                      <div className="mt-3 flex h-[4.75rem] min-w-0 items-center gap-3">
                        <GameArt
                          slug={item.gameSlug}
                          title={item.name}
                          mark
                          sizes="56px"
                          className="w-14 shrink-0 shadow-none"
                          cancelled={isCancelledPhase(
                            games.find((game) => game.slug === item.gameSlug)
                              ?.phase,
                          )}
                        />
                        <div className="line-clamp-3 min-w-0 flex-1 text-lg leading-6 font-extrabold">
                          {item.name}
                        </div>
                        {scoredGame?.flop_risk != null ? (
                          <ScoreRing
                            size="compact"
                            value={scoredGame.flop_risk}
                            caption="FLOP RISK"
                            band={
                              scoredGame.outcome_band ??
                              scoredGame.predicted_band
                            }
                          />
                        ) : null}
                      </div>
                    ) : (
                      <div className="mt-3 flex h-[4.75rem] min-w-0 items-center">
                        <div className="h-12 w-full min-w-0">
                          <StudioMark
                            slug={item.studioSlug}
                            name={item.name}
                            presentation="card"
                          />
                        </div>
                      </div>
                    )}
                    <p className="mt-3 line-clamp-4 text-sm leading-5 text-white/75">
                      {item.summary}
                    </p>
                    <p className="mt-auto pt-3 text-xs font-semibold tracking-wide text-white/55">
                      {item.dateLabel}
                    </p>
                  </Link>
                );
              })}
            </ArrowSlider>
          )}
        </Shelf>

        <CoverBand
          id="open"
          title="Safest Bets"
          note="Games still in development, lowest Flop Risk first."
          cover={openWash.cover}
          wash={openWash.wash}
        >
          {safest.length ? (
            <>
              <GameRow games={safest} ranked />
              <p className="mt-3">
                <Link
                  href="/rankings"
                  className="text-sm font-semibold text-[#5ee08a] hover:underline"
                >
                  See all in Rankings →
                </Link>
              </p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              No scored game is still open.
            </p>
          )}
        </CoverBand>

        {unscored.length ? (
          <Shelf
            title="Not scored"
            note="In the case file as context. No Flop Risk was entered."
          >
            <GameRow games={unscored} />
          </Shelf>
        ) : null}
      </div>
    </>
  );
}

async function sectionWash(
  slug: string | undefined,
): Promise<{ cover: string | null; wash: string }> {
  const cover = slug ? (gameArt(slug)?.cover ?? null) : null;
  const palette = cover ? await coverPalette(cover) : null;
  return { cover, wash: heroWash(palette) };
}

function CoverBand({
  id,
  title,
  note,
  cover,
  wash,
  children,
}: {
  id: string;
  title: string;
  note: string;
  cover: string | null;
  wash: string;
  children: ReactNode;
}) {
  return (
    <section
      data-home-band={id}
      className="relative left-1/2 w-[100vw] max-w-[100vw] -translate-x-1/2 overflow-hidden py-8"
    >
      {cover ? (
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-24 scale-150 bg-cover bg-center blur-[18px] saturate-150"
          style={{ backgroundImage: `url("${cover}")` }}
        />
      ) : null}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: wash }}
      />
      <div className="relative mx-auto w-full max-w-7xl px-4">
        <h2 className="text-2xl font-extrabold tracking-tight">{title}</h2>
        <p className="mt-1 mb-3 text-sm text-muted-foreground">{note}</p>
        {children}
      </div>
    </section>
  );
}

function Shelf({
  id,
  title,
  note,
  children,
}: {
  id?: string;
  title: string;
  note: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={id ? "scroll-mt-24" : undefined}>
      <h2 className="text-2xl font-extrabold tracking-tight">{title}</h2>
      <p className="mt-1 mb-3 text-sm text-muted-foreground">{note}</p>
      {children}
    </section>
  );
}

function GameRow({
  games,
  ranked = false,
}: {
  games: GameRow[];
  ranked?: boolean;
}) {
  return (
    <ArrowSlider label="games">
      {games.map((game, index) => {
        const closed =
          game.outcome_band != null && CLOSED.has(game.outcome_band);
        const label = closed
          ? game.outcome_band
          : game.flop_risk == null
            ? "Unscored"
            : "Open";
        const change =
          !closed &&
          game.stored_risk != null &&
          game.previous_risk != null &&
          game.moved_at
            ? scoreChangeLine({
                pointDelta: game.stored_risk - game.previous_risk,
                moved: game.moved_at,
                changeNote: game.latest_note,
              })
            : null;
        return (
          <Link
            key={game.slug}
            href={`/games/${game.slug}`}
            className="group flex w-44 shrink-0 flex-col transition duration-200 hover:-translate-y-1"
          >
            <div className="relative overflow-hidden rounded-sm ring-1 ring-white/10 transition duration-200 group-hover:brightness-110 group-hover:ring-white/40">
              <GameArt
                slug={game.slug}
                title={game.title}
                window={displayRelease(game.release_date, game.release_window)}
                band={game.outcome_band ?? game.predicted_band}
                sizes="176px"
                className="w-full shadow-none"
                cancelled={isCancelledPhase(game.phase)}
              />
              {ranked ? (
                <span className="absolute top-2 left-2 rounded-sm bg-black/75 px-1.5 py-0.5 text-xs font-bold tabular-nums text-white">
                  {index + 1}
                </span>
              ) : null}
            </div>
            <div className="mt-2 line-clamp-2 h-10 text-sm leading-5 font-semibold group-hover:text-[#5ee08a]">
              {game.title}
            </div>
            <div className="h-4 truncate text-xs text-white/50">
              {game.studio_name}
            </div>
            <div className="mt-2 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div
                  className="flex items-center gap-1 text-sm font-extrabold tracking-tight uppercase"
                  style={{
                    color: closed
                      ? BAND_COLOR[game.outcome_band ?? ""]
                      : "white",
                  }}
                >
                  {closed ? <Lock className="size-3" aria-hidden /> : null}
                  {closed ? <span className="sr-only">Locked</span> : null}
                  {label}
                </div>
                <div className="h-4 truncate text-[10px] font-semibold tracking-[0.12em] text-white/45">
                  {closed && game.predicted_band
                    ? `Called ${game.predicted_band} · ${bandsOffLabel(bandsOff(game.predicted_band, game.outcome_band) ?? 0)}`
                    : ""}
                </div>
              </div>
              {game.flop_risk != null ? (
                <ScoreRing
                  size="compact"
                  value={game.flop_risk}
                  // Closed games: the number is the call made before launch, so it wears the call's color.
                  caption={closed ? "CALL" : "FLOP RISK"}
                  band={game.predicted_band}
                />
              ) : null}
            </div>
            {change ? (
              <p className="mt-1 line-clamp-3 text-[11px] leading-4 text-white/60">
                {change}
              </p>
            ) : null}
          </Link>
        );
      })}
    </ArrowSlider>
  );
}
