/**
 * One name per platform. Stores, IGDB and catalogs spell them a dozen ways ("XSX", "Series X|S", "Xbox Series X/S",
 * "PC (2022)"); everything we save goes through normalizePlatforms so pages show one clean list.
 */

const RULES: [RegExp, string][] = [
  [/^(pc|windows|microsoft windows)\b/i, "PC"],
  [/^(ps5|playstation 5)\b/i, "PS5"],
  [/^(ps4|playstation 4)\b/i, "PS4"],
  [/^(ps3|playstation 3)\b/i, "PS3"],
  [/^(ps2|playstation 2)\b/i, "PS2"],
  [/series x|xsx|xbox series/i, "Xbox Series X|S"],
  [/^(xone|xbox one)\b/i, "Xbox One"],
  [/^(x360|xbox 360)\b/i, "Xbox 360"],
  [/^xbox$/i, "Xbox"],
  [/switch 2|^ns2$/i, "Switch 2"],
  [/^(switch|nintendo switch|ns)$/i, "Switch"],
  [/^wii ?u$/i, "Wii U"],
  [/^wii$/i, "Wii"],
  [/^(mac|macos|mac os)\b/i, "Mac"],
  [/^linux\b/i, "Linux"],
  [/^ios\b/i, "iOS"],
  [/^android\b/i, "Android"],
  [/^stadia\b/i, "Stadia"],
  [/^(browser|web)\b/i, "Browser"],
];

const ORDER = [
  "PC", "PS5", "Xbox Series X|S", "Xbox", "Switch 2", "PS4", "Xbox One", "Switch",
  "PS3", "Xbox 360", "Wii U", "Wii", "PS2", "Mac", "Linux", "iOS", "Android", "Stadia", "Browser",
];

export function normalizePlatform(value: string): string {
  const trimmed = value.trim();
  for (const [pattern, name] of RULES) if (pattern.test(trimmed)) return name;
  return trimmed;
}

/** Canonical, de-duplicated, newest-hardware-first. A bare "Xbox" is dropped when a specific Xbox is listed. */
export function normalizePlatforms(values: readonly string[]): string[] {
  const set = new Set(values.map(normalizePlatform).filter(Boolean));
  if (set.has("Xbox") && (set.has("Xbox Series X|S") || set.has("Xbox One"))) set.delete("Xbox");
  return [...set].sort((a, b) => {
    const ia = ORDER.indexOf(a);
    const ib = ORDER.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
  });
}
