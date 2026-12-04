import { BAND_HEX } from "@/lib/share-score";

type CardFont = { name: string; data: ArrayBuffer; weight: 400 | 700 | 800; style: "normal" };

/** The site's typeface for the card. If the font CDN is slow or down, the card falls back to the default font. */
export async function loadCardFonts(): Promise<CardFont[]> {
  const weights = [400, 700, 800] as const;
  try {
    return await Promise.all(
      weights.map(async (weight) => {
        const response = await fetch(`https://cdn.jsdelivr.net/fontsource/fonts/outfit@latest/latin-${weight}-normal.woff`, {
          signal: AbortSignal.timeout(2500),
        });
        if (!response.ok) throw new Error(`font ${weight}: ${response.status}`);
        return { name: "Outfit", data: await response.arrayBuffer(), weight, style: "normal" as const };
      }),
    );
  } catch {
    return [];
  }
}

export type HomePick = { slug: string; title: string; release: string; flopRisk: number; band: string; cover: string | null };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function releaseLabel(iso: string): string {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  return `Out ${MONTHS[month - 1]} ${day}, ${year}`;
}

const POINTS = [
  ["Called before launch", "A dated Flop Risk call 90 days out, not a review score after"],
  ["Graded in public", "Every call is checked against how the game actually landed"],
  ["Built on studio track records", "Delays, departures, past hits and flops, not hype"],
];

/** The home page share card: what GGMetric does that review sites don't, plus three live calls. */
export function homeShareCard(picks: HomePick[]) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        background: "linear-gradient(135deg, #0b0b0b 0%, #0b0b0b 55%, #0f2414 100%)",
        color: "white",
        fontFamily: "Outfit",
        padding: "48px 56px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              width: 40,
              height: 40,
              borderRadius: 20,
              background: "#107c10",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
              fontWeight: 800,
            }}
          >
            G
          </div>
          <div style={{ display: "flex", marginLeft: 14, fontSize: 28, fontWeight: 800, letterSpacing: 4 }}>GGMETRIC</div>
        </div>
        <div style={{ display: "flex", fontSize: 22, color: "rgba(255,255,255,0.55)" }}>ggmetric.com</div>
      </div>

      <div style={{ display: "flex", flex: 1, marginTop: 34 }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, paddingRight: picks.length ? 40 : 0 }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 56, fontWeight: 800, lineHeight: 1.02, letterSpacing: -1 }}>
            <span>Know If a Game Will Flop</span>
            <span style={{ color: "#5ee08a" }}>Before It Launches</span>
          </div>
          <div style={{ display: "flex", fontSize: 24, marginTop: 16, color: "rgba(255,255,255,0.7)", lineHeight: 1.3 }}>
            Review sites score a game after it ships. We call it months ahead, then grade ourselves.
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 26 }}>
            {POINTS.map(([head, body]) => (
              <div key={head} style={{ display: "flex", alignItems: "flex-start", marginTop: 12 }}>
                <div
                  style={{
                    display: "flex",
                    width: 30,
                    height: 30,
                    borderRadius: 15,
                    background: "rgba(94,224,138,0.16)",
                    color: "#5ee08a",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 18,
                    fontWeight: 800,
                    marginTop: 2,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      width: 8,
                      height: 14,
                      borderRight: "3px solid #5ee08a",
                      borderBottom: "3px solid #5ee08a",
                      transform: "rotate(45deg)",
                      marginTop: -3,
                    }}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", marginLeft: 14 }}>
                  <div style={{ display: "flex", fontSize: 24, fontWeight: 700 }}>{head}</div>
                  <div style={{ display: "flex", fontSize: 19, color: "rgba(255,255,255,0.55)" }}>{body}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {picks.length ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: 400,
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 14,
              padding: "20px 22px",
            }}
          >
            <div style={{ display: "flex", fontSize: 17, letterSpacing: 3, color: "#5ee08a", fontWeight: 700 }}>OUR CALLS RIGHT NOW</div>
            {picks.map((pick) => {
              const color = BAND_HEX[pick.band] ?? "#ffffff";
              return (
                <div key={pick.slug} style={{ display: "flex", alignItems: "center", marginTop: 18 }}>
                  {pick.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={pick.cover} width={70} height={95} style={{ objectFit: "cover", borderRadius: 6 }} alt="" />
                  ) : (
                    <div style={{ display: "flex", width: 70, height: 95, borderRadius: 6, background: "rgba(255,255,255,0.08)" }} />
                  )}
                  <div style={{ display: "flex", flexDirection: "column", flex: 1, marginLeft: 14 }}>
                    <div style={{ display: "flex", fontSize: pick.title.length > 22 ? 19 : 22, fontWeight: 700, lineHeight: 1.1 }}>
                      {pick.title}
                    </div>
                    <div style={{ display: "flex", fontSize: 16, color: "rgba(255,255,255,0.5)", marginTop: 4 }}>
                      {releaseLabel(pick.release)}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", marginLeft: 10 }}>
                    <div style={{ display: "flex", fontSize: 44, fontWeight: 800, lineHeight: 1, color }}>{String(pick.flopRisk)}</div>
                    <div style={{ display: "flex", fontSize: 16, fontWeight: 700, color }}>{pick.band}</div>
                  </div>
                </div>
              );
            })}
            <div style={{ display: "flex", marginTop: "auto", paddingTop: 14, fontSize: 15, color: "rgba(255,255,255,0.45)" }}>
              Flop Risk 0–100 · lower is safer
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
