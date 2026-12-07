import Link from "next/link";
import type { ReactNode } from "react";

type Era = { name: string; start_date: string | null; end_date: string | null };
type GameBar = {
  slug: string;
  title: string;
  dev_start: string | null;
  release_date: string | null;
  release_window: string | null;
  band: string | null;
  baseline?: boolean;
};
type Head = { as_of: string | null; value: number | null; label: string };
type LeadSegment = { from: string; to: string | null; partial: boolean };
type Lead = { name: string; title: string; segments: LeadSegment[] };
type Pin = { id: string; date: string | null; headline: string };

const MONTH_INDEX: [string, number][] = [
  ["january", 1],
  ["february", 2],
  ["march", 3],
  ["april", 4],
  ["june", 6],
  ["july", 7],
  ["august", 8],
  ["september", 9],
  ["october", 10],
  ["november", 11],
  ["december", 12],
  ["jan", 1],
  ["feb", 2],
  ["mar", 3],
  ["apr", 4],
  ["may", 5],
  ["jun", 6],
  ["jul", 7],
  ["aug", 8],
  ["sep", 9],
  ["oct", 10],
  ["nov", 11],
  ["dec", 12],
];

function yearValue(date: string | null): number | null {
  if (!date) return null;
  const [year, month = 1, day = 1] = date.split("-").map(Number);
  if (!year) return null;
  return year + (month - 1) / 12 + Math.max(day - 1, 0) / 365;
}

function monthNamed(label: string): number | null {
  const lower = label.toLowerCase();
  for (const [name, month] of MONTH_INDEX) {
    if (new RegExp(`\\b${name}\\b`).test(lower)) return month;
  }
  return null;
}

/** Year from the stored date. A year-only row is January 1; a month named in the label moves it into that month. */
function headcountWhen(row: Head): number | null {
  if (!row.as_of) return null;
  const [year, month = 1, day = 1] = row.as_of.split("-").map(Number);
  if (!year) return null;
  const named = monthNamed(row.label);
  const yearOnly = month === 1 && day === 1;
  const useMonth = yearOnly && named ? named : month;
  const useDay = yearOnly && named ? 1 : day;
  return year + (useMonth - 1) / 12 + Math.max(useDay - 1, 0) / 365;
}

/** The headcount the stored label names. Ignores a 4-digit year written beside it. */
function namedCount(label: string, fallback: number | null): number | null {
  const matches = [...label.replace(/,/g, "").matchAll(/\d+(?:\.\d+)?/g)].map((match) => Number(match[0]));
  const counts = matches.filter((value) => value < 1900 || value > 2100);
  if (counts.length > 0 && Number.isFinite(counts[0])) return counts[0];
  return fallback;
}

function bandColor(band: string | null) {
  if (band === "Hit") return "var(--hit)";
  if (band === "Solid") return "var(--solid)";
  if (band === "Mixed") return "var(--mixed)";
  if (band === "Flop") return "var(--flop)";
  return "#64748b";
}

