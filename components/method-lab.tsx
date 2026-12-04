"use client";

import { useMemo, useState } from "react";
import { bandsOff, bandsOffLabel, FINAL_SCORE_LABEL } from "@/lib/format";
import {
  bandFromFlopRisk,
  bandFromSuccess,
  flopRisk,
  SIGNAL_ORDER,
  successScore,
  SUCCESS_WEIGHTS,
  VERSION_1_WEIGHTS,
  type Band,
  type SignalKey,
  type SignalValues,
  type SuccessComponents,
  type SuccessKey,
} from "@/lib/scoring";

const BAND_COLOR: Record<Band, string> = {
  Hit: "var(--hit)",
  Solid: "var(--solid)",
  Mixed: "var(--mixed)",
  Flop: "var(--flop)",
};

const SIGNALS: Record<SignalKey, { name: string; type: string; low: string; high: string }> = {
  veteran_exodus: { name: "Veteran Exodus", type: "Objective", low: "Core leads still there", high: "The people who made it are gone" },
  dev_turmoil: { name: "Dev Turmoil", type: "Objective", low: "Smooth, on schedule", high: "Restarts, delays, engine swaps" },
  publisher_interference: { name: "Publisher Interference", type: "Mixed", low: "Left alone", high: "Mandates and forced dates" },
  franchise_drift: { name: "Franchise Drift", type: "Judgment", low: "What fans came for", high: "Unrecognizable" },
  messaging_over_story: { name: "Messaging Over Story", type: "Judgment", low: "Story first", high: "Talking points first" },
  audience_stance: { name: "Audience Stance", type: "Judgment", low: "Respects its players", high: "Picks fights with them" },
  team_genre_fit: { name: "Team-Genre Fit", type: "Objective", low: "Shipped this before", high: "Never made one" },
  public_sentiment: { name: "Public Sentiment", type: "Measured", low: "Trailers loved", high: "Trailers ratioed" },
};

const SUCCESS: Record<SuccessKey, string> = {
  critic_reception: "Critic reception",
  owner_reviews: "Owner reviews",
  commercial_performance: "Commercial performance",
  player_retention: "Player retention",
  studio_aftermath: "Studio aftermath",
};

type Preset = { name: string; blurb: string; values: Record<SignalKey, number> };

/** Every game here is made up. */
const PRESETS: Preset[] = [
  {
    name: "Starfall Legacy II",
    blurb: "Proven studio, same team, sequel to a beloved RPG.",
    values: { veteran_exodus: 1, dev_turmoil: 2, publisher_interference: 2, franchise_drift: 1, messaging_over_story: 1, audience_stance: 1, team_genre_fit: 1, public_sentiment: 2 },
  },
  {
    name: "Ironclad: Reborn",
    blurb: "Reboot after a restart, original leads gone, new direction.",
    values: { veteran_exodus: 8, dev_turmoil: 7, publisher_interference: 5, franchise_drift: 7, messaging_over_story: 5, audience_stance: 5, team_genre_fit: 5, public_sentiment: 7 },
  },
  {
    name: "Nightglass Online",
    blurb: "Single-player studio told to make a live-service shooter.",
    values: { veteran_exodus: 4, dev_turmoil: 5, publisher_interference: 9, franchise_drift: 6, messaging_over_story: 3, audience_stance: 3, team_genre_fit: 8, public_sentiment: 6 },
  },
  {
    name: "Mossbound",
    blurb: "A few veterans leave a big studio to make their first indie game.",
    values: { veteran_exodus: 2, dev_turmoil: 4, publisher_interference: 2, franchise_drift: 3, messaging_over_story: 1, audience_stance: 1, team_genre_fit: 3, public_sentiment: 4 },
  },
];

type Shock = { label: string; signal: SignalKey; step: number; why: string };

