import { gamePassEntry, listGamePass } from "./gamepass";
import { listPsPlus } from "./psplus";
import { listEpicBoard } from "./epic";

/** A game joining Game Pass or PlayStation Plus on a known day, for the release calendar. */
export type ServiceDate = { id: string; date: string; title: string; service: "gp" | "ps" | "epic"; href: string; tier?: string };

export async function listServiceDates(today: string): Promise<ServiceDate[]> {
  const [gamePass, psPlus, epic] = await Promise.all([listGamePass(), listPsPlus(), listEpicBoard()]);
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
  // Epic giveaways, on the day they unlock (Chicago time).
  for (const row of [...epic.past, ...epic.now, ...epic.next]) {
    out.push({
      id: `epic-${row.offerId}-${row.startAt}`,
      date: new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(new Date(row.startAt)),
      title: row.mystery ? "Mystery game" : row.title,
      service: "epic",
      href: "/free-games",
    });
  }
  return out;
}
