/**
 * Highlights keep established press and official studio or publisher posts.
 * Aggregators, content farms, and outlets that are not clearly either are left out.
 */
const ALLOWED = new Set([
  "apnews",
  "reuters",
  "bloomberg",
  "bloombergcom",
  "bloombergviainsidergaming",
  "thenewyorktimes",
  "thewashingtonpost",
  "theguardian",
  "theverge",
  "arstechnica",
  "forbes",
  "fortune",
  "variety",
  "deadline",
  "quartz",
  "nme",
  "engadget",
  "cnet",
  "techradar",
  "tomsguide",
  "ign",
  "ignafrica",
  "eurogamer",
  "eurogamernet",
  "kotaku",
  "pcgamer",
  "pcgamesn",
  "gamespot",
  "gameinformer",
  "gamesindustrybiz",
  "vgc",
  "videogameschronicle",
  "polygon",
  "polygoncom",
  "rockpapershotgun",
  "destructoid",
  "gamesradar",
  "thegamer",
  "windowscentral",
  "gematsu",
  "pushsquare",
  "purexbox",
  "shacknews",
  "gamedeveloper",
  "gamesbeat",
  "vice",
  "wccftech",
  "insidergaming",
  "massivelyoverpowered",
  "kitguru",
  "techraptor",
  "techpowerup",
  "techspot",
  "invenglobal",
  "rpgsite",
  "thesixthaxis",
  "godisageek",
  "godisageekcom",
  "stevivor",
  "gamereactor",
  "vandal",
  "heise",
  "diarioas",
  "expressstar",
  "expressandstar",
  "thurrott",
  "geekwire",
  "denofgeek",
  "nerdist",
  "thegamebusiness",
  "cartoonbrew",
  "redwoodcitypulse",
  "playstationlifestyle",
  "dsgaming",
  "nintendolife",
  "nintendoinsider",
  "nintendoeverything",
  "gamingbolt",
  "mp1st",
  "hitmarker",
  "gosugamers",
  "esportsgg",
  "gameworldobserver",
  "ggrecon",
  "levelup",
  "cogconnected",
  "iol",
  "notebookcheck",
  "gamepro",
  "gfinity",
  "thegamer",
]);

function outletKey(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "");
}

export function outletAllowed(name: string): boolean {
  const key = outletKey(name);
  if (!key) return false;
  if (ALLOWED.has(key)) return true;
  return /^(callofduty|xboxwire|xbox|playstationblog|playstation|nintendo|bioware|bandainamco|cyberpunknet|taketwo|rockstargames|fromsoftware|activision)/.test(key)
    && key !== "xboxachievements";
}

/** A headline that leads with an outlet is a press report. Case-file lines are not. */
export function highlightOutletAllowed(headline: string): boolean {
  const match = headline.match(/^([^.;:\n]{1,80}?) reports\b/i);
  if (!match) return true;
  return outletAllowed(match[1]);
}
