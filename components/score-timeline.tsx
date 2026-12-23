import { AppearAfterDraw, DrawPath } from "@/components/motion/draw-path";
import { formatLongUtc, formatPrecision } from "@/lib/format";
import {
  layoutScoreTimeline,
  type ScoreTimeline as ScoreTimelineModel,
} from "@/lib/score-timeline";

const TYPE_LABEL: Record<string, string> = {
  departure: "Departure",
  delay: "Delay",
  layoffs: "Layoffs",
  acquisition: "Acquisition",
  reveal: "Reveal",
  launch: "Launch",
  review: "Review",
  patch: "Patch",
  controversy: "Controversy",
  breakout: "Breakout",
  founding: "Founding",
  restart: "Restart",
  shutdown: "Shutdown",
  cancellation: "Cancelled",
  revival: "Revived",
  note: "Note",
  policy: "Policy",
  preorders: "Pre-Orders",
  dei_flag: "DEI Flag",
};

const BAND_COLOR: Record<string, string> = {
  Hit: "var(--hit)",
  Solid: "var(--solid)",
  Mixed: "var(--mixed)",
  Flop: "var(--flop)",
};

function typeLabel(type: string) {
  return TYPE_LABEL[type] ?? type;
}

function moveText(delta: number | null) {
  if (delta == null) return "First score";
  if (delta === 0) return "No change";
  const points = Math.abs(delta) === 1 ? "point" : "points";
  return delta > 0
    ? `Up ${delta} ${points}`
    : `Down ${Math.abs(delta)} ${points}`;
}

/** First sentence of a change note, for the list. */
function brief(note: string | null) {
  if (!note) return null;
  const first = note.split(/(?<=[.!?])\s/)[0];
  return first.length > 180 ? `${first.slice(0, 177)}…` : first;
}

