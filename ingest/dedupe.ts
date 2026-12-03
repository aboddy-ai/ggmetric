import { slugify } from "./text";

const ROMAN: Record<string, string> = {
  ii: "2", iii: "3", iv: "4", v: "5", vi: "6", vii: "7", viii: "8", ix: "9", x: "10",
  xi: "11", xii: "12", xiii: "13", xiv: "14", xv: "15", xvi: "16",
};

/** Franchise owners that IGDB and press sometimes put in front of a title and sometimes leave off. */
const OWNER_PREFIX = /^(marvels?|tom clancys?|sid meiers?|disneys?|star wars|lego)\s+/;

/**
 * A comparison key for game titles. Two titles with the same key are the same game:
 * "The Witcher IV" = "The Witcher 4", "Marvel's Wolverine" = "Wolverine", "Fable (2026)" = "Fable",
 * "DOOM™" = "Doom". Subtitles stay, because "Destiny 2: Lightfall" is a different game from "Destiny 2".
 */
export function titleKey(title: string): string {
  const words = slugify(
    title
      .replace(/[™®©]/g, "")
      .replace(/\((?:19|20)\d{2}\)/g, "")
      .replace(/&/g, " and "),
  )
    .split("-")
    .filter(Boolean)
    .map((word) => ROMAN[word] ?? word);
  let key = words.join(" ");
  key = key.replace(/^the\s+/, "").replace(OWNER_PREFIX, "");
  return key.replace(/\s+/g, "");
}

export type KnownGame = { id: string; slug: string; title: string; igdb_id: number | null; release_date: string | null };

/**
 * The tracked game this IGDB entry already is, if any. Matches on IGDB id first, then on the title key of the
 * name or any of IGDB's alternative names, across every studio (co-developed games and studio renames are common).
 * A same-named game released more than three years apart is a remake or reboot, not a duplicate.
 */
export function findExisting(
  known: KnownGame[],
  entry: { id: number; name: string; alternative_names?: { name?: string }[]; first_release_date?: number },
): KnownGame | null {
  const byId = known.find((game) => game.igdb_id === entry.id);
  if (byId) return byId;
  const keys = new Set([entry.name, ...(entry.alternative_names ?? []).map((row) => row.name ?? "")].filter(Boolean).map(titleKey));
  const entryYear = entry.first_release_date ? new Date(entry.first_release_date * 1000).getUTCFullYear() : null;
  for (const game of known) {
    if (!keys.has(titleKey(game.title))) continue;
    const year = game.release_date ? Number(game.release_date.slice(0, 4)) : null;
    if (entryYear && year && Math.abs(entryYear - year) > 3) continue;
    return game;
  }
  return null;
}
