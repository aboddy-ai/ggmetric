/**
 * Older score entries were written with "AI-drafted" style labels. Entries are append-only, so they are
 * reworded on the way out: the site speaks as GGMetric ("we"), not about "the AI".
 */
const RULES: [RegExp, string][] = [
  [/Provisional baseline, AI-drafted with the GGMetric (\S+) methodology/g, "Starting score, set by GGMetric with the $1 methodology"],
  [/Scheduled re-check, AI-drafted with the GGMetric (\S+) methodology/g, "Scheduled re-check by GGMetric with the $1 methodology"],
  [/replacing the AI-drafted value/g, "replacing our starting estimate"],
  [/^(?:AI-drafted|AI re-check|AI-judged from the news on file):\s*/, ""],
  [/\bAI-drafted\b/g, "estimated"],
  [/\bAI-judged\b/g, "judged"],
];

export function voice(text: string): string {
  if (!text.includes("AI")) return text;
  let out = text;
  for (const [pattern, replacement] of RULES) out = out.replace(pattern, replacement);
  return out;
}

/** Applies voice() to every top-level string field of each row. */
export function voiceRows<T extends Record<string, unknown>>(rows: T[]): T[] {
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      const value = row[key];
      if (typeof value === "string" && value.includes("AI")) (row as Record<string, unknown>)[key] = voice(value);
    }
  }
  return rows;
}
