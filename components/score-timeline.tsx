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
  founding: "Founding",
  restart: "Restart",
  shutdown: "Shutdown",
  cancellation: "Cancelled",
  revival: "Revived",
  note: "Note",
  policy: "Policy",
};

function typeLabel(type: string) {
  return TYPE_LABEL[type] ?? type;
}

function deltaText(delta: number | null) {
  if (delta == null || delta === 0) return "unchanged from the previous stored score";
  const points = Math.abs(delta) === 1 ? "point" : "points";
  return delta > 0 ? `up ${delta} ${points}` : `down ${Math.abs(delta)} ${points}`;
}

export function ScoreTimeline({ model }: { model: ScoreTimelineModel }) {
  const layout = layoutScoreTimeline(model);
  const { plot } = layout;
  const axis = model.startReason === "development"
    ? `the stored development start in ${model.start.slice(0, 4)}`
    : model.startReason === "event"
      ? "the earliest confirmed event"
      : model.startReason === "score"
        ? "the first stored score"
        : "today";
  const began = model.scoringBegan
    ? `Scoring began ${formatLongUtc(model.scoringBegan)}.`
    : "No Flop Risk is stored yet.";
  const launch = model.releaseDate
    ? ` The launch date, ${formatLongUtc(model.releaseDate)}, is on the axis.`
    : ` The axis ends ${formatLongUtc(model.end)}.`;

  return (
    <section aria-labelledby="score-timeline-heading">
      <h2 id="score-timeline-heading" className="text-2xl font-extrabold tracking-tight">
        Score timeline
      </h2>
      <p className="mt-1 mb-3 max-w-3xl text-sm text-muted-foreground">
        {began} The axis starts at {axis}.{launch} Pins sit on the score line once scoring has begun, and on the
        event track before that. {model.call ? "Our call is the green diamond." : "Our call isn't made yet; it's locked in 90 days before launch."} The
        line uses stored scores only.
      </p>
      <div className="rounded-md bg-card ring-1 ring-white/10">
        <svg
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          className="h-auto w-full"
          role="img"
          aria-labelledby="score-timeline-heading score-timeline-note"
        >
          {layout.bands.map((band) => (
            <g key={band.label}>
              <rect x={plot.left} y={band.y} width={plot.right - plot.left} height={band.height} fill={band.fill} />
              <text
                x={plot.right - 8}
                y={band.y + band.height / 2 + 4}
                textAnchor="end"
                fill="rgba(255,255,255,0.55)"
                fontSize="11"
              >
                {band.label}
              </text>
            </g>
          ))}
          {layout.confidence ? (
            <g>
              <title>{layout.confidence.label}</title>
              <line
                x1={layout.confidence.x}
                x2={layout.confidence.x}
                y1={layout.confidence.yHigh}
                y2={layout.confidence.yLow}
                stroke="rgba(244,244,245,0.9)"
                strokeWidth="2"
              />
              <line
                x1={layout.confidence.x - 7}
                x2={layout.confidence.x + 7}
                y1={layout.confidence.yHigh}
                y2={layout.confidence.yHigh}
                stroke="rgba(244,244,245,0.9)"
                strokeWidth="2"
              />
              <line
                x1={layout.confidence.x - 7}
                x2={layout.confidence.x + 7}
                y1={layout.confidence.yLow}
                y2={layout.confidence.yLow}
                stroke="rgba(244,244,245,0.9)"
                strokeWidth="2"
              />
            </g>
          ) : null}
          {layout.yTicks.map((tick) => (
            <g key={tick.label}>
              <line
                x1={plot.left}
                x2={plot.right}
                y1={tick.y}
                y2={tick.y}
                stroke="rgba(255,255,255,0.08)"
              />
              <text x={plot.left - 10} y={tick.y + 4} textAnchor="end" fill="rgba(255,255,255,0.55)" fontSize="11">
                {tick.label}
              </text>
            </g>
          ))}
          <line x1={plot.left} x2={plot.right} y1={plot.bottom} y2={plot.bottom} stroke="rgba(255,255,255,0.35)" />
          {layout.eventTrack ? (
            <line
              x1={layout.eventTrack.x1}
              x2={layout.eventTrack.x2}
              y1={layout.eventTrack.y}
              y2={layout.eventTrack.y}
              stroke="rgba(245,196,81,0.45)"
              strokeDasharray="4 4"
            />
          ) : null}
          {layout.scoringBegan ? (
            <g>
              <line
                x1={layout.scoringBegan.x}
                x2={layout.scoringBegan.x}
                y1={plot.top}
                y2={plot.bottom}
                stroke="rgba(244,244,245,0.35)"
                strokeDasharray="3 4"
              />
              <text
                x={layout.scoringBegan.x > layout.width - 220 ? layout.scoringBegan.x - 6 : layout.scoringBegan.x + 6}
                y={plot.top + 14}
                textAnchor={layout.scoringBegan.x > layout.width - 220 ? "end" : "start"}
                fill="rgba(244,244,245,0.85)"
                fontSize="11"
              >
                {layout.scoringBegan.label}
              </text>
            </g>
          ) : null}
          {layout.xTicks.map((tick) => (
            <text
              key={`${tick.label}-${tick.x}`}
              x={tick.x}
              y={plot.bottom + 20}
              textAnchor={tick.x > layout.width - 80 ? "end" : tick.x < plot.left + 36 ? "start" : "middle"}
              fill="rgba(255,255,255,0.55)"
              fontSize="11"
            >
              {tick.label}
            </text>
          ))}
          {layout.launch ? (
            <g>
              <line
                x1={layout.launch.x}
                x2={layout.launch.x}
                y1={plot.bottom}
                y2={plot.bottom + 8}
                stroke="rgba(244,244,245,0.7)"
              />
              <text
                x={layout.launch.x}
                y={plot.bottom + 22}
                textAnchor={layout.launch.x > layout.width - 90 ? "end" : "middle"}
                fill="#f4f4f5"
                fontSize="11"
                fontWeight="700"
              >
                Launch
              </text>
              <text
                x={layout.launch.x}
                y={plot.bottom + 36}
                textAnchor={layout.launch.x > layout.width - 90 ? "end" : "middle"}
                fill="rgba(255,255,255,0.7)"
                fontSize="11"
              >
                {layout.launch.label}
              </text>
            </g>
          ) : null}
          {layout.pins.map((pin) => (
            <g key={`${pin.date}-${pin.headline}`}>
              <title>{`${formatPrecision(pin.date, pin.precision)} · ${typeLabel(pin.type)} · ${pin.headline}`}</title>
              {pin.onScore ? (
                <line
                  x1={pin.x}
                  x2={pin.x}
                  y1={pin.y}
                  y2={pin.y + 8}
                  stroke="rgba(245,196,81,0.9)"
                />
              ) : null}
              <circle cx={pin.x} cy={pin.y} r="3.5" fill="#f5c451" />
            </g>
          ))}
          {layout.points.length > 1 ? (
            <polyline
              fill="none"
              stroke="#f4f4f5"
              strokeWidth="2.5"
              points={layout.points.map((point) => `${point.x},${point.y}`).join(" ")}
            />
          ) : null}
          {layout.points.filter((point) => point.showMark).map((point) => (
            <g key={`${point.date}-${point.flopRisk}-${point.kind}`}>
              <title>
                {`${formatLongUtc(point.date)} · ${point.kind ?? "score"} · Flop Risk ${point.flopRisk}${point.band ? ` · ${point.band}` : ""} · ${deltaText(point.delta)}${point.official ? " · Our call" : ""}`}
              </title>
              {point.official ? (
                <polygon
                  points={`${point.x},${point.y - 8} ${point.x + 8},${point.y} ${point.x},${point.y + 8} ${point.x - 8},${point.y}`}
                  fill="#107c10"
                  stroke="#f4f4f5"
                  strokeWidth="1.5"
                />
              ) : (
                <circle cx={point.x} cy={point.y} r="5" fill="#f4f4f5" />
              )}
            </g>
          ))}
          {layout.labels.map((label) => (
            <text
              key={`${label.text}-${label.x}-${label.y}`}
              x={label.x}
              y={label.y}
              textAnchor={label.anchor}
              fill={label.fill}
              fontSize="12"
              fontWeight="700"
            >
              {label.text}
            </text>
          ))}
        </svg>
      </div>
      <p id="score-timeline-note" className="mt-2 max-w-3xl text-sm text-muted-foreground">
        {model.marks.length === 0
          ? "No Flop Risk is stored, so there is no line."
          : model.call
            ? `Launch-day call: ${model.call.flopRisk}${model.call.band ? ` ${model.call.band}` : ""} on ${formatLongUtc(model.call.date)}. ${latestSentence(model)}`
            : latestSentence(model)}
        {model.confidence ? ` Confidence band: ${model.confidence.label}.` : ""}
        {" "}Shaded bands are Hit, Solid, Mixed, and Flop.
      </p>
      {model.pins.length > 0 ? (
        <ul className="mt-2 flex flex-col gap-1 text-sm text-white/75">
          {model.pins.map((pin) => (
            <li key={pin.id}>
              <span className="text-white/45">{formatPrecision(pin.date, pin.precision)}</span>
              {" · "}
              {typeLabel(pin.type)}
              {" · "}
              {pin.headline}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">No confirmed events are dated on or before today.</p>
      )}
    </section>
  );
}

function latestSentence(model: ScoreTimelineModel) {
  const last = [...model.marks].reverse()[0];
  if (!last) return "";
  const held = model.line.some((point) => point.hold);
  return `Latest stored Flop Risk: ${last.flopRisk}${last.band ? ` ${last.band}` : ""} on ${formatLongUtc(last.date)}.${held ? " That number is held through today." : ""}`;
}
