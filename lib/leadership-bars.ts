/** Partial leadership bars from stored dates only. A missing year is not filled in. */

export type LeadershipRole = {
  personName: string;
  title: string;
  start: string | null;
  end: string | null;
  gameRelease: string | null;
};

export type LeadershipEvent = {
  type: string;
  date: string | null;
  headline: string;
};

export type LeadershipSegment = {
  from: string;
  to: string | null;
  partial: boolean;
};

export type LeadershipBar = {
  name: string;
  title: string;
  segments: LeadershipSegment[];
};

function day(value: string): string {
  return value.slice(0, 10);
}

function mentioned(headline: string, name: string): boolean {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|[^A-Za-z])${escaped}(?=$|[^A-Za-z])`).test(headline);
}

export function leadershipBars(
  roles: LeadershipRole[],
  events: LeadershipEvent[],
  people: { name: string }[],
): LeadershipBar[] {
  const names = new Set(roles.map((role) => role.personName));
  for (const person of people) {
    const name = person.name.trim();
    if (name.length < 8 || !name.includes(" ")) continue;
    const named = events.some(
      (event) => event.type === "departure" && event.date && mentioned(event.headline, name),
    );
    if (named) names.add(name);
  }

  const bars: LeadershipBar[] = [];
  for (const name of names) {
    const own = roles.filter((role) => role.personName === name);
    const title = [...new Set(own.map((role) => role.title).filter(Boolean))].join(", ");
    const datedStarts = own.filter((role) => role.start);
    if (datedStarts.length > 0) {
      bars.push({
        name,
        title,
        segments: datedStarts.map((role) => ({
          from: day(role.start as string),
          to: role.end ? day(role.end) : null,
          partial: false,
        })),
      });
      continue;
    }

    const departures = [...new Set(
      events
        .filter((event) => event.type === "departure" && event.date && mentioned(event.headline, name))
        .map((event) => day(event.date as string)),
    )].sort();
    const points = [...new Set(
      own.flatMap((role) => [role.end, role.gameRelease].filter((value): value is string => Boolean(value))).map(day),
    )].sort();

    const segments: LeadershipSegment[] = [];
    if (departures.length >= 2) {
      let previous = "0000-01-01";
      for (const departure of departures) {
        const inSpan = points.filter((date) => date > previous && date <= departure);
        segments.push({ from: inSpan[0] ?? departure, to: departure, partial: true });
        previous = departure;
      }
      const after = points.filter((date) => date > departures[departures.length - 1]);
      if (after.length > 0) segments.push({ from: after[0], to: after[after.length - 1], partial: true });
    } else {
      const all = [...new Set([...points, ...departures])].sort();
      if (all.length === 0) continue;
      segments.push({ from: all[0], to: all[all.length - 1], partial: true });
    }
    bars.push({ name, title, segments });
  }

  return bars.sort((a, b) => a.segments[0].from.localeCompare(b.segments[0].from) || a.name.localeCompare(b.name));
}
