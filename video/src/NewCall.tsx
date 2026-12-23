import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop, Brand, Cover, Kicker, Stamp, useEnter } from "./parts";
import { C, fontFamily, type Art } from "./theme";

export type NewCallProps = {
  title: string;
  studio: string;
  flopRisk: number;
  band: string;
  releaseLabel: string;
  art: Art;
};

export const NEW_CALL_FRAMES = 180;

/** A new Flop Risk call: the number counts up from 0 (risk building), then the band stamp lands. */
export function NewCall(props: NewCallProps) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = width / 1080;
  const vertical = height > width;
  const count = interpolate(frame, [30, 60], [0, props.flopRisk], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - (1 - x) ** 3 });
  const slam = interpolate(frame, [62, 72], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - (1 - x) ** 3 });
  const head = useEnter(0);
  const risk = useEnter(24);
  const tail = useEnter(80);

  const text = (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 * s, alignItems: vertical ? "center" : "flex-start", textAlign: vertical ? "center" : "left" }}>
      <div style={head}>
        <Kicker>Our Call</Kicker>
        <div style={{ fontFamily, fontWeight: 800, color: C.white, fontSize: (vertical ? 100 : 56) * s, lineHeight: 1.05, marginTop: 10 * s }}>{props.title}</div>
        <div style={{ fontFamily, fontWeight: 500, color: C.dim, fontSize: (vertical ? 40 : 28) * s, marginTop: 8 * s }}>
          {props.studio} · Out {props.releaseLabel}
        </div>
      </div>
      <div style={{ ...risk, display: "flex", alignItems: "center", gap: (vertical ? 40 : 28) * s }}>
        <div>
          <div style={{ fontFamily, fontWeight: 800, color: C.white, fontSize: (vertical ? 200 : 120) * s, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{Math.round(count)}</div>
          <div style={{ fontFamily, fontWeight: 700, color: C.dim, fontSize: (vertical ? 30 : 22) * s, letterSpacing: 4 * s, textTransform: "uppercase" }}>Flop Risk</div>
        </div>
        <Stamp band={props.band} size={(vertical ? 88 : 54) * s} style={{ opacity: slam, transform: `rotate(${-14 + 8 * slam}deg) scale(${2 - slam})` }} />
      </div>
      <div style={{ ...tail, fontFamily, fontWeight: 700, color: C.green, fontSize: (vertical ? 44 : 30) * s }}>Lower is safer. We get graded 90 days after launch.</div>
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
