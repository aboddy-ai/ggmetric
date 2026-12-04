import type { Metadata } from "next";
import Link from "next/link";
import { Countdown, EpicGetButton, GotItToggle } from "@/components/epic-free";
import { JsonLd } from "@/components/json-ld";
import { dollars, epicVerdict, listEpicBoard, type EpicRow } from "@/lib/epic";
import { formatChicago, formatLongUtc } from "@/lib/format";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";

const DESCRIPTION =
  "This week's free Epic Games Store game, next week's, and our grade on each one. Free is free, but is it good?";

export const metadata: Metadata = pageMeta({
  title: "Free Epic Games This Week: Graded · GGMetric",
  description: DESCRIPTION,
  path: "/free-games",
});

export const dynamic = "force-dynamic";

const BAND_COLOR: Record<string, string> = {
  Hit: "var(--hit)",
  Solid: "var(--solid)",
  Mixed: "var(--mixed)",
  Flop: "var(--flop)",
};

function Poster({ row, className }: { row: EpicRow; className: string }) {
  return row.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={row.image} alt={`${row.title} cover`} loading="lazy" className={`${className} object-cover`} />
  ) : (
    <div className={`${className} grid place-items-center bg-white/10 p-3 text-center text-sm font-bold text-white/70`}>{row.title}</div>
  );
}

function Verdict({ row }: { row: EpicRow }) {
  const verdict = epicVerdict(row.game);
  return (
    <div className="rounded-md bg-black/40 px-3 py-2 ring-1 ring-white/10">
      <div className="flex items-baseline gap-2">
        <span className="text-lg font-extrabold" style={{ color: verdict.band ? BAND_COLOR[verdict.band] : "rgba(255,255,255,0.75)" }}>
          {verdict.band ?? "—"}
        </span>
        <span className="text-xs font-semibold text-white/60">{verdict.label}</span>
      </div>
      <p className="mt-0.5 text-sm text-white/80">{verdict.line}</p>
      {row.game ? (
        <Link href={`/games/${row.game.slug}`} className="mt-1 inline-block text-xs font-semibold text-[#5ee08a] hover:underline">
          Our full read →
        </Link>
      ) : null}
    </div>
  );
}

