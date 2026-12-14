import type { Correction } from "../lib/corrections";

/**
 * Fixes made by hand (database cleanups, code fixes) that readers could have seen. Add a row here whenever one ships;
 * the hourly run copies it into the public Corrections Log. Never edit or delete a row after it's live.
 */
export const MANUAL_CORRECTIONS: Correction[] = [
  {
    ref: "2026-12-02:cancel-closed-studio-games",
    date: "2026-12-02",
    entity: "Site-wide",
    what: "Games from studios that had already closed were still listed as in development. They're now marked Cancelled, including the next Mass Effect at BioWare.",
    reason:
      "Studio closures were recorded, but the games under those studios weren't updated to match.",
    link: "/studios/bioware",
  },
  {
    ref: "2026-12-04:game-titles",
    date: "2026-12-04",
    entity:
      "Schedule I, Arkheron, GRAVHOUNDS, Scramble Knights Online, Football Manager 27",
    what: 'Five games showed store listing names instead of their real titles (for example "Schedule I game preview" and "Football Manager 27 console"). Titles and page addresses are fixed.',
    reason:
      "The titles came straight from store listings without being cleaned up.",
  },
  {
    ref: "2026-12-05:bioware-closure-date",
    date: "2026-12-05",
    entity: "BioWare",
    what: "BioWare's closure was dated to the first write-up we saw (late November). It's now dated Oct 21, 2026, the day EA announced it.",
    reason:
      "We dated the news by the earliest article we'd picked up, not by when it was first announced. New high-impact news is now checked for its first announcement date.",
    link: "/studios/bioware",
  },
  {
    ref: "2026-12-06:shutdowns-to-restructures",
    date: "2026-12-06",
    entity:
      "32 studios, including Atlus, Bungie, Capcom, Insomniac, Naughty Dog and Rockstar",
    what: "81 studio history events (mergers, splits, new teams, such as Atlus being merged into Index Holdings) were labeled as shutdowns even though those studios are still open. They're now labeled as restructures.",
    reason:
      "Our news sorter treated any restructuring as a shutdown. A shutdown now has to mean the studio actually closed.",
  },
  {
    ref: "2026-12-08:bonfire-shutdown",
    date: "2026-12-08",
    entity: "Bonfire Studios",
    what: "Bonfire's closure was filed as a restructure dated Dec 8. It's now a shutdown dated Dec 7, the day Bonfire announced it.",
    reason:
      "The announcement was read as a reorganization. Bonfire said it is closing and Arkheron's servers end Dec 31, 2026.",
    link: "/studios/bonfire-studios",
  },
  {
    ref: "2026-12-11:hindsight-calls",
    date: "2026-12-11",
    entity: "74 games, including Ghost of Yōtei: Echoes of Sekigahara",
    what: 'Calls saved after a game had already launched were shown as pre-launch calls (Echoes of Sekigahara showed "Hit 10"). They now read Hindsight Score.',
    reason:
      "Case files imported after launch were saved as official calls. A call now counts only if it was saved before release.",
    link: "/receipts",
  },
  {
    ref: "2026-12-11:dlc-not-games",
    date: "2026-12-11",
    entity: "Ghost of Yōtei, Destiny 2, God of War Ragnarök",
    what: "Seven expansions and editions (the Ghost of Yōtei expansion, five Destiny 2 expansions and the God of War Ragnarök Digital Deluxe Edition) were scored as full games. They're no longer scored and now appear under their main game.",
    reason:
      "Store data listed them as separate games. DLC is now marked and kept out of scores, grades and rankings.",
    link: "/games/destiny-2",
  },
  {
    ref: "2026-12-11:sales-figures",
    date: "2026-12-11",
    entity: "Grand Theft Auto VI and other games with sales figures",
    what: "Unverified Grand Theft Auto VI sales numbers (53 million and 45 million) from a store blog and a fan site were removed, along with sales figures saved at the wrong scale. Sales now come only from trusted outlets.",
    reason:
      "The new sales collector accepted any outlet and saved raw numbers where the site expects millions.",
    link: "/games/grand-theft-auto-vi",
  },
  {
    ref: "2026-12-12:playerunknown-productions",
    date: "2026-12-12",
    entity: "PlayerUnknown Productions",
    what: "Our article on PlayerUnknown Productions' bankruptcy was filed under PUBG Corp and showed PUBG: Black Budget's art. Those belong to Krafton's PUBG studio, a different company. The article now sits under PlayerUnknown Productions' own studio page.",
    reason:
      "Both companies carry the PUBG name. PlayerUnknown Productions is Brendan Greene's own studio.",
    link: "/studios/playerunknown-productions",
  },
  {
    ref: "2026-12-12:archetype-not-closed",
    date: "2026-12-12",
    entity: "Archetype Entertainment",
    what: "A Dec 11 highlight said Archetype Entertainment had closed. It hadn't: the story was Exodus developers reacting to BioWare's closure. The highlight is merged into BioWare's closure (Oct 21, 2026), and Archetype shows as open.",
    reason:
      "The story mentioned a closure and named the Exodus team, so our news sorter filed the closure under the wrong studio.",
    link: "/studios/archetype-entertainment",
  },
  {
    ref: "2026-12-14:xbox-gta-vi-achievement-article",
    date: "2026-12-14",
    entity: "Grand Theft Auto VI",
    what: "Our article on Xbox suspending players over a GTA VI achievement said the bans came from \"vibe-coded\" moderation. Nothing shows that; Microsoft only said \"our systems.\" The article is reframed around what's documented, Microsoft's statement is now paraphrased in full instead of cut off mid-sentence, and a GTA VI \"patch\" highlight for Microsoft's fix is merged into the suspension story, since it was an Xbox fix, not a game patch.",
    reason:
      "The first version took an outlet's opinion as fact and filed a platform fix as a game update.",
    link: "/articles/xbox-gta-vi-achievement-feed-ban",
  },
];
