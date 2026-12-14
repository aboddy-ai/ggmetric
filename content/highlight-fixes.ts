/**
 * Highlights that were filed wrong and can't be fixed by the editor's normal sweep (it never retypes or deletes).
 * Each entry merges a bad highlight into the real one it was about: sources, badges and article links move to the
 * target, then the bad highlight is removed. Applied by the hourly job; safe to run again once it's done.
 * Log each fix in content/corrections.ts too, so readers see it.
 */
export type HighlightFix = {
  /** The highlight (event) filed wrong. */
  id: string;
  /** The real highlight it belongs with. */
  mergeInto: string;
  note: string;
};

export const HIGHLIGHT_FIXES: HighlightFix[] = [
  {
    id: "c4205416-b6fa-4ec3-9b9f-f71a12fa9e8c",
    mergeInto: "bfda6d02-a531-431d-b8fd-e3df386bd349",
    note: "Exodus devs reacting to BioWare's closure was filed as Archetype Entertainment closing. Archetype is open; the closure is BioWare's (Oct 21, 2026).",
  },
  {
    id: "371a90eb-f3a0-4561-a1c4-bdb2f2082a79",
    mergeInto: "d5ca009d-91fb-4e7d-a0f9-c24c9764094c",
    note: "Microsoft reversing the Xbox achievement suspensions was filed as a GTA VI patch. It was an Xbox moderation fix, not a game patch; it belongs with the suspension story (Dec 13, 2026).",
  },
];
