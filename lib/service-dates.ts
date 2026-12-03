import { gamePassEntry, listGamePass } from "./gamepass";
import { listPsPlus } from "./psplus";

/** A game joining Game Pass or PlayStation Plus on a known day, for the release calendar. */
export type ServiceDate = { id: string; date: string; title: string; service: "gp" | "ps"; href: string; tier?: string };

export async function listServiceDates(today: string): Promise<ServiceDate[]> {
  const [gamePass, psPlus] = await Promise.all([listGamePass(), listPsPlus()]);
  const out: ServiceDate[] = [];
  for (const row of gamePass.rows) {
    const entry = gamePassEntry(row, today, gamePass.firstLook);
    // "Recently added" on our first look has no real day, so it stays off the calendar.
    if (!entry.day || entry.approximate) continue;
    out.push({
      id: `gp-${entry.store_id}`,
      date: entry.day,
      title: entry.title.replace(/[™®©]/g, ""),
      service: "gp",
      href: entry.slug ? `/games/${entry.slug}` : "/game-pass",
    });
  }
  for (const row of psPlus.rows) {
    if (!row.available_from) continue;
    out.push({
      id: `ps-${row.key}-${row.available_from}`,
      date: row.available_from,
      title: row.title,
      service: "ps",
      href: row.slug ? `/games/${row.slug}` : "/ps-plus",
      tier: row.tier,
    });
  }
  return out;
}
