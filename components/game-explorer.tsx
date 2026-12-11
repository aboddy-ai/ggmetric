"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { GameArt } from "@/components/game-art";
import { ScoreRing } from "@/components/score-ring";
import { isCancelledPhase } from "@/lib/cancelled";
import { bandsOffLabel } from "@/lib/format";

export type ExplorerGame = {
  slug: string;
  title: string;
  studio_slug: string;
  studio_name: string;
  phase: string;
  platforms: string[];
  release_date: string | null;
  release_window: string | null;
  flop_risk: number | null;
  predicted_band: string | null;
  outcome_band: string | null;
  bands_off?: number | null;
  indie: boolean;
  scanned_at: string | null;
};

const BANDS = ["Hit", "Solid", "Mixed", "Flop"] as const;
const PLATFORMS: {
  key: string;
  label: string;
  test: (p: string) => boolean;
}[] = [
  { key: "pc", label: "PC", test: (p) => /pc|windows|steam/i.test(p) },
  {
    key: "playstation",
    label: "PlayStation",
    test: (p) => /ps\d|playstation/i.test(p),
  },
  { key: "xbox", label: "Xbox", test: (p) => /xbox/i.test(p) },
  { key: "switch", label: "Switch", test: (p) => /switch|nintendo/i.test(p) },
];

const DAY = 86_400_000;