export function ScoreTimeline({ model }: { model: ScoreTimelineModel }) {
  if (model.marks.length === 0) {
    return (
      <section aria-labelledby="score-timeline-heading">
        <h2
          id="score-timeline-heading"
          className="text-2xl font-extrabold tracking-tight"
        >
          Score Timeline
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Not scored yet. The timeline starts the day we first score it.
        </p>
      </section>
    );
  }
  const layout = layoutScoreTimeline(model);
  const { plot } = layout;
  const moves = model.marks.filter(
    (mark) => mark.delta != null && mark.delta !== 0,
  ).length;
  const recheck = model.storedCount - model.marks.length;

  // One list, newest first: score changes and the news around them.
  type Row =
    | { kind: "score"; date: string; mark: (typeof model.marks)[number] }
    | { kind: "news"; date: string; pin: (typeof model.pins)[number] };
  const rows: Row[] = [
    ...model.marks.map((mark) => ({
      kind: "score" as const,
      date: mark.date,
      mark,
    })),
    ...model.pins.map((pin) => ({
      kind: "news" as const,
      date: pin.date,
      pin,
    })),
  ].sort(
    (a, b) => b.date.localeCompare(a.date) || (a.kind === "score" ? -1 : 1),
  );

  return (
    <section aria-labelledby="score-timeline-heading">
      <h2
        id="score-timeline-heading"
        className="text-2xl font-extrabold tracking-tight"
      >
        Score Timeline
      </h2>
      <p className="mt-1 mb-3 max-w-3xl text-sm text-muted-foreground">
        From the first score on {formatLongUtc(model.scoringBegan!)} to today
        {model.devStart
          ? `; in development since ${model.devStart.slice(0, 4)}`
          : ""}
        .{" "}
        {moves === 0
          ? "The score hasn't moved yet."
          : `It has moved ${moves} ${moves === 1 ? "time" : "times"}.`}{" "}
        Lower is safer. Tap a point for the reasons, or a gold pin for the
        story.
      </p>
      <div className="overflow-x-auto rounded-md bg-card ring-1 ring-white/10">
        <svg
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          className="h-auto w-full min-w-[560px]"
          role="img"
          aria-labelledby="score-timeline-heading score-timeline-note"
        >
          {layout.bands.map((band) => (
            <g key={band.label}>
              <rect
                x={plot.left}
                y={band.y}
                width={plot.right - plot.left}
                height={band.height}
                fill={band.fill}
              />
              <text
                x={plot.right + 8}
                y={band.y + band.height / 2 + 4}
                fill="rgba(255,255,255,0.5)"
                fontSize="11"
              >
                {band.label}
              </text>
            </g>
          ))}
          {layout.future ? (
            <rect
              x={layout.future.x}
              y={plot.top}
              width={layout.future.width}
              height={plot.bottom - plot.top}
              fill="rgba(0,0,0,0.35)"
            />
          ) : null}
          {layout.yTicks.map((tick) => (
            <g key={tick.label}>
              <line
                x1={plot.left}
                x2={plot.right}
                y1={tick.y}
                y2={tick.y}
                stroke="rgba(255,255,255,0.06)"
              />
              <text
                x={plot.left - 8}
                y={tick.y + 4}
                textAnchor="end"
                fill="rgba(255,255,255,0.45)"
                fontSize="10"
              >
                {tick.label}
              </text>
            </g>
          ))}
          <line
            x1={plot.left}
            x2={plot.right}
            y1={plot.bottom}
            y2={plot.bottom}
            stroke="rgba(255,255,255,0.3)"
          />
          {layout.xTicks.map((tick) => (
            <g key={`${tick.label}-${tick.x}`}>
              <line
                x1={tick.x}
                x2={tick.x}
                y1={plot.bottom}
                y2={plot.bottom + 4}
                stroke="rgba(255,255,255,0.3)"
              />
              <text
                x={tick.x}
                y={plot.bottom + 17}
                textAnchor="middle"
                fill="rgba(255,255,255,0.5)"
                fontSize="11"
              >
                {tick.label}
              </text>
            </g>
          ))}
          {layout.markers.map((marker) => (
            <g key={marker.label}>
              <line
                x1={marker.x}
                x2={marker.x}
                y1={plot.top}
                y2={plot.bottom + 6}
                stroke={
                  marker.strong
                    ? "rgba(244,244,245,0.55)"
                    : "rgba(94,224,138,0.6)"
                }
                strokeDasharray="3 4"
              />
              <text
                x={marker.x}
                y={plot.top - 18}
                textAnchor="middle"
                fill={marker.strong ? "#f4f4f5" : "#5ee08a"}
                fontSize="11"
                fontWeight="700"
              >
                {marker.label}
              </text>
              <text
                x={marker.x}
                y={plot.top - 6}
                textAnchor="middle"
                fill="rgba(255,255,255,0.55)"
                fontSize="10"
              >
                {marker.sub}
              </text>
            </g>
          ))}
          {layout.confidence ? (
            <g>
              <title>{`Likely range: ${layout.confidence.label}`}</title>
              <rect
                x={layout.confidence.x - 3}
                y={layout.confidence.yHigh}
                width="6"
                height={Math.max(
                  layout.confidence.yLow - layout.confidence.yHigh,
                  2,
                )}
                rx="3"
                fill="rgba(244,244,245,0.18)"
              />
            </g>
          ) : null}
          <DrawPath
            d={layout.path}
            fill="none"
            stroke="#f4f4f5"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {layout.pins.map((pin) => (
            <a
              key={pin.id}
              href={pin.href}
              aria-label={`${pin.number}. ${typeLabel(pin.type)}: ${pin.headline}`}
            >
              <title>{`${formatPrecision(pin.date, pin.precision)} · ${typeLabel(pin.type)} · ${pin.headline}`}</title>
              <line
                x1={pin.x}
                x2={pin.x}
                y1={pin.y + 8}
                y2={pin.lineY - 6}
                stroke="rgba(245,196,81,0.55)"
                strokeDasharray="2 3"
              />
              <circle cx={pin.x} cy={pin.y} r="8" fill="#f5c451" />
              <text
                x={pin.x}
                y={pin.y + 3.5}
                textAnchor="middle"
                fontSize="10"
                fontWeight="800"
                fill="#141414"
              >
                {pin.number}
              </text>
            </a>
          ))}
          {layout.points.map((point) => {
            const body = point.official ? (
              <polygon
                points={`${point.x},${point.y - 8} ${point.x + 8},${point.y} ${point.x},${point.y + 8} ${point.x - 8},${point.y}`}
                fill="#107c10"
                stroke="#f4f4f5"
                strokeWidth="1.5"
              />
            ) : (
              <circle
                cx={point.x}
                cy={point.y}
                r={point.latest ? 6 : 5}
                fill={BAND_COLOR[point.band ?? ""] ?? "#f4f4f5"}
                stroke="#141414"
                strokeWidth="1.5"
              />
            );
            const title = `${formatLongUtc(point.date)} · Flop Risk ${point.flopRisk}${point.band ? ` (${point.band})` : ""} · ${moveText(point.delta)}${point.official ? " · Our call" : ""}`;
            const node = point.href ? (
              <a key={point.id} href={point.href} aria-label={title}>
                <title>{title}</title>
                <circle cx={point.x} cy={point.y} r="12" fill="transparent" />
                {body}
              </a>
            ) : (
              <g key={point.id}>
                <title>{title}</title>
                {body}
              </g>
            );
            // The latest point appears once the line has drawn in.
            return point.latest ? <AppearAfterDraw key={point.id}>{node}</AppearAfterDraw> : node;
          })}
          {layout.labels.map((label) => (
            <text
              key={`${label.text}-${label.x}-${label.y}`}
              x={label.x}
              y={label.y}
              textAnchor={label.anchor}
              fill={label.fill}
              fontSize={label.size}
              fontWeight="800"
              paintOrder="stroke"
              stroke="#161616"
              strokeWidth="3"
            >
              {label.text}
            </text>
          ))}
        </svg>
      </div>
      <p
        id="score-timeline-note"
        className="mt-2 max-w-3xl text-xs text-muted-foreground"
      >
        Dots are changes to the score, colored by band.
        {model.call ? " The green diamond is our call." : ""}{" "}
        {model.confidence
          ? `The bar at today is the likely range (${model.confidence.label}). `
          : ""}
        {recheck > 0
          ? `${recheck} scheduled ${recheck === 1 ? "re-check" : "re-checks"} that changed nothing ${recheck === 1 ? "isn't" : "aren't"} drawn. `
          : ""}
        {model.releaseDate &&
        !layout.markers.some((marker) => marker.label === "Launch") &&
        model.releaseDate > model.today
          ? `Launch is ${formatLongUtc(model.releaseDate)}, off the right edge.`
          : ""}
      </p>

      <details className="group mt-4">
        <summary className="cursor-pointer list-none text-sm font-semibold text-[#5ee08a] hover:underline">
          <span className="group-open:hidden">
            Show every change ({rows.length})
          </span>
          <span className="hidden group-open:inline">Hide changes</span>
        </summary>
        <ol className="mt-2 flex flex-col divide-y divide-white/10 rounded-md bg-card ring-1 ring-white/10">
          {rows.map((row) =>
            row.kind === "score" ? (
              <li
                key={`s-${row.mark.id}`}
                className="flex gap-3 px-4 py-3 text-sm"
              >
                <span className="w-24 shrink-0 text-xs text-white/50">
                  {formatPrecision(row.date, "day")}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className="font-bold"
                    style={{
                      color: BAND_COLOR[row.mark.band ?? ""] ?? "white",
                    }}
                  >
                    {row.mark.flopRisk} {row.mark.band}
                  </span>
                  <span
                    className={`ml-2 text-xs font-semibold ${
                      row.mark.delta == null || row.mark.delta === 0
                        ? "text-white/50"
                        : row.mark.delta > 0
                          ? "text-[#ff8a8a]"
                          : "text-[#5ee08a]"
                    }`}
                  >
                    {moveText(row.mark.delta)}
                  </span>
                  {row.mark.official ? (
                    <span className="ml-2 text-xs font-semibold text-[#5ee08a]">
                      Our call
                    </span>
                  ) : null}
                  {brief(row.mark.note) ? (
                    <span className="mt-0.5 block text-xs text-white/60">
                      {brief(row.mark.note)}
                    </span>
                  ) : null}
                </span>
                {row.mark.href ? (
                  <a
                    href={row.mark.href}
                    className="shrink-0 text-xs font-semibold text-[#5ee08a] hover:underline"
                  >
                    Why →
                  </a>
                ) : null}
              </li>
            ) : (
              <li
                key={`n-${row.pin.id}`}
                className="flex gap-3 px-4 py-3 text-sm"
              >
                <span className="w-24 shrink-0 text-xs text-white/50">
                  {formatPrecision(row.date, row.pin.precision)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="mr-2 inline-grid size-5 place-items-center rounded-full bg-[#f5c451] text-[10px] font-extrabold text-black">
                    {row.pin.number}
                  </span>
                  <span className="text-xs font-semibold text-[#f5c451]">
                    {typeLabel(row.pin.type)}
                  </span>
                  <span className="mt-0.5 block text-white/80">
                    {row.pin.headline}
                  </span>
                </span>
                <a
                  href={row.pin.href}
                  className="shrink-0 text-xs font-semibold text-[#5ee08a] hover:underline"
                >
                  Story →
                </a>
              </li>
            ),
          )}
        </ol>
      </details>
      {model.earlier.length > 0 ? (
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer text-white/60 hover:text-white">
            {model.earlier.length} earlier{" "}
            {model.earlier.length === 1 ? "event" : "events"} from before we
            started scoring
          </summary>
          <ul className="mt-2 flex flex-col gap-1 text-white/70">
            {[...model.earlier].reverse().map((event) => (
              <li key={event.id}>
                <span className="text-white/45">
                  {formatPrecision(event.date, event.precision)}
                </span>
                {" · "}
                {typeLabel(event.type)}
                {" · "}
                <a
                  href={event.href}
                  className="hover:text-[#5ee08a] hover:underline"
                >
                  {event.headline}
                </a>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}
