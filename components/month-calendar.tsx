"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { excitedOnDay } from "@/lib/excited-releases";
import { formatLongUtc } from "@/lib/format";

const STORAGE_KEY = "ggmetric-calendar-marks";
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export type MonthCalendarGame = {
  slug: string;
  title: string;
  release_date: string;
  studio_name: string;
  cover?: string | null;
  /** Latest band (open games) or the outcome band (locked games). */
  band?: string | null;
  flop_risk?: number | null;
  locked?: boolean;
};

/** A game whose window names a month but not a day. */
export type MonthCalendarWindow = {
  slug: string;
  title: string;
  month: string;
  band?: string | null;
  cover?: string | null;
};

/** A game joining Game Pass or PlayStation Plus that day. */
export type MonthCalendarService = { id: string; date: string; title: string; service: "gp" | "ps" | "epic"; href: string; tier?: string };

/** The day a released game's final score posts (first 3-day update after its 90-day mark). */
export type MonthCalendarGrade = { slug: string; title: string; date: string; due: string; release: string };

const SERVICE_TAG: Record<MonthCalendarService["service"], { label: string; cls: string }> = {
  gp: { label: "Game Pass", cls: "bg-[#107c10] text-white" },
  ps: { label: "PS Plus", cls: "bg-[#0070d1] text-white" },
  epic: { label: "Free on Epic", cls: "bg-white text-black" },
};

const BAND_COLOR: Record<string, string> = {
  Hit: "var(--hit)",
  Solid: "var(--solid)",
  Mixed: "var(--mixed)",
  Flop: "var(--flop)",
};

export type MonthCalendarAnnouncement = {
  id: string;
  date: string;
  label: string;
  name: string;
  href: string;
  headline: string;
};

type Marks = Record<string, string>;