/** Formula moves are exact; judged moves show the most one update allows. */
const SHOCKS: Shock[] = [
  { label: "Delayed", signal: "dev_turmoil", step: 1, why: "delay +1" },
  { label: "Restarted", signal: "dev_turmoil", step: 2, why: "restart +2" },
  { label: "Engine switch", signal: "dev_turmoil", step: 1, why: "engine switch +1" },
  { label: "Layoffs", signal: "dev_turmoil", step: 1, why: "confirmed layoff +1" },
  { label: "Creative lead quits", signal: "veteran_exodus", step: 2, why: "1 of 5 tracked leads, 10 ÷ 5" },
  { label: "Studio head leaves", signal: "veteran_exodus", step: 2, why: "1 of 5 tracked leads, 10 ÷ 5" },
  { label: "Live-service mandate", signal: "publisher_interference", step: 2, why: "judged, at most 2 per update" },
  { label: "Forced release date", signal: "publisher_interference", step: 2, why: "judged, at most 2 per update" },
  { label: "Loot boxes added", signal: "publisher_interference", step: 1, why: "judged, at most 2 per update" },
  { label: "Handed to a new team", signal: "team_genre_fit", step: 2, why: "judged at the next re-check" },
  { label: "Big tone shift", signal: "franchise_drift", step: 2, why: "judged, at most 2 per update" },
  { label: "Lore rewritten", signal: "franchise_drift", step: 1, why: "judged, at most 2 per update" },
  { label: "Marketing leads with talking points", signal: "messaging_over_story", step: 2, why: "judged, at most 2 per update" },
  { label: "Devs insult fans", signal: "audience_stance", step: 2, why: "judged, at most 2 per update" },
  { label: "Trailer ratioed", signal: "public_sentiment", step: 2, why: "measured, at most 2 per run" },
  { label: "Gameplay reveal flops", signal: "public_sentiment", step: 1, why: "measured, at most 2 per run" },
  { label: "Trailer loved", signal: "public_sentiment", step: -2, why: "measured, at most 2 per run" },
  { label: "Gameplay demo wows", signal: "public_sentiment", step: -1, why: "measured, at most 2 per run" },
  { label: "Original lead returns", signal: "veteran_exodus", step: -2, why: "judged at the next re-check" },
  { label: "Veteran director hired", signal: "team_genre_fit", step: -2, why: "judged at the next re-check" },
  { label: "Release date locked in", signal: "dev_turmoil", step: -1, why: "judged at the next re-check" },
  { label: "Went gold early", signal: "dev_turmoil", step: -2, why: "judged at the next re-check" },
  { label: "Publisher backs off", signal: "publisher_interference", step: -2, why: "judged, at most 2 per update" },
  { label: "Monetization pulled", signal: "publisher_interference", step: -1, why: "judged, at most 2 per update" },
  { label: "Back to its roots", signal: "franchise_drift", step: -2, why: "judged, at most 2 per update" },
  { label: "Story-first showcase", signal: "messaging_over_story", step: -2, why: "judged, at most 2 per update" },
  { label: "Devs listen to feedback", signal: "audience_stance", step: -2, why: "judged, at most 2 per update" },
  { label: "Community playtest goes well", signal: "audience_stance", step: -1, why: "judged, at most 2 per update" },
];

const clamp = (n: number) => Math.round(Math.min(10, Math.max(0, n)) * 10) / 10;

