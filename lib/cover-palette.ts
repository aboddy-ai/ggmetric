// sharp is a native module and cannot run on Cloudflare Workers. Load it lazily and
// skip it there, so pages fall back to the default palette instead of failing.
async function loadSharp(): Promise<typeof import("sharp").default | null> {
  if (typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers") return null;
  try {
    return (await import("sharp")).default;
  } catch {
    return null;
  }
}

export type CoverPalette = {
  deep: string;
  mid: string;
  bright: string;
};

const cache = new Map<string, CoverPalette | null>();

function hex(r: number, g: number, b: number) {
  const channel = (value: number) =>
    Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, "0");
  return `#${channel(r)}${channel(g)}${channel(b)}`;
}

function hsl(r: number, g: number, b: number) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
    }
    h /= 6;
  }
  return { h, s, l };
}

function fromHsl(h: number, s: number, l: number): [number, number, number] {
  const hue = ((h % 1) + 1) % 1;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const channel = (t: number) => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  return [channel(hue + 1 / 3) * 255, channel(hue) * 255, channel(hue - 1 / 3) * 255];
}

function tune(rgb: [number, number, number], targetS: number, targetL: number) {
  const color = hsl(rgb[0], rgb[1], rgb[2]);
  const saturation = color.s + (targetS - color.s) * 0.72;
  const lightness = color.l + (targetL - color.l) * 0.62;
  return fromHsl(color.h, Math.min(Math.max(saturation, 0.2), 0.82), Math.min(Math.max(lightness, 0.22), 0.62));
}

export async function coverPalette(url: string | null): Promise<CoverPalette | null> {
  if (!url) return null;
  if (cache.has(url)) return cache.get(url) ?? null;
  try {
    const response = await fetch(url);
    if (!response.ok) {
      cache.set(url, null);
      return null;
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    const sharp = await loadSharp();
    if (!sharp) {
      cache.set(url, null);
      return null;
    }
    const { data, info } = await sharp(buffer)
      .resize(32, 48, { fit: "cover" })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const pixels: { h: number; s: number; l: number; rgb: [number, number, number]; weight: number }[] = [];
    for (let i = 0; i < data.length; i += 3) {
      const rgb: [number, number, number] = [data[i] ?? 0, data[i + 1] ?? 0, data[i + 2] ?? 0];
      const color = hsl(rgb[0], rgb[1], rgb[2]);
      if (color.s < 0.18 || color.l < 0.12 || color.l > 0.84) continue;
      const weight = color.s * color.s * (0.35 + color.l);
      pixels.push({ ...color, rgb, weight });
    }
    if (pixels.length < 8 || !info.width) {
      cache.set(url, null);
      return null;
    }

    const binCount = 12;
    const bins = new Map<number, typeof pixels>();
    for (const pixel of pixels) {
      const bin = Math.round(pixel.h * binCount) % binCount;
      const list = bins.get(bin) ?? [];
      list.push(pixel);
      bins.set(bin, list);
    }
    const ranked = [...bins.entries()].sort((a, b) => {
      const score = (list: typeof pixels) => list.reduce((sum, pixel) => sum + pixel.weight, 0);
      return score(b[1]) - score(a[1]);
    });
    const average = (list: typeof pixels): [number, number, number] => {
      const weight = list.reduce((sum, pixel) => sum + pixel.weight, 0) || 1;
      const total = list.reduce(
        (sum, pixel) =>
          [
            sum[0] + pixel.rgb[0] * pixel.weight,
            sum[1] + pixel.rgb[1] * pixel.weight,
            sum[2] + pixel.rgb[2] * pixel.weight,
          ] as [number, number, number],
        [0, 0, 0] as [number, number, number],
      );
      return [total[0] / weight, total[1] / weight, total[2] / weight];
    };
    const primaryBin = ranked[0]?.[0] ?? 0;
    const primary = average(ranked[0]?.[1] ?? pixels);
    const secondaryEntry =
      ranked.find(([bin]) => {
        const distance = Math.min(Math.abs(bin - primaryBin), binCount - Math.abs(bin - primaryBin));
        return distance >= 2;
      }) ?? ranked[1];
    const secondary = average(secondaryEntry?.[1] ?? ranked[0]?.[1] ?? pixels);
    const palette: CoverPalette = {
      deep: hex(...tune(primary, 0.48, 0.26)),
      mid: hex(...tune(primary, 0.58, 0.44)),
      bright: hex(...tune(secondary, 0.5, 0.56)),
    };
    cache.set(url, palette);
    return palette;
  } catch {
    cache.set(url, null);
    return null;
  }
}