export function MonthCalendar({
  today,
  games,
  announcements,
  windows = [],
  services = [],
  grades = [],
}: {
  today: string;
  games: MonthCalendarGame[];
  announcements: MonthCalendarAnnouncement[];
  windows?: MonthCalendarWindow[];
  services?: MonthCalendarService[];
  grades?: MonthCalendarGrade[];
}) {
  const todayParts = parseIso(today);
  const [year, setYear] = useState(todayParts.year);
  const [month, setMonth] = useState(todayParts.month);
  const [selected, setSelected] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [marks, setMarks] = useState<Marks>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setMarks(readMarks());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(marks));
  }, [marks, ready]);

  const byDate = useMemo(() => {
    const map = new Map<string, MonthCalendarGame[]>();
    for (const game of games) {
      const key = game.release_date.slice(0, 10);
      const list = map.get(key) ?? [];
      list.push(game);
      map.set(key, list);
    }
    return map;
  }, [games]);

  const announcementsByDate = useMemo(() => {
    const map = new Map<string, MonthCalendarAnnouncement[]>();
    for (const item of announcements) {
      const key = item.date.slice(0, 10);
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }
    return map;
  }, [announcements]);

  const servicesByDate = useMemo(() => {
    const map = new Map<string, MonthCalendarService[]>();
    for (const item of services) map.set(item.date.slice(0, 10), [...(map.get(item.date.slice(0, 10)) ?? []), item]);
    return map;
  }, [services]);

  const gradesByDate = useMemo(() => {
    const map = new Map<string, MonthCalendarGrade[]>();
    for (const item of grades) map.set(item.date, [...(map.get(item.date) ?? []), item]);
    return map;
  }, [grades]);

  const cells = useMemo(() => monthCells(year, month), [year, month]);
  const monthKey = `${year}-${String(month).padStart(2, "0")}`;
  const expected = windows.filter((item) => item.month === monthKey);
  // The next twelve months, with how many releases (dated or month windows) each one holds.
  const strip = useMemo(() => {
    const out: { key: string; year: number; month: number; count: number }[] = [];
    for (let i = 0; i < 12; i++) {
      const d = new Date(Date.UTC(todayParts.year, todayParts.month - 1 + i, 1));
      const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
      const count =
        games.filter((game) => game.release_date.startsWith(key)).length +
        windows.filter((item) => item.month === key).length +
        services.filter((item) => item.date.startsWith(key)).length;
      out.push({ key, year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, count });
    }
    return out;
  }, [games, windows, services, todayParts.year, todayParts.month]);
  const monthReleases =
    games.filter((game) => game.release_date.startsWith(monthKey)).length + services.filter((item) => item.date.startsWith(monthKey)).length;
  const markedDays = Object.entries(marks).sort(([a], [b]) => a.localeCompare(b));
  const onCurrentMonth = year === todayParts.year && month === todayParts.month;
  const selectedMarked = selected != null && Object.prototype.hasOwnProperty.call(marks, selected);

  function shift(delta: number) {
    const next = new Date(Date.UTC(year, month - 1 + delta, 1));
    setYear(next.getUTCFullYear());
    setMonth(next.getUTCMonth() + 1);
  }

  function showDay(iso: string) {
    const parts = parseIso(iso);
    setYear(parts.year);
    setMonth(parts.month);
    setSelected(iso);
    setDraft(marks[iso] ?? "");
  }

  function saveMark() {
    if (!selected) return;
    const note = draft.trim();
    setDraft(note);
    setMarks((current) => ({ ...current, [selected]: note }));
  }

  function unmark() {
    if (!selected) return;
    setDraft("");
    setMarks((current) => {
      const next = { ...current };
      delete next[selected];
      return next;
    });
  }

  return (
    <section aria-label="Month">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-extrabold tracking-tight">
          {MONTHS[month - 1]} {year}
        </h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => shift(-1)} className="rounded-md border border-white/15 px-3 py-1.5 text-sm text-white/85 hover:bg-white/10">
            Previous
          </button>
          <button type="button" onClick={() => shift(1)} className="rounded-md border border-white/15 px-3 py-1.5 text-sm text-white/85 hover:bg-white/10">
            Next
          </button>
          <button
            type="button"
            onClick={() => {
              setYear(todayParts.year);
              setMonth(todayParts.month);
            }}
            disabled={onCurrentMonth}
            className="rounded-md border border-white/15 px-3 py-1.5 text-sm text-white/85 hover:bg-white/10 disabled:opacity-40"
          >
            This month
          </button>
        </div>
      </div>
      <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
        {strip.map((item) => {
          const active = item.year === year && item.month === month;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setYear(item.year);
                setMonth(item.month);
              }}
              className={`flex min-w-14 shrink-0 flex-col items-center rounded-md border px-2 py-1.5 text-xs transition ${
                active ? "border-[#5ee08a] bg-[#5ee08a]/15 text-white" : "border-white/10 text-white/60 hover:border-white/30"
              }`}
            >
              <span className="font-semibold">{MONTHS[item.month - 1].slice(0, 3)}</span>
              <span className={`text-[10px] ${item.count ? "font-bold text-[#5ee08a]" : "text-white/30"}`}>
                {item.count ? `${item.count} game${item.count === 1 ? "" : "s"}` : "—"}
              </span>
            </button>
          );
        })}
      </div>
      {expected.length ? (
        <div className="mt-3 rounded-md border border-dashed border-white/15 px-3 py-2 text-sm">
          <span className="font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">Sometime this month</span>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {expected.map((item) => (
              <Link
                key={item.slug}
                href={`/games/${item.slug}`}
                className="flex items-center gap-2 rounded border border-white/10 py-0.5 pr-2 pl-0.5 hover:border-[#5ee08a]"
                style={{ borderLeft: `3px solid ${item.band ? BAND_COLOR[item.band] : "rgba(255,255,255,.2)"}` }}
              >
                {item.cover ? <img src={item.cover} alt="" className="h-6 w-[18px] rounded-[2px] object-cover" /> : null}
                <span className="font-semibold">{item.title}</span>
              </Link>
            ))}
          </div>
        </div>
      ) : null}
      {monthReleases === 0 && expected.length === 0 ? (
        <p className="mt-3 text-sm text-white/50">No tracked releases land on a day this month.</p>
      ) : null}

      <div className="mt-4 grid grid-cols-7">
        {WEEKDAYS.map((day) => (
          <div key={day} className="px-1 pb-1 text-center text-[10px] font-semibold text-white/45 sm:text-xs">
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 border-l border-t border-white/10">
        {cells.map((cell, index) => {
          if (!cell) {
            return <div key={`pad-${index}`} className="min-h-16 border-b border-r border-white/10 bg-black sm:min-h-24" />;
          }
          const dayGames = byDate.get(cell) ?? [];
          const dayAnnouncements = announcementsByDate.get(cell) ?? [];
          const dayGrades = gradesByDate.get(cell) ?? [];
          // A game that releases and joins a subscription the same day shows once, with the subscription badge.
          const allServices = servicesByDate.get(cell) ?? [];
          const releaseHrefs = new Set(dayGames.map((game) => `/games/${game.slug}`));
          const dayServices = allServices.filter((item) => !releaseHrefs.has(item.href));
          const badgesFor = (slug: string) => allServices.filter((item) => item.href === `/games/${slug}`);
          const note = marks[cell];
          const marked = note !== undefined;
          const isToday = cell === today;
          const isSelected = cell === selected;
          const excited = excitedOnDay(
            cell,
            dayGames.map((game) => game.slug),
          );
          return (
            <div
              key={cell}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              aria-label={`${dayLabel(cell, marked, dayGames.length, dayAnnouncements.length)}${excited ? ", circled" : ""}`}
              onClick={() => showDay(cell)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  showDay(cell);
                }
              }}
              className={`relative flex max-h-28 min-h-16 cursor-pointer flex-col border-b border-r border-white/10 p-1 text-left transition hover:bg-white/[0.06] sm:max-h-40 sm:min-h-28 sm:p-1.5 ${
                excited ? "z-10" : ""
              } ${isSelected ? "ring-2 ring-inset ring-primary" : ""} ${marked ? "bg-primary/15" : isToday ? "bg-[#5ee08a]/[0.07]" : cell < today ? "bg-card/60" : "bg-card"}`}
            >
              {excited ? <HandCircle /> : null}
              <div className="relative z-0 flex shrink-0 items-center justify-between gap-1">
                <span className={`text-[11px] font-semibold tabular-nums sm:text-xs ${isToday ? "text-[#5ee08a]" : "text-white/80"}`}>
                  {Number(cell.slice(8, 10))}
                </span>
                {isToday ? <span className="text-[9px] font-semibold text-[#5ee08a]">Today</span> : null}
                {marked && !isToday ? <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-hidden /> : null}
              </div>
              <div className="relative z-0 mt-1 scroll-slim flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
                {dayGames.map((game) => (
                  <Link
                    key={game.slug}
                    href={`/games/${game.slug}`}
                    title={`${game.title} · ${game.studio_name}${game.flop_risk != null && !game.locked ? ` · Flop Risk ${Math.round(game.flop_risk)}` : ""}${game.locked && game.band ? ` · Landed ${game.band}` : ""}`}
                    onClick={(event) => event.stopPropagation()}
                    className={`flex items-center gap-1.5 rounded-sm bg-white/[0.04] py-0.5 pr-1 text-[10px] leading-tight font-medium text-white hover:text-[#5ee08a] sm:text-xs ${
                      cell < today ? "opacity-60" : ""
                    }`}
                    style={{ borderLeft: `3px solid ${game.band ? BAND_COLOR[game.band] : "rgba(255,255,255,.2)"}` }}
                  >
                    {game.cover ? (
                      <img src={game.cover} alt="" loading="lazy" className="hidden h-7 w-5 shrink-0 rounded-[2px] object-cover sm:block" />
                    ) : null}
                    <span className="flex min-w-0 flex-col pl-1 sm:pl-0">
                      <span className="line-clamp-2">{game.title}</span>
                      {badgesFor(game.slug).map((item) => (
                        <span
                          key={item.id}
                          className={`mt-0.5 w-fit rounded-[2px] px-1 text-[8px] font-bold uppercase sm:text-[9px] ${SERVICE_TAG[item.service].cls}`}
                        >
                          {SERVICE_TAG[item.service].label} day one
                        </span>
                      ))}
                    </span>
                  </Link>
                ))}
                {dayServices.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    title={
                      item.service === "epic"
                        ? `${item.title} is free to keep on the Epic Games Store`
                        : `${item.title} joins ${item.service === "gp" ? "Game Pass" : `PlayStation Plus${item.tier ? ` ${item.tier}` : ""}`}`
                    }
                    onClick={(event) => event.stopPropagation()}
                    className={`flex flex-col rounded-sm bg-white/[0.04] px-1 py-0.5 text-[10px] leading-tight text-white/85 hover:text-[#5ee08a] sm:text-xs ${
                      cell < today ? "opacity-60" : ""
                    }`}
                  >
                    <span className={`w-fit rounded-[2px] px-1 text-[8px] font-bold uppercase sm:text-[9px] ${SERVICE_TAG[item.service].cls}`}>
                      {SERVICE_TAG[item.service].label}
                    </span>
                    <span className="line-clamp-2">{item.title}</span>
                  </Link>
                ))}
                {dayGrades.map((item) => (
                  <Link
                    key={`grade-${item.slug}`}
                    href={`/games/${item.slug}#call-story`}
                    title={`${item.title}: final score posts ${formatLongUtc(item.date)}. Out ${formatLongUtc(item.release)}; graded at our first 3-day update on or after day 90 (${formatLongUtc(item.due)}).`}
                    onClick={(event) => event.stopPropagation()}
                    className={`flex flex-col rounded-sm bg-white/[0.04] px-1 py-0.5 text-[10px] leading-tight text-white/85 hover:text-[#5ee08a] sm:text-xs ${
                      cell < today ? "opacity-60" : ""
                    }`}
                  >
                    <span className="w-fit rounded-[2px] bg-[#f5c451] px-1 text-[8px] font-bold text-black uppercase sm:text-[9px]">Final score</span>
                    <span className="line-clamp-2">{item.title}</span>
                  </Link>
                ))}
                {dayAnnouncements.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    title={item.headline}
                    onClick={(event) => event.stopPropagation()}
                    className="text-[10px] leading-tight text-white/80 ring-1 ring-mixed/50 hover:text-[#5ee08a] sm:text-xs"
                  >
                    <span className="font-semibold text-mixed">{item.label}.</span> {item.name}
                  </Link>
                ))}
                {marked && note ? <p className="text-[10px] leading-tight text-[#5ee08a]">{note}</p> : null}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 rounded-md border border-white/10 bg-card p-4">
        {selected ? (
          <>
            <p className="text-sm font-semibold">{formatLongUtc(selected)}</p>
            <label htmlFor="day-note" className="mt-2 block text-sm text-white/60">
              Note kept in this browser
            </label>
            <textarea
              id="day-note"
              value={draft}
              rows={2}
              maxLength={240}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Short note"
              className="mt-2 w-full resize-y rounded-md border border-white/15 bg-black px-3 py-2 text-sm text-white outline-none focus:border-primary"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={saveMark} className="rounded-md bg-primary px-3 py-1.5 text-sm font-semibold text-white hover:bg-primary/80">
                {selectedMarked ? "Update note" : "Mark this day"}
              </button>
              {selectedMarked ? (
                <button type="button" onClick={unmark} className="rounded-md border border-white/15 px-3 py-1.5 text-sm text-white/85 hover:bg-white/10">
                  Unmark
                </button>
              ) : null}
            </div>
          </>
        ) : (
          <p className="text-sm text-white/60">Select a day to mark it in this browser. Marks stay on this device only.</p>
        )}
      </div>

      <div className="mt-6">
        <h3 className="text-lg font-extrabold tracking-tight">Marked days</h3>
        {markedDays.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No days are marked in this browser.</p>
        ) : (
          <ul className="mt-2 border-t border-white/10">
            {markedDays.map(([iso, note]) => (
              <li key={iso} className="border-b border-white/10 py-2">
                <button type="button" onClick={() => showDay(iso)} className="text-left text-sm font-semibold text-[#5ee08a] hover:underline">
                  {formatLongUtc(iso)}
                </button>
                {note ? <p className="text-sm text-white/75">{note}</p> : <p className="text-sm text-white/45">No note</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function HandCircle() {
  return (
    <svg
      viewBox="0 0 100 78"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute z-10 overflow-visible text-[#e10600]"
      style={{ top: -7, left: -8, width: "calc(100% + 16px)", height: "calc(100% + 14px)" }}
    >
      <path
        d="M18 9 C34 3, 68 5, 86 11 C98 16, 103 34, 96 50 C90 66, 72 75, 50 73 C28 71, 8 63, 5 46 C2 30, 7 14, 20 9"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M14 14 C18 7, 30 4, 42 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M88 58 C96 64, 90 73, 76 74"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function monthCells(year: number, month: number): Array<string | null> {
  const count = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const lead = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const cells: Array<string | null> = [];
  for (let i = 0; i < lead; i++) cells.push(null);
  for (let day = 1; day <= count; day++) {
    cells.push(`${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function parseIso(iso: string): { year: number; month: number; day: number } {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  return { year, month, day };
}

function readMarks(): Marks {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const clean: Marks = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(key) && typeof value === "string") clean[key] = value.slice(0, 240);
    }
    return clean;
  } catch {
    return {};
  }
}

function dayLabel(iso: string, marked: boolean, games: number, announcements: number): string {
  const gamesLabel = games === 0 ? "no releases" : games === 1 ? "1 release" : `${games} releases`;
  const announcementLabel =
    announcements === 0 ? "no announcements" : announcements === 1 ? "1 announcement" : `${announcements} announcements`;
  return `${formatLongUtc(iso)}, ${gamesLabel}, ${announcementLabel}${marked ? ", marked" : ""}`;
}
