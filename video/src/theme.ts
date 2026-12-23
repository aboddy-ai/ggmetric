import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Outfit is the site's display font. Bundled from @fontsource/outfit (video/public/fonts), so renders never
// depend on Google Fonts being reachable.
export const fontFamily = "Outfit";
for (const weight of ["500", "700", "800"]) {
  loadFont({ family: fontFamily, url: staticFile(`fonts/outfit-latin-${weight}-normal.woff2`), weight });
}

export const C = {
  bg: "#0c0c0c",
  card: "#151515",
  white: "#f4f4f5",
  dim: "rgba(244,244,245,0.65)",
  green: "#5ee08a",
  brand: "#107c10",
  red: "#ff6b6b",
};

export const BAND: Record<string, string> = {
  Hit: "#3bd671",
  Solid: "#b6e34a",
  Mixed: "#f5c451",
  Flop: "#ff5a5a",
};

export type Art = { cover: string; hero: string } | null;