export function StudioTimeline({
  eras,
  games,
  headcount,
  leaders,
  pins,
}: {
  eras: Era[];
  games: GameBar[];
  headcount: Head[];
  leaders: Lead[];
  pins: Pin[];
}) {
  const points = [
    ...eras.flatMap((era) => [yearValue(era.start_date), yearValue(era.end_date)]),
    ...games.flatMap((game) => [yearValue(game.dev_start), yearValue(game.release_date)]),
    ...headcount.map((row) => headcountWhen(row)),
    ...leaders.flatMap((lead) => lead.segments.flatMap((segment) => [yearValue(segment.from), yearValue(segment.to)])),
    ...pins.map((pin) => yearValue(pin.date)),
  ].filter((value): value is number => value != null && Number.isFinite(value));
  // Nothing dated yet (only games without release dates): fall back to the current year, so the axis is finite.
  if (points.length === 0) points.push(new Date().getUTCFullYear());
  const start = Math.floor(Math.min(...points));
  const end = Math.ceil(Math.max(...points, start + 1));
  const span = Math.max(end - start, 1);
  const left = (value: number) => ((value - start) / span) * 100;
  const ticks: number[] = [];
  const step = span > 24 ? 5 : span > 12 ? 2 : 1;
  for (let year = start; year <= end && ticks.length < 200; year += step) ticks.push(year);
  if (ticks[0] !== start) ticks.unshift(start);
  if (ticks[ticks.length - 1] !== end) ticks.push(end);

  return (
    <div className="overflow-x-auto rounded-md bg-card ring-1 ring-white/10">
      <div className="min-w-[880px] p-4">
        <Lane label="Eras" ticks={ticks} left={left}>
          {eras.map((era) => {
            const from = yearValue(era.start_date);
            if (from == null) return null;
            const to = yearValue(era.end_date) ?? end;
            return (
              <div
                key={era.name}
                className="absolute top-1 flex h-6 items-center overflow-hidden rounded-sm bg-primary/15 px-2 text-[11px] font-medium"
                style={{ left: `${left(from)}%`, width: `${Math.max(left(to) - left(from), 4)}%` }}
                title={era.name}
              >
                <span className="truncate">{era.name}</span>
              </div>
            );
          })}
        </Lane>

        <div className="mt-3 font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">Games</div>
        {games.map((game) => {
          const release = yearValue(game.release_date);
          const dev = yearValue(game.dev_start);
          return (
            <div key={game.slug} className="grid grid-cols-[170px_1fr] items-center gap-2 py-1">
              <Link href={`/games/${game.slug}`} className="truncate text-sm hover:text-[#5ee08a]" title={game.title}>
                {game.title}
              </Link>
              <div className="relative h-6">
                <YearGrid ticks={ticks} left={left} />
                {dev != null && release != null ? (
                  <div
                    className="absolute top-2 h-2 rounded-sm bg-muted-foreground/50"
                    style={{ left: `${left(dev)}%`, width: `${Math.max(left(release) - left(dev), 0.8)}%` }}
                  />
                ) : null}
                {release != null ? (
                  <div
                    className="absolute top-0.5 size-4 rounded-full border-2 border-card"
                    style={{ left: `calc(${left(release)}% - 8px)`, background: bandColor(game.band) }}
                    title={`${game.release_window ?? ""} ${game.band ?? "Not scored"}`}
                  />
                ) : null}
              </div>
            </div>
          );
        })}

        <div className="mt-4 grid grid-cols-[170px_1fr] items-start gap-2">
          <div className="pt-2 font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">Headcount</div>
          <HeadcountChart rows={headcount} xOf={left} ticks={ticks} />
        </div>
        <p className="text-xs text-muted-foreground">
          Points sit on the number the case file named (200+, under 100, about 200). They are not exact census counts.
        </p>

        <div className="mt-3 font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">Leadership</div>
        {leaders.length === 0 ? (
          <p className="py-2 text-sm text-muted-foreground">No dated leadership is stored.</p>
        ) : (
          leaders.map((lead) => (
            <div key={lead.name} className="grid grid-cols-[170px_1fr] items-center gap-2 py-1">
              <div className="truncate text-sm" title={lead.title ? `${lead.name}, ${lead.title}` : lead.name}>
                {lead.name}
                {lead.title ? <span className="ml-1 text-xs text-muted-foreground">{lead.title}</span> : null}
              </div>
              <div className="relative h-5">
                <YearGrid ticks={ticks} left={left} />
                {lead.segments.map((segment) => {
                  const from = yearValue(segment.from);
                  if (from == null) return null;
                  const to = yearValue(segment.to) ?? end;
                  return (
                    <div
                      key={`${segment.from}-${segment.to ?? "open"}`}
                      className={`absolute top-1.5 h-2 rounded-sm ${segment.partial ? "bg-primary/45" : "bg-primary/80"}`}
                      style={{ left: `${left(from)}%`, width: `${Math.max(left(to) - left(from), 1.2)}%` }}
                      title={
                        segment.partial
                          ? `${lead.name}: stored dates only. The case file does not give a full tenure.`
                          : `${lead.name}${lead.title ? `, ${lead.title}` : ""}`
                      }
                    />
                  );
                })}
              </div>
            </div>
          ))
        )}

        <Lane label="Events" ticks={ticks} left={left}>
          {pins.map((pin) => {
            const at = yearValue(pin.date);
            if (at == null) return null;
            return (
              <a
                key={pin.id}
                href={`#e-${pin.id}`}
                className="absolute top-1 h-5 w-0.5 bg-violet-300"
                style={{ left: `${left(at)}%` }}
                title={pin.headline}
              />
            );
          })}
        </Lane>

        <div className="mt-3 grid grid-cols-[170px_1fr] gap-2">
          <div />
          <div className="relative h-7 border-t border-white/40">
            {ticks.map((year) => (
              <span key={year} className="absolute top-0 h-1.5 w-px bg-white/70" style={{ left: `${left(year)}%` }} />
            ))}
            {ticks.map((year) => {
              const at = left(year);
              const place = at > 94 ? "-translate-x-full" : at < 6 ? "" : "-translate-x-1/2";
              return (
                <span
                  key={`${year}-label`}
                  className={`absolute top-2 font-mono text-xs font-medium text-white/85 ${place}`}
                  style={{ left: `${at}%` }}
                >
                  {year}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function HeadcountChart({
  rows,
  xOf,
  ticks,
}: {
  rows: Head[];
  xOf: (at: number) => number;
  ticks: number[];
}) {
  const plotted = rows
    .map((row) => {
      const at = headcountWhen(row);
      const count = namedCount(row.label, row.value);
      if (at == null || count == null) return null;
      return { row, at, count };
    })
    .filter((point): point is { row: Head; at: number; count: number } => point != null)
    .sort((a, b) => a.at - b.at || a.row.label.localeCompare(b.row.label));
  const undated = rows.filter((row) => headcountWhen(row) == null && (row.label || row.value != null));

  if (plotted.length === 0) {
    return undated.length ? (
      <ul className="mt-2 text-sm text-muted-foreground">
        {undated.map((row) => (
          <li key={row.label}>{row.label}</li>
        ))}
      </ul>
    ) : (
      <p className="mt-1 text-sm text-muted-foreground">No dated headcount is stored.</p>
    );
  }

  const counts = plotted.map((point) => point.count);
  const low = Math.min(...counts);
  const high = Math.max(...counts);
  const valuePad = Math.max((high - low) * 0.25, high * 0.08, 1);
  const floor = Math.max(0, low - valuePad);
  const ceiling = high + valuePad;
  const yOf = (count: number) => 90 - ((count - floor) / (ceiling - floor)) * 34;

  const placed: { x: number; lane: number }[] = [];
  const points = plotted.map((point) => {
    const x = xOf(point.at);
    const crowded = placed.some((prior) => Math.abs(prior.x - x) < 16);
    const lane = crowded ? (placed.filter((prior) => Math.abs(prior.x - x) < 16).length % 3) : 0;
    placed.push({ x, lane });
    return { ...point, x, y: yOf(point.count), lane };
  });

  return (
    <div>
      <div className="relative mt-1 h-64" role="img" aria-label="Reported headcount">
        {ticks.map((year) => (
          <span
            key={year}
            className="pointer-events-none absolute top-0 bottom-5 w-px bg-white/10"
            style={{ left: `${xOf(year)}%` }}
          />
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          {points.length >= 2 ? (
            <polyline
              fill="none"
              stroke="var(--primary)"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
              points={points.map((point) => `${point.x},${point.y}`).join(" ")}
            />
          ) : null}
        </svg>
        {points.map((point) => (
          <span
            key={`${point.row.as_of}-${point.row.label}-label`}
            className={`absolute w-44 text-[11px] leading-snug text-white/80 ${
              point.x > 78 ? "-translate-x-full text-right" : point.x < 22 ? "text-left" : "-translate-x-1/2 text-center"
            }`}
            style={{ left: `${point.x}%`, top: `${8 + point.lane * 36}px` }}
          >
            {point.row.label}
          </span>
        ))}
        {points.map((point) => (
          <span
            key={`${point.row.as_of}-${point.row.label}`}
            className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary ring-2 ring-card"
            style={{ left: `${point.x}%`, top: `${point.y}%` }}
          />
        ))}
      </div>
      {undated.length ? (
        <ul className="mt-2 text-sm text-muted-foreground">
          {undated.map((row) => (
            <li key={row.label}>{row.label}. No year is stored, so it is not on the line.</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function YearGrid({ ticks, left }: { ticks: number[]; left: (value: number) => number }) {
  return (
    <>
      {ticks.map((year) => (
        <span
          key={year}
          className="pointer-events-none absolute top-0 bottom-0 w-px bg-white/10"
          style={{ left: `${left(year)}%` }}
        />
      ))}
    </>
  );
}

function Lane({
  label,
  children,
  ticks,
  left,
}: {
  label: string;
  children: ReactNode;
  ticks: number[];
  left: (value: number) => number;
}) {
  return (
    <div className="mt-3 grid grid-cols-[170px_1fr] items-center gap-2">
      <div className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">{label}</div>
      <div className="relative h-8">
        <YearGrid ticks={ticks} left={left} />
        {children}
      </div>
    </div>
  );
}

