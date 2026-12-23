import { AbsoluteFill, Img, useVideoConfig } from "remotion";
import { Backdrop, Brand, Kicker, useEnter } from "./parts";
import { BAND, C, fontFamily, type Art } from "./theme";

export type Mover = { title: string; studio: string; flopRisk: number; delta: number; band: string; art: Art };
export type MoversProps = { weekLabel: string; risers: Mover[]; fallers: Mover[] };

export const MOVERS_FRAMES = 240;

function Row({ m, start }: { m: Mover; start: number }) {
  const { width, height } = useVideoConfig();
  // Vertical clips have room for bigger rows.
  const s = (width / 1080) * (height > width ? 1.35 : 1);
  const enter = useEnter(start);
  const up = m.delta > 0;
  return (
    <div style={{ ...enter, display: "flex", alignItems: "center", gap: 26 * s, background: "rgba(21,21,21,0.85)", borderRadius: 10 * s, padding: 16 * s }}>
      {m.art ? (
        <Img src={m.art.cover} style={{ width: 84 * s, height: 112 * s, objectFit: "cover", borderRadius: 6 * s }} />
      ) : (
        <div style={{ width: 84 * s, height: 112 * s, background: C.card, borderRadius: 6 * s }} />
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily, fontWeight: 800, color: C.white, fontSize: 40 * s, lineHeight: 1.1, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{m.title}</div>
        <div style={{ fontFamily, fontWeight: 500, color: C.dim, fontSize: 26 * s }}>
          Flop Risk {m.flopRisk} · <span style={{ color: BAND[m.band] ?? C.white }}>{m.band}</span>
        </div>
      </div>
      <div style={{ fontFamily, fontWeight: 800, fontSize: 52 * s, color: up ? C.red : C.green, fontVariantNumeric: "tabular-nums" }}>
        {up ? "▲" : "▼"} {Math.abs(m.delta)}
      </div>
    </div>
  );
}

/** The week's biggest Flop Risk moves. Risers got riskier (red), fallers got safer (green). */
export function Movers(props: MoversProps) {
  const { width, height } = useVideoConfig();
  const s = width / 1080;
  const vertical = height > width;
  const head = useEnter(0);
  const lead = props.risers[0]?.art ?? props.fallers[0]?.art ?? null;
  const risers = props.risers.slice(0, vertical ? 3 : 2);
  const fallers = props.fallers.slice(0, vertical ? 3 : 2);
  let at = 20;
  const section = (label: string, color: string, rows: Mover[]) =>
    rows.length ? (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 * s }}>
        <div style={useEnter((at += 0))}>
          <Kicker color={color}>{label}</Kicker>
        </div>
        {rows.map((m) => (
          <Row key={m.title} m={m} start={(at += 14)} />
        ))}
      </div>
    ) : null;
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <Backdrop art={lead} />
      <AbsoluteFill style={{ padding: `${(vertical ? 120 : 70) * s}px ${64 * s}px ${(vertical ? 220 : 70) * s}px`, gap: (vertical ? 56 : 36) * s, justifyContent: vertical ? "center" : "flex-start" }}>
        <div style={head}>
          <Kicker>Flop Risk This Week</Kicker>
          <div style={{ fontFamily, fontWeight: 800, color: C.white, fontSize: (vertical ? 110 : 60) * s, lineHeight: 1.05, marginTop: 8 * s }}>Biggest Moves</div>
          <div style={{ fontFamily, fontWeight: 500, color: C.dim, fontSize: (vertical ? 40 : 30) * s, marginTop: 6 * s }}>{props.weekLabel}</div>
        </div>
        {section("Riskier", C.red, risers)}
        {section("Safer", C.green, fallers)}
      </AbsoluteFill>
      <Brand />
    </AbsoluteFill>
  );
}
