import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BAND, C, fontFamily, type Art } from "./theme";

/** Blurred key art behind everything, like the site's game page hero. Static, so it never distracts. */
export function Backdrop({ art }: { art: Art }) {
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      {art ? (
        <Img
          src={art.hero || art.cover}
          style={{
            position: "absolute",
            inset: -80,
            width: "calc(100% + 160px)",
            height: "calc(100% + 160px)",
            objectFit: "cover",
            filter: "blur(28px) saturate(1.4)",
            opacity: 0.55,
          }}
        />
      ) : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(12,12,12,0.55) 0%, rgba(12,12,12,0.92) 70%)" }} />
    </AbsoluteFill>
  );
}

/** GGMetric wordmark + site, bottom of every clip. */
export function Brand() {
  const { width } = useVideoConfig();
  const s = width / 1080;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 56 * s,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 18 * s,
        fontFamily,
      }}
    >
      <div style={{ width: 14 * s, height: 44 * s, background: C.brand, borderRadius: 3 * s }} />
      <span style={{ color: C.white, fontWeight: 800, fontSize: 40 * s, letterSpacing: 2 * s }}>GGMETRIC</span>
      <span style={{ color: C.dim, fontWeight: 500, fontSize: 30 * s }}>ggmetric.com</span>
    </div>
  );
}

export function Kicker({ children, color = C.green }: { children: ReactNode; color?: string }) {
  const { width } = useVideoConfig();
  const s = width / 1080;
  return (
    <div
      style={{
        fontFamily,
        fontWeight: 800,
        fontSize: 34 * s,
        letterSpacing: 6 * s,
        textTransform: "uppercase",
        color,
      }}
    >
      {children}
    </div>
  );
}

/** Fade and rise in from `start` (frames), over 12 frames. Transform and opacity only. */
export function useEnter(start: number) {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [start, start + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { opacity: t, transform: `translateY(${(1 - t) * 30}px)` } satisfies CSSProperties;
}

export function Cover({ art, width }: { art: Art; width: number }) {
  return art ? (
    <Img
      src={art.cover}
      style={{
        width,
        height: (width * 4) / 3,
        objectFit: "cover",
        borderRadius: 8,
        boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
      }}
    />
  ) : (
    <div style={{ width, height: (width * 4) / 3, borderRadius: 8, background: C.card }} />
  );
}

export function Stamp({ band, size, style }: { band: string; size: number; style?: CSSProperties }) {
  const color = BAND[band] ?? C.white;
  return (
    <div
      style={{
        fontFamily: "Arial Black, Impact, sans-serif",
        fontWeight: 900,
        fontSize: size,
        letterSpacing: size * 0.08,
        textTransform: "uppercase",
        color,
        border: `${Math.max(4, size * 0.12)}px solid ${color}`,
        borderRadius: 6,
        padding: `${size * 0.1}px ${size * 0.3}px`,
        background: "rgba(0,0,0,0.55)",
        ...style,
      }}
    >
      {band}
    </div>
  );
}
