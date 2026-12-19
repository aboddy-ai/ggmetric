/** Who founded and runs a studio, from its roles on file. Pure, so pages, snippets and tests share one rule. */

export type StudioRole = {
  title: string;
  start_date: string | null;
  end_date: string | null;
  game_slug: string | null;
  game_title: string | null;
  person_name: string;
  person_slug: string;
};

export type StudioLeader = {
  name: string;
  slug: string;
  /** Short display title, e.g. "Co-founder, Studio Head". */
  title: string;
  founder: boolean;
  /** No end date on file. That can also mean the end isn't recorded, so pages say "since", never "now". */
  open: boolean;
  start: string | null;
  end: string | null;
  /** For game-level roles: the game they led. */
  game: string | null;
};

const FOUNDER = /\bfounder|founding\b/i;
const LEAD =
  /\b(ceo|chief executive|president|studio head|head of (the )?studio|general manager|studio director|managing director|creative director|chief creative|executive producer|game director|director)\b/i;

/** "Co-founder and Studio Head (later Executive Creative Director / producer on Exodus)" → "Co-founder and Studio Head". */
export function shortTitle(title: string): string {
  const cut = title.split(" (")[0].replace(/\s*;\s*/g, ", ").trim();
  if (cut.length <= 48) return cut;
  const first = cut.split(", ")[0];
  return first.length <= 48 ? first : `${first.slice(0, 45).replace(/\s+\S*$/, "")}`;
}

function rank(role: StudioRole): number {
  if (FOUNDER.test(role.title)) return 3;
  if (!role.game_slug && LEAD.test(role.title)) return 2;
  if (role.game_slug && LEAD.test(role.title)) return 1;
  return 0;
}

/** Same person filed twice under alias slugs, e.g. "Liang Qiwei (Soulframe)" and "Liang Qiwei (Soulframe Liang)". */
export function personKey(name: string, slug: string): string {
  const bare = name.replace(/\s*\([^)]*\)/g, "").replace(/\s+/g, " ").trim().toLowerCase();
  return bare || slug;
}

/** One entry per person, their most senior role here. Founders first, then open studio roles, then game leads. */
export function studioLeaders(roles: StudioRole[]): StudioLeader[] {
  const best = new Map<string, StudioRole>();
  for (const role of roles) {
    if (rank(role) === 0) continue;
    const key = personKey(role.person_name, role.person_slug);
    const held = best.get(key);
    if (!held || rank(role) > rank(held) || (rank(role) === rank(held) && !role.end_date && held.end_date))
      best.set(key, role);
    else if (
      held &&
      rank(role) === rank(held) &&
      role.person_slug.length < held.person_slug.length
    )
      best.set(key, role);
  }
  return [...best.values()]
    .map((role) => ({
      name: role.person_name,
      slug: role.person_slug,
      title: shortTitle(role.title),
      founder: FOUNDER.test(role.title),
      open: !role.end_date,
      start: role.start_date,
      end: role.end_date,
      game: role.game_title,
      _rank: rank(role),
    }))
    .sort(
      (a, b) =>
        b._rank - a._rank ||
        Number(b.open) - Number(a.open) ||
        (a.start ?? "9999").localeCompare(b.start ?? "9999") ||
        a.name.localeCompare(b.name),
    )
    .map(({ _rank, ...leader }) => {
      void _rank;
      return leader;
    });
}
