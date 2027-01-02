/**
 * Indie studios: small independent teams without big-publisher money. Shown as the Indie tag (and Indie Win when
 * their game grades Solid or better). Grading is the same for everyone; the tag is only a label.
 *
 * Every studio is decided here once: INDIE or NOT_INDIE. Studios in neither list are new and still need a call;
 * the pitch desk lists them for Aaron (GET /api/articles/indie-review) and commits his answers to this file.
 */

export const INDIE_STUDIOS: ReadonlySet<string> = new Set([
  "ember-lab",
  "mune-studio-limited", "fair-play-labs",
  "screen-burn",
  "fateless", "chucklefish-robotality",
  "alliance-arts", "telltale-games",
  "behold-studios", "bokeh-game-studio", "bornmonkie", "casual-brothers", "coin-crew-games", "counterplay-games",
  "coyote-house-games", "denkiworks", "doborog-games", "doublebee-mipumi-games", "expression-games",
  "fallen-tree-games", "featherweight-games", "frictional-games", "friday-sundae", "friendly-foe", "funktronic-labs",
  "house-house", "ironoak-games-inc", "jump-over-the-age", "kap-games",
  // Solo-dev studio rows kept for game FKs; person pages live at /people/<slug>.
  "kenny-sun", "lofty-sky-games",
  "matthias-linda", "microbird", "mipumi-games", "mogdogblog-productions", "moi-rai-games", "moonhood",
  "moonlight-kids", "mythwright", "octopus-panic-inc", "one-more-level", "pigeons-at-play", "poncle", "red-barrels",
  "rogue-factor", "rose-engine", "rubberbandgames", "sassy-chap-games", "shiny-shoe", "smg-studio", "spooky-doorway",
  "stubby-games", "sunny-peak", "tatsujin-co-ltd", "team-salvato", "the-game-kitchen", "third-shift",
  "trepang-studios", "tribute-games", "tvgs", "veewo-games", "wdr-studios", "windup", "wolf-haus-games", "woore",
  "wrong-organ", "wyld-games",
]);

/** Reviewed and not indie: publisher-owned, or big independents (CD Projekt RED, Remedy, Valve). */
export const NOT_INDIE_STUDIOS: ReadonlySet<string> = new Set([
  "square-enix", "frozen-district", "s-game-studio", "rebellion", "milestone-s-r-l",
  "naked-rain",
  "eclipse-glow-games", "playerunknown-productions", "blind-squirrel-games", "11-bit-studios", "arrowhead-game-studios",
  "clout-games",
  "inxile-entertainment", "ghost-story-games", "grinding-gear-games", "archetype-entertainment", "kefir", "s-game",
  "2k-boston-2k-australia-blind-squirrel", "3dclouds", "activision-publishing-inc",
  "4a-games", "arc-system-works", "arkane-studios", "atlus", "auroch-digital", "battlefield-studios", "bethesda", "bioware", "bungie",
  "capcom", "capcom-production-studio-2", "capcom-production-studio-3", "capcom-production-studio-4",
  "cd-projekt-red", "ci-games", "codemasters", "crystal-dynamics", "crytek-frankfurt", "dambuster-studios",
  "digital-eclipse", "digital-extremes", "dimps", "dont-nod", "embark-studios", "epic-games",
  "eurocom-entertainment-software", "fromsoftware", "gameloft", "gaming-minds-studios", "guerrilla-games",
  "hangar-13", "id-software", "infinity-ward", "insomniac", "jagex", "koei-tecmo-games", "kojima-productions",
  "machinegames", "massive-entertainment", "maxis", "midway-games", "milestone", "naughty-dog", "neon-giant", "omega-force",
  "owlcat-games", "playground", "popcap-games", "pubg-corp", "quantic-dream", "rare",
  "rebellion-developments", "remedy-entertainment", "respawn", "rockstar", "ryu-ga-gotoku-studio",
  "saber-interactive", "santa-monica-studio", "saroasis-studios", "sie-san-diego-studio", "sports-interactive", "square-enix-co-ltd",
  "sucker-punch", "tango-gameworks", "team-asobi", "team-ninja", "techland", "the-coalition", "two-point-studios",
  "ubisoft-montpellier", "valve", "visual-concepts", "warhorse-studios", "weltenbauer-software-entwicklung-gmbh",
  "yukes",
]);

export function isIndieStudio(slug: string): boolean {
  return INDIE_STUDIOS.has(slug);
}

export function indieReviewed(slug: string): boolean {
  return INDIE_STUDIOS.has(slug) || NOT_INDIE_STUDIOS.has(slug);
}
