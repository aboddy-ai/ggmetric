import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { gradeRevealFrame } from "../../components/motion/grade-reveal-timing";
import { Backdrop, Brand, Cover, Kicker, Stamp, useEnter } from "./parts";
import { BAND, C, fontFamily, type Art } from "./theme";

export type GradeDayProps = {
  title: string;
  studio: string;
  flopRisk: number;
  calledBand: string;
  outcome: string;
  finalScore: number;
  art: Art;
};

const ORDER = ["Hit", "Solid", "Mixed", "Flop"];
export const GRADE_DAY_FRAMES = 210;
const REVEAL_AT = 45;

function verdict(called: string, outcome: string): string {
  const off = ORDER.indexOf(outcome) - ORDER.indexOf(called);
  if (off === 0) return "We called it.";
  if (off < 0) return `It beat our call by ${-off} band${off === -1 ? "" : "s"}.`;
  return `We missed by ${off} band${off === 1 ? "" : "s"}.`;
}

export function GradeDay(props: GradeDayProps) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const s = width / 1080;
  const vertical = height > width;
  const reveal = gradeRevealFrame(Math.max(0, (frame - REVEAL_AT) / fps), props.finalScore);
  const head = useEnter(0);
  const call = useEnter(18);
  const result = useEnter(REVEAL_AT - 6);
  const end = useEnter(REVEAL_AT + 55);

  const text = (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 * s, alignItems: vertical ? "center" : "flex-start", textAlign: vertical ? "center" : "left" }}>
      <div style={head}>
        <Kicker>Grade Day</Kicker>
        <div style={{ fontFamily, fontWeight: 800, color: C.white, fontSize: (vertical ? 100 : 56) * s, lineHeight: 1.05, marginTop: 10 * s }}>
          {props.title}
        </div>
        <div style={{ fontFamily, fontWeight: 500, color: C.dim, fontSize: (vertical ? 40 : 28) * s, marginTop: 8 * s }}>{props.studio}</div>
      </div>
      <div style={{ ...call, fontFamily, fontWeight: 700, color: C.white, fontSize: (vertical ? 46 : 30) * s }}>
        Our call before launch:{" "}
        <span style={{ color: BAND[props.calledBand] ?? C.white }}>{props.calledBand}</span> · Flop Risk {props.flopRisk}
      </div>
      <div style={{ ...result, display: "flex", alignItems: "center", gap: (vertical ? 40 : 28) * s, marginTop: 10 * s }}>
        <div>
          <div style={{ fontFamily, fontWeight: 800, color: C.white, fontSize: (vertical ? 200 : 120) * s, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
            {reveal.score.toFixed(1)}
          </div>
          <div style={{ fontFamily, fontWeight: 700, color: C.dim, fontSize: (vertical ? 30 : 22) * s, letterSpacing: 4 * s, textTransform: "uppercase" }}>
            Final Flop Score
          </div>
        </div>
        <Stamp
          band={props.outcome}
          size={(vertical ? 88 : 54) * s}
          style={{ opacity: reveal.stampOpacity, transform: `rotate(${reveal.stampRotate}deg) scale(${reveal.stampScale})` }}
        />
      </div>
      <div style={{ ...end, fontFamily, fontWeight: 800, color: C.green, fontSize: (vertical ? 60 : 40) * s }}>{verdict(props.calledBand, props.outcome)}</div>
    </div>
  );

  return (
    <AbsoluteFill style={{ fontFamily }}>
      <Backdrop art={props.art} />
      {vertical ? (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 130 * s, gap: 56 * s }}>
          <div style={head}>
            <Cover art={props.art} width={600 * s} />
          </div>
          <div style={{ padding: `0 ${70 * s}px` }}>{text}</div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", padding: `0 ${70 * s}px 90px`, gap: 56 * s }}>
          <div style={head}>
            <Cover art={props.art} width={320 * s} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>{text}</div>
        </AbsoluteFill>
      )}
      <Brand />
    </AbsoluteFill>
  );
}