export default async function FreeGamesPage() {
  const board = await listEpicBoard();
  const mysteries = board.next.filter((row) => row.mystery);

  return (
    <article className="mx-auto flex max-w-6xl flex-col gap-10">
      <JsonLd
        data={crumbGraph(siteOrigin(), [
          { name: "Scoreboard", path: "/" },
          { name: "Free Games", path: "/free-games" },
        ])}
      />
      <header className="relative overflow-hidden rounded-xl bg-[#121212] px-6 py-10 ring-1 ring-white/10 md:px-10">
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at 85% 0%, rgba(255,255,255,0.12), transparent 55%)" }} />
        <div className="relative">
          <p className="font-mono text-[11px] tracking-[0.16em] text-white/70 uppercase">Free on the Epic Games Store</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight md:text-6xl">Free Games, Graded</h1>
          <p className="mt-3 max-w-3xl text-lg text-white/80">
            You only open the Epic app on Thursdays. Epic knows. We know. Here&apos;s this week&apos;s giveaway, next week&apos;s,
            and whether either one is worth the hard drive space.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {board.nextDrop ? (
              <div className="rounded-md bg-white/10 px-4 py-3">
                <div className="text-2xl font-extrabold">
                  <Countdown to={board.nextDrop} />
                </div>
                <div className="text-[11px] font-semibold tracking-[0.14em] text-white/60 uppercase">Until the next free game</div>
              </div>
            ) : null}
            {board.savedCount > 0 ? (
              <div className="rounded-md bg-white/10 px-4 py-3">
                <div className="text-2xl font-extrabold text-[#5ee08a]">{dollars(board.savedCents)}</div>
                <div className="text-[11px] font-semibold tracking-[0.14em] text-white/60 uppercase">
                  Free this year ({board.savedCount} {board.savedCount === 1 ? "game" : "games"})
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <section>
        <p className="font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">Free right now</p>
        <h2 className="text-2xl font-extrabold tracking-tight">This Week&apos;s Free Games</h2>
        {board.now.length === 0 ? (
          <p className="mt-3 text-sm text-white/60">Nothing free on Epic right now, or our first check hasn&apos;t run yet. Check back Thursday.</p>
        ) : (
          <ul className="mt-4 grid gap-5 md:grid-cols-2">
            {board.now.map((row) => (
              <li key={`${row.offerId}-${row.startAt}`} className="flex gap-4 rounded-lg bg-card p-4 ring-1 ring-white/10">
                <Poster row={row} className="aspect-[3/4] w-32 shrink-0 rounded-sm sm:w-40" />
                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  <div>
                    <h3 className="text-xl font-extrabold leading-tight">{row.title}</h3>
                    <p className="mt-1 text-xs text-white/60">
                      Free until {formatChicago(row.endAt)}
                      {row.originalCents > 0 ? (
                        <>
                          {" · "}
                          <span className="line-through">{dollars(row.originalCents)}</span>
                        </>
                      ) : null}
                    </p>
                  </div>
                  <Verdict row={row} />
                  <div className="mt-auto flex flex-wrap items-center gap-3">
                    {row.pageSlug ? (
                      <EpicGetButton
                        slug={row.pageSlug}
                        title={row.title}
                        className="inline-flex items-center gap-2 rounded-sm bg-white px-4 py-2 text-sm font-extrabold text-black hover:bg-white/85"
                      >
                        Get It Free on Epic <span aria-hidden>↗</span>
                      </EpicGetButton>
                    ) : null}
                    <GotItToggle id={`${row.offerId}-${row.startAt}`} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 max-w-3xl text-xs text-white/50">
          The button opens the game&apos;s page on Epic. Sign in and click Get to add it to your library; you don&apos;t need the
          launcher to claim it, only to download. It&apos;s yours to keep after the week ends.
        </p>
      </section>

      {board.next.length ? (
        <section>
          <p className="font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">Coming next</p>
          <h2 className="text-2xl font-extrabold tracking-tight">{mysteries.length ? "Next Up (Including Mystery Games)" : "Next Week's Free Games"}</h2>
          {mysteries.length ? (
            <p className="mt-1 max-w-3xl text-sm text-white/60">
              Epic&apos;s holiday mystery games stay hidden until they unlock. We grade each one the minute it&apos;s revealed.
            </p>
          ) : null}
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {board.next.map((row) => (
              <li key={`${row.offerId}-${row.startAt}`} className="flex flex-col gap-2 rounded-lg bg-card p-3 ring-1 ring-white/10">
                <Poster row={row} className="aspect-[3/4] w-full rounded-sm" />
                <div className="font-extrabold leading-tight">{row.mystery ? "Mystery game" : row.title}</div>
                <div className="text-xs text-white/60">Unlocks {formatChicago(row.startAt)}</div>
                {row.mystery ? null : <Verdict row={row} />}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {board.past.length ? (
        <section>
          <p className="font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">Already gone</p>
          <h2 className="text-2xl font-extrabold tracking-tight">Earlier This Year</h2>
          <ul className="mt-3 divide-y divide-white/10 rounded-md bg-card ring-1 ring-white/10">
            {board.past.map((row) => {
              const verdict = epicVerdict(row.game);
              return (
                <li key={`${row.offerId}-${row.startAt}`} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-2.5 text-sm">
                  <span>
                    <span className="font-semibold">{row.title}</span>
                    <span className="text-white/45"> · {formatChicago(row.startAt).split(",").slice(0, 1).join("")}</span>
                  </span>
                  <span className="flex items-center gap-3 text-xs">
                    {row.originalCents > 0 ? <span className="text-white/50">{dollars(row.originalCents)}</span> : null}
                    <span className="font-bold" style={{ color: verdict.band ? BAND_COLOR[verdict.band] : "rgba(255,255,255,0.6)" }}>
                      {verdict.band ?? "Not scored"}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <p className="text-xs text-white/45">
        Epic and the Epic Games Store are trademarks of Epic Games, Inc. GGMetric isn&apos;t affiliated with Epic. Prices are
        Epic&apos;s list prices when the giveaway started{board.trackingSince ? `; we've tracked giveaways since ${formatLongUtc(board.trackingSince)}` : ""}.
      </p>
    </article>
  );
}