function ago(iso: string | null, now: number): string {
  if (!iso) return "not yet";
  const days = Math.floor((now - Date.parse(iso)) / DAY);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? "a month ago" : `${months} months ago`;
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="flex flex-col gap-1 text-[11px] font-semibold tracking-wide text-white/55 uppercase">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 rounded-md border border-white/15 bg-[#141414] px-2 text-sm font-medium tracking-normal text-white normal-case"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/**
 * Filterable list of games: open predictions (Rankings) or graded results (Receipts).
 * Filters run in the browser; the list is small enough that every change is instant.
 */
export function GameExplorer({
  games,
  mode,
  now,
}: {
  games: ExplorerGame[];
  mode: "open" | "graded";
  now: number;
}) {
  const [band, setBand] = useState("all");
  const [platform, setPlatform] = useState("all");
  const [when, setWhen] = useState("all");
  const [indie, setIndie] = useState("all");
  const [result, setResult] = useState("all");
  const [text, setText] = useState("");
  const [sort, setSort] = useState(mode === "open" ? "risk" : "off");

  const shown = useMemo(() => {
    const needle = text.trim().toLowerCase();
    const today = new Date(now).toISOString().slice(0, 10);
    const inDays = (n: number) =>
      new Date(now + n * DAY).toISOString().slice(0, 10);
    const rows = games.filter((game) => {
      const bandOf = mode === "open" ? game.predicted_band : game.outcome_band;
      if (band !== "all" && bandOf !== band) return false;
      if (platform !== "all") {
        const rule = PLATFORMS.find((item) => item.key === platform);
        if (rule && !game.platforms.some(rule.test)) return false;
      }
      if (indie === "indie" && !game.indie) return false;
      if (indie === "studio" && game.indie) return false;
      if (
        needle &&
        !`${game.title} ${game.studio_name}`.toLowerCase().includes(needle)
      )
        return false;
      if (mode === "open" && when !== "all") {
        const date = game.release_date;
        const out = date != null && date <= today;
        if (when === "out" && !out) return false;
        if (when === "30" && !(date && date > today && date <= inDays(30)))
          return false;
        if (when === "90" && !(date && date > today && date <= inDays(90)))
          return false;
        if (when === "later" && !(date ? date > inDays(90) : true))
          return false;
      }
      if (mode === "graded" && result !== "all") {
        const off = game.bands_off ?? 0;
        if (result === "called" && off !== 0) return false;
        if (result === "worse" && off <= 0) return false;
        if (result === "better" && off >= 0) return false;
      }
      return true;
    });
    const byTitle = (a: ExplorerGame, b: ExplorerGame) =>
      a.title.localeCompare(b.title);
    const risk = (g: ExplorerGame) => g.flop_risk ?? -1;
    rows.sort((a, b) => {
      if (sort === "risk") return risk(b) - risk(a) || byTitle(a, b);
      if (sort === "safe") return risk(a) - risk(b) || byTitle(a, b);
      if (sort === "date")
        return (
          (a.release_date ?? "9999").localeCompare(b.release_date ?? "9999") ||
          byTitle(a, b)
        );
      if (sort === "recent")
        return (
          (b.release_date ?? "").localeCompare(a.release_date ?? "") ||
          byTitle(a, b)
        );
      if (sort === "off")
        return (
          Math.abs(b.bands_off ?? 0) - Math.abs(a.bands_off ?? 0) ||
          byTitle(a, b)
        );
      return byTitle(a, b);
    });
    return rows;
  }, [games, mode, band, platform, when, indie, result, text, sort, now]);

  const reset = () => {
    setBand("all");
    setPlatform("all");
    setWhen("all");
    setIndie("all");
    setResult("all");
    setText("");
  };
  const filtered =
    band !== "all" ||
    platform !== "all" ||
    when !== "all" ||
    indie !== "all" ||
    result !== "all" ||
    text.trim() !== "";

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 rounded-lg border border-white/10 bg-white/[0.02] p-3 sm:grid-cols-3 lg:grid-cols-6">
        <label className="col-span-2 flex flex-col gap-1 text-[11px] font-semibold tracking-wide text-white/55 uppercase sm:col-span-3 lg:col-span-2">
          Game or studio
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Type a name"
            className="h-9 rounded-md border border-white/15 bg-[#141414] px-3 text-sm font-medium tracking-normal text-white normal-case placeholder:text-white/35"
          />
        </label>
        <Select
          label={mode === "open" ? "Our call" : "Landed"}
          value={band}
          onChange={setBand}
          options={[
            { value: "all", label: "Any band" },
            ...BANDS.map((b) => ({ value: b, label: b })),
          ]}
        />
        <Select
          label="Platform"
          value={platform}
          onChange={setPlatform}
          options={[
            { value: "all", label: "Any platform" },
            ...PLATFORMS.map((p) => ({ value: p.key, label: p.label })),
          ]}
        />
        {mode === "open" ? (
          <Select
            label="Release"
            value={when}
            onChange={setWhen}
            options={[
              { value: "all", label: "Any time" },
              { value: "out", label: "Out, awaiting grade" },
              { value: "30", label: "Next 30 days" },
              { value: "90", label: "Next 90 days" },
              { value: "later", label: "Later or no date" },
            ]}
          />
        ) : (
          <Select
            label="Our call"
            value={result}
            onChange={setResult}
            options={[
              { value: "all", label: "Every result" },
              { value: "called", label: "Called it" },
              { value: "worse", label: "Landed worse" },
              { value: "better", label: "Landed better" },
            ]}
          />
        )}
        <Select
          label="Studio"
          value={indie}
          onChange={setIndie}
          options={[
            { value: "all", label: "Any studio" },
            { value: "indie", label: "Indie" },
            { value: "studio", label: "Not indie" },
          ]}
        />
        <Select
          label="Sort"
          value={sort}
          onChange={setSort}
          options={
            mode === "open"
              ? [
                  { value: "risk", label: "Riskiest first" },
                  { value: "safe", label: "Safest first" },
                  { value: "date", label: "Releasing soonest" },
                  { value: "title", label: "A to Z" },
                ]
              : [
                  { value: "off", label: "Biggest misses first" },
                  { value: "recent", label: "Newest first" },
                  { value: "risk", label: "Highest Flop Risk" },
                  { value: "title", label: "A to Z" },
                ]
          }
        />
      </div>
      <div className="mt-3 flex items-center justify-between text-sm text-white/60">
        <span>
          {shown.length} of {games.length} games
        </span>
        {filtered ? (
          <button
            type="button"
            onClick={reset}
            className="font-semibold text-[#5ee08a] hover:underline"
          >
            Clear filters
          </button>
        ) : null}
      </div>
      {shown.length === 0 ? (
        <p className="mt-6 text-sm text-white/60">
          No game matches these filters.
        </p>
      ) : (
        <ol className="mt-2 border-t border-white/10">
          {shown.map((game) => (
            <li
              key={game.slug}
              className="flex items-center justify-between gap-x-4 gap-y-1 border-b border-white/10 py-3"
            >
              <span className="flex min-w-0 items-center gap-3">
                <GameArt
                  slug={game.slug}
                  title={game.title}
                  sizes="44px"
                  className="w-11 shrink-0 shadow-none"
                  mark
                  cancelled={isCancelledPhase(game.phase)}
                />
                <span className="min-w-0">
                  <Link
                    href={`/games/${game.slug}`}
                    className="font-semibold hover:text-[#5ee08a]"
                  >
                    {game.title}
                  </Link>
                  {game.indie ? (
                    <span className="ml-2 text-[10px] font-bold tracking-wide text-[#f5c451] uppercase">
                      Indie
                    </span>
                  ) : null}
                  <span className="block truncate text-xs text-white/55">
                    <Link
                      href={`/studios/${game.studio_slug}`}
                      className="hover:text-[#5ee08a]"
                    >
                      {game.studio_name}
                    </Link>
                    {" · "}
                    {game.release_date ?? game.release_window ?? "No date"}
                    {" · "}scanned {ago(game.scanned_at, now)}
                  </span>
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-3 text-sm text-white/75">
                {game.flop_risk != null ? (
                  <ScoreRing
                    size="compact"
                    value={game.flop_risk}
                    caption="FLOP RISK"
                    band={game.predicted_band}
                  />
                ) : (
                  "—"
                )}
                <span className="hidden w-28 text-right sm:block">
                  {mode === "open" ? (
                    (game.predicted_band ?? "")
                  ) : (
                    <>
                      {game.predicted_band} →{" "}
                      <span className="font-semibold text-white">
                        {game.outcome_band}
                      </span>
                      <span className="block text-xs text-white/50">
                        {bandsOffLabel(game.bands_off ?? 0)}
                      </span>
                    </>
                  )}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