export function MethodLab() {
  const [preset, setPreset] = useState(0);
  const [values, setValues] = useState<Record<SignalKey, number>>(PRESETS[0].values);
  const [log, setLog] = useState<string[]>([]);
  const [events, setEvents] = useState(0);
  const [firmDate, setFirmDate] = useState(false);
  const [success, setSuccess] = useState<Record<SuccessKey, number>>({
    critic_reception: 82,
    owner_reviews: 85,
    commercial_performance: 75,
    player_retention: 55,
    studio_aftermath: 60,
  });

  const risk = flopRisk(values as SignalValues, VERSION_1_WEIGHTS) ?? 0;
  const band = bandFromFlopRisk(risk);
  const half = Math.max(4, 15 - Math.min(events, 8) - (firmDate ? 2 : 0));
  const low = Math.max(0, risk - half);
  const high = Math.min(100, risk + half);

  const parts = useMemo(
    () =>
      SIGNAL_ORDER.map((key) => ({
        key,
        points: values[key] * (VERSION_1_WEIGHTS[key] ?? 0) * 10,
      })),
    [values],
  );
  const driver = [...parts].sort((a, b) => b.points - a.points)[0];

  const graded = successScore(success as SuccessComponents) ?? 0;
  const outcome = bandFromSuccess(graded);
  const gap = bandsOff(band, outcome) ?? 0;

  function pick(index: number) {
    setPreset(index);
    setValues(PRESETS[index].values);
    setLog([]);
    setEvents(0);
  }

  function set(key: SignalKey, value: number) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function shock(item: Shock) {
    const before = values[item.signal];
    const after = clamp(before + item.step);
    const next = { ...values, [item.signal]: after };
    const riskAfter = flopRisk(next as SignalValues, VERSION_1_WEIGHTS) ?? 0;
    setValues(next);
    setEvents((n) => n + 1);
    setLog((lines) =>
      [
        `${item.label}: ${SIGNALS[item.signal].name} ${before} → ${after} (${item.why}). Flop Risk ${risk} → ${riskAfter}.`,
        ...lines,
      ].slice(0, 6),
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((item, index) => (
          <button
            key={item.name}
            type="button"
            onClick={() => pick(index)}
            className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
              preset === index ? "border-[#5ee08a] bg-[#5ee08a]/15 text-[#5ee08a]" : "border-white/15 text-white/70 hover:border-white/40"
            }`}
          >
            {item.name}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-white/60">
            <span className="font-semibold text-white">{PRESETS[preset].name}</span> · {PRESETS[preset].blurb} Made up.
            Drag any signal. 0 is no risk, 10 is the most.
          </p>
          {SIGNAL_ORDER.map((key) => {
            const meta = SIGNALS[key];
            const weight = Math.round((VERSION_1_WEIGHTS[key] ?? 0) * 100);
            const points = values[key] * weight * 0.1;
            return (
              <label key={key} className="block rounded-lg border border-white/10 px-4 py-3">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold">
                    {meta.name}
                    <span className="ml-2 font-mono text-[10px] tracking-wider text-white/45 uppercase">
                      {meta.type} · {weight}%
                    </span>
                  </span>
                  <span className="font-mono text-sm tabular-nums">
                    <span className="text-lg font-bold">{values[key]}</span>
                    <span className="text-white/45"> → +{points.toFixed(1)}</span>
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={0.5}
                  value={values[key]}
                  onChange={(event) => set(key, Number(event.target.value))}
                  className="mt-2 w-full accent-[#5ee08a]"
                  aria-label={meta.name}
                />
                <div className="flex justify-between text-[11px] text-white/40">
                  <span>{meta.low}</span>
                  <span>{meta.high}</span>
                </div>
              </label>
            );
          })}
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-lg border border-white/10 px-5 py-4">
            <p className="font-mono text-[11px] tracking-[0.16em] text-white/50 uppercase">Flop Risk</p>
            <div className="mt-1 flex items-end gap-3">
              <span className="font-display text-6xl font-extrabold tabular-nums leading-none" style={{ color: BAND_COLOR[band] }}>
                {risk}
              </span>
              <span className="pb-1 text-sm text-white/55">
                likely {low}–{high}
              </span>
            </div>
            <p className="mt-2 text-sm">
              GGMetric would rate it <span className="font-bold" style={{ color: BAND_COLOR[band] }}>a {band}</span>.
            </p>
            <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-white/10" aria-label="Points by signal">
              {parts.map((part, index) =>
                part.points > 0 ? (
                  <span
                    key={part.key}
                    title={`${SIGNALS[part.key].name}: +${part.points.toFixed(1)}`}
                    style={{ width: `${part.points}%`, background: `hsl(${140 - index * 18} 70% 60%)` }}
                  />
                ) : null,
              )}
            </div>
            <div className="relative mt-1 h-4 text-[10px] text-white/40">
              <span className="absolute left-0">0</span>
              <span className="absolute left-[20%]">20</span>
              <span className="absolute left-[40%]">40</span>
              <span className="absolute left-[60%]">60</span>
              <span className="absolute right-0">100</span>
            </div>
            {driver && driver.points > 0 ? (
              <p className="mt-2 text-xs text-white/55">
                Biggest driver: <span className="text-white">{SIGNALS[driver.key].name}</span>, {driver.points.toFixed(1)} of{" "}
                {risk} points.
              </p>
            ) : null}
            <div className="mt-4 border-t border-white/10 pt-3 text-xs text-white/55">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={firmDate} onChange={(event) => setFirmDate(event.target.checked)} className="accent-[#5ee08a]" />
                Firm release date within 12 months (range −2)
              </label>
              <p className="mt-1">
                Range ±{half}: starts at 15, −1 per sourced event ({events} so far, up to 8), never under 4.
              </p>
            </div>
          </div>
        </aside>
      </div>

      <div className="rounded-lg border border-white/10 px-5 py-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-lg font-extrabold tracking-tight">Throw News At It</h3>
          <button
            type="button"
            onClick={() => pick(preset)}
            className="text-xs text-white/50 hover:text-white"
          >
            Reset
          </button>
        </div>
        <p className="mt-1 text-xs text-white/50">
          Each button is a confirmed headline. Delays, restarts, engine switches, layoffs, departures and trailer reads move by fixed rules. The rest are judgment calls, shown at the most one update can move.
        </p>
        {[
          { title: "Bad News", items: SHOCKS.filter((item) => item.step > 0), tone: "border-[#ff6b6b]/40 text-[#ff8a8a] hover:bg-[#ff6b6b]/10" },
          { title: "Good News", items: SHOCKS.filter((item) => item.step < 0), tone: "border-[#5ee08a]/40 text-[#5ee08a] hover:bg-[#5ee08a]/10" },
        ].map((group) => (
          <div key={group.title} className="mt-3">
            <p className="font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">{group.title}</p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {group.items.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => shock(item)}
                  className={`rounded-md border px-3 py-1.5 text-sm transition ${group.tone}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        ))}
        {log.length ? (
          <ul className="mt-3 flex flex-col gap-1 font-mono text-xs text-white/70">
            {log.map((line, index) => (
              <li key={`${index}-${line}`} className={index === 0 ? "text-white" : ""}>
                {line}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="rounded-lg border border-white/10 px-5 py-4">
        <h3 className="text-lg font-extrabold tracking-tight">Now Launch It</h3>
        <p className="mt-1 text-xs text-white/50">
          90 days after release the game is graded on what actually happened. Set the results and see if the call held.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(Object.keys(SUCCESS) as SuccessKey[]).map((key) => (
            <label key={key} className="block">
              <div className="flex justify-between text-sm">
                <span>
                  {SUCCESS[key]} <span className="font-mono text-[10px] text-white/45">{Math.round(SUCCESS_WEIGHTS[key] * 100)}%</span>
                </span>
                <span className="font-mono font-bold tabular-nums">{success[key]}</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={success[key]}
                onChange={(event) => setSuccess((current) => ({ ...current, [key]: Number(event.target.value) }))}
                className="w-full accent-[#5ee08a]"
                aria-label={SUCCESS[key]}
              />
            </label>
          ))}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Result label="Called" value={band} color={BAND_COLOR[band]} note={`Flop Risk ${risk}`} />
          <Result label="Landed" value={outcome} color={BAND_COLOR[outcome]} note={`${FINAL_SCORE_LABEL} ${Math.round(100 - graded)}`} />
          <Result
            label="Grade"
            value={bandsOffLabel(gap)}
            color={gap === 0 ? "var(--hit)" : Math.abs(gap) === 1 ? "var(--mixed)" : "var(--flop)"}
            note={gap === 0 ? "Same band" : `${Math.abs(gap)} band${Math.abs(gap) === 1 ? "" : "s"} ${gap > 0 ? "worse" : "better"}`}
          />
        </div>
      </div>
    </div>
  );
}

function Result({ label, value, color, note }: { label: string; value: string; color: string; note: string }) {
  return (
    <div className="rounded-lg bg-white/[0.04] px-4 py-3">
      <div className="font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">{label}</div>
      <div className="text-2xl font-extrabold" style={{ color }}>
        {value}
      </div>
      <div className="text-xs text-white/50">{note}</div>
    </div>
  );
}
