// Six case files scored with the version-1 weights, including Public Sentiment.
// Playground's file slug is playground-games. The page is /studios/playground.
import type { CaseGame, StudioEvent } from "./case-data";

export const EXTRA_CASE_GAMES: CaseGame[] = [
  {
    "slug": "halo-3",
    "title": "Halo 3",
    "studio": "bungie",
    "publisher": "microsoft-game-studios",
    "platforms": [
      "Xbox 360"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2004-01-01",
    "releaseDate": "2007-09-25",
    "releasePrecision": "day",
    "releaseWindow": "Sep 2007",
    "phase": "locked",
    "engine": "Proprietary in-house engine",
    "lead": "Joseph Staten (story writer); no single director named in sources",
    "signals": {
      "veteran_exodus": 2,
      "dev_turmoil": 3,
      "publisher_interference": 1,
      "franchise_drift": 1,
      "messaging_over_story": 1,
      "audience_stance": 1,
      "team_genre_fit": 1,
      "public_sentiment": 1
    },
    "why": [
      "Co-founder Jason Jones was on sabbatical after Halo 2 and the team initially lacked creative direction (Wikipedia)",
      "Story drafted by committee after Joseph Staten stepped away for a period; Martin O'Donnell objected to dropped plot threads",
      "Third mainline Halo from the same studio on the same platform",
      "Public multiplayer beta drew 800,000+ players four months before launch"
    ],
    "outcome": "Hit",
    "metacritic": 94,
    "metacriticNote": "The case-file face-off labels this figure Metacritic.",
    "award": "Time Game of the Year 2007",
    "users": null,
    "salesLabel": "$170M US first day; 8.1M by Jan 2008; 14.5M by 2012",
    "unitsSold": 14.5,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Heroic, Legendary, Mythic and Mythic II map packs; free Cold Storage map",
    "directorAfter": null,
    "after": "Bungie announced its split from Microsoft days later (Oct 2007), with Microsoft keeping the Halo IP",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-bungie",
    "criticSource": "critic-bungie",
    "namedPeople": [
      "joseph-staten"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-halo-3"
    ],
    "unitsSource": "case-bungie",
    "steamSource": "case-bungie",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "halo-3-odst",
    "title": "Halo 3: ODST",
    "studio": "bungie",
    "publisher": "microsoft-game-studios",
    "platforms": [
      "Xbox 360"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2008-01-01",
    "releaseDate": "2009-09-22",
    "releasePrecision": "day",
    "releaseWindow": "Sep 2009",
    "phase": "locked",
    "engine": "Proprietary in-house engine",
    "lead": "Joseph Staten (director/writer)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 3,
      "publisher_interference": 4,
      "franchise_drift": 3,
      "messaging_over_story": 1,
      "audience_stance": 1,
      "team_genre_fit": 2,
      "public_sentiment": 4
    },
    "why": [
      "Conceived as a downloadable expansion ('Halo 3: Recon'), grew into a standalone game in ~14 months of production",
      "Microsoft's decision to sell it at full $60 price was not public until E3 2009 and drew value criticism",
      "No Master Chief; noir, slower-paced tone departed from the series formula"
    ],
    "outcome": "Solid",
    "metacritic": 83,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "Spike VGA Best Original Score 2009",
    "users": null,
    "salesLabel": "2.5M in two weeks; 3M worldwide by Nov 2009 (Microsoft)",
    "unitsSold": 3,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Bundled Halo 3 multiplayer maps and Firefight mode",
    "directorAfter": null,
    "after": "Bungie moved on to Halo: Reach, its final Halo game",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-bungie",
    "criticSource": "critic-bungie",
    "namedPeople": [
      "joseph-staten"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-halo-3-odst"
    ],
    "unitsSource": "case-bungie",
    "steamSource": "case-bungie",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "halo-reach",
    "title": "Halo: Reach",
    "studio": "bungie",
    "publisher": "microsoft-game-studios",
    "platforms": [
      "Xbox 360"
    ],
    "genre": null,
    "coDevelopers": [
      "In-house; Certain Affinity on Defiant Map Pack"
    ],
    "devStart": "2007-01-01",
    "releaseDate": "2010-09-14",
    "releasePrecision": "day",
    "releaseWindow": "Sep 2010",
    "phase": "locked",
    "engine": "Proprietary in-house engine (redesigned)",
    "lead": "Marcus Lehto (creative director)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 2,
      "publisher_interference": 1,
      "franchise_drift": 2,
      "messaging_over_story": 1,
      "audience_stance": 1,
      "team_genre_fit": 1,
      "public_sentiment": 1
    },
    "why": [
      "Dedicated team led by Marcus Lehto and Christian Allen, formed after Halo 3",
      "Engine redesigned but genre and franchise unchanged",
      "Beta (May 2010) drew 2.7M+ players, over 3x Halo 3's trial"
    ],
    "outcome": "Hit",
    "metacritic": 91,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "Spike VGA Best Multiplayer",
    "users": null,
    "salesLabel": "$200M first day; 4.7M units by Sep 2011",
    "unitsSold": 4.7,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Noble Map Pack (Nov 2010), Defiant Map Pack (Mar 2011)",
    "directorAfter": null,
    "after": "Bungie left Halo for Destiny under its April 2010 Activision publishing deal",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-bungie",
    "criticSource": "critic-bungie",
    "namedPeople": [
      "marcus-lehto"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-halo-reach"
    ],
    "unitsSource": "case-bungie",
    "steamSource": "case-bungie",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "destiny",
    "title": "Destiny",
    "studio": "bungie",
    "publisher": "activision",
    "platforms": [
      "PS4",
      "PS3",
      "Xbox One",
      "Xbox 360"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2010-01-01",
    "releaseDate": "2014-09-09",
    "releasePrecision": "day",
    "releaseWindow": "Sep 2014",
    "phase": "locked",
    "engine": "Proprietary engine built alongside the game",
    "lead": "Jason Jones (project lead)",
    "signals": {
      "veteran_exodus": 5,
      "dev_turmoil": 4,
      "publisher_interference": 4,
      "franchise_drift": 4,
      "messaging_over_story": 1,
      "audience_stance": 1,
      "team_genre_fit": 5,
      "public_sentiment": 1
    },
    "why": [
      "Writer Joseph Staten's exit was announced Sept 2013; composer Marty O'Donnell said he was fired without cause in April 2014, five months before launch",
      "Activision's 10-year deal (contract leaked 2012) required a yearly release cadence; Kotick called it a $500M bet in May 2014",
      "New IP and first shared-world loot shooter for a team known for Halo",
      "Beta drew 4.6M players, the biggest of the console generation (Activision)"
    ],
    "outcome": "Solid",
    "metacritic": 76,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": null,
    "users": null,
    "salesLabel": "$325M in first five days; $500M shipped to retail day one (Activision)",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "The Dark Below, House of Wolves, The Taken King, Rise of Iron",
    "directorAfter": null,
    "after": "Kotaku later reported a July 2013 story reboot; Bungie moved to Destiny 2 with a 2016 development reboot",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-bungie",
    "criticSource": "critic-bungie",
    "namedPeople": [
      "jason-jones"
    ],
    "sourceKeys": [
      "kotaku-com-the-messy-true-story-behind-the-making-of-destiny-1737556731",
      "fortune-com-2014-09-17-maker-of-hit-video-game-halo-claims-another-succe",
      "www-engadget-com-2014-07-30-a-whole-lot-of-you-played-destinys-beta-html",
      "www-engadget-com-2014-04-16-halo-destiny-composer-odonnell-says-he-was-f"
    ],
    "unitsSource": "case-bungie",
    "steamSource": "case-bungie",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "destiny-2",
    "title": "Destiny 2",
    "studio": "bungie",
    "publisher": "activision",
    "platforms": [
      "PS4",
      "Xbox One",
      "PC"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2015-01-01",
    "releaseDate": "2017-09-06",
    "releasePrecision": "day",
    "releaseWindow": "Sep 2017",
    "phase": "locked",
    "engine": "Proprietary in-house engine",
    "lead": "Luke Smith (game director); Mark Noseworthy (project lead)",
    "signals": {
      "veteran_exodus": 3,
      "dev_turmoil": 5,
      "publisher_interference": 4,
      "franchise_drift": 2,
      "messaging_over_story": 1,
      "audience_stance": 1,
      "team_genre_fit": 1,
      "public_sentiment": 2
    },
    "why": [
      "Kotaku reported (Sept 2016) a major reboot in early 2016, with Luke Smith replacing the previous director ~16 months before launch",
      "Plan renegotiated with Activision: fewer DLC drops, Eververse microtransactions to fund content",
      "Direct sequel by the same team; pre-orders exceeded Destiny 1 (Activision)"
    ],
    "outcome": "Solid",
    "metacritic": 85,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": null,
    "users": null,
    "salesLabel": "Not disclosed; Activision called it 2017's biggest console launch to date; 1M+ concurrent players 8 days running (Bungie)",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Curse of Osiris (MC 57), Warmind (MC 63)",
    "directorAfter": null,
    "after": "Year-one DLC was poorly received; Forsaken was positioned as the course correction",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-bungie",
    "criticSource": "critic-bungie",
    "namedPeople": [
      "luke-smith",
      "mark-noseworthy"
    ],
    "sourceKeys": [
      "opencritic-com-game-4139-view",
      "mp1st-com-news-report-destiny-2-development-rebooted-in-early-2016-why-e",
      "mein-mmo-de-en-destiny-2-launch-ps4-xbox-one-2017-gross-177420",
      "en-wikipedia-org-wiki-destiny-2"
    ],
    "unitsSource": "case-bungie",
    "steamSource": "case-bungie",
    "steamLabel": "— (PC launched on Battle.net)",
    "fileStatus": null
  },
  {
    "slug": "destiny-2-forsaken",
    "title": "Destiny 2: Forsaken",
    "studio": "bungie",
    "publisher": "activision",
    "platforms": [
      "PS4",
      "Xbox One",
      "PC"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2017-01-01",
    "releaseDate": "2018-09-04",
    "releasePrecision": "day",
    "releaseWindow": "Sep 2018",
    "phase": "locked",
    "engine": "Proprietary in-house engine",
    "lead": "Scott Taylor (director)",
    "signals": {
      "veteran_exodus": 2,
      "dev_turmoil": 2,
      "publisher_interference": 4,
      "franchise_drift": 2,
      "messaging_over_story": 1,
      "audience_stance": 2,
      "team_genre_fit": 1,
      "public_sentiment": 5
    },
    "why": [
      "Built as a direct response to criticism of Destiny 2's first year (Wikipedia)",
      "Preceding DLCs scored poorly (Curse of Osiris 57, Warmind 63 on Metacritic), souring sentiment",
      "Still under Activision's publishing deal and release cadence"
    ],
    "outcome": "Solid",
    "metacritic": 82,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": null,
    "users": null,
    "salesLabel": "Not disclosed; Activision said it was not 'performing as well' as hoped, Bungie disputed this",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Annual Pass seasons (Black Armory, Joker's Wild, Penumbra)",
    "directorAfter": null,
    "after": "Bungie and Activision split in Jan 2019; Bungie took over Destiny publishing",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-bungie",
    "criticSource": "critic-bungie",
    "namedPeople": [
      "scott-taylor"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-destiny-2-forsaken",
      "opencritic-com-game-6388-destiny-2-forsaken",
      "www-pcgamer-com-au-bungie-splits-with-activision-keeps-control-of-destin",
      "thegamepost-com-destiny-2-the-final-shape-highest-rated-expansion-franch"
    ],
    "unitsSource": "case-bungie",
    "steamSource": "case-bungie",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "destiny-2-the-witch-queen",
    "title": "Destiny 2: The Witch Queen",
    "studio": "bungie",
    "publisher": "bungie",
    "platforms": [
      "PS4",
      "PS5",
      "Xbox One",
      "Xbox Series X/S",
      "PC"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2020-01-01",
    "releaseDate": "2022-02-22",
    "releasePrecision": "day",
    "releaseWindow": "Feb 2022",
    "phase": "locked",
    "engine": "Proprietary in-house engine",
    "lead": "Joe Blackburn (director)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 2,
      "publisher_interference": 1,
      "franchise_drift": 1,
      "messaging_over_story": 1,
      "audience_stance": 1,
      "team_genre_fit": 1,
      "public_sentiment": 2
    },
    "why": [
      "Delayed ~3 months (Nov 2021 to Feb 2022), citing COVID-19 and a crowded release window",
      "Self-published by Bungie; Sony acquisition announced three weeks before launch",
      "1M+ pre-orders by Feb 2, 2022, on track to be the most pre-ordered Destiny 2 expansion (Bungie)"
    ],
    "outcome": "Hit",
    "metacritic": 87,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": null,
    "users": null,
    "salesLabel": "Not disclosed; 1M+ pre-orders (Bungie, Feb 2022)",
    "unitsSold": null,
    "steamPeaks": [
      {
        "value": 289895,
        "label": "289,895 peak (Feb 2022)",
        "asOf": "2022-02-01"
      }
    ],
    "ownerReview": null,
    "dlc": "Seasons of the Risen, Haunted, Plunder, Seraph",
    "directorAfter": null,
    "after": "Sony's $3.6B acquisition closed July 2022",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-bungie",
    "criticSource": "critic-bungie",
    "namedPeople": [
      "joe-blackburn"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-destiny-2-the-witch-queen",
      "opencritic-com-game-12451-view",
      "www-destructoid-com-destiny-2s-edge-of-fate-disappoints-with-lowest-stea"
    ],
    "unitsSource": "case-bungie",
    "steamSource": "case-bungie",
    "steamLabel": "289,895 peak (Feb 2022)",
    "fileStatus": null
  },
  {
    "slug": "destiny-2-lightfall",
    "title": "Destiny 2: Lightfall",
    "studio": "bungie",
    "publisher": "bungie",
    "platforms": [
      "PS4",
      "PS5",
      "Xbox One",
      "Xbox Series X/S",
      "PC"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2020-01-01",
    "releaseDate": "2023-02-28",
    "releasePrecision": "day",
    "releaseWindow": "Feb 2023",
    "phase": "locked",
    "engine": "Proprietary in-house engine",
    "lead": "Joe Blackburn (director)",
    "signals": {
      "veteran_exodus": 2,
      "dev_turmoil": 3,
      "publisher_interference": 2,
      "franchise_drift": 3,
      "messaging_over_story": 2,
      "audience_stance": 1,
      "team_genre_fit": 1,
      "public_sentiment": 3
    },
    "why": [
      "Pushed from late 2022 to early 2023 by the Witch Queen delay",
      "First expansion after Sony's acquisition closed; no reported Sony mandate",
      "Same director and team as the well-received Witch Queen"
    ],
    "outcome": "Mixed",
    "metacritic": 69,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": null,
    "users": null,
    "salesLabel": "Not disclosed; Destiny 2 2023 revenue reportedly ~45% below internal projections",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Seasons of Defiance, the Deep, the Witch, the Wish",
    "directorAfter": null,
    "after": "Parsons later called it a 'quality miss'; ~100 layoffs in Oct 2023",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-bungie",
    "criticSource": "critic-bungie",
    "namedPeople": [
      "joe-blackburn"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-destiny-2-lightfall",
      "opencritic-com-game-14173-14173",
      "www-ggrecon-com-articles-bungie-lays-off-17-per-cent-of-its-workforce-ci"
    ],
    "unitsSource": "case-bungie",
    "steamSource": "case-bungie",
    "steamLabel": "300K+ peak (2023)",
    "fileStatus": null
  },
  {
    "slug": "destiny-2-the-final-shape",
    "title": "Destiny 2: The Final Shape",
    "studio": "bungie",
    "publisher": "bungie",
    "platforms": [
      "PS4",
      "PS5",
      "Xbox One",
      "Xbox Series X/S",
      "PC"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2021-01-01",
    "releaseDate": "2024-06-04",
    "releasePrecision": "day",
    "releaseWindow": "Jun 2024",
    "phase": "locked",
    "engine": "Proprietary in-house engine",
    "lead": "Joe Blackburn, Tyson Green, Catarina Macedo (directors)",
    "signals": {
      "veteran_exodus": 3,
      "dev_turmoil": 6,
      "publisher_interference": 3,
      "franchise_drift": 1,
      "messaging_over_story": 1,
      "audience_stance": 2,
      "team_genre_fit": 1,
      "public_sentiment": 4
    },
    "why": [
      "~100 layoffs in Oct 2023; Bloomberg reported the expansion slipped from Feb to June 2024 (confirmed Nov 2023)",
      "2023 Destiny 2 revenue reportedly ~45% below projections; further cuts rumored before launch",
      "Finale of a 10-year saga by the established Destiny team",
      "Post-Lightfall sentiment was low heading into the reveal cycle"
    ],
    "outcome": "Hit",
    "metacritic": 90,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": null,
    "users": null,
    "salesLabel": "Not disclosed; called Destiny 2's most successful expansion (TechRadar)",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Episodes: Echoes, Revenant, Heresy",
    "directorAfter": null,
    "after": "220 laid off and 155 roles moved to SIE less than two months later (July 2024)",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-bungie",
    "criticSource": "critic-bungie",
    "namedPeople": [
      "joe-blackburn",
      "tyson-green",
      "catarina-macedo"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-destiny-2-the-final-shape",
      "mp1st-com-news-report-marathon-and-destiny-2-expansion-delayed-as-layoff",
      "www-techradar-com-gaming-consoles-pc-bungie-has-laid-off-220-employees-l",
      "thegamepost-com-destiny-2-the-final-shape-highest-rated-expansion-franch-2"
    ],
    "unitsSource": "case-bungie",
    "steamSource": "case-bungie",
    "steamLabel": "300K+ peak; dropped ~90% within weeks",
    "fileStatus": null
  },
  {
    "slug": "destiny-2-the-edge-of-fate",
    "title": "Destiny 2: The Edge of Fate",
    "studio": "bungie",
    "publisher": "bungie",
    "platforms": [
      "PS4",
      "PS5",
      "Xbox One",
      "Xbox Series X/S",
      "PC"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2023-01-01",
    "releaseDate": "2025-07-15",
    "releasePrecision": "day",
    "releaseWindow": "Jul 2025",
    "phase": "locked",
    "engine": "Proprietary in-house engine",
    "lead": "Tyson Green (director)",
    "signals": {
      "veteran_exodus": 4,
      "dev_turmoil": 5,
      "publisher_interference": 4,
      "franchise_drift": 6,
      "messaging_over_story": 1,
      "audience_stance": 2,
      "team_genre_fit": 2,
      "public_sentiment": 5
    },
    "why": [
      "Followed July 2024 cuts of 220 roles (including senior leadership) and 155 roles moved to SIE",
      "Bungie switched to two shorter expansions per year; built during the 2024-25 SAG-AFTRA strike",
      "Reset power to 10 and added Portal, Armor 3.0 and gear tiers, previewed as the biggest change since launch (PC Gamer)",
      "Steam player count fell ~90% within weeks of The Final Shape"
    ],
    "outcome": "Flop",
    "metacritic": 62,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": null,
    "users": null,
    "salesLabel": "Not disclosed; Sony booked a $204M Destiny 2 impairment in Nov 2025",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Ash & Iron (free update); Renegades (Dec 2025)",
    "directorAfter": null,
    "after": "Director Tyson Green said the approach 'didn't work'; Destiny 2 content updates ended June 2026",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-bungie",
    "criticSource": "critic-bungie",
    "namedPeople": [
      "tyson-green"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-destiny-2-the-edge-of-fate",
      "opencritic-com-game-18783-game",
      "thegamepost-com-destiny-2-edge-of-fate-overwhelmingly-negative-reviews-s",
      "www-videogameschronicle-com-news-it-didnt-work-destiny-2-director-says-t"
    ],
    "unitsSource": "case-bungie",
    "steamSource": "case-bungie",
    "steamLabel": "~99K launch-day peak, lowest for any expansion",
    "fileStatus": null
  },
  {
    "slug": "marathon",
    "title": "Marathon",
    "studio": "bungie",
    "publisher": "sony-interactive-entertainment",
    "platforms": [
      "PS5",
      "Xbox Series X/S",
      "PC"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2020-01-01",
    "releaseDate": "2026-03-05",
    "releasePrecision": "day",
    "releaseWindow": "Mar 2026",
    "phase": "locked",
    "engine": null,
    "lead": "Joe Ziegler (game director)",
    "signals": {
      "veteran_exodus": 6,
      "dev_turmoil": 8,
      "publisher_interference": 5,
      "franchise_drift": 5,
      "messaging_over_story": 1,
      "audience_stance": 2,
      "team_genre_fit": 7,
      "public_sentiment": 5
    },
    "why": [
      "Original director Chris Barrett removed (reported Mar 2024) and fired; CEO Pete Parsons left Aug 2025",
      "Delayed to 2025 amid Oct 2023 layoffs, then indefinitely in June 2025 after an underwhelming alpha, with tone and visual overhaul",
      "May 2025 art-plagiarism confirmation; Sony said it would take more control of Bungie (Aug 2025)",
      "Bungie's first extraction shooter; later tests drew more positive feedback, Server Slam peaked at 143K on Steam"
    ],
    "outcome": "Mixed",
    "metacritic": 81,
    "metacriticNote": "The case-file face-off labels this figure OpenCritic.",
    "award": null,
    "users": null,
    "salesLabel": "~1.2M copies, ~$55M gross by Mar 25, 2026 (Alinea est.); VGC estimated 2M+ by July 2026",
    "unitsSold": 1.2,
    "steamPeaks": [
      {
        "value": 143300,
        "label": "<87K launch-day peak; Server Slam 143.3K",
        "asOf": null
      }
    ],
    "ownerReview": null,
    "dlc": "Seasons 1-2; Symbiosis update (PvE mode) slated for Dec 2026",
    "directorAfter": null,
    "after": "Bungie admitted it missed player targets; director Ziegler left July 2026; game pivoting to a broader survival game",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-bungie",
    "criticSource": "critic-bungie",
    "namedPeople": [
      "joe-ziegler"
    ],
    "sourceKeys": [
      "opencritic-com-game-20182-marathon",
      "www-videogameschronicle-com-news-analytics-firm-estimates-that-marathon-",
      "www-notebookcheck-net-bungie-asks-sites-to-delay-marathon-reviews-with-r",
      "esports-gg-news-marathon-bungies-marathon-delayed-indefinitely"
    ],
    "unitsSource": "case-bungie",
    "steamSource": "case-bungie",
    "steamLabel": "<87K launch-day peak; Server Slam 143.3K",
    "fileStatus": null
  },
  {
    "slug": "call-of-duty-4-modern-warfare",
    "title": "Call of Duty 4: Modern Warfare",
    "studio": "infinity-ward",
    "publisher": "activision",
    "platforms": [
      "PC",
      "PS3",
      "Xbox 360"
    ],
    "genre": null,
    "coDevelopers": [
      "In-house (Wii port by Treyarch, 2009)"
    ],
    "devStart": "2005-01-01",
    "releaseDate": "2007-11-05",
    "releasePrecision": "day",
    "releaseWindow": "Nov 2007",
    "phase": "locked",
    "engine": "IW 3.0",
    "lead": "Jason West (director)",
    "signals": {
      "veteran_exodus": 0,
      "dev_turmoil": 2,
      "publisher_interference": 2,
      "franchise_drift": 4,
      "messaging_over_story": 0,
      "audience_stance": 0,
      "team_genre_fit": 1,
      "public_sentiment": 1
    },
    "why": [
      "Founding leadership (West, Zampella) intact; ~100-person team over ~2 years (Wikipedia)",
      "Wikipedia reports Activision initially resisted leaving World War II as too risky, and a parallel new-IP prototype competed for staff",
      "Modern setting was a large tonal departure from the WWII series fans knew",
      "Pre-launch Xbox 360 multiplayer beta and PC demo; no notable negative reaction recorded"
    ],
    "outcome": "Hit",
    "metacritic": 94,
    "metacriticNote": "The case-file face-off labels this figure Metacritic.",
    "award": "AIAS Overall Game of the Year; BAFTA Gameplay and Story awards",
    "users": null,
    "salesLabel": "15.7M by Nov 2013; 7M+ by Jan 2008 (top seller of 2007)",
    "unitsSold": 15.7,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Variety Map Pack (4 maps), free on PC via Nvidia sponsorship",
    "directorAfter": null,
    "after": "Studio given large bonuses and creative control of the series in a 2007-08 contract with Activision",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-infinity-ward",
    "criticSource": "critic-infinity-ward",
    "namedPeople": [
      "jason-west"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-call-of-duty-4-modern-warfare"
    ],
    "unitsSource": "case-infinity-ward",
    "steamSource": "case-infinity-ward",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "call-of-duty-modern-warfare-2",
    "title": "Call of Duty: Modern Warfare 2",
    "studio": "infinity-ward",
    "publisher": "activision",
    "platforms": [
      "PC",
      "PS3",
      "Xbox 360"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2007-01-01",
    "releaseDate": "2009-11-10",
    "releasePrecision": "day",
    "releaseWindow": "Nov 2009",
    "phase": "locked",
    "engine": "IW 4.0",
    "lead": "Jason West (director)",
    "signals": {
      "veteran_exodus": 0,
      "dev_turmoil": 2,
      "publisher_interference": 2,
      "franchise_drift": 1,
      "messaging_over_story": 1,
      "audience_stance": 2,
      "team_genre_fit": 0,
      "public_sentiment": 3
    },
    "why": [
      "Same leadership and team as COD4",
      "'No Russian' footage leaked before release",
      "PC version dropped dedicated servers; a petition passed 150,000 signatures in ten days and Activision's CEO defended the call as an 'easier multiplayer experience' (Wikipedia)",
      "Direct sequel to COD4 in tone and setting"
    ],
    "outcome": "Hit",
    "metacritic": 94,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "GameTrailers Game of the Year 2009; AIAS Action Game of the Year",
    "users": null,
    "salesLabel": "~$310M day one; $1B+ by Jan 2010; 22.7M units by Nov 2013 (IGN)",
    "unitsSold": 22.7,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Stimulus and Resurgence map packs (2010); Campaign Remastered (2020)",
    "directorAfter": null,
    "after": "Activision fired West and Zampella four months later (March 2010)",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-infinity-ward",
    "criticSource": "critic-infinity-ward",
    "namedPeople": [
      "jason-west"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-call-of-duty-modern-warfare-2"
    ],
    "unitsSource": "case-infinity-ward",
    "steamSource": "case-infinity-ward",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "call-of-duty-modern-warfare-3",
    "title": "Call of Duty: Modern Warfare 3",
    "studio": "infinity-ward",
    "publisher": "activision",
    "platforms": [
      "PC",
      "PS3",
      "Xbox 360",
      "Wii"
    ],
    "genre": null,
    "coDevelopers": [
      "Sledgehammer Games (co-developer); Raven Software (multiplayer); Treyarch (Wii)"
    ],
    "devStart": "2010-01-01",
    "releaseDate": "2011-11-08",
    "releasePrecision": "day",
    "releaseWindow": "Nov 2011",
    "phase": "locked",
    "engine": "IW 5.0 (unofficial)",
    "lead": "Glen Schofield & Bret Robbins (directors, Sledgehammer)",
    "signals": {
      "veteran_exodus": 8,
      "dev_turmoil": 6,
      "publisher_interference": 6,
      "franchise_drift": 1,
      "messaging_over_story": 1,
      "audience_stance": 1,
      "team_genre_fit": 3,
      "public_sentiment": 2
    },
    "why": [
      "West and Zampella fired March 2010; Game Informer counted at least 20 departures by April 2010, including multiple lead designers and animators who joined Respawn",
      "Activision brought in Sledgehammer and Raven mid-development; game revealed via a large leak (Kotaku, May 2011)",
      "Publisher-driven rebuild under a fixed annual date; Sledgehammer reportedly targeted a 95+ Metacritic",
      "Direct continuation of the MW trilogy, so little franchise drift"
    ],
    "outcome": "Hit",
    "metacritic": 88,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "Spike VGA Best Shooter 2011; AIAS Action Game of the Year",
    "users": null,
    "salesLabel": "$400M day one; $1B in 16 days; 26.5M by Nov 2013 (IGN)",
    "unitsSold": 26.5,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Call of Duty Elite subscription with ~20+ DLC drops (2011-12)",
    "directorAfter": null,
    "after": "Rubric miss: despite the exodus it became the series' best seller; critics faulted lack of innovation",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-infinity-ward",
    "criticSource": "critic-infinity-ward",
    "namedPeople": [
      "glen-schofield",
      "bret-robbins"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-call-of-duty-modern-warfare-3",
      "www-gameinformer-com-b-news-archive-2010-04-23-four-more-join-infinity-w-2"
    ],
    "unitsSource": "case-infinity-ward",
    "steamSource": "case-infinity-ward",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "call-of-duty-ghosts",
    "title": "Call of Duty: Ghosts",
    "studio": "infinity-ward",
    "publisher": "activision",
    "platforms": [
      "PC",
      "PS3",
      "Xbox 360",
      "Wii U",
      "PS4",
      "Xbox One"
    ],
    "genre": null,
    "coDevelopers": [
      "Neversoft (Extinction), Raven Software (multiplayer), Certain Affinity, Treyarch (Wii U)"
    ],
    "devStart": "2011-01-01",
    "releaseDate": "2013-11-05",
    "releasePrecision": "day",
    "releaseWindow": "Nov 2013",
    "phase": "locked",
    "engine": "IW 6.0",
    "lead": "Stephen Gaghan (writer); director not disclosed",
    "signals": {
      "veteran_exodus": 5,
      "dev_turmoil": 4,
      "publisher_interference": 3,
      "franchise_drift": 3,
      "messaging_over_story": 1,
      "audience_stance": 1,
      "team_genre_fit": 3,
      "public_sentiment": 4
    },
    "why": [
      "First Infinity Ward game built entirely by the post-2010 team, with heavy support-studio involvement",
      "Six platforms across a console transition; 'new engine' later clarified as an upgraded IW engine; Xbox One ran at 720p and PS4 needed a day-one patch for 1080p",
      "Activision told investors to expect lower sales than Black Ops II before launch",
      "New sub-series and characters (incl. dog Riley) instead of the Modern Warfare cast"
    ],
    "outcome": "Mixed",
    "metacritic": 78,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": null,
    "users": null,
    "salesLabel": "19M+ physical by Feb 2014; below Black Ops II and Activision expectations",
    "unitsSold": 19,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Four map packs (Onslaught, Devastation, Invasion, Nemesis) in 2014",
    "directorAfter": null,
    "after": "Studio moved to a three-year cycle; Neversoft merged into Infinity Ward in May 2014",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-infinity-ward",
    "criticSource": "critic-infinity-ward",
    "namedPeople": [
      "stephen-gaghan"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-call-of-duty-ghosts",
      "en-wikipedia-org-wiki-infinity-ward-2"
    ],
    "unitsSource": "case-infinity-ward",
    "steamSource": "case-infinity-ward",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "call-of-duty-infinite-warfare",
    "title": "Call of Duty: Infinite Warfare",
    "studio": "infinity-ward",
    "publisher": "activision",
    "platforms": [
      "PC",
      "PS4",
      "Xbox One"
    ],
    "genre": null,
    "coDevelopers": [
      "Raven Software (assist)"
    ],
    "devStart": "2014-01-01",
    "releaseDate": "2016-11-04",
    "releasePrecision": "day",
    "releaseWindow": "Nov 2016",
    "phase": "locked",
    "engine": "IW 7.0",
    "lead": "Jordan Hirsh (director)",
    "signals": {
      "veteran_exodus": 3,
      "dev_turmoil": 2,
      "publisher_interference": 3,
      "franchise_drift": 7,
      "messaging_over_story": 1,
      "audience_stance": 2,
      "team_genre_fit": 4,
      "public_sentiment": 9
    },
    "why": [
      "First game on Activision's three-year cycle, giving more dev time (started 2014)",
      "Reveal trailer became the second-most-disliked YouTube video at the time (~3.96M dislikes)",
      "Space-combat sci-fi setting was far from the boots-on-the-ground identity; Activision's CEO publicly acknowledged fans wanting 'boots-on-the-ground' play",
      "Modern Warfare Remastered sold only in premium bundles, a publisher packaging call"
    ],
    "outcome": "Mixed",
    "metacritic": 77,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": null,
    "users": null,
    "salesLabel": "1.8M US first week; ~50% below Black Ops III; Activision said it 'didn't resonate with fans' (Feb 2017)",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Four map packs in 2017 (Sabotage, Continuum, Absolution, Retribution)",
    "directorAfter": null,
    "after": "Studio assisted Sledgehammer on WWII (2017), then pivoted back to Modern Warfare",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-infinity-ward",
    "criticSource": "critic-infinity-ward",
    "namedPeople": [
      "jordan-hirsh"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-call-of-duty-infinite-warfare"
    ],
    "unitsSource": "case-infinity-ward",
    "steamSource": "case-infinity-ward",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "call-of-duty-modern-warfare-2019",
    "title": "Call of Duty: Modern Warfare (2019)",
    "studio": "infinity-ward",
    "publisher": "activision",
    "platforms": [
      "PC",
      "PS4",
      "Xbox One"
    ],
    "genre": null,
    "coDevelopers": [
      "In-house with support studios (Beenox PC)"
    ],
    "devStart": "2016-01-01",
    "releaseDate": "2019-10-25",
    "releasePrecision": "day",
    "releaseWindow": "Oct 2019",
    "phase": "locked",
    "engine": "New in-house IW engine (ray tracing, photogrammetry)",
    "lead": "Taylor Kurosaki & Jacob Minkoff (campaign directors)",
    "signals": {
      "veteran_exodus": 2,
      "dev_turmoil": 2,
      "publisher_interference": 1,
      "franchise_drift": 2,
      "messaging_over_story": 2,
      "audience_stance": 1,
      "team_genre_fit": 1,
      "public_sentiment": 2
    },
    "why": [
      "Charlie Intel/Game Informer: ideas began before Infinite Warfare shipped; Minkoff called it 'the easiest development of my career'",
      "New purpose-built engine was the main technical risk (MP1st)",
      "Back-to-roots reboot of Modern Warfare after the sci-fi detour",
      "Activision said the beta was the biggest in series history; minimap removal drew complaints"
    ],
    "outcome": "Hit",
    "metacritic": 84,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": null,
    "users": null,
    "salesLabel": "$600M+ sell-through in 3 days; biggest digital launch in Activision history (Oct 2019)",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Free seasonal content, no season pass; Warzone (Mar 2020)",
    "directorAfter": null,
    "after": "Spawned Warzone; campaign directors Kurosaki and Minkoff left in May 2021",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-infinity-ward",
    "criticSource": "critic-infinity-ward",
    "namedPeople": [
      "taylor-kurosaki",
      "jacob-minkoff"
    ],
    "sourceKeys": [
      "mein-mmo-de-en-cod-modern-warfare-review-first-reviews-on-metacritic-436",
      "gematsu-com-2019-10-call-of-duty-modern-warfare-earns-over-600-million-i",
      "www-levelup-com-noticias-la-beta-de-modern-warfare-fue-la-mas-popular-en",
      "www-charlieintel-com-modern-warfare-gameinformer-interviews-infinity-war"
    ],
    "unitsSource": "case-infinity-ward",
    "steamSource": "case-infinity-ward",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "call-of-duty-warzone",
    "title": "Call of Duty: Warzone",
    "studio": "infinity-ward",
    "publisher": "activision",
    "platforms": [
      "PC",
      "PS4",
      "Xbox One"
    ],
    "genre": null,
    "coDevelopers": [
      "Raven Software (co-developer)"
    ],
    "devStart": "2018-01-01",
    "releaseDate": "2020-03-10",
    "releasePrecision": "day",
    "releaseWindow": "Mar 2020",
    "phase": "locked",
    "engine": "IW engine (Modern Warfare 2019)",
    "lead": "Not disclosed",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 2,
      "publisher_interference": 2,
      "franchise_drift": 4,
      "messaging_over_story": 0,
      "audience_stance": 1,
      "team_genre_fit": 4,
      "public_sentiment": 2
    },
    "why": [
      "Free-to-play battle royale was a new format for Infinity Ward and Raven",
      "Built on the 2019 Modern Warfare tech and team; launched shortly after MW2019",
      "Surprise March 2020 launch left little pre-launch sentiment to judge"
    ],
    "outcome": "Hit",
    "metacritic": 80,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "Nominated: Best Multiplayer, Best Ongoing Game (The Game Awards 2020)",
    "users": null,
    "salesLabel": "Free-to-play: 50M+ downloads in first month; 100M+ by Apr 2021",
    "unitsSold": 100,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Seasonal live content; replaced by Warzone 2.0 (Nov 16, 2022); original servers shut Sep 21, 2023",
    "directorAfter": null,
    "after": "Became the franchise's ongoing live platform",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-infinity-ward",
    "criticSource": "critic-infinity-ward",
    "namedPeople": [],
    "sourceKeys": [
      "en-wikipedia-org-wiki-call-of-duty-warzone-2020-video-game"
    ],
    "unitsSource": "case-infinity-ward",
    "steamSource": "case-infinity-ward",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "call-of-duty-modern-warfare-ii-2022",
    "title": "Call of Duty: Modern Warfare II (2022)",
    "studio": "infinity-ward",
    "publisher": "activision",
    "platforms": [
      "PC",
      "PS4",
      "PS5",
      "Xbox One",
      "Xbox Series X/S"
    ],
    "genre": null,
    "coDevelopers": [
      "Raven Software (Warzone 2.0)"
    ],
    "devStart": "2020-01-01",
    "releaseDate": "2022-10-28",
    "releasePrecision": "day",
    "releaseWindow": "Oct 2022",
    "phase": "locked",
    "engine": "New shared Call of Duty engine",
    "lead": "Unknown",
    "signals": {
      "veteran_exodus": 4,
      "dev_turmoil": 3,
      "publisher_interference": 3,
      "franchise_drift": 2,
      "messaging_over_story": 1,
      "audience_stance": 3,
      "team_genre_fit": 1,
      "public_sentiment": 4
    },
    "why": [
      "Campaign directors Taylor Kurosaki and Jacob Minkoff left Infinity Ward in May 2021 (PC Gamer)",
      "Shipped alongside Warzone 2.0 on a new engine shared by all CoD studios (GosuGamers)",
      "Infinity Ward publicly declined beta requests to restore minimap red dots; streamer TeeP said the studio 'doesn't care' (Gfinity)"
    ],
    "outcome": "Solid",
    "metacritic": 75,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": null,
    "users": null,
    "salesLabel": "$800M in 3 days; $1B+ in 10 days, fastest in franchise history (Activision, Nov 2022)",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Seasonal content; Warzone 2.0; content carried into MW3 (2023)",
    "directorAfter": null,
    "after": "Studio stayed lead; assisted Sledgehammer on MW3 (2023) and Treyarch on Black Ops 6",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-infinity-ward",
    "criticSource": "critic-infinity-ward",
    "namedPeople": [],
    "sourceKeys": [
      "www-windowscentral-com-gaming-call-of-duty-modern-warfare-2-crosses-doll",
      "opencritic-com-game-13349-call-of-duty-modern-warfare-ii-2022-reviews",
      "www-gfinityesports-com-article-modern-warfare-2-player-feedback",
      "www-pcgamer-com-uk-call-of-duty-modern-warfares-narrative-and-design-dir"
    ],
    "unitsSource": "case-infinity-ward",
    "steamSource": "case-infinity-ward",
    "steamLabel": "Mixed (5.9 per Gamepressure)",
    "fileStatus": null
  },
  {
    "slug": "call-of-duty-modern-warfare-4",
    "title": "Call of Duty: Modern Warfare 4",
    "studio": "infinity-ward",
    "publisher": "activision",
    "platforms": [
      "PC",
      "PS5",
      "Xbox Series X/S",
      "Switch 2"
    ],
    "genre": null,
    "coDevelopers": [
      "10 support studios incl. Treyarch, Sledgehammer, Raven; Beenox (PC); Digital Legends (Switch 2)"
    ],
    "devStart": "2023-01-01",
    "releaseDate": "2026-10-23",
    "releasePrecision": "day",
    "releaseWindow": "Oct 23, 2026",
    "phase": "post_launch",
    "engine": "IW 9.0",
    "lead": "Mark Grigsby & Jack O'Hara (co-studio heads); Jeff Negus (narrative director)",
    "signals": {
      "veteran_exodus": 2,
      "dev_turmoil": 3,
      "publisher_interference": 4,
      "franchise_drift": 2,
      "messaging_over_story": 3,
      "audience_stance": 2,
      "team_genre_fit": 1,
      "public_sentiment": 4
    },
    "why": [
      "Lead team stable under co-heads Grigsby and O'Hara; 10 extra studios and a first Switch 2 port add coordination load",
      "Microsoft pulled CoD from day-one Game Pass (announced April 2026) after Black Ops 7's weak year and Activision's Dec 2025 'no back-to-back' reset",
      "North Korean invasion campaign pitched as 'ripped from the headlines' drew criticism (Wikipedia)",
      "Beta Steam peak 115,145 then fell 65%+ amid mixed reviews; but #1 Steam top seller and early critic reviews averaging 84"
    ],
    "outcome": "Pending",
    "metacritic": 84,
    "metacriticNote": "The case-file face-off labels this figure OpenCritic.",
    "award": null,
    "users": null,
    "salesLabel": "Not disclosed (launched Oct 23, 2026)",
    "unitsSold": null,
    "steamPeaks": [
      {
        "value": 115145,
        "label": "Beta peak 115,145 (Aug 21, 2026); early-access reviews ~87% positive",
        "asOf": "2026-08-21"
      }
    ],
    "ownerReview": null,
    "dlc": "Seasonal content planned; DMZ mode at launch",
    "directorAfter": null,
    "after": "Early read: campaign reviews strongest since MW2019; multiplayer verdict pending",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-infinity-ward",
    "criticSource": "critic-infinity-ward",
    "namedPeople": [
      "mark-grigsby",
      "jack-ohara",
      "jeff-negus"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-call-of-duty-modern-warfare-4",
      "opencritic-com-game-20690-view",
      "notebookcheck-net-call-of-duty-modern-warfare-4-beta-steam-player-count-",
      "insider-gaming-com-modern-warfare-4-emerges-best-steam-rating-decade"
    ],
    "unitsSource": "case-infinity-ward",
    "steamSource": "case-infinity-ward",
    "steamLabel": "Beta peak 115,145 (Aug 21, 2026); early-access reviews ~87% positive",
    "fileStatus": null
  },
  {
    "slug": "resistance-fall-of-man",
    "title": "Resistance: Fall of Man",
    "studio": "insomniac",
    "publisher": "sony-computer-entertainment",
    "platforms": [
      "PS3"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2004-01-01",
    "releaseDate": "2006-11-17",
    "releasePrecision": "day",
    "releaseWindow": "Nov 2006",
    "phase": "locked",
    "engine": "Insomniac proprietary engine",
    "lead": "Ted Price (director)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 4,
      "publisher_interference": 3,
      "franchise_drift": 5,
      "messaging_over_story": 0,
      "audience_stance": 0,
      "team_genre_fit": 5,
      "public_sentiment": 3
    },
    "why": [
      "PS3 launch title: new hardware and a date fixed to the console launch (Wikipedia)",
      "New gritty sci-fi shooter IP from a studio known for Spyro and Ratchet & Clank platformers",
      "No prior Insomniac first-person shooter shipped; first shown at E3 2005 as 'I-8'"
    ],
    "outcome": "Hit",
    "metacritic": 86,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "IGN & GameSpot PS3 Game of the Year 2006",
    "users": null,
    "salesLabel": "2.1M+ worldwide by Sep 30, 2007",
    "unitsSold": 2.1,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Two map packs (Jun & Nov 2007), made free Dec 2008",
    "directorAfter": null,
    "after": "Became a PS3 tentpole; Resistance 2 followed in 2008",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-insomniac",
    "criticSource": "critic-insomniac",
    "namedPeople": [
      "ted-price"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-resistance-fall-of-man"
    ],
    "unitsSource": "case-insomniac",
    "steamSource": "case-insomniac",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "ratchet-and-clank-future-tools-of-destruction",
    "title": "Ratchet & Clank Future: Tools of Destruction",
    "studio": "insomniac",
    "publisher": "sony-computer-entertainment",
    "platforms": [
      "PS3"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2006-01-01",
    "releaseDate": "2007-10-23",
    "releasePrecision": "day",
    "releaseWindow": "Oct 2007",
    "phase": "locked",
    "engine": null,
    "lead": "Brian Allgeier (director)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 3,
      "publisher_interference": 1,
      "franchise_drift": 1,
      "messaging_over_story": 0,
      "audience_stance": 0,
      "team_genre_fit": 0,
      "public_sentiment": 2
    },
    "why": [
      "First Ratchet & Clank on new PS3 hardware, announced with a GDC 2006 tech demo",
      "Core series team and tone retained; studio's home franchise",
      "No pre-launch turmoil reported"
    ],
    "outcome": "Solid",
    "metacritic": 89,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "Spike VGA Best PS3 Game 2007",
    "users": null,
    "salesLabel": "~75K US in Oct 2007 launch month; lifetime not disclosed",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Quest for Booty (standalone downloadable follow-up)",
    "directorAfter": null,
    "after": "Future saga continued with Quest for Booty and A Crack in Time",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-insomniac",
    "criticSource": "critic-insomniac",
    "namedPeople": [
      "brian-allgeier"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-ratchet-26-clank-future-tools-of-destruction",
      "www-thegamer-com-playstation-ratchet-clank-best-game-ranked"
    ],
    "unitsSource": "case-insomniac",
    "steamSource": "case-insomniac",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "resistance-2",
    "title": "Resistance 2",
    "studio": "insomniac",
    "publisher": "sony-computer-entertainment",
    "platforms": [
      "PS3"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2007-01-01",
    "releaseDate": "2008-11-04",
    "releasePrecision": "day",
    "releaseWindow": "Nov 2008",
    "phase": "locked",
    "engine": null,
    "lead": "Ted Price (director)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 2,
      "publisher_interference": 1,
      "franchise_drift": 4,
      "messaging_over_story": 0,
      "audience_stance": 0,
      "team_genre_fit": 1,
      "public_sentiment": 2
    },
    "why": [
      "Same director and team as the first game",
      "Core mechanics changed before launch: regenerating health, two-weapon limit, weapon wheel removed (Wikipedia)",
      "Public multiplayer beta ran Oct 24-29, 2008"
    ],
    "outcome": "Hit",
    "metacritic": 87,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "GameTrailers Best First-Person Shooter 2008",
    "users": null,
    "salesLabel": "3M+ worldwide by Jan 2012",
    "unitsSold": 3,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Meltdown mode update; PlayStation Home content",
    "directorAfter": null,
    "after": "Insomniac's James Stevenson later called it 'a failure' for hardcore fans; Resistance 3 reverted changes",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-insomniac",
    "criticSource": "critic-insomniac",
    "namedPeople": [
      "ted-price"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-resistance-2"
    ],
    "unitsSource": "case-insomniac",
    "steamSource": "case-insomniac",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "ratchet-and-clank-future-a-crack-in-time",
    "title": "Ratchet & Clank Future: A Crack in Time",
    "studio": "insomniac",
    "publisher": "sony-computer-entertainment",
    "platforms": [
      "PS3"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2008-01-01",
    "releaseDate": "2009-10-27",
    "releasePrecision": "day",
    "releaseWindow": "Oct 2009",
    "phase": "locked",
    "engine": null,
    "lead": "Not verified",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 2,
      "publisher_interference": 1,
      "franchise_drift": 1,
      "messaging_over_story": 0,
      "audience_stance": 0,
      "team_genre_fit": 0,
      "public_sentiment": 1
    },
    "why": [
      "Third Future-saga entry from the series' home team",
      "No reported restarts or delays",
      "Strong review scores from 1UP, IGN, Game Informer at launch"
    ],
    "outcome": "Solid",
    "metacritic": 87,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": null,
    "users": null,
    "salesLabel": "~1.9M lifetime (VGChartz estimate)",
    "unitsSold": 1.9,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "None noted",
    "directorAfter": null,
    "after": "Insomniac's next move was multiplatform: Fuse with EA Partners",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-insomniac",
    "criticSource": "critic-insomniac",
    "namedPeople": [],
    "sourceKeys": [
      "www-vgchartz-com-game-32975-ratchet-amp-clank-future-a-crack-in-time-sal",
      "www-vgchartz-com-game-32975-ratchet-amp-clank-future-a-crack-in-time-rev",
      "www-thegamer-com-playstation-ratchet-clank-best-game-ranked-2"
    ],
    "unitsSource": "case-insomniac",
    "steamSource": "case-insomniac",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "resistance-3",
    "title": "Resistance 3",
    "studio": "insomniac",
    "publisher": "sony-computer-entertainment",
    "platforms": [
      "PS3"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2009-01-01",
    "releaseDate": "2011-09-06",
    "releasePrecision": "day",
    "releaseWindow": "Sep 2011",
    "phase": "locked",
    "engine": null,
    "lead": "Marcus Smith (director)",
    "signals": {
      "veteran_exodus": 2,
      "dev_turmoil": 3,
      "publisher_interference": 2,
      "franchise_drift": 3,
      "messaging_over_story": 0,
      "audience_stance": 1,
      "team_genre_fit": 0,
      "public_sentiment": 4
    },
    "why": [
      "Director handed from Ted Price to Marcus Smith",
      "Studio split across Resistance 3 and the EA multiplatform project (announced May 2010)",
      "Weapon wheel and health bar restored after Resistance 2's mechanics drew fan complaints",
      "Series momentum softened after Resistance 2's divided fan reaction"
    ],
    "outcome": "Mixed",
    "metacritic": 83,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": null,
    "users": null,
    "salesLabel": "180K US in Sep 2011; called a commercial failure (Wikipedia)",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Survival and Brutality packs",
    "directorAfter": null,
    "after": "Jan 2012: Ted Price said Insomniac would make no more Resistance games; servers shut 2014",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-insomniac",
    "criticSource": "critic-insomniac",
    "namedPeople": [
      "marcus-smith"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-resistance-3",
      "gamedeveloper-com-business-insomniac-games-walks-away-from-i-resistance-"
    ],
    "unitsSource": "case-insomniac",
    "steamSource": "case-insomniac",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "fuse",
    "title": "Fuse",
    "studio": "insomniac",
    "publisher": "electronic-arts-ea-partners",
    "platforms": [
      "PS3",
      "Xbox 360"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2010-01-01",
    "releaseDate": "2013-05-28",
    "releasePrecision": "day",
    "releaseWindow": "May 2013",
    "phase": "locked",
    "engine": "Insomniac in-house engine",
    "lead": "Brian Allgeier (director)",
    "signals": {
      "veteran_exodus": 2,
      "dev_turmoil": 7,
      "publisher_interference": 4,
      "franchise_drift": 7,
      "messaging_over_story": 2,
      "audience_stance": 1,
      "team_genre_fit": 3,
      "public_sentiment": 7
    },
    "why": [
      "Revealed as Overstrike (E3 2011), reworked and rebranded as Fuse in Aug 2012",
      "Allgeier told IGN focus tests saw the stylized look as 'a game for their younger brother', prompting an older-appeal pivot",
      "Delayed from March 2013 per EA's Q3 earnings",
      "Re-reveal criticized as generic; first multiplatform and first non-Sony publisher in years"
    ],
    "outcome": "Flop",
    "metacritic": 63,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": null,
    "users": null,
    "salesLabel": "Not disclosed; debuted #37 in UK all-format chart",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Not documented",
    "directorAfter": null,
    "after": "Critical and commercial failure for EA; Insomniac moved to Microsoft for Sunset Overdrive",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-insomniac",
    "criticSource": "critic-insomniac",
    "namedPeople": [
      "brian-allgeier"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-fuse-video-game",
      "www-thesixthaxis-com-2012-09-29-focus-groups-said-overstrikes-style-was-",
      "www-gamespot-com-news-insomniacs-fuse-delayed-6403180"
    ],
    "unitsSource": "case-insomniac",
    "steamSource": "case-insomniac",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "sunset-overdrive",
    "title": "Sunset Overdrive",
    "studio": "insomniac",
    "publisher": "microsoft-studios",
    "platforms": [
      "Xbox One",
      "PC (2018)"
    ],
    "genre": null,
    "coDevelopers": [
      "In-house (PC port: Blind Squirrel Games, 2018)"
    ],
    "devStart": "2011-01-01",
    "releaseDate": "2014-10-28",
    "releasePrecision": "day",
    "releaseWindow": "Oct 2014",
    "phase": "locked",
    "engine": "Insomniac in-house engine (reworked for Xbox One)",
    "lead": "Drew Murray & Marcus Smith (creative directors)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 3,
      "publisher_interference": 2,
      "franchise_drift": 3,
      "messaging_over_story": 0,
      "audience_stance": 0,
      "team_genre_fit": 3,
      "public_sentiment": 3
    },
    "why": [
      "New IP with Insomniac's irreverent tone; studio kept IP ownership",
      "New publisher and new hardware; engine reworked for Xbox One",
      "First open-world game for the studio"
    ],
    "outcome": "Mixed",
    "metacritic": 81,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "IGN Best Xbox One Game 2014",
    "users": null,
    "salesLabel": "~1.9M; leaked data: $49.7M net sales vs $42.6M budget",
    "unitsSold": 1.9,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Mystery of the Mooil Rig (Dec 2014); Dawn of the Rise of the Fallen Machine (Apr 2015)",
    "directorAfter": null,
    "after": "Leaked materials: a sequel started 2015 was cancelled in 2016 to prioritize Spider-Man",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-insomniac",
    "criticSource": "critic-insomniac",
    "namedPeople": [
      "drew-murray",
      "marcus-smith"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-sunset-overdrive"
    ],
    "unitsSource": "case-insomniac",
    "steamSource": "case-insomniac",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "ratchet-and-clank-2016",
    "title": "Ratchet & Clank (2016)",
    "studio": "insomniac",
    "publisher": "sony-interactive-entertainment",
    "platforms": [
      "PS4"
    ],
    "genre": null,
    "coDevelopers": [
      "Insomniac Burbank + North Carolina"
    ],
    "devStart": "2014-01-01",
    "releaseDate": "2016-04-12",
    "releasePrecision": "day",
    "releaseWindow": "Apr 2016",
    "phase": "locked",
    "engine": "Insomniac in-house engine",
    "lead": "Shaun McCabe, Chad Dezern, Brian Allgeier (directors)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 3,
      "publisher_interference": 3,
      "franchise_drift": 1,
      "messaging_over_story": 0,
      "audience_stance": 0,
      "team_genre_fit": 0,
      "public_sentiment": 3
    },
    "why": [
      "Slipped from 2015 to April 2016 to align with the film and add polish",
      "Developed in parallel with the movie, sharing assets",
      "Reimagining of the studio's own 2002 game by veteran directors"
    ],
    "outcome": "Hit",
    "metacritic": 85,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "D.I.C.E. Family Game of the Year",
    "users": null,
    "salesLabel": "~7M (Dec 2023 leaked data); series' fastest seller at launch",
    "unitsSold": 7,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "None",
    "directorAfter": null,
    "after": "Insomniac's community director called it the studio's most successful game (2018); Spider-Man followed",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-insomniac",
    "criticSource": "critic-insomniac",
    "namedPeople": [
      "shaun-mccabe",
      "chad-dezern",
      "brian-allgeier"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-ratchet-26-clank-2016-video-game",
      "www-kitguru-net-gaming-damien-cox-insomniacs-ratchet-clank-remake-is-its"
    ],
    "unitsSource": "case-insomniac",
    "steamSource": "case-insomniac",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "marvels-spider-man",
    "title": "Marvel's Spider-Man",
    "studio": "insomniac",
    "publisher": "sony-interactive-entertainment",
    "platforms": [
      "PS4",
      "PS5 (2020)",
      "PC (2022)"
    ],
    "genre": null,
    "coDevelopers": [
      "In-house (PC: Nixxes Software)"
    ],
    "devStart": "2014-01-01",
    "releaseDate": "2018-09-07",
    "releasePrecision": "day",
    "releaseWindow": "Sep 2018",
    "phase": "locked",
    "engine": "Insomniac in-house engine",
    "lead": "Bryan Intihar (creative director)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 2,
      "publisher_interference": 1,
      "franchise_drift": 3,
      "messaging_over_story": 0,
      "audience_stance": 1,
      "team_genre_fit": 3,
      "public_sentiment": 2
    },
    "why": [
      "~4-year development by a stable team",
      "First licensed superhero game; open-world experience from Sunset Overdrive",
      "Pre-launch 'puddle-gate' downgrade claims; Insomniac denied a downgrade with humor"
    ],
    "outcome": "Hit",
    "metacritic": 87,
    "metacriticNote": "The case-file face-off labels this figure Metacritic.",
    "award": "Game of the Year (Shacknews, The Verge)",
    "users": null,
    "salesLabel": "20M+ (PlayStation marketing email, ~2020); 13.2M by Jul 2019",
    "unitsSold": 20,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "The City That Never Sleeps (3 episodes, Oct-Dec 2018)",
    "directorAfter": null,
    "after": "Sony announced acquiring Insomniac in Aug 2019",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-insomniac",
    "criticSource": "critic-insomniac",
    "namedPeople": [
      "bryan-intihar"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-marvel-27s-spider-man-video-game",
      "www-thegamer-com-spider-man-20-million-copies-sold"
    ],
    "unitsSource": "case-insomniac",
    "steamSource": "case-insomniac",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "marvels-spider-man-miles-morales",
    "title": "Marvel's Spider-Man: Miles Morales",
    "studio": "insomniac",
    "publisher": "sony-interactive-entertainment",
    "platforms": [
      "PS4",
      "PS5",
      "PC (2022)"
    ],
    "genre": null,
    "coDevelopers": [
      "In-house (PC: Nixxes Software)"
    ],
    "devStart": "2018-01-01",
    "releaseDate": "2020-11-12",
    "releasePrecision": "day",
    "releaseWindow": "Nov 2020",
    "phase": "locked",
    "engine": null,
    "lead": "Brian Horton (director)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 4,
      "publisher_interference": 3,
      "franchise_drift": 1,
      "messaging_over_story": 0,
      "audience_stance": 0,
      "team_genre_fit": 0,
      "public_sentiment": 2
    },
    "why": [
      "PS5 launch title built during the pandemic",
      "Smaller scope; Sony's Simon Rutter called it 'an expansion', Insomniac called it standalone",
      "Same universe, engine lineage and team as 2018's hit"
    ],
    "outcome": "Hit",
    "metacritic": 85,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "BAFTA Music; D.I.C.E. Outstanding Achievement in Character",
    "users": null,
    "salesLabel": "6.5M+ by Jul 2021; ~14.4M by Jun 2023 (leaked data)",
    "unitsSold": 14.4,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "None (Ultimate Edition bundled Spider-Man Remastered)",
    "directorAfter": null,
    "after": "Spider-Man 2 and Wolverine announced Sep 2021",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-insomniac",
    "criticSource": "critic-insomniac",
    "namedPeople": [
      "brian-horton"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-marvel-27s-spider-man-miles-morales",
      "gamingbolt-com-marvels-spider-man-miles-morales-has-sold-over-10-2-milli"
    ],
    "unitsSource": "case-insomniac",
    "steamSource": "case-insomniac",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "ratchet-and-clank-rift-apart",
    "title": "Ratchet & Clank: Rift Apart",
    "studio": "insomniac",
    "publisher": "sony-interactive-entertainment",
    "platforms": [
      "PS5",
      "PC (2023)"
    ],
    "genre": null,
    "coDevelopers": [
      "In-house (PC: Nixxes Software)"
    ],
    "devStart": "2019-01-01",
    "releaseDate": "2021-06-11",
    "releasePrecision": "day",
    "releaseWindow": "Jun 2021",
    "phase": "locked",
    "engine": null,
    "lead": "Marcus Smith (creative director), Mike Daly (game director)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 3,
      "publisher_interference": 1,
      "franchise_drift": 1,
      "messaging_over_story": 0,
      "audience_stance": 0,
      "team_genre_fit": 0,
      "public_sentiment": 1
    },
    "why": [
      "New-hardware showcase built through the pandemic",
      "Staff publicly said they shipped it on 40-hour weeks without crunch",
      "Well-received gameplay demos at Gamescom 2020 and State of Play 2021"
    ],
    "outcome": "Hit",
    "metacritic": 88,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": null,
    "users": null,
    "salesLabel": "1.1M+ by Jul 2021; 3.97M+ by Jun 2023",
    "unitsSold": 3.97,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "None; PC port Jul 2023",
    "directorAfter": null,
    "after": "Studio focus shifted to Spider-Man 2 and Wolverine",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-insomniac",
    "criticSource": "critic-insomniac",
    "namedPeople": [
      "marcus-smith-creative-director",
      "mike-daly"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-rift-apart",
      "videogameschronicle-com-news-review-round-up-ratchet-clank-rift-apart-is",
      "gameworldobserver-com-2021-06-09-insomniac-employees-on-making-ratchet-c"
    ],
    "unitsSource": "case-insomniac",
    "steamSource": "case-insomniac",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "marvels-spider-man-2",
    "title": "Marvel's Spider-Man 2",
    "studio": "insomniac",
    "publisher": "sony-interactive-entertainment",
    "platforms": [
      "PS5",
      "PC (2025)"
    ],
    "genre": null,
    "coDevelopers": [
      "In-house (PC: Nixxes Software)"
    ],
    "devStart": "2019-01-01",
    "releaseDate": "2023-10-20",
    "releasePrecision": "day",
    "releaseWindow": "Oct 2023",
    "phase": "locked",
    "engine": null,
    "lead": "Bryan Intihar (creative director), Ryan Smith (game director)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 2,
      "publisher_interference": 2,
      "franchise_drift": 1,
      "messaging_over_story": 0,
      "audience_stance": 1,
      "team_genre_fit": 0,
      "public_sentiment": 1
    },
    "why": [
      "Returning creative and game directors from the 2018 game",
      "Direct sequel in the studio's proven formula",
      "Budget ($315M per leaked data) only became public after launch"
    ],
    "outcome": "Hit",
    "metacritic": 90,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "D.I.C.E. Action Game of the Year (6 wins)",
    "users": null,
    "salesLabel": "2.5M in 24h; 11M+ by Apr 2024; 18M+ by Aug 2026",
    "unitsSold": 18,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "No story DLC; New Game+ added Mar 2024; PC port Jan 2025 (MC 76)",
    "directorAfter": null,
    "after": "Dec 2023 ransomware leak; Feb 2024 Sony layoffs hit Insomniac despite the sales",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-insomniac",
    "criticSource": "critic-insomniac",
    "namedPeople": [
      "bryan-intihar-creative-director",
      "ryan-smith"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-marvel-27s-spider-man-2",
      "mp1st-com-news-marvels-spider-man-2-budget-was-315-million-leaks-reveal"
    ],
    "unitsSource": "case-insomniac",
    "steamSource": "case-insomniac",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "marvels-wolverine",
    "title": "Marvel's Wolverine",
    "studio": "insomniac",
    "publisher": "sony-interactive-entertainment",
    "platforms": [
      "PS5"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2021-01-01",
    "releaseDate": "2026-09-15",
    "releasePrecision": "day",
    "releaseWindow": "Sep 15, 2026",
    "phase": "post_launch",
    "engine": null,
    "lead": "Marcus Smith (creative director), Mike Daly (game director)",
    "signals": {
      "veteran_exodus": 7,
      "dev_turmoil": 6,
      "publisher_interference": 4,
      "franchise_drift": 4,
      "messaging_over_story": 2,
      "audience_stance": 4,
      "team_genre_fit": 3,
      "public_sentiment": 5
    },
    "why": [
      "Original creative director Brian Horton left in 2024 and game director Cameron Christian was replaced; studio founder Ted Price retired in 2025",
      "Dec 2023 ransomware leak exposed an early build; Feb 2024 Sony layoffs hit Insomniac mid-production; leaked data put the budget at $305M",
      "Pre-launch previews drew complaints about linear, scripted sequences and character designs; studio leads called the online reaction an 'unrelenting barrage' and said fans 'will always find stuff to complain about'",
      "Linear, mission-based melee action differs from the studio's open-world Spider-Man games"
    ],
    "outcome": "Pending",
    "metacritic": 77,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "Nominee: Most Anticipated Game, The Game Awards 2025",
    "users": null,
    "salesLabel": "~1.9M in first 3 days (Alinea est.); ~2.16M in Sep 2026 (Ampere est.); Sony has not disclosed",
    "unitsSold": 2.16,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "None announced",
    "directorAfter": null,
    "after": "Early read: MC ~76-77, Insomniac's lowest-rated original game since 2016; estimated #2 PS5 seller of September behind EA Sports FC 27",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-insomniac",
    "criticSource": "critic-insomniac",
    "namedPeople": [
      "marcus-smith-creative-director",
      "mike-daly"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-marvel-27s-wolverine",
      "www-levelup-com-en-news-marvels-wolverine-gets-a-metacritic-score-and-re",
      "www-pushsquare-com-news-2026-10-wolverine-ps5-sales-estimates-are-somewh",
      "www-levelup-com-en-news-marvels-wolverine-director-responds-to-negative-"
    ],
    "unitsSource": "case-insomniac",
    "steamSource": "case-insomniac",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "forza-horizon",
    "title": "Forza Horizon",
    "studio": "playground",
    "publisher": "microsoft-studios",
    "platforms": [
      "X360"
    ],
    "genre": null,
    "coDevelopers": [
      "Turn 10 Studios (additional work, physics/handling tech)"
    ],
    "devStart": "2010-01-01",
    "releaseDate": "2012-10-23",
    "releasePrecision": "day",
    "releaseWindow": "Oct 2012",
    "phase": "locked",
    "engine": "Forza engine (Turn 10 tech)",
    "lead": "Gavin Raeburn (director); Ralph Fulton (creative/design director)",
    "signals": {
      "veteran_exodus": 0,
      "dev_turmoil": 1,
      "publisher_interference": 1,
      "franchise_drift": 3,
      "messaging_over_story": 1,
      "audience_stance": 0,
      "team_genre_fit": 3,
      "public_sentiment": 2
    },
    "why": [
      "This was a debut game from a studio founded in 2010, but GameSpot reported its staff came from Codemasters, Bizarre Creations, Black Rock and Rockstar North. The team knew the genre but had not shipped together.",
      "The game moved Forza from a track simulation to an open-world festival racer, which was a real tonal shift for the franchise's fans.",
      "Turn 10 sought out Playground for extra capacity and supplied its engine and handling tech. No turmoil or mandate changes were reported."
    ],
    "outcome": "Hit",
    "metacritic": 85,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "D.I.C.E. Racing Game of the Year nominee",
    "users": null,
    "salesLabel": "Not disclosed",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Not covered in opened sources",
    "directorAfter": null,
    "after": "It established Playground as Microsoft's second Forza studio, and Forza Horizon 2 followed in 2014.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-playground",
    "criticSource": "critic-playground",
    "namedPeople": [
      "gavin-raeburn",
      "ralph-fulton"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-forza-horizon",
      "gamespot-com-articles-forza-horizon-forza-goes-open-world-1100-6380081-2"
    ],
    "unitsSource": "case-playground",
    "steamSource": "case-playground",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "forza-horizon-2",
    "title": "Forza Horizon 2",
    "studio": "playground",
    "publisher": "microsoft-studios",
    "platforms": [
      "XONE",
      "X360"
    ],
    "genre": null,
    "coDevelopers": [
      "Sumo Digital (led Xbox 360 version), Turn 10 Studios"
    ],
    "devStart": "2012-01-01",
    "releaseDate": "2014-09-30",
    "releasePrecision": "day",
    "releaseWindow": "Sep 2014",
    "phase": "locked",
    "engine": "ForzaTech (Turn 10)",
    "lead": "Ralph Fulton (creative director)",
    "signals": {
      "veteran_exodus": 0,
      "dev_turmoil": 2,
      "publisher_interference": 1,
      "franchise_drift": 1,
      "messaging_over_story": 1,
      "audience_stance": 0,
      "team_genre_fit": 1,
      "public_sentiment": 1
    },
    "why": [
      "The original leadership stayed in place, with Fulton moving up to creative director.",
      "It was a cross-generation launch, with the Xbox 360 version split off to Sumo Digital on the older engine. That added some production complexity.",
      "It kept the first game's festival formula, moving the setting to southern Europe."
    ],
    "outcome": "Hit",
    "metacritic": 86,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "D.I.C.E. Racing Game of the Year nominee",
    "users": null,
    "salesLabel": "Not disclosed",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Storm Island expansion (Dec 2014); Fast & Furious standalone",
    "directorAfter": null,
    "after": "Playground started work on Forza Horizon 3 and opened a mobile team (2014).",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-playground",
    "criticSource": "critic-playground",
    "namedPeople": [
      "ralph-fulton"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-forza-horizon-2"
    ],
    "unitsSource": "case-playground",
    "steamSource": "case-playground",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "forza-horizon-3",
    "title": "Forza Horizon 3",
    "studio": "playground",
    "publisher": "microsoft-studios",
    "platforms": [
      "XONE",
      "PC"
    ],
    "genre": null,
    "coDevelopers": [
      "Turn 10 Studios (additional development)"
    ],
    "devStart": "2014-01-01",
    "releaseDate": "2016-09-27",
    "releasePrecision": "day",
    "releaseWindow": "Sep 2016",
    "phase": "locked",
    "engine": "ForzaTech (Turn 10)",
    "lead": "Ralph Fulton (director)",
    "signals": {
      "veteran_exodus": 0,
      "dev_turmoil": 1,
      "publisher_interference": 1,
      "franchise_drift": 1,
      "messaging_over_story": 1,
      "audience_stance": 0,
      "team_genre_fit": 0,
      "public_sentiment": 1
    },
    "why": [
      "The same core leads returned (Fulton, Askew, Roberts, Penrose), and concept work began right after FH2 shipped in 2014.",
      "It was the series' first PC release, through Microsoft's Windows Store and Play Anywhere. This was a platform push, but not a design mandate.",
      "The game moved to Australia with the established formula and a team that had shipped two Horizon games."
    ],
    "outcome": "Hit",
    "metacritic": 91,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "The Game Awards 2016 Best Sports/Racing; D.I.C.E. Racing Game of the Year",
    "users": null,
    "salesLabel": "2.5M+ copies by Feb 2017; 10M+ players by Sep 2018",
    "unitsSold": 10,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Blizzard Mountain (Dec 2016), Hot Wheels (May 2017)",
    "directorAfter": null,
    "after": "Playground announced a second studio for an open-world RPG (2017), and Microsoft acquired it in 2018.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-playground",
    "criticSource": "critic-playground",
    "namedPeople": [
      "ralph-fulton"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-forza-horizon-3"
    ],
    "unitsSource": "case-playground",
    "steamSource": "case-playground",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "forza-horizon-4",
    "title": "Forza Horizon 4",
    "studio": "playground",
    "publisher": "microsoft-studios",
    "platforms": [
      "XONE",
      "PC"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2016-01-01",
    "releaseDate": "2018-10-02",
    "releasePrecision": "day",
    "releaseWindow": "Oct 2018",
    "phase": "locked",
    "engine": "ForzaTech (Turn 10)",
    "lead": "Ralph Fulton (director)",
    "signals": {
      "veteran_exodus": 0,
      "dev_turmoil": 1,
      "publisher_interference": 1,
      "franchise_drift": 1,
      "messaging_over_story": 1,
      "audience_stance": 0,
      "team_genre_fit": 0,
      "public_sentiment": 1
    },
    "why": [
      "Fulton directed again, with a returning core of producers, programmers and artists.",
      "The Microsoft acquisition closed in mid-2018, a few months before launch. No mandate changes were reported, and Raeburn said the RPG plans drove the deal.",
      "It moved to Britain and added dynamic seasons, an evolution of the formula rather than a departure."
    ],
    "outcome": "Hit",
    "metacritic": 92,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "The Game Awards 2018 Best Sports/Racing; D.I.C.E. Racing Game of the Year",
    "users": null,
    "salesLabel": "24M+ players by Nov 2020 (Microsoft); delisted Dec 2024",
    "unitsSold": 24,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Fortune Island (Dec 2018), LEGO Speed Champions (Jun 2019)",
    "directorAfter": null,
    "after": "Forza Horizon 5 followed in 2021, while Fulton shifted to directing Fable.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-playground",
    "criticSource": "critic-playground",
    "namedPeople": [
      "ralph-fulton"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-forza-horizon-4",
      "wccftech-com-playground-rpg-influenced-deal-microsoft-2"
    ],
    "unitsSource": "case-playground",
    "steamSource": "case-playground",
    "steamLabel": "~75K peak (per SteamDB, cited by ProPakistani)",
    "fileStatus": null
  },
  {
    "slug": "forza-horizon-5",
    "title": "Forza Horizon 5",
    "studio": "playground",
    "publisher": "xbox-game-studios",
    "platforms": [
      "XSX",
      "XONE",
      "PC",
      "PS5"
    ],
    "genre": null,
    "coDevelopers": [
      "Sumo Digital (additional work); Panic Button (PS5 port, 2025)"
    ],
    "devStart": "2018-01-01",
    "releaseDate": "2021-11-09",
    "releasePrecision": "day",
    "releaseWindow": "Nov 2021",
    "phase": "locked",
    "engine": "ForzaTech (Turn 10)",
    "lead": "Mike Brown (director)",
    "signals": {
      "veteran_exodus": 2,
      "dev_turmoil": 1,
      "publisher_interference": 1,
      "franchise_drift": 1,
      "messaging_over_story": 1,
      "audience_stance": 0,
      "team_genre_fit": 0,
      "public_sentiment": 1
    },
    "why": [
      "This was the first Horizon not directed by Ralph Fulton, who moved to the Fable team. Mike Brown, previously a designer on FH4, took over.",
      "It was built alongside the Fable team's expansion, but no turmoil was reported, and it launched as a cross-generation title on Game Pass.",
      "It kept the formula and moved the series to Mexico."
    ],
    "outcome": "Hit",
    "metacritic": 92,
    "metacriticNote": "The case-file face-off labels this figure Metacritic.",
    "award": "The Game Awards 2021 Best Sports/Racing (3 wins); D.I.C.E. Racing Game of the Year",
    "users": null,
    "salesLabel": "10M players week one; 20M+ in ~7 months; PS5 version ~5.8M units by Apr 2026",
    "unitsSold": 20,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Hot Wheels (Jul 2022), Rally Adventure (Mar 2023)",
    "directorAfter": null,
    "after": "Co-founder Gavin Raeburn left in Jan 2022, and Trevor Williams became studio head. The April 2025 PS5 port became a showcase for Xbox's multiplatform strategy.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-playground",
    "criticSource": "critic-playground",
    "namedPeople": [
      "mike-brown"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-forza-horizon-5",
      "www-gameinformer-com-2022-01-05-playground-games-co-founder-leaving-forz-2",
      "propakistani-pk-2026-05-23-forza-horizon-6-sets-a-new-steam-record-amp"
    ],
    "unitsSource": "case-playground",
    "steamSource": "case-playground",
    "steamLabel": "~80K peak (per SteamDB, cited by ProPakistani)",
    "fileStatus": null
  },
  {
    "slug": "forza-horizon-6",
    "title": "Forza Horizon 6",
    "studio": "playground",
    "publisher": "xbox-game-studios",
    "platforms": [
      "XSX",
      "PC"
    ],
    "genre": null,
    "coDevelopers": [
      "Turn 10 Studios (assisted after ending Forza Motorsport support, Dec 2025)"
    ],
    "devStart": "2021-01-01",
    "releaseDate": "2026-05-19",
    "releasePrecision": "day",
    "releaseWindow": "May 2026",
    "phase": "post_launch",
    "engine": "ForzaTech (Turn 10)",
    "lead": "Not publicly named (Torben Ellert, design director; Don Arceta, art director)",
    "signals": {
      "veteran_exodus": 3,
      "dev_turmoil": 3,
      "publisher_interference": 2,
      "franchise_drift": 1,
      "messaging_over_story": 1,
      "audience_stance": 0,
      "team_genre_fit": 0,
      "public_sentiment": 1
    },
    "why": [
      "Co-founder Raeburn had left in 2022 and Fulton was directing Fable, but long-time Horizon staff (Arceta, Roberts, Ellert) stayed on.",
      "It was the longest gap between Horizon games at about 4.5 years. Partner studio Turn 10 lost nearly half its staff in July 2025, and about 155GB of preload files leaked unencrypted on May 10, 2026, nine days before launch.",
      "Xbox announced the PS5 version for later in 2026, but it is still undated, and Tom Warren said in August 2026 he did not expect it that year.",
      "Pre-launch sentiment was strong: Japan was described as long top of fans' wish lists, and the game logged 500K+ Steam pre-orders a month out."
    ],
    "outcome": "Pending",
    "metacritic": 91,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": null,
    "users": null,
    "salesLabel": "6M+ players by May 21, 2026 (incl. early access/Game Pass); #2 US and #1 Canada in May 2026 (Circana)",
    "unitsSold": 6,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "None announced as of Oct 2026; PS5 version undated",
    "directorAfter": null,
    "after": "Early read: Metacritic 90-91 and the series' biggest PC launch. Steam players fell from a ~199K monthly average in May to ~15K by September, and Playground promised fixes for Drivatar difficulty complaints. Xbox merged Turn 10 into Playground in Sep 2026.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-playground",
    "criticSource": "critic-playground",
    "namedPeople": [
      "torben-ellert",
      "don-arceta"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-forza-horizon-6",
      "www-nme-com-news-gaming-news-forza-horizon-6-is-the-best-reviewed-game-o",
      "steamcharts-com-app-2483190",
      "godisageek-com-2026-08-forza-horizon-6-ps5-2027-delay"
    ],
    "unitsSource": "case-playground",
    "steamSource": "case-playground",
    "steamLabel": "~301K all-time peak (SteamCharts); ~15K monthly avg by Sep 2026",
    "fileStatus": null
  },
  {
    "slug": "fable",
    "title": "Fable",
    "studio": "playground",
    "publisher": "xbox-game-studios",
    "platforms": [
      "XSX",
      "PC",
      "PS5"
    ],
    "genre": null,
    "coDevelopers": [
      "Eidos-Montréal, Third Kind Games, Blizzard (art/cinematics), as reported"
    ],
    "devStart": "2017-01-01",
    "releaseDate": "2027-02-23",
    "releasePrecision": "day",
    "releaseWindow": "Feb 23, 2027",
    "phase": "post_launch",
    "engine": "ForzaTech (Turn 10)",
    "lead": "Ralph Fulton (game director); Craig Owens (narrative director)",
    "signals": {
      "veteran_exodus": 4,
      "dev_turmoil": 8,
      "publisher_interference": 4,
      "franchise_drift": 4,
      "messaging_over_story": 2,
      "audience_stance": 1,
      "team_genre_fit": 7,
      "public_sentiment": 3
    },
    "why": [
      "Development has run about 10 years since the team formed in 2017. GamingBolt summarised reports that it was scaled down in 2022 amid ForzaTech struggles, Wikipedia cites a reported internal identity crisis, and an unconfirmed July 2026 rumour says it went 'uncomfortably' over budget.",
      "The release slipped from 2025 to 2026 (Feb 2025), then from autumn 2026 to Feb 23, 2027 (May 2026, partly to avoid GTA VI). Windows Central's Jez Corden reported a Microsoft push for in-house engines.",
      "Narrative lead Anna Megill left in 2023 and other developers departed, but director Ralph Fulton has stayed on.",
      "It is the racing studio's first RPG, needing outside co-developers. The June 2026 30-minute demo drew strong praise, with concerns about stiff lip-sync and combat."
    ],
    "outcome": "Pending",
    "metacritic": null,
    "metacriticNote": null,
    "award": null,
    "users": null,
    "salesLabel": "—",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "None announced",
    "directorAfter": null,
    "after": "Due Feb 23, 2027 (Premium early access Feb 18) on Xbox, PC and PS5, day one on Game Pass.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-playground",
    "criticSource": "critic-playground",
    "namedPeople": [
      "ralph-fulton",
      "craig-owens"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-fable-2027-video-game",
      "www-videogameschronicle-com-news-after-being-delayed-to-2027-fable-final",
      "gamingbolt-com-fable-what-the-heck-is-going-on",
      "purexbox-com-news-2026-06-xboxs-30-minute-fable-gameplay-is-getting-grea"
    ],
    "unitsSource": "case-playground",
    "steamSource": "case-playground",
    "steamLabel": null,
    "fileStatus": "Upcoming"
  },
  {
    "slug": "grand-theft-auto-iv",
    "title": "Grand Theft Auto IV",
    "studio": "rockstar",
    "publisher": "rockstar-games-take-two-interactive",
    "platforms": [
      "PS3",
      "Xbox 360",
      "PC"
    ],
    "genre": null,
    "coDevelopers": [
      "Rockstar North lead (~220 core) with Rockstar studios worldwide (1,000+ total)"
    ],
    "devStart": "2004-01-01",
    "releaseDate": "2008-04-29",
    "releasePrecision": "day",
    "releaseWindow": "Apr 2008",
    "phase": "locked",
    "engine": "RAGE (with Euphoria)",
    "lead": "Leslie Benzies (producer); Dan Houser (writer); Aaron Garbut (art director)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 4,
      "publisher_interference": 1,
      "franchise_drift": 3,
      "messaging_over_story": 0,
      "audience_stance": 0,
      "team_genre_fit": 1,
      "public_sentiment": 1
    },
    "why": [
      "Core GTA leads were all in place: Benzies producing, Houser writing, Garbut on art.",
      "Delayed in August 2007 from Oct 16, 2007 to April 2008, citing PS3 technical difficulties. Some key developers reportedly worked 12-hour days.",
      "New RAGE/Euphoria engine and a grittier, more realistic Liberty City were a deliberate shift from San Andreas.",
      "Debut trailer crashed Rockstar's site; budget estimated at over $100M."
    ],
    "outcome": "Hit",
    "metacritic": 98,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "Spike Video Game Awards 2008 Game of the Year",
    "users": null,
    "salesLabel": "~6M in first week; 25M by July 2013",
    "unitsSold": 25,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "The Lost and Damned (Feb 2009), The Ballad of Gay Tony (Oct 2009); bundled as Episodes from Liberty City",
    "directorAfter": null,
    "after": "Rockstar North began GTA V development in 2008.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-rockstar",
    "criticSource": "critic-rockstar",
    "namedPeople": [
      "leslie-benzies",
      "dan-houser",
      "aaron-garbut"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-grand-theft-auto-iv"
    ],
    "unitsSource": "case-rockstar",
    "steamSource": "case-rockstar",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "red-dead-redemption",
    "title": "Red Dead Redemption",
    "studio": "rockstar",
    "publisher": "rockstar-games-take-two-interactive",
    "platforms": [
      "PS3",
      "Xbox 360"
    ],
    "genre": null,
    "coDevelopers": [
      "Rockstar Leeds, Rockstar New England, Rockstar North, Rockstar Toronto"
    ],
    "devStart": "2005-01-01",
    "releaseDate": "2010-05-18",
    "releasePrecision": "day",
    "releaseWindow": "May 2010",
    "phase": "locked",
    "engine": "RAGE (with Euphoria)",
    "lead": "Rockstar San Diego; Dan Houser, Michael Unsworth & Christian Cantamessa (writers)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 6,
      "publisher_interference": 1,
      "franchise_drift": 4,
      "messaging_over_story": 0,
      "audience_stance": 0,
      "team_genre_fit": 3,
      "public_sentiment": 2
    },
    "why": [
      "Missed its original late-2009 and April 2010 targets before landing on May 18, 2010.",
      "Public accusations about Rockstar San Diego conditions included 12-hour days, six-day weeks and below-average raises.",
      "San Diego's first open world on this scale (1,000+ person team) as a big leap from Red Dead Revolver. Analysts estimated the budget at $80-100M.",
      "Houser and Benzies were still involved as writer and designer."
    ],
    "outcome": "Hit",
    "metacritic": 95,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "Game Developers Choice Awards 2011 Game of the Year",
    "users": null,
    "salesLabel": "5M+ in first three weeks; 25M by Dec 2024",
    "unitsSold": 25,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Undead Nightmare (Oct 2010) plus five multiplayer packs; Game of the Year Edition (Oct 2011)",
    "directorAfter": null,
    "after": "Work on a sequel began shortly after launch; it became Red Dead Redemption 2.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-rockstar",
    "criticSource": "critic-rockstar",
    "namedPeople": [
      "dan-houser",
      "michael-unsworth",
      "christian-cantamessa"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-red-dead-redemption"
    ],
    "unitsSource": "case-rockstar",
    "steamSource": "case-rockstar",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "max-payne-3",
    "title": "Max Payne 3",
    "studio": "rockstar",
    "publisher": "rockstar-games-take-two-interactive",
    "platforms": [
      "PS3",
      "Xbox 360",
      "PC"
    ],
    "genre": null,
    "coDevelopers": [
      "Rockstar Vancouver, London, Toronto and New England, with San Diego, Leeds and North; Remedy consulted"
    ],
    "devStart": "2008-01-01",
    "releaseDate": "2012-05-15",
    "releasePrecision": "day",
    "releaseWindow": "May 2012",
    "phase": "locked",
    "engine": "RAGE (with Euphoria)",
    "lead": "Steve Martin (producer); Dan Houser (writer)",
    "signals": {
      "veteran_exodus": 7,
      "dev_turmoil": 7,
      "publisher_interference": 1,
      "franchise_drift": 5,
      "messaging_over_story": 0,
      "audience_stance": 1,
      "team_genre_fit": 3,
      "public_sentiment": 3
    },
    "why": [
      "The franchise's creators at Remedy (Sam Lake) were not leading development and consulted only late in development.",
      "Slipped repeatedly: late 2009, then 2010, 2011, March 2012, and finally May 2012.",
      "Built by a patchwork of at least seven Rockstar studios. It moved Max to São Paulo with a stylistic shift.",
      "Dev start year is approximate; it was first targeted for late 2009."
    ],
    "outcome": "Mixed",
    "metacritic": 87,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "Inside Gaming Awards 2012 Best Animation",
    "users": null,
    "salesLabel": "~3M first week; 4M shipped by May 2013 (Take-Two called sales weaker than expected in July 2012)",
    "unitsSold": 4,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Five multiplayer packs (May 2012-Jan 2013) via Rockstar Pass",
    "directorAfter": null,
    "after": "Rockstar Vancouver was folded into Rockstar Toronto in July 2012, two months after launch.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-rockstar",
    "criticSource": "critic-rockstar",
    "namedPeople": [
      "steve-martin",
      "dan-houser"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-max-payne-3",
      "en-wikipedia-org-wiki-rockstar-vancouver-2"
    ],
    "unitsSource": "case-rockstar",
    "steamSource": "case-rockstar",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "grand-theft-auto-v",
    "title": "Grand Theft Auto V",
    "studio": "rockstar",
    "publisher": "rockstar-games-take-two-interactive",
    "platforms": [
      "PS3",
      "Xbox 360",
      "PS4",
      "Xbox One",
      "PC",
      "PS5",
      "Xbox Series X|S"
    ],
    "genre": null,
    "coDevelopers": [
      "Rockstar North lead with Rockstar studios worldwide (1,000+ staff)"
    ],
    "devStart": "2008-01-01",
    "releaseDate": "2013-09-17",
    "releasePrecision": "day",
    "releaseWindow": "Sep 2013",
    "phase": "locked",
    "engine": "RAGE",
    "lead": "Leslie Benzies (producer); Dan Houser (writer); Aaron Garbut (art director); Imran Sarwar (designer)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 3,
      "publisher_interference": 1,
      "franchise_drift": 2,
      "messaging_over_story": 0,
      "audience_stance": 0,
      "team_genre_fit": 1,
      "public_sentiment": 1
    },
    "why": [
      "The GTA IV leadership team was intact: Benzies, Houser, Garbut.",
      "There was one delay, from Q2 2013 to Sept 17 for polish. The estimated $265M development and marketing budget was the largest ever at the time.",
      "A return to Los Santos with three protagonists stayed within series expectations.",
      "Won Spike's 2012 Most Anticipated Game award before release."
    ],
    "outcome": "Hit",
    "metacritic": 97,
    "metacriticNote": "The case-file face-off labels this figure Metacritic.",
    "award": "Spike VGX 2013 Game of the Year",
    "users": null,
    "salesLabel": "$1B in 3 days; 230M+ units sold-in by Aug 2026 (Take-Two)",
    "unitsSold": 230,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Single-player DLC (including a reported Liberty City expansion) cancelled to focus on GTA Online and RDR2",
    "directorAfter": null,
    "after": "Benzies went on sabbatical in Sept 2014 and left in 2016. The game was re-released on three console generations.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-rockstar",
    "criticSource": "critic-rockstar",
    "namedPeople": [
      "leslie-benzies",
      "dan-houser",
      "aaron-garbut",
      "imran-sarwar"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-grand-theft-auto-v",
      "www-gamedeveloper-com-business-gta-v-surpasses-230-million-sales-months--2"
    ],
    "unitsSource": "case-rockstar",
    "steamSource": "case-rockstar",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "grand-theft-auto-online",
    "title": "Grand Theft Auto Online",
    "studio": "rockstar",
    "publisher": "rockstar-games-take-two-interactive",
    "platforms": [
      "PS3",
      "Xbox 360",
      "PS4",
      "Xbox One",
      "PC",
      "PS5",
      "Xbox Series X|S"
    ],
    "genre": null,
    "coDevelopers": [
      "Rockstar North with the Rockstar studio network"
    ],
    "devStart": "2008-01-01",
    "releaseDate": "2013-10-01",
    "releasePrecision": "day",
    "releaseWindow": "Oct 2013",
    "phase": "locked",
    "engine": "RAGE",
    "lead": "Leslie Benzies (producer, per his credits on GTA V/Online)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 3,
      "publisher_interference": 2,
      "franchise_drift": 4,
      "messaging_over_story": 0,
      "audience_stance": 0,
      "team_genre_fit": 5,
      "public_sentiment": 2
    },
    "why": [
      "Launched two weeks after GTA V as a separate persistent online world funded by microtransactions.",
      "Rockstar's multiplayer experience was GTA IV and RDR match-based modes, not a persistent live service.",
      "Launch had connection failures and lost progress. Rockstar patched it on Oct 5 and 10 and paid players GTA$500K.",
      "Dev start year is shared with GTA V's 2008 start (approximate)."
    ],
    "outcome": "Hit",
    "metacritic": 83,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "BAFTA Games Award: Best Multiplayer",
    "users": null,
    "salesLabel": "Bundled with GTA V; Take-Two called its microtransactions the largest driver of digital revenue",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Free updates for 12+ years, from Heists (2015) and Cayo Perico (2020) to Kortz Center Heist (Jul 2026); GTA+ subscription since 2022",
    "directorAfter": null,
    "after": "It became Rockstar's long-running revenue engine and is still being updated alongside GTA VI.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-rockstar",
    "criticSource": "critic-rockstar",
    "namedPeople": [
      "leslie-benzies"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-grand-theft-auto-online"
    ],
    "unitsSource": "case-rockstar",
    "steamSource": "case-rockstar",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "red-dead-redemption-2",
    "title": "Red Dead Redemption 2",
    "studio": "rockstar",
    "publisher": "rockstar-games-take-two-interactive",
    "platforms": [
      "PS4",
      "Xbox One",
      "PC",
      "Stadia"
    ],
    "genre": null,
    "coDevelopers": [
      "All Rockstar studios merged into one ~1,600-person team (~2,000 overall)"
    ],
    "devStart": "2010-01-01",
    "releaseDate": "2018-10-26",
    "releasePrecision": "day",
    "releaseWindow": "Oct 2018",
    "phase": "locked",
    "engine": "RAGE",
    "lead": "Dan Houser (VP Creative, writer); Rob Nelson (producer); Aaron Garbut (art)",
    "signals": {
      "veteran_exodus": 2,
      "dev_turmoil": 6,
      "publisher_interference": 1,
      "franchise_drift": 2,
      "messaging_over_story": 0,
      "audience_stance": 1,
      "team_genre_fit": 1,
      "public_sentiment": 1
    },
    "why": [
      "Leslie Benzies, a designer on the first game and Rockstar North's former president, left in 2016. Houser stayed and wrote the game.",
      "Delayed twice, from H2 2017 to spring 2018 and then to Oct 26, 2018. Development ran 8+ years.",
      "Days before launch, Houser told Vulture the team had worked '100-hour weeks' (later clarified as senior writers for three weeks). Kotaku interviewed 77 current and former staff, who described mandatory overtime and a 'culture of fear'.",
      "Analysts predicted 15M-25M first-quarter copies."
    ],
    "outcome": "Hit",
    "metacritic": 97,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "The Game Awards 2018: Best Narrative (4 wins)",
    "users": null,
    "salesLabel": "$725M opening weekend; 87M+ units sold-in by Aug 2026 (Take-Two)",
    "unitsSold": 87,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "No story DLC; Red Dead Online was the continuing content stream",
    "directorAfter": null,
    "after": "Dan Houser went on extended leave in spring 2019 and left Rockstar in March 2020.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-rockstar",
    "criticSource": "critic-rockstar",
    "namedPeople": [
      "dan-houser",
      "rob-nelson",
      "aaron-garbut"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-red-dead-redemption-2",
      "www-gamereactor-eu-rockstar-accounts-speak-of-culture-of-crunch-and-fear-2",
      "www-tweaktown-com-news-63521-red-dead-redemption-2-required-ruthless-cru"
    ],
    "unitsSource": "case-rockstar",
    "steamSource": "case-rockstar",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "red-dead-online",
    "title": "Red Dead Online",
    "studio": "rockstar",
    "publisher": "rockstar-games-take-two-interactive",
    "platforms": [
      "PS4",
      "Xbox One",
      "PC",
      "Stadia"
    ],
    "genre": null,
    "coDevelopers": [
      "Rockstar studio network (shared RDR2 team)"
    ],
    "devStart": "2010-01-01",
    "releaseDate": "2018-11-27",
    "releasePrecision": "day",
    "releaseWindow": "Nov 2018 (beta)",
    "phase": "locked",
    "engine": "RAGE",
    "lead": "Not publicly named",
    "signals": {
      "veteran_exodus": 2,
      "dev_turmoil": 4,
      "publisher_interference": 2,
      "franchise_drift": 3,
      "messaging_over_story": 0,
      "audience_stance": 0,
      "team_genre_fit": 3,
      "public_sentiment": 2
    },
    "why": [
      "Launched as a public beta a month after RDR2. The full release followed on May 14, 2019, and a standalone version in Dec 2020.",
      "Built by the same team coming off the 2018 crunch reporting.",
      "Rockstar now had five years of GTA Online live-service experience to draw on.",
      "Dev start year is shared with RDR2 (approximate)."
    ],
    "outcome": "Mixed",
    "metacritic": null,
    "metacriticNote": null,
    "award": null,
    "users": null,
    "salesLabel": "Bundled with RDR2; leaked data shows ~969K average weekly players (Jun 2024-Mar 2026)",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Frontier Pursuits, Moonshiners and other role updates; major updates ended July 2022; small additions (Strange Tales of the West, 2025)",
    "directorAfter": null,
    "after": "Beta drew criticism for its stingy economy and griefing; after #SaveRedDeadOnline, Rockstar ended major updates in July 2022 to focus on GTA VI.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-rockstar",
    "criticSource": "critic-rockstar",
    "namedPeople": [],
    "sourceKeys": [
      "en-wikipedia-org-wiki-red-dead-online"
    ],
    "unitsSource": "case-rockstar",
    "steamSource": "case-rockstar",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "grand-theft-auto-the-trilogy-the-definitive-edition",
    "title": "Grand Theft Auto: The Trilogy – The Definitive Edition",
    "studio": "rockstar",
    "publisher": "rockstar-games-take-two-interactive",
    "platforms": [
      "Switch",
      "PS4",
      "PS5",
      "Xbox One",
      "Xbox Series X|S",
      "PC",
      "iOS",
      "Android"
    ],
    "genre": null,
    "coDevelopers": [
      "Grove Street Games (lead); Video Games Deluxe (mobile ports and post-release work)"
    ],
    "devStart": "2019-01-01",
    "releaseDate": "2021-11-11",
    "releasePrecision": "day",
    "releaseWindow": "Nov 2021",
    "phase": "locked",
    "engine": "Unreal Engine 4",
    "lead": "Grove Street Games (external developer)",
    "signals": {
      "veteran_exodus": 7,
      "dev_turmoil": 5,
      "publisher_interference": 4,
      "franchise_drift": 4,
      "messaging_over_story": 0,
      "audience_stance": 1,
      "team_genre_fit": 7,
      "public_sentiment": 5
    },
    "why": [
      "Outsourced to Grove Street Games, mainly known for mobile ports, rather than the original Rockstar North team. Dan Houser and Leslie Benzies had both left.",
      "Moved from RenderWare to Unreal Engine 4 in about two years. More than 100,000 textures were upscaled with AI.",
      "Kotaku leaked the project in Aug 2021. The original versions were delisted on Oct 13, 2021, drawing preservation criticism weeks before launch.",
      "Metacritic shown is PS5 (54). Other versions: Xbox Series 56, PC 49, Switch 46."
    ],
    "outcome": "Flop",
    "metacritic": 54,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": null,
    "users": null,
    "salesLabel": "Not disclosed (Rockstar said sales beat expectations; journalists estimated up to ~10M by Dec 2021); Netflix mobile version 57.4M downloads by Nov 2025",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "None; patches fixing 100+ bugs (Feb 2022)",
    "directorAfter": null,
    "after": "Rockstar apologized for the launch quality and restored the originals as a bundle. In 2025 it bought Video Games Deluxe as Rockstar Australia.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-rockstar",
    "criticSource": "critic-rockstar",
    "namedPeople": [],
    "sourceKeys": [
      "en-wikipedia-org-wiki-grand-theft-auto-the-trilogy-e2-80-93-the-definiti",
      "www-take2games-com-ir-news-rockstar-games-acquire-video-games-deluxe-2"
    ],
    "unitsSource": "case-rockstar",
    "steamSource": "case-rockstar",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "grand-theft-auto-vi",
    "title": "Grand Theft Auto VI",
    "studio": "rockstar",
    "publisher": "rockstar-games-take-two-interactive",
    "platforms": [
      "PS5",
      "Xbox Series X|S"
    ],
    "genre": null,
    "coDevelopers": [
      "Rockstar North lead with the Rockstar studio network (12 offices)"
    ],
    "devStart": "2018-01-01",
    "releaseDate": "2026-11-19",
    "releasePrecision": "day",
    "releaseWindow": "Nov 19, 2026",
    "phase": "post_launch",
    "engine": "RAGE",
    "lead": "Rob Nelson (producer, Rockstar North co-studio head); Rupert Humphries (SVP narrative, writer); Aaron Garbut (art)",
    "signals": {
      "veteran_exodus": 5,
      "dev_turmoil": 7,
      "publisher_interference": 1,
      "franchise_drift": 2,
      "messaging_over_story": 1,
      "audience_stance": 1,
      "team_genre_fit": 1,
      "public_sentiment": 2
    },
    "why": [
      "First main GTA since 1997 not written by Dan Houser, who left in 2020. Benzies left in 2016. Nelson, Garbut and Humphries remain.",
      "Delayed twice: from 2025 to May 26, 2026 (announced May 2025), then to Nov 19, 2026 (announced Nov 6, 2025). Preliminary work began in 2014, early development in late 2018, and full production in 2020.",
      "In Sept 2022, 90 videos were leaked via a Slack hack, which Rockstar said cost $5M. A 2026 map leak followed. In Oct 2025, 34 staff were fired (31 at North), and the tribunal is ongoing. Game Developer reported in July 2026 that overtime was built into contracts.",
      "Trailer 2 drew 475M views in 24 hours. Take-Two said pre-orders 'vastly' beat forecasts. The Aug 2026 gameplay reveal got mixed reactions, and the game is $79.99 and 30fps on consoles."
    ],
    "outcome": "Pending",
    "metacritic": null,
    "metacriticNote": null,
    "award": "The Game Awards Most Anticipated Game (2024, 2025)",
    "users": null,
    "salesLabel": "—",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "No microtransactions at launch per Rockstar; online mode reportedly 2027 (unconfirmed)",
    "directorAfter": null,
    "after": "Pending launch; the IWGB tribunal over the 2025 firings was still under way in Oct 2026.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-rockstar",
    "criticSource": "critic-rockstar",
    "namedPeople": [
      "rob-nelson",
      "rupert-humphries",
      "aaron-garbut"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-grand-theft-auto-vi",
      "www-thurrott-com",
      "www-gtaboom-com-take-two-says-gta-6-pre-orders-vastly-beat-its-forecasts",
      "www-notebookcheck-net-gta-6-developers-say-overtime-crunch-is-built-into"
    ],
    "unitsSource": "case-rockstar",
    "steamSource": "case-rockstar",
    "steamLabel": null,
    "fileStatus": "Upcoming"
  },
  {
    "slug": "sly-2-band-of-thieves",
    "title": "Sly 2: Band of Thieves",
    "studio": "sucker-punch",
    "publisher": "sony-computer-entertainment",
    "platforms": [
      "PS2"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2002-01-01",
    "releaseDate": "2004-09-14",
    "releasePrecision": "day",
    "releaseWindow": "Sep 2004",
    "phase": "locked",
    "engine": "Unknown (in-house; rewritten for this game)",
    "lead": "Nate Fox (lead designer/writer); Brian Fleming (producer)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 1,
      "publisher_interference": 1,
      "franchise_drift": 2,
      "messaging_over_story": 0,
      "audience_stance": 0,
      "team_genre_fit": 1,
      "public_sentiment": 1
    },
    "why": [
      "Same core team as Sly Cooper, with Fleming producing and Fox leading design (Wikipedia).",
      "No delays documented, but the engine was rewritten (Wikipedia).",
      "Moderate drift: hub worlds, health bars and playable Bentley and Murray changed the first game's structure (Wikipedia)."
    ],
    "outcome": "Hit",
    "metacritic": 88,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "AIAS Console Children's Game of the Year",
    "users": null,
    "salesLabel": "Not disclosed (the Sly series sold close to 1M for the first game, per Game Informer)",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "None",
    "directorAfter": null,
    "after": "Sly 3 was rushed into development right after it (Wikipedia).",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-sucker-punch",
    "criticSource": "critic-sucker-punch",
    "namedPeople": [
      "nate-fox",
      "brian-fleming"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-sly-2-band-of-thieves"
    ],
    "unitsSource": "case-sucker-punch",
    "steamSource": "case-sucker-punch",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "sly-3-honor-among-thieves",
    "title": "Sly 3: Honor Among Thieves",
    "studio": "sucker-punch",
    "publisher": "sony-computer-entertainment",
    "platforms": [
      "PS2"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2004-01-01",
    "releaseDate": "2005-09-26",
    "releasePrecision": "day",
    "releaseWindow": "Sep 2005",
    "phase": "locked",
    "engine": null,
    "lead": "Nate Fox (designer/writer); Brian Fleming (producer)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 3,
      "publisher_interference": 1,
      "franchise_drift": 1,
      "messaging_over_story": 0,
      "audience_stance": 0,
      "team_genre_fit": 0,
      "public_sentiment": 2
    },
    "why": [
      "Wikipedia says the game 'was rushed into development' after Sly 2's success, about a one-year turnaround.",
      "Leads were unchanged: Fleming, Fox and Zimmerman (programming) all credited (Wikipedia).",
      "Third entry in the same genre from the same team; adding 3D-glasses sections was a gimmick, not a drift."
    ],
    "outcome": "Solid",
    "metacritic": 83,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "AIAS nominee, Children's Game of the Year",
    "users": null,
    "salesLabel": "Not disclosed",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "None; digital PS4/PS5 re-release Dec 2024",
    "directorAfter": null,
    "after": "The studio left the series ('broadening ourselves') for a new IP; Sanzaru made the 2013 sequel.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-sucker-punch",
    "criticSource": "critic-sucker-punch",
    "namedPeople": [
      "nate-fox",
      "brian-fleming"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-sly-3-honor-among-thieves"
    ],
    "unitsSource": "case-sucker-punch",
    "steamSource": "case-sucker-punch",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "infamous",
    "title": "inFamous",
    "studio": "sucker-punch",
    "publisher": "sony-computer-entertainment",
    "platforms": [
      "PS3"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2006-01-01",
    "releaseDate": "2009-05-26",
    "releasePrecision": "day",
    "releaseWindow": "May 2009",
    "phase": "locked",
    "engine": "Unknown (custom deferred-shading renderer)",
    "lead": "Nate Fox (director)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 2,
      "publisher_interference": 1,
      "franchise_drift": 5,
      "messaging_over_story": 0,
      "audience_stance": 0,
      "team_genre_fit": 6,
      "public_sentiment": 3
    },
    "why": [
      "Team fit was the big risk: after six years of stealth platformers, a team of about 60 made its first open-world superhero game over roughly three years (Wikipedia).",
      "A new IP with a much darker tone than Sly, judged against the studio's family-friendly audience.",
      "Pre-launch comparisons with Radical's near-identical Prototype, which shipped weeks later (Wikipedia)."
    ],
    "outcome": "Hit",
    "metacritic": 85,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "GameSpot Best Original IP 2009",
    "users": null,
    "salesLabel": "Nearly 2M by June 2010 (Game Informer via Wikipedia); 175.9K US in its first week (NPD)",
    "unitsSold": 2,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "None",
    "directorAfter": null,
    "after": "Sequel greenlit immediately, and Sony acquired the studio in 2011.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-sucker-punch",
    "criticSource": "critic-sucker-punch",
    "namedPeople": [
      "nate-fox"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-infamous-video-game",
      "gameinformer-com-games-infamous-2-b-ps3-archive-2010-06-09-sly-devils-hi-2"
    ],
    "unitsSource": "case-sucker-punch",
    "steamSource": "case-sucker-punch",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "infamous-2",
    "title": "inFamous 2",
    "studio": "sucker-punch",
    "publisher": "sony-computer-entertainment",
    "platforms": [
      "PS3"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2009-01-01",
    "releaseDate": "2011-06-07",
    "releasePrecision": "day",
    "releaseWindow": "Jun 2011",
    "phase": "locked",
    "engine": null,
    "lead": "Nate Fox (director)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 3,
      "publisher_interference": 1,
      "franchise_drift": 3,
      "messaging_over_story": 0,
      "audience_stance": 1,
      "team_genre_fit": 1,
      "public_sentiment": 5
    },
    "why": [
      "The studio walked back Cole's redesign after fan backlash and recast his voice actor, Jason Cottle, with Eric Ladin (Wikipedia).",
      "On audience stance, Sucker Punch said it was 'taken aback by the uproar of fan support for the original Cole' and blended the two designs (Wikipedia).",
      "Same director and genre as the first game; a user-generated mission system was added and tested in an April 2011 beta (Wikipedia)."
    ],
    "outcome": "Solid",
    "metacritic": 83,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "Spike VGA nominee, Best PS3 Game",
    "users": null,
    "salesLabel": "369.2K in North America in June 2011 (NPD); Sony said Sly and inFamous together had passed 7M by Aug 2011",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Festival of Blood, a standalone paid expansion (Oct 2011)",
    "directorAfter": null,
    "after": "Sony acquired Sucker Punch two months later (Aug 2011).",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-sucker-punch",
    "criticSource": "critic-sucker-punch",
    "namedPeople": [
      "nate-fox"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-infamous-2",
      "www-engadget-com-2011-08-02-sony-acquires-infamous-dev-sucker-punch-prod-2"
    ],
    "unitsSource": "case-sucker-punch",
    "steamSource": "case-sucker-punch",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "infamous-second-son",
    "title": "inFamous Second Son",
    "studio": "sucker-punch",
    "publisher": "sony-computer-entertainment",
    "platforms": [
      "PS4"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2011-01-01",
    "releaseDate": "2014-03-21",
    "releasePrecision": "day",
    "releaseWindow": "Mar 2014",
    "phase": "locked",
    "engine": null,
    "lead": "Nate Fox (director); Jaime Griesemer (lead designer)",
    "signals": {
      "veteran_exodus": 3,
      "dev_turmoil": 2,
      "publisher_interference": 1,
      "franchise_drift": 3,
      "messaging_over_story": 0,
      "audience_stance": 0,
      "team_genre_fit": 1,
      "public_sentiment": 2
    },
    "why": [
      "Lead designer Jaime Griesemer left Sucker Punch in March 2014, the month of launch (Wikipedia; Engadget).",
      "Built for PS4 while the hardware was still being designed; the team grew to 110+ (Wikipedia).",
      "A new protagonist, Delsin Rowe, replaced Cole, in a Seattle setting (Wikipedia)."
    ],
    "outcome": "Solid",
    "metacritic": 80,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "D.I.C.E. nominee, Adventure Game of the Year",
    "users": null,
    "salesLabel": "1M+ in 9 days; ~6M by June 2019 (estimate, via Wikipedia)",
    "unitsSold": 6,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Paper Trail (free); First Light standalone (Aug 2014)",
    "directorAfter": null,
    "after": "Sony confirmed layoffs at the studio in August 2014.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-sucker-punch",
    "criticSource": "critic-sucker-punch",
    "namedPeople": [
      "nate-fox",
      "jaime-griesemer"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-infamous-second-son",
      "www-engadget-com-2014-08-20-infamous-dev-sucker-punch-hit-by-layoffs-num-2"
    ],
    "unitsSource": "case-sucker-punch",
    "steamSource": "case-sucker-punch",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "infamous-first-light",
    "title": "inFamous First Light",
    "studio": "sucker-punch",
    "publisher": "sony-computer-entertainment",
    "platforms": [
      "PS4"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2014-01-01",
    "releaseDate": "2014-08-26",
    "releasePrecision": "day",
    "releaseWindow": "Aug 2014",
    "phase": "locked",
    "engine": null,
    "lead": "Not disclosed",
    "signals": {
      "veteran_exodus": 3,
      "dev_turmoil": 2,
      "publisher_interference": 3,
      "franchise_drift": 2,
      "messaging_over_story": 0,
      "audience_stance": 0,
      "team_genre_fit": 0,
      "public_sentiment": 3
    },
    "why": [
      "SCEA confirmed a 'reduction in workforce' at Sucker Punch the week before launch, during Sony's company-wide plan to cut 5,000 jobs (Engadget).",
      "Lead designer Griesemer had left in March (Engadget).",
      "A smaller standalone spin-off starring Fetch, on Second Son's engine and city (Wikipedia)."
    ],
    "outcome": "Solid",
    "metacritic": 75,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": null,
    "users": null,
    "salesLabel": "Not disclosed",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Is itself a standalone expansion",
    "directorAfter": null,
    "after": "The studio started Ghost of Tsushima in 2014, a six-year project.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-sucker-punch",
    "criticSource": "critic-sucker-punch",
    "namedPeople": [],
    "sourceKeys": [
      "opencritic-com-game-222-view",
      "www-engadget-com-2014-08-20-infamous-dev-sucker-punch-hit-by-layoffs-num-3"
    ],
    "unitsSource": "case-sucker-punch",
    "steamSource": "case-sucker-punch",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "ghost-of-tsushima",
    "title": "Ghost of Tsushima",
    "studio": "sucker-punch",
    "publisher": "sony-interactive-entertainment",
    "platforms": [
      "PS4",
      "PS5",
      "PC"
    ],
    "genre": null,
    "coDevelopers": [
      "In-house; PC port by Nixxes Software (2024)"
    ],
    "devStart": "2014-01-01",
    "releaseDate": "2020-07-17",
    "releasePrecision": "day",
    "releaseWindow": "Jul 2020",
    "phase": "locked",
    "engine": null,
    "lead": "Nate Fox (game director); Jason Connell (creative/art director)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 3,
      "publisher_interference": 1,
      "franchise_drift": 5,
      "messaging_over_story": 1,
      "audience_stance": 0,
      "team_genre_fit": 4,
      "public_sentiment": 2
    },
    "why": [
      "Six years in development, the studio's longest, and a three-week COVID delay from June 26 to July 17 (Wikipedia; Gematsu).",
      "A new IP: a feudal-Japan samurai open world, far from inFamous's superhero action (Wikipedia).",
      "The open-world experience carried over; melee swordplay and historical setting were new to the ~160-person team.",
      "Leadership was continuous: Fox and Connell led the game, Fleming still ran the studio."
    ],
    "outcome": "Hit",
    "metacritic": 83,
    "metacriticNote": "The case-file face-off labels this figure Metacritic.",
    "award": "The Game Awards 2020 Best Art Direction; D.I.C.E. Adventure Game of the Year",
    "users": null,
    "salesLabel": "2.4M in 3 days; 9.73M by Jul 2022; 13M+ by Sep 2024 (Sony, via Wikipedia)",
    "unitsSold": 13,
    "steamPeaks": [
      {
        "value": 57934,
        "label": "57,934 peak CCU at May 2024 PC launch (SteamDB via Game World Observer)",
        "asOf": "2024-05-01"
      }
    ],
    "ownerReview": null,
    "dlc": "Legends co-op mode (free, Oct 2020); Director's Cut with Iki Island (Aug 2021); PC Director's Cut (May 2024)",
    "directorAfter": null,
    "after": "Film with Chad Stahelski announced in 2021; sequel Ghost of Yōtei announced in 2024.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-sucker-punch",
    "criticSource": "critic-sucker-punch",
    "namedPeople": [
      "nate-fox",
      "jason-connell"
    ],
    "sourceKeys": [
      "en-wikipedia-org-wiki-ghost-of-tsushima",
      "gematsu-com-2020-04-the-last-of-us-part-ii-launches-june-19-ghost-of-tsu",
      "gameworldobserver-com-2024-05-17-ghost-of-tsushima-57k-concurrent-player",
      "press-start-com-au-news-playstation-2022-01-07-ghost-of-tsushima-has-sol"
    ],
    "unitsSource": "case-sucker-punch",
    "steamSource": "case-sucker-punch",
    "steamLabel": "57,934 peak CCU at May 2024 PC launch (SteamDB via Game World Observer)",
    "fileStatus": null
  },
  {
    "slug": "ghost-of-yotei",
    "title": "Ghost of Yōtei",
    "studio": "sucker-punch",
    "publisher": "sony-interactive-entertainment",
    "platforms": [
      "PS5"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2020-01-01",
    "releaseDate": "2025-10-02",
    "releasePrecision": "day",
    "releaseWindow": "Oct 2025",
    "phase": "locked",
    "engine": null,
    "lead": "Jason Connell & Nate Fox (co-creative directors)",
    "signals": {
      "veteran_exodus": 1,
      "dev_turmoil": 1,
      "publisher_interference": 1,
      "franchise_drift": 2,
      "messaging_over_story": 1,
      "audience_stance": 1,
      "team_genre_fit": 0,
      "public_sentiment": 4
    },
    "why": [
      "Same creative leads as Tsushima, and it shipped on its announced Oct 2 date with no delays reported (Shacknews; Wikipedia).",
      "Pre-launch, part of the audience called the game 'woke' over its female lead, and voice actor Erika Ishii blocked hateful messages (LevelUp); separately, a Redditor filmed footage through the studio's windows (Notebookcheck).",
      "On record, Connell told Variety that Atsu fit because 'Onryō are typically stories of vengeance from females' and the team wanted an underdog origin story; this addressed character, not critics (Insider Gaming).",
      "A sequel in the same genre; new protagonist and Ezo setting, same formula."
    ],
    "outcome": "Hit",
    "metacritic": 87,
    "metacriticNote": "Critic score printed on the case file. The chart is labeled Critic Scores and does not name the outlet for this row.",
    "award": "The Game Awards 2025: 5 nominations, no wins",
    "users": null,
    "salesLabel": "3.3M in first month (Sony, Nov 2025); ~5M by Jun 2026 (Alinea estimate); Sony CFO said it beat Tsushima over the same period",
    "unitsSold": 3.3,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Legends co-op (free, Mar 10 2026); Echoes of Sekigahara + Most Wanted ($14.99, Oct 1 2026)",
    "directorAfter": null,
    "after": "Co-founder Brian Fleming stepped down; Connell and Bentley became studio heads on Jan 1, 2026.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-sucker-punch",
    "criticSource": "critic-sucker-punch",
    "namedPeople": [
      "jason-connell",
      "nate-fox"
    ],
    "sourceKeys": [
      "www-gamepro-de-artikel-ghost-of-yotei-metacritic-opencritic-3440102-html",
      "www-videogameschronicle-com-news-ghost-of-yotei-sold-3-3-million-copies-",
      "insider-gaming-com-ghost-of-yotei-developers-reveal-why-a-female-protago",
      "gamingbolt-com-ghost-of-yotei-sales-are-outpacing-ghost-of-tsushima-in-t"
    ],
    "unitsSource": "case-sucker-punch",
    "steamSource": "case-sucker-punch",
    "steamLabel": null,
    "fileStatus": null
  },
  {
    "slug": "ghost-of-yotei-echoes-of-sekigahara",
    "title": "Ghost of Yōtei: Echoes of Sekigahara",
    "studio": "sucker-punch",
    "publisher": "sony-interactive-entertainment",
    "platforms": [
      "PS5"
    ],
    "genre": null,
    "coDevelopers": [],
    "devStart": "2025-01-01",
    "releaseDate": "2026-10-01",
    "releasePrecision": "day",
    "releaseWindow": "Oct 2026",
    "phase": "post_launch",
    "engine": null,
    "lead": "Not disclosed",
    "signals": {
      "veteran_exodus": 2,
      "dev_turmoil": 1,
      "publisher_interference": 1,
      "franchise_drift": 1,
      "messaging_over_story": 0,
      "audience_stance": 0,
      "team_genre_fit": 0,
      "public_sentiment": 2
    },
    "why": [
      "Paid story expansion ($14.99, bundled with the Most Wanted roguelike mode) adding a new valley, a new character (Nagato) and Sekigahara flashbacks (VGC).",
      "Co-founder and studio head Fleming left before it shipped; the creative leads stayed (VGC Dec 2025).",
      "Built on the base game by the same team, with no development problems reported."
    ],
    "outcome": "Pending",
    "metacritic": null,
    "metacriticNote": null,
    "award": null,
    "users": null,
    "salesLabel": "Not disclosed",
    "unitsSold": null,
    "steamPeaks": [],
    "ownerReview": null,
    "dlc": "Is the expansion; also sold in the $69.99 Complete Edition",
    "directorAfter": null,
    "after": "Early read: positive. Push Square gave it 8/10, and Tom's Guide called it short (under 10 hours) but 'the story expansion Ghost of Yotei desperately needed'.",
    "veteranLeads": null,
    "studiosAtRelease": null,
    "caseFile": "case-sucker-punch",
    "criticSource": "critic-sucker-punch",
    "namedPeople": [],
    "sourceKeys": [
      "www-videogameschronicle-com-news-ghost-of-yotei-is-getting-a-new-story-e",
      "www-pushsquare-com-games-ps5-ghost-of-yotei-echoes-of-sekigahara",
      "www-tomsguide-com-gaming-playstation-ghost-of-yotei-dlc-echoes-of-sekiga"
    ],
    "unitsSource": "case-sucker-punch",
    "steamSource": "case-sucker-punch",
    "steamLabel": null,
    "fileStatus": null
  }
];

export const EXTRA_PUBLISHERS = [
  {
    "slug": "sony-interactive-entertainment",
    "name": "Sony Interactive Entertainment"
  },
  {
    "slug": "microsoft-game-studios",
    "name": "Microsoft Game Studios"
  },
  {
    "slug": "activision",
    "name": "Activision"
  },
  {
    "slug": "bungie",
    "name": "Bungie"
  },
  {
    "slug": "microsoft-via-activision-blizzard",
    "name": "Microsoft via Activision Blizzard"
  },
  {
    "slug": "sony-computer-entertainment",
    "name": "Sony Computer Entertainment"
  },
  {
    "slug": "electronic-arts-ea-partners",
    "name": "Electronic Arts (EA Partners)"
  },
  {
    "slug": "microsoft-studios",
    "name": "Microsoft Studios"
  },
  {
    "slug": "microsoft-xbox-game-studios",
    "name": "Microsoft / Xbox Game Studios"
  },
  {
    "slug": "take-two-interactive",
    "name": "Take-Two Interactive"
  },
  {
    "slug": "rockstar-games-take-two-interactive",
    "name": "Rockstar Games (Take-Two Interactive)"
  }
];

export const EXTRA_STUDIOS = [
  {
    "slug": "bungie",
    "name": "Bungie",
    "location": "Seattle region (Bellevue), Washington, USA",
    "founded": "1991-01-01",
    "owner": "sony-interactive-entertainment"
  },
  {
    "slug": "infinity-ward",
    "name": "Infinity Ward",
    "location": "Woodland Hills, Los Angeles, California, USA",
    "founded": "2002-01-01",
    "owner": "microsoft-via-activision-blizzard"
  },
  {
    "slug": "insomniac",
    "name": "Insomniac Games",
    "location": "Burbank, California, USA",
    "founded": "1994-01-01",
    "owner": "sony-interactive-entertainment"
  },
  {
    "slug": "playground",
    "name": "Playground Games",
    "location": "Leamington Spa, England, UK",
    "founded": "2010-01-01",
    "owner": "microsoft-xbox-game-studios"
  },
  {
    "slug": "rockstar",
    "name": "Rockstar Games (Rockstar North)",
    "location": "Edinburgh, Scotland, UK (Rockstar North); New York City, USA (Rockstar Games HQ)",
    "founded": "1988-01-01",
    "owner": "take-two-interactive"
  },
  {
    "slug": "sucker-punch",
    "name": "Sucker Punch Productions",
    "location": "Bellevue, Washington, USA",
    "founded": "1997-01-01",
    "owner": "sony-interactive-entertainment"
  }
];

export const EXTRA_PEOPLE: { slug: string; name: string }[] = [
  {
    "slug": "joseph-staten",
    "name": "Joseph Staten"
  },
  {
    "slug": "marcus-lehto",
    "name": "Marcus Lehto"
  },
  {
    "slug": "jason-jones",
    "name": "Jason Jones"
  },
  {
    "slug": "luke-smith",
    "name": "Luke Smith"
  },
  {
    "slug": "mark-noseworthy",
    "name": "Mark Noseworthy"
  },
  {
    "slug": "scott-taylor",
    "name": "Scott Taylor"
  },
  {
    "slug": "joe-blackburn",
    "name": "Joe Blackburn"
  },
  {
    "slug": "tyson-green",
    "name": "Tyson Green"
  },
  {
    "slug": "catarina-macedo",
    "name": "Catarina Macedo"
  },
  {
    "slug": "joe-ziegler",
    "name": "Joe Ziegler"
  },
  {
    "slug": "jason-west",
    "name": "Jason West"
  },
  {
    "slug": "glen-schofield",
    "name": "Glen Schofield"
  },
  {
    "slug": "bret-robbins",
    "name": "Bret Robbins"
  },
  {
    "slug": "stephen-gaghan",
    "name": "Stephen Gaghan"
  },
  {
    "slug": "jordan-hirsh",
    "name": "Jordan Hirsh"
  },
  {
    "slug": "taylor-kurosaki",
    "name": "Taylor Kurosaki"
  },
  {
    "slug": "jacob-minkoff",
    "name": "Jacob Minkoff"
  },
  {
    "slug": "mark-grigsby",
    "name": "Mark Grigsby"
  },
  {
    "slug": "jack-ohara",
    "name": "Jack O'Hara"
  },
  {
    "slug": "jeff-negus",
    "name": "Jeff Negus"
  },
  {
    "slug": "ted-price",
    "name": "Ted Price"
  },
  {
    "slug": "brian-allgeier",
    "name": "Brian Allgeier"
  },
  {
    "slug": "marcus-smith",
    "name": "Marcus Smith"
  },
  {
    "slug": "drew-murray",
    "name": "Drew Murray"
  },
  {
    "slug": "shaun-mccabe",
    "name": "Shaun McCabe"
  },
  {
    "slug": "chad-dezern",
    "name": "Chad Dezern"
  },
  {
    "slug": "bryan-intihar",
    "name": "Bryan Intihar"
  },
  {
    "slug": "brian-horton",
    "name": "Brian Horton"
  },
  {
    "slug": "marcus-smith-creative-director",
    "name": "Marcus Smith (creative director)"
  },
  {
    "slug": "mike-daly",
    "name": "Mike Daly"
  },
  {
    "slug": "bryan-intihar-creative-director",
    "name": "Bryan Intihar (creative director)"
  },
  {
    "slug": "ryan-smith",
    "name": "Ryan Smith"
  },
  {
    "slug": "gavin-raeburn",
    "name": "Gavin Raeburn"
  },
  {
    "slug": "ralph-fulton",
    "name": "Ralph Fulton"
  },
  {
    "slug": "mike-brown",
    "name": "Mike Brown"
  },
  {
    "slug": "torben-ellert",
    "name": "Torben Ellert"
  },
  {
    "slug": "don-arceta",
    "name": "Don Arceta"
  },
  {
    "slug": "craig-owens",
    "name": "Craig Owens"
  },
  {
    "slug": "leslie-benzies",
    "name": "Leslie Benzies"
  },
  {
    "slug": "dan-houser",
    "name": "Dan Houser"
  },
  {
    "slug": "aaron-garbut",
    "name": "Aaron Garbut"
  },
  {
    "slug": "michael-unsworth",
    "name": "Michael Unsworth"
  },
  {
    "slug": "christian-cantamessa",
    "name": "Christian Cantamessa"
  },
  {
    "slug": "steve-martin",
    "name": "Steve Martin"
  },
  {
    "slug": "imran-sarwar",
    "name": "Imran Sarwar"
  },
  {
    "slug": "rob-nelson",
    "name": "Rob Nelson"
  },
  {
    "slug": "rupert-humphries",
    "name": "Rupert Humphries"
  },
  {
    "slug": "nate-fox",
    "name": "Nate Fox"
  },
  {
    "slug": "brian-fleming",
    "name": "Brian Fleming"
  },
  {
    "slug": "jaime-griesemer",
    "name": "Jaime Griesemer"
  },
  {
    "slug": "jason-connell",
    "name": "Jason Connell"
  }
];

export const EXTRA_OWNERSHIP = [
  {
    "studio": "bungie",
    "publisher": "sony-interactive-entertainment",
    "start": "2022-01-01",
    "end": null,
    "source": "case-bungie"
  },
  {
    "studio": "infinity-ward",
    "publisher": "activision",
    "start": "2003-01-01",
    "end": "2023-10-01",
    "source": "case-infinity-ward"
  },
  {
    "studio": "infinity-ward",
    "publisher": "microsoft-via-activision-blizzard",
    "start": "2023-10-01",
    "end": null,
    "source": "case-infinity-ward"
  },
  {
    "studio": "insomniac",
    "publisher": "sony-interactive-entertainment",
    "start": "2019-01-01",
    "end": null,
    "source": "case-insomniac"
  },
  {
    "studio": "playground",
    "publisher": "microsoft-xbox-game-studios",
    "start": "2018-01-01",
    "end": null,
    "source": "case-playground"
  },
  {
    "studio": "rockstar",
    "publisher": "take-two-interactive",
    "start": "1999-01-01",
    "end": null,
    "source": "case-rockstar"
  },
  {
    "studio": "sucker-punch",
    "publisher": "sony-interactive-entertainment",
    "start": "2011-01-01",
    "end": null,
    "source": "case-sucker-punch"
  }
];

export const EXTRA_ERAS = [
  {
    "studio": "bungie",
    "name": "Before Sony Interactive Entertainment",
    "start": "1991-01-01",
    "end": "2022-01-01"
  },
  {
    "studio": "bungie",
    "name": "Sony Interactive Entertainment",
    "start": "2022-01-01",
    "end": null
  },
  {
    "studio": "infinity-ward",
    "name": "Before Activision",
    "start": "2002-01-01",
    "end": "2003-01-01"
  },
  {
    "studio": "infinity-ward",
    "name": "Activision",
    "start": "2003-01-01",
    "end": "2023-10-01"
  },
  {
    "studio": "infinity-ward",
    "name": "Microsoft via Activision Blizzard",
    "start": "2023-10-01",
    "end": null
  },
  {
    "studio": "insomniac",
    "name": "Before Sony Interactive Entertainment",
    "start": "1994-01-01",
    "end": "2019-01-01"
  },
  {
    "studio": "insomniac",
    "name": "Sony Interactive Entertainment",
    "start": "2019-01-01",
    "end": null
  },
  {
    "studio": "playground",
    "name": "Before Microsoft / Xbox Game Studios",
    "start": "2010-01-01",
    "end": "2018-01-01"
  },
  {
    "studio": "playground",
    "name": "Microsoft / Xbox Game Studios",
    "start": "2018-01-01",
    "end": null
  },
  {
    "studio": "rockstar",
    "name": "DMA Design",
    "start": "1988-01-01",
    "end": "1999-01-01"
  },
  {
    "studio": "rockstar",
    "name": "Take-Two Interactive",
    "start": "1999-01-01",
    "end": null
  },
  {
    "studio": "sucker-punch",
    "name": "Before Sony Interactive Entertainment",
    "start": "1997-01-01",
    "end": "2011-01-01"
  },
  {
    "studio": "sucker-punch",
    "name": "Sony Interactive Entertainment",
    "start": "2011-01-01",
    "end": null
  }
];

export const EXTRA_ROLES: {
  person: string;
  studio: string;
  game: string | null;
  title: string;
  start: string | null;
  end: string | null;
  source: string;
}[] = [
  {
    "person": "joseph-staten",
    "studio": "bungie",
    "game": "halo-3",
    "title": "story writer",
    "start": null,
    "end": null,
    "source": "case-bungie"
  },
  {
    "person": "joseph-staten",
    "studio": "bungie",
    "game": "halo-3-odst",
    "title": "director/writer",
    "start": null,
    "end": null,
    "source": "case-bungie"
  },
  {
    "person": "marcus-lehto",
    "studio": "bungie",
    "game": "halo-reach",
    "title": "creative director",
    "start": null,
    "end": null,
    "source": "case-bungie"
  },
  {
    "person": "jason-jones",
    "studio": "bungie",
    "game": "destiny",
    "title": "project lead",
    "start": null,
    "end": null,
    "source": "case-bungie"
  },
  {
    "person": "luke-smith",
    "studio": "bungie",
    "game": "destiny-2",
    "title": "game director",
    "start": null,
    "end": null,
    "source": "case-bungie"
  },
  {
    "person": "mark-noseworthy",
    "studio": "bungie",
    "game": "destiny-2",
    "title": "project lead",
    "start": null,
    "end": null,
    "source": "case-bungie"
  },
  {
    "person": "scott-taylor",
    "studio": "bungie",
    "game": "destiny-2-forsaken",
    "title": "director",
    "start": null,
    "end": null,
    "source": "case-bungie"
  },
  {
    "person": "joe-blackburn",
    "studio": "bungie",
    "game": "destiny-2-the-witch-queen",
    "title": "director",
    "start": null,
    "end": null,
    "source": "case-bungie"
  },
  {
    "person": "joe-blackburn",
    "studio": "bungie",
    "game": "destiny-2-lightfall",
    "title": "director",
    "start": null,
    "end": null,
    "source": "case-bungie"
  },
  {
    "person": "joe-blackburn",
    "studio": "bungie",
    "game": "destiny-2-the-final-shape",
    "title": "directors",
    "start": null,
    "end": null,
    "source": "case-bungie"
  },
  {
    "person": "tyson-green",
    "studio": "bungie",
    "game": "destiny-2-the-final-shape",
    "title": "directors",
    "start": null,
    "end": null,
    "source": "case-bungie"
  },
  {
    "person": "catarina-macedo",
    "studio": "bungie",
    "game": "destiny-2-the-final-shape",
    "title": "directors",
    "start": null,
    "end": null,
    "source": "case-bungie"
  },
  {
    "person": "tyson-green",
    "studio": "bungie",
    "game": "destiny-2-the-edge-of-fate",
    "title": "director",
    "start": null,
    "end": null,
    "source": "case-bungie"
  },
  {
    "person": "joe-ziegler",
    "studio": "bungie",
    "game": "marathon",
    "title": "game director",
    "start": null,
    "end": null,
    "source": "case-bungie"
  },
  {
    "person": "jason-west",
    "studio": "infinity-ward",
    "game": "call-of-duty-4-modern-warfare",
    "title": "director",
    "start": null,
    "end": null,
    "source": "case-infinity-ward"
  },
  {
    "person": "jason-west",
    "studio": "infinity-ward",
    "game": "call-of-duty-modern-warfare-2",
    "title": "director",
    "start": null,
    "end": null,
    "source": "case-infinity-ward"
  },
  {
    "person": "glen-schofield",
    "studio": "infinity-ward",
    "game": "call-of-duty-modern-warfare-3",
    "title": "directors, Sledgehammer",
    "start": null,
    "end": null,
    "source": "case-infinity-ward"
  },
  {
    "person": "bret-robbins",
    "studio": "infinity-ward",
    "game": "call-of-duty-modern-warfare-3",
    "title": "directors, Sledgehammer",
    "start": null,
    "end": null,
    "source": "case-infinity-ward"
  },
  {
    "person": "stephen-gaghan",
    "studio": "infinity-ward",
    "game": "call-of-duty-ghosts",
    "title": "writer",
    "start": null,
    "end": null,
    "source": "case-infinity-ward"
  },
  {
    "person": "jordan-hirsh",
    "studio": "infinity-ward",
    "game": "call-of-duty-infinite-warfare",
    "title": "director",
    "start": null,
    "end": null,
    "source": "case-infinity-ward"
  },
  {
    "person": "taylor-kurosaki",
    "studio": "infinity-ward",
    "game": "call-of-duty-modern-warfare-2019",
    "title": "campaign directors",
    "start": null,
    "end": null,
    "source": "case-infinity-ward"
  },
  {
    "person": "jacob-minkoff",
    "studio": "infinity-ward",
    "game": "call-of-duty-modern-warfare-2019",
    "title": "campaign directors",
    "start": null,
    "end": null,
    "source": "case-infinity-ward"
  },
  {
    "person": "mark-grigsby",
    "studio": "infinity-ward",
    "game": "call-of-duty-modern-warfare-4",
    "title": "co-studio heads",
    "start": null,
    "end": null,
    "source": "case-infinity-ward"
  },
  {
    "person": "jack-ohara",
    "studio": "infinity-ward",
    "game": "call-of-duty-modern-warfare-4",
    "title": "co-studio heads",
    "start": null,
    "end": null,
    "source": "case-infinity-ward"
  },
  {
    "person": "jeff-negus",
    "studio": "infinity-ward",
    "game": "call-of-duty-modern-warfare-4",
    "title": "narrative director",
    "start": null,
    "end": null,
    "source": "case-infinity-ward"
  },
  {
    "person": "ted-price",
    "studio": "insomniac",
    "game": "resistance-fall-of-man",
    "title": "director",
    "start": null,
    "end": null,
    "source": "case-insomniac"
  },
  {
    "person": "brian-allgeier",
    "studio": "insomniac",
    "game": "ratchet-and-clank-future-tools-of-destruction",
    "title": "director",
    "start": null,
    "end": null,
    "source": "case-insomniac"
  },
  {
    "person": "ted-price",
    "studio": "insomniac",
    "game": "resistance-2",
    "title": "director",
    "start": null,
    "end": null,
    "source": "case-insomniac"
  },
  {
    "person": "marcus-smith",
    "studio": "insomniac",
    "game": "resistance-3",
    "title": "director",
    "start": null,
    "end": null,
    "source": "case-insomniac"
  },
  {
    "person": "brian-allgeier",
    "studio": "insomniac",
    "game": "fuse",
    "title": "director",
    "start": null,
    "end": null,
    "source": "case-insomniac"
  },
  {
    "person": "drew-murray",
    "studio": "insomniac",
    "game": "sunset-overdrive",
    "title": "creative directors",
    "start": null,
    "end": null,
    "source": "case-insomniac"
  },
  {
    "person": "marcus-smith",
    "studio": "insomniac",
    "game": "sunset-overdrive",
    "title": "creative directors",
    "start": null,
    "end": null,
    "source": "case-insomniac"
  },
  {
    "person": "shaun-mccabe",
    "studio": "insomniac",
    "game": "ratchet-and-clank-2016",
    "title": "directors",
    "start": null,
    "end": null,
    "source": "case-insomniac"
  },
  {
    "person": "chad-dezern",
    "studio": "insomniac",
    "game": "ratchet-and-clank-2016",
    "title": "directors",
    "start": null,
    "end": null,
    "source": "case-insomniac"
  },
  {
    "person": "brian-allgeier",
    "studio": "insomniac",
    "game": "ratchet-and-clank-2016",
    "title": "directors",
    "start": null,
    "end": null,
    "source": "case-insomniac"
  },
  {
    "person": "bryan-intihar",
    "studio": "insomniac",
    "game": "marvels-spider-man",
    "title": "creative director",
    "start": null,
    "end": null,
    "source": "case-insomniac"
  },
  {
    "person": "brian-horton",
    "studio": "insomniac",
    "game": "marvels-spider-man-miles-morales",
    "title": "director",
    "start": null,
    "end": null,
    "source": "case-insomniac"
  },
  {
    "person": "marcus-smith-creative-director",
    "studio": "insomniac",
    "game": "ratchet-and-clank-rift-apart",
    "title": "game director",
    "start": null,
    "end": null,
    "source": "case-insomniac"
  },
  {
    "person": "mike-daly",
    "studio": "insomniac",
    "game": "ratchet-and-clank-rift-apart",
    "title": "game director",
    "start": null,
    "end": null,
    "source": "case-insomniac"
  },
  {
    "person": "bryan-intihar-creative-director",
    "studio": "insomniac",
    "game": "marvels-spider-man-2",
    "title": "game director",
    "start": null,
    "end": null,
    "source": "case-insomniac"
  },
  {
    "person": "ryan-smith",
    "studio": "insomniac",
    "game": "marvels-spider-man-2",
    "title": "game director",
    "start": null,
    "end": null,
    "source": "case-insomniac"
  },
  {
    "person": "marcus-smith-creative-director",
    "studio": "insomniac",
    "game": "marvels-wolverine",
    "title": "game director",
    "start": null,
    "end": null,
    "source": "case-insomniac"
  },
  {
    "person": "mike-daly",
    "studio": "insomniac",
    "game": "marvels-wolverine",
    "title": "game director",
    "start": null,
    "end": null,
    "source": "case-insomniac"
  },
  {
    "person": "gavin-raeburn",
    "studio": "playground",
    "game": "forza-horizon",
    "title": "director",
    "start": null,
    "end": null,
    "source": "case-playground"
  },
  {
    "person": "ralph-fulton",
    "studio": "playground",
    "game": "forza-horizon",
    "title": "creative/design director",
    "start": null,
    "end": null,
    "source": "case-playground"
  },
  {
    "person": "ralph-fulton",
    "studio": "playground",
    "game": "forza-horizon-2",
    "title": "creative director",
    "start": null,
    "end": null,
    "source": "case-playground"
  },
  {
    "person": "ralph-fulton",
    "studio": "playground",
    "game": "forza-horizon-3",
    "title": "director",
    "start": null,
    "end": null,
    "source": "case-playground"
  },
  {
    "person": "ralph-fulton",
    "studio": "playground",
    "game": "forza-horizon-4",
    "title": "director",
    "start": null,
    "end": null,
    "source": "case-playground"
  },
  {
    "person": "mike-brown",
    "studio": "playground",
    "game": "forza-horizon-5",
    "title": "director",
    "start": null,
    "end": null,
    "source": "case-playground"
  },
  {
    "person": "torben-ellert",
    "studio": "playground",
    "game": "forza-horizon-6",
    "title": "design director",
    "start": null,
    "end": null,
    "source": "case-playground"
  },
  {
    "person": "don-arceta",
    "studio": "playground",
    "game": "forza-horizon-6",
    "title": "art director",
    "start": null,
    "end": null,
    "source": "case-playground"
  },
  {
    "person": "ralph-fulton",
    "studio": "playground",
    "game": "fable",
    "title": "game director",
    "start": null,
    "end": null,
    "source": "case-playground"
  },
  {
    "person": "craig-owens",
    "studio": "playground",
    "game": "fable",
    "title": "narrative director",
    "start": null,
    "end": null,
    "source": "case-playground"
  },
  {
    "person": "leslie-benzies",
    "studio": "rockstar",
    "game": "grand-theft-auto-iv",
    "title": "producer",
    "start": null,
    "end": null,
    "source": "case-rockstar"
  },
  {
    "person": "dan-houser",
    "studio": "rockstar",
    "game": "grand-theft-auto-iv",
    "title": "writer",
    "start": null,
    "end": null,
    "source": "case-rockstar"
  },
  {
    "person": "aaron-garbut",
    "studio": "rockstar",
    "game": "grand-theft-auto-iv",
    "title": "art director",
    "start": null,
    "end": null,
    "source": "case-rockstar"
  },
  {
    "person": "dan-houser",
    "studio": "rockstar",
    "game": "red-dead-redemption",
    "title": "writers",
    "start": null,
    "end": null,
    "source": "case-rockstar"
  },
  {
    "person": "michael-unsworth",
    "studio": "rockstar",
    "game": "red-dead-redemption",
    "title": "writers",
    "start": null,
    "end": null,
    "source": "case-rockstar"
  },
  {
    "person": "christian-cantamessa",
    "studio": "rockstar",
    "game": "red-dead-redemption",
    "title": "writers",
    "start": null,
    "end": null,
    "source": "case-rockstar"
  },
  {
    "person": "steve-martin",
    "studio": "rockstar",
    "game": "max-payne-3",
    "title": "producer",
    "start": null,
    "end": null,
    "source": "case-rockstar"
  },
  {
    "person": "dan-houser",
    "studio": "rockstar",
    "game": "max-payne-3",
    "title": "writer",
    "start": null,
    "end": null,
    "source": "case-rockstar"
  },
  {
    "person": "leslie-benzies",
    "studio": "rockstar",
    "game": "grand-theft-auto-v",
    "title": "producer",
    "start": null,
    "end": null,
    "source": "case-rockstar"
  },
  {
    "person": "dan-houser",
    "studio": "rockstar",
    "game": "grand-theft-auto-v",
    "title": "writer",
    "start": null,
    "end": null,
    "source": "case-rockstar"
  },
  {
    "person": "aaron-garbut",
    "studio": "rockstar",
    "game": "grand-theft-auto-v",
    "title": "art director",
    "start": null,
    "end": null,
    "source": "case-rockstar"
  },
  {
    "person": "imran-sarwar",
    "studio": "rockstar",
    "game": "grand-theft-auto-v",
    "title": "designer",
    "start": null,
    "end": null,
    "source": "case-rockstar"
  },
  {
    "person": "leslie-benzies",
    "studio": "rockstar",
    "game": "grand-theft-auto-online",
    "title": "producer, per his credits on GTA V/Online",
    "start": null,
    "end": null,
    "source": "case-rockstar"
  },
  {
    "person": "dan-houser",
    "studio": "rockstar",
    "game": "red-dead-redemption-2",
    "title": "VP Creative, writer",
    "start": null,
    "end": null,
    "source": "case-rockstar"
  },
  {
    "person": "rob-nelson",
    "studio": "rockstar",
    "game": "red-dead-redemption-2",
    "title": "producer",
    "start": null,
    "end": null,
    "source": "case-rockstar"
  },
  {
    "person": "aaron-garbut",
    "studio": "rockstar",
    "game": "red-dead-redemption-2",
    "title": "art",
    "start": null,
    "end": null,
    "source": "case-rockstar"
  },
  {
    "person": "rob-nelson",
    "studio": "rockstar",
    "game": "grand-theft-auto-vi",
    "title": "producer, Rockstar North co-studio head",
    "start": null,
    "end": null,
    "source": "case-rockstar"
  },
  {
    "person": "rupert-humphries",
    "studio": "rockstar",
    "game": "grand-theft-auto-vi",
    "title": "SVP narrative, writer",
    "start": null,
    "end": null,
    "source": "case-rockstar"
  },
  {
    "person": "aaron-garbut",
    "studio": "rockstar",
    "game": "grand-theft-auto-vi",
    "title": "art",
    "start": null,
    "end": null,
    "source": "case-rockstar"
  },
  {
    "person": "nate-fox",
    "studio": "sucker-punch",
    "game": "sly-2-band-of-thieves",
    "title": "lead designer/writer",
    "start": null,
    "end": null,
    "source": "case-sucker-punch"
  },
  {
    "person": "brian-fleming",
    "studio": "sucker-punch",
    "game": "sly-2-band-of-thieves",
    "title": "producer",
    "start": null,
    "end": null,
    "source": "case-sucker-punch"
  },
  {
    "person": "nate-fox",
    "studio": "sucker-punch",
    "game": "sly-3-honor-among-thieves",
    "title": "designer/writer",
    "start": null,
    "end": null,
    "source": "case-sucker-punch"
  },
  {
    "person": "brian-fleming",
    "studio": "sucker-punch",
    "game": "sly-3-honor-among-thieves",
    "title": "producer",
    "start": null,
    "end": null,
    "source": "case-sucker-punch"
  },
  {
    "person": "nate-fox",
    "studio": "sucker-punch",
    "game": "infamous",
    "title": "director",
    "start": null,
    "end": null,
    "source": "case-sucker-punch"
  },
  {
    "person": "nate-fox",
    "studio": "sucker-punch",
    "game": "infamous-2",
    "title": "director",
    "start": null,
    "end": null,
    "source": "case-sucker-punch"
  },
  {
    "person": "nate-fox",
    "studio": "sucker-punch",
    "game": "infamous-second-son",
    "title": "director",
    "start": null,
    "end": null,
    "source": "case-sucker-punch"
  },
  {
    "person": "jaime-griesemer",
    "studio": "sucker-punch",
    "game": "infamous-second-son",
    "title": "lead designer",
    "start": null,
    "end": null,
    "source": "case-sucker-punch"
  },
  {
    "person": "nate-fox",
    "studio": "sucker-punch",
    "game": "ghost-of-tsushima",
    "title": "game director",
    "start": null,
    "end": null,
    "source": "case-sucker-punch"
  },
  {
    "person": "jason-connell",
    "studio": "sucker-punch",
    "game": "ghost-of-tsushima",
    "title": "creative/art director",
    "start": null,
    "end": null,
    "source": "case-sucker-punch"
  },
  {
    "person": "jason-connell",
    "studio": "sucker-punch",
    "game": "ghost-of-yotei",
    "title": "co-creative directors",
    "start": null,
    "end": null,
    "source": "case-sucker-punch"
  },
  {
    "person": "nate-fox",
    "studio": "sucker-punch",
    "game": "ghost-of-yotei",
    "title": "co-creative directors",
    "start": null,
    "end": null,
    "source": "case-sucker-punch"
  }
];

export const EXTRA_HEADCOUNT = [
  {
    "studio": "bungie",
    "asOf": "2008-01-01",
    "value": 120,
    "label": "2008 · ~120",
    "source": "case-bungie"
  },
  {
    "studio": "bungie",
    "asOf": "2009-01-01",
    "value": 165,
    "label": "2009 · ~165",
    "source": "case-bungie"
  },
  {
    "studio": "bungie",
    "asOf": "2023-01-01",
    "value": 1200,
    "label": "2023 · ~1,200 (before Oct layoffs)",
    "source": "case-bungie"
  },
  {
    "studio": "bungie",
    "asOf": "2024-01-01",
    "value": 850,
    "label": "2024 · ~850 (after July layoffs)",
    "source": "case-bungie"
  },
  {
    "studio": "bungie",
    "asOf": "2026-01-01",
    "value": 500,
    "label": "2026 · ~500 (after June layoffs, estimate)",
    "source": "case-bungie"
  },
  {
    "studio": "infinity-ward",
    "asOf": "2002-01-01",
    "value": 25,
    "label": "2002 · ~25",
    "source": "case-infinity-ward"
  },
  {
    "studio": "infinity-ward",
    "asOf": "2005-01-01",
    "value": 75,
    "label": "2005 · ~75",
    "source": "case-infinity-ward"
  },
  {
    "studio": "infinity-ward",
    "asOf": "2007-01-01",
    "value": 100,
    "label": "2007 · 100+",
    "source": "case-infinity-ward"
  },
  {
    "studio": "infinity-ward",
    "asOf": "2015-01-01",
    "value": 250,
    "label": "2015 · 250+",
    "source": "case-infinity-ward"
  },
  {
    "studio": "insomniac",
    "asOf": "2023-01-01",
    "value": 470,
    "label": "2023 · 470 (Sony headcount cap, per leaked email)",
    "source": "case-insomniac"
  },
  {
    "studio": "insomniac",
    "asOf": "2025-01-01",
    "value": 450,
    "label": "2025 · ~450",
    "source": "case-insomniac"
  },
  {
    "studio": "playground",
    "asOf": "2012-01-01",
    "value": 108,
    "label": "2012 · 108",
    "source": "case-playground"
  },
  {
    "studio": "playground",
    "asOf": "2024-01-01",
    "value": 455,
    "label": "2024 · 455",
    "source": "case-playground"
  },
  {
    "studio": "rockstar",
    "asOf": "2008-01-01",
    "value": 220,
    "label": "2008 · ~220 (Rockstar North core GTA IV team; 1,000+ worldwide)",
    "source": "case-rockstar"
  },
  {
    "studio": "rockstar",
    "asOf": "2013-01-01",
    "value": 360,
    "label": "2013 · ~360 (Rockstar North GTA V core team)",
    "source": "case-rockstar"
  },
  {
    "studio": "rockstar",
    "asOf": "2018-01-01",
    "value": 650,
    "label": "2018 · ~650 Rockstar North; 2,441 Rockstar-wide",
    "source": "case-rockstar"
  },
  {
    "studio": "rockstar",
    "asOf": "2026-01-01",
    "value": 4711,
    "label": "2026 · 4,711 Rockstar-wide (12 offices)",
    "source": "case-rockstar"
  },
  {
    "studio": "sucker-punch",
    "asOf": "2009-01-01",
    "value": 60,
    "label": "2009 · ~60 (inFamous team)",
    "source": "case-sucker-punch"
  },
  {
    "studio": "sucker-punch",
    "asOf": "2010-01-01",
    "value": 80,
    "label": "2010 · <80",
    "source": "case-sucker-punch"
  },
  {
    "studio": "sucker-punch",
    "asOf": "2014-01-01",
    "value": 110,
    "label": "2014 · 110+ (Second Son team)",
    "source": "case-sucker-punch"
  },
  {
    "studio": "sucker-punch",
    "asOf": "2020-01-01",
    "value": 160,
    "label": "2020 · ~160",
    "source": "case-sucker-punch"
  }
];

export const EXTRA_SOURCES: {
  key: string;
  kind: "news" | "api" | "ir" | "social";
  outlet: string;
  title: string;
  url: string | null;
  published_at: string | null;
}[] = [
  {
    "key": "case-bungie",
    "kind": "news",
    "outlet": "GGMetric case file",
    "title": "Case file 06 · Bungie",
    "url": null,
    "published_at": null
  },
  {
    "key": "critic-bungie",
    "kind": "news",
    "outlet": "Case file critic chart",
    "title": "Critic scores printed on the Bungie case file",
    "url": null,
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-bungie",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Bungie",
    "url": "https://en.wikipedia.org/wiki/Bungie",
    "published_at": null
  },
  {
    "key": "www-geekwire-com-2025-longtime-bungie-ceo-pete-parsons-steps-down-after-",
    "kind": "news",
    "outlet": "GeekWire",
    "title": "GeekWire: Longtime Bungie CEO Pete Parsons steps down",
    "url": "https://www.geekwire.com/2025/longtime-bungie-ceo-pete-parsons-steps-down-after-more-than-two-decades-at-destiny-maker/",
    "published_at": null
  },
  {
    "key": "www-pushsquare-com-news-2025-08-bungie-boss-pete-parsons-departs-as-sony",
    "kind": "news",
    "outlet": "Push Square",
    "title": "Push Square: Bungie Boss Pete Parsons Departs as Sony Starts to Take Control",
    "url": "https://www.pushsquare.com/news/2025/08/bungie-boss-pete-parsons-departs-as-sony-starts-to-take-control-of-flagging-dev",
    "published_at": null
  },
  {
    "key": "pushsquare-com-news-2024-03-bungie-shuffles-marathon-leadership-as-fears",
    "kind": "news",
    "outlet": "Push Square",
    "title": "Push Square: Bungie shuffles Marathon leadership",
    "url": "https://pushsquare.com/news/2024/03/bungie-shuffles-marathon-leadership-as-fears-of-further-layoffs-loom",
    "published_at": null
  },
  {
    "key": "www-gameinformer-com-2025-05-16-bungie-confirms-unauthorized-use-of-art-",
    "kind": "news",
    "outlet": "Game Informer",
    "title": "Game Informer: Bungie confirms unauthorized use of art in Marathon",
    "url": "https://www.gameinformer.com/2025/05/16/bungie-confirms-unauthorized-use-of-art-after-artist-claims-her-work-is-present",
    "published_at": null
  },
  {
    "key": "hitmarker-net-news-bungie-resolves-marathon-art-plagiarism-controversy-w",
    "kind": "news",
    "outlet": "Hitmarker",
    "title": "Hitmarker: Bungie resolves Marathon art plagiarism controversy",
    "url": "https://hitmarker.net/news/bungie-resolves-marathon-art-plagiarism-controversy-with-independent-artist-1590093",
    "published_at": null
  },
  {
    "key": "www-pushsquare-com-news-2025-12-bungies-marathon-locks-in-march-2026-rel",
    "kind": "news",
    "outlet": "Push Square",
    "title": "Push Square: Marathon locks in March 2026 release date",
    "url": "https://www.pushsquare.com/news/2025/12/bungies-marathon-locks-in-march-2026-release-date-on-ps5-priced-at-usd40",
    "published_at": null
  },
  {
    "key": "playday-one-2026-05-08-sony-issue-impairment-write-downs-for-bungie-now-",
    "kind": "news",
    "outlet": "Playday",
    "title": "Playday: Sony impairment write-downs for Bungie total $765 million",
    "url": "https://playday.one/2026/05/08/sony-issue-impairment-write-downs-for-bungie-now-totalling-765-million/",
    "published_at": null
  },
  {
    "key": "gameinformer-com-2026-06-25-bungie-is-laying-off-most-of-the-destiny-2-d",
    "kind": "news",
    "outlet": "Game Informer",
    "title": "Game Informer: Bungie is laying off most of the Destiny 2 development team",
    "url": "https://gameinformer.com/2026/06/25/bungie-is-laying-off-most-of-the-destiny-2-development-team",
    "published_at": null
  },
  {
    "key": "hitmarker-net-news-bungie-studio-head-justin-truman-has-stepped-down-as-",
    "kind": "news",
    "outlet": "Hitmarker",
    "title": "Hitmarker: Justin Truman steps down as 292 staff are cut",
    "url": "https://hitmarker.net/news/bungie-studio-head-justin-truman-has-stepped-down-as-292-staff-are-confirmed-cut-in-latest-layoff-round-1745635",
    "published_at": null
  },
  {
    "key": "www-videogameschronicle-com-news-marathons-director-confirms-hes-quit-bu",
    "kind": "news",
    "outlet": "VGC",
    "title": "VGC: Marathon's director confirms he's quit Bungie",
    "url": "https://www.videogameschronicle.com/news/marathons-director-confirms-hes-quit-bungie-four-months-after-launch/",
    "published_at": null
  },
  {
    "key": "mp1st-com-news-bungie-promises-new-stories-and-games-in-the-destiny-fran",
    "kind": "news",
    "outlet": "MP1st",
    "title": "MP1st: Bungie promises new stories and games in the Destiny franchise",
    "url": "https://mp1st.com/news/bungie-promises-new-stories-and-games-in-the-destiny-franchise-plans-to-expand-marathon-into-a-deeper-survival-game",
    "published_at": null
  },
  {
    "key": "ingamenews-com-gaming-news-bungie-delays-marathon-symbiosis-update-and-s",
    "kind": "news",
    "outlet": "In Game News",
    "title": "In Game News: Bungie delays Marathon Symbiosis update, shifts from seasonal model",
    "url": "https://ingamenews.com/gaming-news/bungie-delays-marathon-symbiosis-update-and-shifts-away-from-seasonal-model/",
    "published_at": null
  },
  {
    "key": "notebookcheck-net-sony-halves-bungie-workforce-as-destiny-2-ends-major-u",
    "kind": "news",
    "outlet": "Notebookcheck",
    "title": "Notebookcheck: Sony halves Bungie workforce as Destiny 2 ends major updates",
    "url": "https://notebookcheck.net/Sony-halves-Bungie-workforce-as-Destiny-2-ends-major-updates.1329609.0.html",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-halo-3",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Halo 3",
    "url": "https://en.wikipedia.org/wiki/Halo_3",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-halo-3-odst",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Halo 3: ODST",
    "url": "https://en.wikipedia.org/wiki/Halo_3:_ODST",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-halo-reach",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Halo: Reach",
    "url": "https://en.wikipedia.org/wiki/Halo:_Reach",
    "published_at": null
  },
  {
    "key": "kotaku-com-the-messy-true-story-behind-the-making-of-destiny-1737556731",
    "kind": "news",
    "outlet": "Kotaku",
    "title": "Kotaku: The Messy, True Story Behind The Making Of Destiny",
    "url": "https://kotaku.com/the-messy-true-story-behind-the-making-of-destiny-1737556731",
    "published_at": null
  },
  {
    "key": "fortune-com-2014-09-17-maker-of-hit-video-game-halo-claims-another-succe",
    "kind": "news",
    "outlet": "Fortune",
    "title": "Fortune: Maker of hit video game Halo claims another success. Maybe.",
    "url": "https://fortune.com/2014/09/17/maker-of-hit-video-game-halo-claims-another-success-maybe",
    "published_at": null
  },
  {
    "key": "www-engadget-com-2014-07-30-a-whole-lot-of-you-played-destinys-beta-html",
    "kind": "news",
    "outlet": "Engadget",
    "title": "Engadget: A whole lot of you played Destiny's beta",
    "url": "https://www.engadget.com/2014-07-30-a-whole-lot-of-you-played-destinys-beta.html",
    "published_at": null
  },
  {
    "key": "www-engadget-com-2014-04-16-halo-destiny-composer-odonnell-says-he-was-f",
    "kind": "news",
    "outlet": "Engadget",
    "title": "Engadget: Halo, Destiny composer O'Donnell says he was fired 'without cause'",
    "url": "https://www.engadget.com/2014-04-16-halo-destiny-composer-odonnell-says-he-was-fired-without-caus.html",
    "published_at": null
  },
  {
    "key": "opencritic-com-game-4139-view",
    "kind": "news",
    "outlet": "OpenCritic",
    "title": "OpenCritic: Destiny 2",
    "url": "https://opencritic.com/game/4139/view",
    "published_at": null
  },
  {
    "key": "mp1st-com-news-report-destiny-2-development-rebooted-in-early-2016-why-e",
    "kind": "news",
    "outlet": "MP1st",
    "title": "MP1st: Report: Destiny 2 Development Rebooted in Early 2016",
    "url": "https://mp1st.com/news/report-destiny-2-development-rebooted-in-early-2016-why-eververse-is-in-the-game-explained",
    "published_at": null
  },
  {
    "key": "mein-mmo-de-en-destiny-2-launch-ps4-xbox-one-2017-gross-177420",
    "kind": "news",
    "outlet": "Mein-MMO",
    "title": "Mein-MMO: Destiny 2 is the biggest launch on PS4 and Xbox One in 2017",
    "url": "https://mein-mmo.de/en/destiny-2-launch-ps4-xbox-one-2017-gross,177420",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-destiny-2",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Destiny 2",
    "url": "https://en.wikipedia.org/wiki/Destiny_2",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-destiny-2-forsaken",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Destiny 2: Forsaken",
    "url": "https://en.wikipedia.org/wiki/Destiny_2:_Forsaken",
    "published_at": null
  },
  {
    "key": "opencritic-com-game-6388-destiny-2-forsaken",
    "kind": "news",
    "outlet": "OpenCritic",
    "title": "OpenCritic: Destiny 2: Forsaken",
    "url": "https://opencritic.com/game/6388/destiny-2-forsaken",
    "published_at": null
  },
  {
    "key": "www-pcgamer-com-au-bungie-splits-with-activision-keeps-control-of-destin",
    "kind": "news",
    "outlet": "PC Gamer",
    "title": "PC Gamer: Bungie splits with Activision, keeps control of Destiny",
    "url": "https://www.pcgamer.com/au/bungie-splits-with-activision-keeps-control-of-destiny/",
    "published_at": null
  },
  {
    "key": "thegamepost-com-destiny-2-the-final-shape-highest-rated-expansion-franch",
    "kind": "news",
    "outlet": "The Game Post",
    "title": "The Game Post: The Final Shape is the highest-rated expansion in franchise history",
    "url": "https://thegamepost.com/destiny-2-the-final-shape-highest-rated-expansion-franchise-history/",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-destiny-2-the-witch-queen",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Destiny 2: The Witch Queen",
    "url": "https://en.wikipedia.org/wiki/Destiny_2:_The_Witch_Queen",
    "published_at": null
  },
  {
    "key": "opencritic-com-game-12451-view",
    "kind": "news",
    "outlet": "OpenCritic",
    "title": "OpenCritic: Destiny 2: The Witch Queen",
    "url": "https://opencritic.com/game/12451/view",
    "published_at": null
  },
  {
    "key": "www-destructoid-com-destiny-2s-edge-of-fate-disappoints-with-lowest-stea",
    "kind": "news",
    "outlet": "Destructoid",
    "title": "Destructoid: Destiny 2's Edge of Fate disappoints with lowest Steam player count for an expansion launch",
    "url": "https://www.destructoid.com/destiny-2s-edge-of-fate-disappoints-with-lowest-steam-player-count-for-an-expansion-launch/",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-destiny-2-lightfall",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Destiny 2: Lightfall",
    "url": "https://en.wikipedia.org/wiki/Destiny_2:_Lightfall",
    "published_at": null
  },
  {
    "key": "opencritic-com-game-14173-14173",
    "kind": "news",
    "outlet": "OpenCritic",
    "title": "OpenCritic: Destiny 2: Lightfall",
    "url": "https://opencritic.com/game/14173/14173",
    "published_at": null
  },
  {
    "key": "www-ggrecon-com-articles-bungie-lays-off-17-per-cent-of-its-workforce-ci",
    "kind": "news",
    "outlet": "GGRecon",
    "title": "GGRecon: Bungie lays off 17% of its workforce, cites economic concerns and Lightfall quality miss",
    "url": "https://www.ggrecon.com/articles/bungie-lays-off-17-per-cent-of-its-workforce-cites-economic-concerns-and-lightfall-quality-miss/",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-destiny-2-the-final-shape",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Destiny 2: The Final Shape",
    "url": "https://en.wikipedia.org/wiki/Destiny_2:_The_Final_Shape",
    "published_at": null
  },
  {
    "key": "mp1st-com-news-report-marathon-and-destiny-2-expansion-delayed-as-layoff",
    "kind": "news",
    "outlet": "MP1st",
    "title": "MP1st: Report: Marathon and Destiny 2 Expansion Delayed as Layoffs Strike Bungie",
    "url": "https://mp1st.com/news/report-marathon-and-destiny-2-expansion-delayed-as-layoffs-strike-developer-bungie",
    "published_at": null
  },
  {
    "key": "www-techradar-com-gaming-consoles-pc-bungie-has-laid-off-220-employees-l",
    "kind": "news",
    "outlet": "TechRadar",
    "title": "TechRadar: Bungie has laid off 220 employees less than two months after its most successful Destiny 2 expansion",
    "url": "https://www.techradar.com/gaming/consoles-pc/bungie-has-laid-off-220-employees-less-than-two-months-after-the-release-of-its-most-successful-destiny-2-expansion",
    "published_at": null
  },
  {
    "key": "thegamepost-com-destiny-2-the-final-shape-highest-rated-expansion-franch-2",
    "kind": "news",
    "outlet": "The Game Post",
    "title": "The Game Post: The Final Shape is the highest-rated expansion in franchise history",
    "url": "https://thegamepost.com/destiny-2-the-final-shape-highest-rated-expansion-franchise-history/",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-destiny-2-the-edge-of-fate",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Destiny 2: The Edge of Fate",
    "url": "https://en.wikipedia.org/wiki/Destiny_2:_The_Edge_of_Fate",
    "published_at": null
  },
  {
    "key": "opencritic-com-game-18783-game",
    "kind": "news",
    "outlet": "OpenCritic",
    "title": "OpenCritic: Destiny 2: The Edge of Fate",
    "url": "https://opencritic.com/game/18783/game",
    "published_at": null
  },
  {
    "key": "thegamepost-com-destiny-2-edge-of-fate-overwhelmingly-negative-reviews-s",
    "kind": "news",
    "outlet": "The Game Post",
    "title": "The Game Post: Edge of Fate tanks to Overwhelmingly Negative reviews on Steam",
    "url": "https://thegamepost.com/destiny-2-edge-of-fate-overwhelmingly-negative-reviews-steam-ash-iron-backlash/",
    "published_at": null
  },
  {
    "key": "www-videogameschronicle-com-news-it-didnt-work-destiny-2-director-says-t",
    "kind": "news",
    "outlet": "VGC",
    "title": "VGC: 'It didn't work' - Destiny 2 director on The Edge of Fate",
    "url": "https://www.videogameschronicle.com/news/it-didnt-work-destiny-2-director-says-the-edge-of-fate-didnt-appeal-to-the-players-who-stayed-after-the-final-shape",
    "published_at": null
  },
  {
    "key": "opencritic-com-game-20182-marathon",
    "kind": "news",
    "outlet": "OpenCritic",
    "title": "OpenCritic: Marathon",
    "url": "https://opencritic.com/game/20182/marathon",
    "published_at": null
  },
  {
    "key": "www-videogameschronicle-com-news-analytics-firm-estimates-that-marathon-",
    "kind": "news",
    "outlet": "VGC",
    "title": "VGC: Analytics firm estimates that Marathon has sold 1.2 million copies",
    "url": "https://www.videogameschronicle.com/news/analytics-firm-estimates-that-marathon-has-sold-1-2-million-copies-but-says-only-19-are-on-ps5",
    "published_at": null
  },
  {
    "key": "www-notebookcheck-net-bungie-asks-sites-to-delay-marathon-reviews-with-r",
    "kind": "news",
    "outlet": "Notebookcheck",
    "title": "Notebookcheck: Bungie asks sites to delay Marathon reviews; Steam player count below 100K",
    "url": "https://www.notebookcheck.net/Bungie-asks-sites-to-delay-Marathon-reviews-with-release-date-Steam-player-count-below-100K.1243596.0.html",
    "published_at": null
  },
  {
    "key": "esports-gg-news-marathon-bungies-marathon-delayed-indefinitely",
    "kind": "news",
    "outlet": "esports.gg",
    "title": "esports.gg: Bungie's Marathon delayed indefinitely",
    "url": "https://esports.gg/news/marathon/bungies-marathon-delayed-indefinitely/",
    "published_at": null
  },
  {
    "key": "case-infinity-ward",
    "kind": "news",
    "outlet": "GGMetric case file",
    "title": "Case file 05 · Infinity Ward",
    "url": null,
    "published_at": null
  },
  {
    "key": "critic-infinity-ward",
    "kind": "news",
    "outlet": "Case file critic chart",
    "title": "Critic scores printed on the Infinity Ward case file",
    "url": null,
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-infinity-ward",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Infinity Ward",
    "url": "https://en.wikipedia.org/wiki/Infinity_Ward",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-acquisition-of-activision-blizzard-by-microsoft",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Acquisition of Activision Blizzard by Microsoft",
    "url": "https://en.wikipedia.org/wiki/Acquisition_of_Activision_Blizzard_by_Microsoft",
    "published_at": null
  },
  {
    "key": "www-gameinformer-com-b-news-archive-2010-04-23-four-more-join-infinity-w",
    "kind": "news",
    "outlet": "Game Informer",
    "title": "Game Informer: Seven More Join Infinity Ward Exodus, Seven Respawn",
    "url": "https://www.gameinformer.com/b/news/archive/2010/04/23/four-more-join-infinity-ward-exodus-seven-respawn.aspx",
    "published_at": null
  },
  {
    "key": "www-pcgamesn-com-titanfall-2-titanfall-devs-leave-respawn-infinity-ward",
    "kind": "news",
    "outlet": "PCGamesN",
    "title": "PCGamesN: Several Titanfall devs have left Respawn for Infinity Ward",
    "url": "https://www.pcgamesn.com/titanfall-2/titanfall-devs-leave-respawn-infinity-ward?tw=PCGN1",
    "published_at": null
  },
  {
    "key": "kotaku-com-call-of-duty-layoffs-infinity-ward-raven-sledgehammer-1851198",
    "kind": "news",
    "outlet": "Kotaku",
    "title": "Kotaku: Not Even Call Of Duty Devs Are Safe From Layoffs",
    "url": "https://kotaku.com/call-of-duty-layoffs-infinity-ward-raven-sledgehammer-1851198666",
    "published_at": null
  },
  {
    "key": "gameranx-com-updates-id-543749-article-microsoft-layoffs-hit-call-of-dut",
    "kind": "news",
    "outlet": "Gameranx",
    "title": "Gameranx: Microsoft Layoffs Hit Call of Duty Studios Sledgehammer, Raven & High Moon",
    "url": "https://gameranx.com/updates/id/543749/article/microsoft-layoffs-hit-call-of-duty-studios-sledgehammer-raven-high-moon/",
    "published_at": null
  },
  {
    "key": "www-techspot-com-news-113945-xbox-lays-off-268-more-people-activision-ta",
    "kind": "news",
    "outlet": "TechSpot",
    "title": "TechSpot: Xbox lays off 268 more people as Activision takes over Halo",
    "url": "https://www.techspot.com/news/113945-xbox-lays-off-268-more-people-activision-takes.html",
    "published_at": null
  },
  {
    "key": "gamespot-com-articles-modern-warfare-dev-infinity-ward-opens-new-studio-",
    "kind": "news",
    "outlet": "GameSpot",
    "title": "GameSpot: Modern Warfare Dev Infinity Ward Opens New Studio In Austin, Texas",
    "url": "https://gamespot.com/articles/modern-warfare-dev-infinity-ward-opens-new-studio-in-austin-texas/1100-6496908/",
    "published_at": null
  },
  {
    "key": "www-videogameschronicle-com-news-infinity-ward-expands-again-with-new-st",
    "kind": "news",
    "outlet": "VGC",
    "title": "VGC: Infinity Ward expands again with new studio in Austin, Texas",
    "url": "https://www.videogameschronicle.com/news/infinity-ward-expands-again-with-new-studio-in-austin-texas/",
    "published_at": null
  },
  {
    "key": "purexbox-com-news-2024-05-call-of-duty-black-ops-6-is-launching-day-one-",
    "kind": "news",
    "outlet": "Pure Xbox",
    "title": "Pure Xbox: Call Of Duty: Black Ops 6 Is Launching Day One On Xbox Game Pass",
    "url": "https://purexbox.com/news/2024/05/call-of-duty-black-ops-6-is-launching-day-one-on-xbox-game-pass",
    "published_at": null
  },
  {
    "key": "www-invenglobal-com-articles-23360-call-of-duty-modern-warfare-4-not-inc",
    "kind": "news",
    "outlet": "Inven Global",
    "title": "Inven Global: Call of Duty: Modern Warfare 4 Not Included in Xbox Game Pass Day One",
    "url": "https://www.invenglobal.com/articles/23360/call-of-duty-modern-warfare-4-not-included-in-xbox-game-pass-day-one",
    "published_at": null
  },
  {
    "key": "www-purexbox-com-news-2025-12-xbox-and-activision-issue-statement-on-the",
    "kind": "news",
    "outlet": "Pure Xbox",
    "title": "Pure Xbox: Xbox & Activision issue statement on the future of Call of Duty following Black Ops 7 backlash",
    "url": "https://www.purexbox.com/news/2025/12/xbox-and-activision-issue-statement-on-the-future-of-call-of-duty-following-black-ops-7-backlash",
    "published_at": null
  },
  {
    "key": "gematsu-com-2026-05-call-of-duty-modern-warfare-4-announced-for-ps5-xbox",
    "kind": "news",
    "outlet": "Gematsu",
    "title": "Gematsu: Call of Duty: Modern Warfare 4 announced for PS5, Xbox Series, Switch 2, and PC",
    "url": "https://gematsu.com/2026/05/call-of-duty-modern-warfare-4-announced-for-ps5-xbox-series-switch-2-and-pc",
    "published_at": null
  },
  {
    "key": "insider-gaming-com-infinity-ward-mw4-beta-problems-tackling-first",
    "kind": "news",
    "outlet": "Insider Gaming",
    "title": "Insider Gaming: Infinity Ward confirms the MW4 beta problems it's tackling first",
    "url": "https://insider-gaming.com/infinity-ward-mw4-beta-problems-tackling-first/",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-call-of-duty-4-modern-warfare",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Call of Duty 4: Modern Warfare",
    "url": "https://en.wikipedia.org/wiki/Call_of_Duty_4:_Modern_Warfare",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-call-of-duty-modern-warfare-2",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Call of Duty: Modern Warfare 2",
    "url": "https://en.wikipedia.org/wiki/Call_of_Duty:_Modern_Warfare_2",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-call-of-duty-modern-warfare-3",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Call of Duty: Modern Warfare 3",
    "url": "https://en.wikipedia.org/wiki/Call_of_Duty:_Modern_Warfare_3",
    "published_at": null
  },
  {
    "key": "www-gameinformer-com-b-news-archive-2010-04-23-four-more-join-infinity-w-2",
    "kind": "news",
    "outlet": "Game Informer",
    "title": "Game Informer: Seven More Join Infinity Ward Exodus, Seven Respawn",
    "url": "https://www.gameinformer.com/b/news/archive/2010/04/23/four-more-join-infinity-ward-exodus-seven-respawn.aspx",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-call-of-duty-ghosts",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Call of Duty: Ghosts",
    "url": "https://en.wikipedia.org/wiki/Call_of_Duty:_Ghosts",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-infinity-ward-2",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Infinity Ward",
    "url": "https://en.wikipedia.org/wiki/Infinity_Ward",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-call-of-duty-infinite-warfare",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Call of Duty: Infinite Warfare",
    "url": "https://en.wikipedia.org/wiki/Call_of_Duty:_Infinite_Warfare",
    "published_at": null
  },
  {
    "key": "mein-mmo-de-en-cod-modern-warfare-review-first-reviews-on-metacritic-436",
    "kind": "news",
    "outlet": "Mein-MMO",
    "title": "Mein-MMO: CoD Modern Warfare review - first reviews on Metacritic",
    "url": "https://mein-mmo.de/en/cod-modern-warfare-review-first-reviews-on-metacritic,436431",
    "published_at": null
  },
  {
    "key": "gematsu-com-2019-10-call-of-duty-modern-warfare-earns-over-600-million-i",
    "kind": "news",
    "outlet": "Gematsu",
    "title": "Gematsu: Call of Duty: Modern Warfare earns over $600 million in first three days",
    "url": "https://gematsu.com/2019/10/call-of-duty-modern-warfare-earns-over-600-million-in-first-three-days",
    "published_at": null
  },
  {
    "key": "www-levelup-com-noticias-la-beta-de-modern-warfare-fue-la-mas-popular-en",
    "kind": "news",
    "outlet": "LevelUp",
    "title": "LevelUp: Modern Warfare's beta was the most popular in Call of Duty history",
    "url": "https://www.levelup.com/noticias/la-beta-de-modern-warfare-fue-la-mas-popular-en-la-historia-de-call-of-duty/",
    "published_at": null
  },
  {
    "key": "www-charlieintel-com-modern-warfare-gameinformer-interviews-infinity-war",
    "kind": "news",
    "outlet": "Charlie Intel",
    "title": "Charlie Intel: Game Informer interviews Infinity Ward on Modern Warfare development",
    "url": "https://www.charlieintel.com/modern-warfare/gameinformer-interviews-infinity-ward-on-call-of-duty-modern-warfare-development-campaign-origins-and-more-55897/",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-call-of-duty-warzone-2020-video-game",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Call of Duty: Warzone (2020 video game)",
    "url": "https://en.wikipedia.org/wiki/Call_of_Duty:_Warzone_(2020_video_game)",
    "published_at": null
  },
  {
    "key": "www-windowscentral-com-gaming-call-of-duty-modern-warfare-2-crosses-doll",
    "kind": "news",
    "outlet": "Windows Central",
    "title": "Windows Central: Call of Duty: Modern Warfare 2 crosses $1 billion in sales after 10 days",
    "url": "https://www.windowscentral.com/gaming/call-of-duty-modern-warfare-2-crosses-dollar1-billion-in-sales-after-10-days",
    "published_at": null
  },
  {
    "key": "opencritic-com-game-13349-call-of-duty-modern-warfare-ii-2022-reviews",
    "kind": "news",
    "outlet": "OpenCritic",
    "title": "OpenCritic: Call of Duty: Modern Warfare II (2022) reviews",
    "url": "https://opencritic.com/game/13349/call-of-duty-modern-warfare-ii-2022-/reviews",
    "published_at": null
  },
  {
    "key": "www-gfinityesports-com-article-modern-warfare-2-player-feedback",
    "kind": "news",
    "outlet": "Gfinity",
    "title": "Gfinity: Modern Warfare 2 players slam Infinity Ward for refusing to change mini-map",
    "url": "https://www.gfinityesports.com/article/modern-warfare-2-player-feedback",
    "published_at": null
  },
  {
    "key": "www-pcgamer-com-uk-call-of-duty-modern-warfares-narrative-and-design-dir",
    "kind": "news",
    "outlet": "PC Gamer",
    "title": "PC Gamer: Modern Warfare's narrative and design directors leave Infinity Ward",
    "url": "https://www.pcgamer.com/uk/call-of-duty-modern-warfares-narrative-and-design-directors-leave-infinity-ward/",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-call-of-duty-modern-warfare-4",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Call of Duty: Modern Warfare 4",
    "url": "https://en.wikipedia.org/wiki/Call_of_Duty:_Modern_Warfare_4",
    "published_at": null
  },
  {
    "key": "opencritic-com-game-20690-view",
    "kind": "news",
    "outlet": "OpenCritic",
    "title": "OpenCritic: Call of Duty: Modern Warfare 4",
    "url": "https://opencritic.com/game/20690/view",
    "published_at": null
  },
  {
    "key": "notebookcheck-net-call-of-duty-modern-warfare-4-beta-steam-player-count-",
    "kind": "news",
    "outlet": "Notebookcheck",
    "title": "Notebookcheck: MW4 beta Steam player count falls by 65% amid mixed reviews",
    "url": "https://notebookcheck.net/call-of-duty-modern-warfare-4-beta-steam-player-count-falls-by-65-amid-mixed-reviews.1376440.0.html",
    "published_at": null
  },
  {
    "key": "insider-gaming-com-modern-warfare-4-emerges-best-steam-rating-decade",
    "kind": "news",
    "outlet": "Insider Gaming",
    "title": "Insider Gaming: Modern Warfare 4 emerges to best Call of Duty Steam rating in a decade",
    "url": "https://insider-gaming.com/modern-warfare-4-emerges-best-steam-rating-decade/",
    "published_at": null
  },
  {
    "key": "case-insomniac",
    "kind": "news",
    "outlet": "GGMetric case file",
    "title": "Case file 04 · Insomniac Games",
    "url": null,
    "published_at": null
  },
  {
    "key": "critic-insomniac",
    "kind": "news",
    "outlet": "Case file critic chart",
    "title": "Critic scores printed on the Insomniac Games case file",
    "url": null,
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-insomniac-games",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Insomniac Games",
    "url": "https://en.wikipedia.org/wiki/Insomniac_Games",
    "published_at": null
  },
  {
    "key": "gematsu-com-2019-08-sony-interactive-entertainment-acquires-insomniac-ga",
    "kind": "news",
    "outlet": "Gematsu",
    "title": "Gematsu: Sony Interactive Entertainment acquires Insomniac Games",
    "url": "https://gematsu.com/2019/08/sony-interactive-entertainment-acquires-insomniac-games",
    "published_at": null
  },
  {
    "key": "gematsu-com-2025-01-insomniac-games-ceo-ted-price-to-retire-from-games-i",
    "kind": "news",
    "outlet": "Gematsu",
    "title": "Gematsu: Insomniac CEO Ted Price to retire, new co-studio heads announced",
    "url": "https://gematsu.com/2025/01/insomniac-games-ceo-ted-price-to-retire-from-games-industry-in-march-new-co-studio-heads-announced",
    "published_at": null
  },
  {
    "key": "www-gameinformer-com-news-2023-12-22-insomniac-addresses-ransomware-hack",
    "kind": "news",
    "outlet": "Game Informer",
    "title": "Game Informer: Insomniac addresses ransomware hack",
    "url": "https://www.gameinformer.com/news/2023/12/22/insomniac-addresses-ransomware-hack-marvels-wolverine-development-will-continue-as",
    "published_at": null
  },
  {
    "key": "www-gematsu-com-2024-02-sony-interactive-entertainment-lays-off-900-staf",
    "kind": "news",
    "outlet": "Gematsu",
    "title": "Gematsu: SIE lays off 900 staff, closes London Studio",
    "url": "https://www.gematsu.com/2024/02/sony-interactive-entertainment-lays-off-900-staff-closes-london-studio",
    "published_at": null
  },
  {
    "key": "www-videogameschronicle-com-news-insomniac-calls-this-weeks-layoffs-a-so",
    "kind": "news",
    "outlet": "VGC",
    "title": "VGC: Insomniac calls layoffs 'a solemn and unprecedented moment'",
    "url": "https://www.videogameschronicle.com/news/insomniac-calls-this-weeks-layoffs-a-solemn-and-unprecedented-moment-for-the-studio",
    "published_at": null
  },
  {
    "key": "www-gfinityesports-com-article-insomniac-to-be-affected-by-more-sony-lay",
    "kind": "news",
    "outlet": "Gfinity",
    "title": "Gfinity: Insomniac to be affected by more Sony layoffs, per leaks",
    "url": "https://www.gfinityesports.com/article/insomniac-to-be-affected-by-more-sony-layoffs-according-to-report",
    "published_at": null
  },
  {
    "key": "godisageek-com-2026-09-insomniac-venom-still-in-development",
    "kind": "news",
    "outlet": "GodisaGeek",
    "title": "GodisaGeek: Insomniac's standalone Venom game is still alive, insider says",
    "url": "https://godisageek.com/2026/09/insomniac-venom-still-in-development/",
    "published_at": null
  },
  {
    "key": "www-notebookcheck-net-marvel-s-wolverine-insomniac-s-worst-rated-game-in",
    "kind": "news",
    "outlet": "Notebookcheck",
    "title": "Notebookcheck: Marvel's Wolverine is Insomniac's worst-rated game in nearly a decade",
    "url": "https://www.notebookcheck.net/Marvel-s-Wolverine-Insomniac-s-worst-rated-game-in-nearly-a-decade.1397048.0.html",
    "published_at": null
  },
  {
    "key": "insider-gaming-com-insomniac-marvels-wolverine-no-generative-ai",
    "kind": "news",
    "outlet": "Insider Gaming",
    "title": "Insider Gaming: Insomniac says Wolverine has no generative AI assets",
    "url": "https://insider-gaming.com/insomniac-marvels-wolverine-no-generative-ai/",
    "published_at": null
  },
  {
    "key": "vgtimes-com-articles-164714-why-marvels-wolverine-is-already-facing-crit",
    "kind": "news",
    "outlet": "VGTimes",
    "title": "VGTimes: Why Marvel's Wolverine is already facing criticism",
    "url": "https://vgtimes.com/articles/164714-why-marvels-wolverine-is-already-facing-criticism.html",
    "published_at": null
  },
  {
    "key": "www-pushsquare-com-news-2026-06-wolverine-isnt-out-until-september-but-i",
    "kind": "news",
    "outlet": "Push Square",
    "title": "Push Square: Wolverine already one of PS5's best-selling games (Jun 2026)",
    "url": "https://www.pushsquare.com/news/2026/06/wolverine-isnt-out-until-september-but-its-already-one-of-ps5s-best-selling-games",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-resistance-fall-of-man",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Resistance: Fall of Man",
    "url": "https://en.wikipedia.org/wiki/Resistance:_Fall_of_Man",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-ratchet-26-clank-future-tools-of-destruction",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Ratchet & Clank Future: Tools of Destruction",
    "url": "https://en.wikipedia.org/wiki/Ratchet_%26_Clank_Future:_Tools_of_Destruction",
    "published_at": null
  },
  {
    "key": "www-thegamer-com-playstation-ratchet-clank-best-game-ranked",
    "kind": "news",
    "outlet": "TheGamer",
    "title": "TheGamer: Every PlayStation Ratchet & Clank game ranked",
    "url": "https://www.thegamer.com/playstation-ratchet-clank-best-game-ranked/",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-resistance-2",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Resistance 2",
    "url": "https://en.wikipedia.org/wiki/Resistance_2",
    "published_at": null
  },
  {
    "key": "www-vgchartz-com-game-32975-ratchet-amp-clank-future-a-crack-in-time-sal",
    "kind": "news",
    "outlet": "VGChartz",
    "title": "VGChartz: A Crack in Time sales",
    "url": "https://www.vgchartz.com/game/32975/ratchet-amp-clank-future-a-crack-in-time/sales",
    "published_at": null
  },
  {
    "key": "www-vgchartz-com-game-32975-ratchet-amp-clank-future-a-crack-in-time-rev",
    "kind": "news",
    "outlet": "VGChartz",
    "title": "VGChartz: A Crack in Time reviews",
    "url": "https://www.vgchartz.com/game/32975/ratchet-amp-clank-future-a-crack-in-time/reviews",
    "published_at": null
  },
  {
    "key": "www-thegamer-com-playstation-ratchet-clank-best-game-ranked-2",
    "kind": "news",
    "outlet": "TheGamer",
    "title": "TheGamer: Every PlayStation Ratchet & Clank game ranked",
    "url": "https://www.thegamer.com/playstation-ratchet-clank-best-game-ranked/",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-resistance-3",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Resistance 3",
    "url": "https://en.wikipedia.org/wiki/Resistance_3",
    "published_at": null
  },
  {
    "key": "gamedeveloper-com-business-insomniac-games-walks-away-from-i-resistance-",
    "kind": "news",
    "outlet": "Game Developer",
    "title": "Game Developer: Insomniac Games walks away from Resistance franchise",
    "url": "https://gamedeveloper.com/business/insomniac-games-walks-away-from-i-resistance-i-franchise",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-fuse-video-game",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Fuse (video game)",
    "url": "https://en.wikipedia.org/wiki/Fuse_(video_game)",
    "published_at": null
  },
  {
    "key": "www-thesixthaxis-com-2012-09-29-focus-groups-said-overstrikes-style-was-",
    "kind": "news",
    "outlet": "TheSixthAxis",
    "title": "TheSixthAxis: Focus groups said Overstrike's style was 'something for their little brother'",
    "url": "https://www.thesixthaxis.com/2012/09/29/focus-groups-said-overstrikes-style-was-something-for-their-little-brother/",
    "published_at": null
  },
  {
    "key": "www-gamespot-com-news-insomniacs-fuse-delayed-6403180",
    "kind": "news",
    "outlet": "GameSpot",
    "title": "GameSpot: Insomniac's Fuse delayed",
    "url": "https://www.gamespot.com/news/insomniacs-fuse-delayed-6403180",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-sunset-overdrive",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Sunset Overdrive",
    "url": "https://en.wikipedia.org/wiki/Sunset_Overdrive",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-ratchet-26-clank-2016-video-game",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Ratchet & Clank (2016 video game)",
    "url": "https://en.wikipedia.org/wiki/Ratchet_%26_Clank_(2016_video_game)",
    "published_at": null
  },
  {
    "key": "www-kitguru-net-gaming-damien-cox-insomniacs-ratchet-clank-remake-is-its",
    "kind": "news",
    "outlet": "KitGuru",
    "title": "KitGuru: Insomniac's Ratchet & Clank remake is its most successful game ever",
    "url": "https://www.kitguru.net/gaming/damien-cox/insomniacs-ratchet-clank-remake-is-its-most-successful-game-ever/",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-marvel-27s-spider-man-video-game",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Marvel's Spider-Man (video game)",
    "url": "https://en.wikipedia.org/wiki/Marvel%27s_Spider-Man_(video_game)",
    "published_at": null
  },
  {
    "key": "www-thegamer-com-spider-man-20-million-copies-sold",
    "kind": "news",
    "outlet": "TheGamer",
    "title": "TheGamer: Spider-Man has sold 20 million copies",
    "url": "https://www.thegamer.com/spider-man-20-million-copies-sold/",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-marvel-27s-spider-man-miles-morales",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Marvel's Spider-Man: Miles Morales",
    "url": "https://en.wikipedia.org/wiki/Marvel%27s_Spider-Man:_Miles_Morales",
    "published_at": null
  },
  {
    "key": "gamingbolt-com-marvels-spider-man-miles-morales-has-sold-over-10-2-milli",
    "kind": "news",
    "outlet": "GamingBolt",
    "title": "GamingBolt: Miles Morales has sold over 14.4 million units",
    "url": "https://gamingbolt.com/marvels-spider-man-miles-morales-has-sold-over-10-2-million-units",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-rift-apart",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Ratchet & Clank: Rift Apart",
    "url": "https://en.wikipedia.org/wiki/Rift_Apart",
    "published_at": null
  },
  {
    "key": "videogameschronicle-com-news-review-round-up-ratchet-clank-rift-apart-is",
    "kind": "news",
    "outlet": "VGC",
    "title": "VGC: Review round-up: Rift Apart is one of the best games in the series",
    "url": "https://videogameschronicle.com/news/review-round-up-ratchet-clank-rift-apart-is-one-of-the-best-games-in-the-series",
    "published_at": null
  },
  {
    "key": "gameworldobserver-com-2021-06-09-insomniac-employees-on-making-ratchet-c",
    "kind": "news",
    "outlet": "Game World Observer",
    "title": "Game World Observer: Insomniac employees on making Rift Apart without crunch",
    "url": "https://gameworldobserver.com/2021/06/09/insomniac-employees-on-making-ratchet-clank-rift-apart-without-crunch-and-suffering",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-marvel-27s-spider-man-2",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Marvel's Spider-Man 2",
    "url": "https://en.wikipedia.org/wiki/Marvel%27s_Spider-Man_2",
    "published_at": null
  },
  {
    "key": "mp1st-com-news-marvels-spider-man-2-budget-was-315-million-leaks-reveal",
    "kind": "news",
    "outlet": "MP1st",
    "title": "MP1st: Spider-Man 2 budget was $315 million, data breach reveals",
    "url": "https://mp1st.com/news/marvels-spider-man-2-budget-was-315-million-leaks-reveal",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-marvel-27s-wolverine",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Marvel's Wolverine",
    "url": "https://en.wikipedia.org/wiki/Marvel%27s_Wolverine",
    "published_at": null
  },
  {
    "key": "www-levelup-com-en-news-marvels-wolverine-gets-a-metacritic-score-and-re",
    "kind": "news",
    "outlet": "LevelUp",
    "title": "LevelUp: Marvel's Wolverine gets a Metacritic score, and reviews are worse than expected",
    "url": "https://www.levelup.com/en/news/marvels-wolverine-gets-a-metacritic-score-and-reviews-are-worse-than-expected/",
    "published_at": null
  },
  {
    "key": "www-pushsquare-com-news-2026-10-wolverine-ps5-sales-estimates-are-somewh",
    "kind": "news",
    "outlet": "Push Square",
    "title": "Push Square: Wolverine PS5 sales estimates are somewhat soft",
    "url": "https://www.pushsquare.com/news/2026/10/wolverine-ps5-sales-estimates-are-somewhat-soft-but-heres-why-im-not-worried",
    "published_at": null
  },
  {
    "key": "www-levelup-com-en-news-marvels-wolverine-director-responds-to-negative-",
    "kind": "news",
    "outlet": "LevelUp",
    "title": "LevelUp: Wolverine director responds to negative comments",
    "url": "https://www.levelup.com/en/news/marvels-wolverine-director-responds-to-negative-comments-says-fans-will-always-find-stuff-to-complain-about-even-if-the-game-is-good/",
    "published_at": null
  },
  {
    "key": "case-playground",
    "kind": "news",
    "outlet": "GGMetric case file",
    "title": "Case file 07 · Playground Games",
    "url": null,
    "published_at": null
  },
  {
    "key": "critic-playground",
    "kind": "news",
    "outlet": "Case file critic chart",
    "title": "Critic scores printed on the Playground Games case file",
    "url": null,
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-playground-games",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Playground Games",
    "url": "https://en.wikipedia.org/wiki/Playground_Games",
    "published_at": null
  },
  {
    "key": "gamespot-com-articles-forza-horizon-forza-goes-open-world-1100-6380081",
    "kind": "news",
    "outlet": "GameSpot",
    "title": "GameSpot: Forza Horizon – Forza goes open world",
    "url": "https://gamespot.com/articles/forza-horizon-forza-goes-open-world/1100-6380081/",
    "published_at": null
  },
  {
    "key": "wccftech-com-playground-rpg-influenced-deal-microsoft",
    "kind": "news",
    "outlet": "Wccftech",
    "title": "Wccftech: Playground – our RPG influenced the deal with Microsoft",
    "url": "https://wccftech.com/playground-rpg-influenced-deal-microsoft/",
    "published_at": null
  },
  {
    "key": "www-gameinformer-com-2022-01-05-playground-games-co-founder-leaving-forz",
    "kind": "news",
    "outlet": "Game Informer",
    "title": "Game Informer: Playground Games co-founder leaving after 12 years",
    "url": "https://www.gameinformer.com/2022/01/05/playground-games-co-founder-leaving-forza-horizon-5-studio-after-12-years",
    "published_at": null
  },
  {
    "key": "www-gtplanet-net-microsoft-layoffs-turn10-20250702",
    "kind": "news",
    "outlet": "GTPlanet",
    "title": "GTPlanet: Microsoft cuts Forza Motorsport's development staff by 'nearly 50%'",
    "url": "https://www.gtplanet.net/microsoft-layoffs-turn10-20250702/",
    "published_at": null
  },
  {
    "key": "www-videogameschronicle-com-news-xbox-has-officially-delayed-fable-to-20",
    "kind": "news",
    "outlet": "VGC",
    "title": "VGC: Xbox has officially delayed Fable to 2026",
    "url": "https://www.videogameschronicle.com/news/xbox-has-officially-delayed-fable-to-2026-its-definitely-worth-the-wait",
    "published_at": null
  },
  {
    "key": "heise-de-11312930",
    "kind": "news",
    "outlet": "heise",
    "title": "heise: Fable delayed to February 2027",
    "url": "https://heise.de/-11312930",
    "published_at": null
  },
  {
    "key": "www-thestar-com-my-tech-tech-news-2026-07-07-microsofts-xbox-to-cut-3200",
    "kind": "news",
    "outlet": "The Star",
    "title": "The Star: Microsoft's Xbox to cut 3,200 jobs, divest five studios",
    "url": "https://www.thestar.com.my/tech/tech-news/2026/07/07/microsofts-xbox-to-cut-3200-jobs-divestfive-studios-in-major-overhaul",
    "published_at": null
  },
  {
    "key": "www-gosugamers-net-entertainment-news-79245-xbox-merges-playground-games",
    "kind": "news",
    "outlet": "GosuGamers",
    "title": "GosuGamers: Xbox merges Playground Games and Turn 10 to lead Fable and Forza",
    "url": "https://www.gosugamers.net/entertainment/news/79245-xbox-merges-playground-games-and-turn-10-to-lead-fable-and-forza-in-latest-reset",
    "published_at": null
  },
  {
    "key": "www-notebookcheck-net-microsoft-lays-off-xbox-employees-in-major-studio-",
    "kind": "news",
    "outlet": "Notebookcheck",
    "title": "Notebookcheck: Microsoft lays off Xbox employees in major studio reorganization",
    "url": "https://www.notebookcheck.net/Microsoft-lays-off-Xbox-employees-in-major-studio-reorganization.1406464.0.html",
    "published_at": null
  },
  {
    "key": "wccftech-com-fable-development-slow-microsoft-insistence-in-house-engine",
    "kind": "news",
    "outlet": "Wccftech",
    "title": "Wccftech: Fable development reportedly slow due to Microsoft's insistence on in-house engines",
    "url": "https://wccftech.com/fable-development-slow-microsoft-insistence-in-house-engines/amp/",
    "published_at": null
  },
  {
    "key": "www-gamenguide-com-articles-108683-20260729-fable-reportedly-goes-uncomf",
    "kind": "news",
    "outlet": "Game & Guide",
    "title": "Game & Guide: Fable reportedly goes 'uncomfortably' over budget",
    "url": "https://www.gamenguide.com/articles/108683/20260729/fable-reportedly-goes-uncomfortably-over-budget-ahead-2027-release.htm",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-forza-horizon",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Forza Horizon",
    "url": "https://en.wikipedia.org/wiki/Forza_Horizon",
    "published_at": null
  },
  {
    "key": "gamespot-com-articles-forza-horizon-forza-goes-open-world-1100-6380081-2",
    "kind": "news",
    "outlet": "GameSpot",
    "title": "GameSpot: Forza Horizon – Forza goes open world",
    "url": "https://gamespot.com/articles/forza-horizon-forza-goes-open-world/1100-6380081/",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-forza-horizon-2",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Forza Horizon 2",
    "url": "https://en.wikipedia.org/wiki/Forza_Horizon_2",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-forza-horizon-3",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Forza Horizon 3",
    "url": "https://en.wikipedia.org/wiki/Forza_Horizon_3",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-forza-horizon-4",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Forza Horizon 4",
    "url": "https://en.wikipedia.org/wiki/Forza_Horizon_4",
    "published_at": null
  },
  {
    "key": "wccftech-com-playground-rpg-influenced-deal-microsoft-2",
    "kind": "news",
    "outlet": "Wccftech",
    "title": "Wccftech: Playground – our RPG influenced the deal with Microsoft",
    "url": "https://wccftech.com/playground-rpg-influenced-deal-microsoft/",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-forza-horizon-5",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Forza Horizon 5",
    "url": "https://en.wikipedia.org/wiki/Forza_Horizon_5",
    "published_at": null
  },
  {
    "key": "www-gameinformer-com-2022-01-05-playground-games-co-founder-leaving-forz-2",
    "kind": "news",
    "outlet": "Game Informer",
    "title": "Game Informer: Playground Games co-founder leaving after 12 years",
    "url": "https://www.gameinformer.com/2022/01/05/playground-games-co-founder-leaving-forza-horizon-5-studio-after-12-years",
    "published_at": null
  },
  {
    "key": "propakistani-pk-2026-05-23-forza-horizon-6-sets-a-new-steam-record-amp",
    "kind": "news",
    "outlet": "ProPakistani",
    "title": "ProPakistani: Forza Horizon 6 sets a new Steam record",
    "url": "https://propakistani.pk/2026/05/23/forza-horizon-6-sets-a-new-steam-record/amp/",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-forza-horizon-6",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Forza Horizon 6",
    "url": "https://en.wikipedia.org/wiki/Forza_Horizon_6",
    "published_at": null
  },
  {
    "key": "www-nme-com-news-gaming-news-forza-horizon-6-is-the-best-reviewed-game-o",
    "kind": "news",
    "outlet": "NME",
    "title": "NME: Forza Horizon 6 is the best-reviewed game of 2026 so far",
    "url": "https://www.nme.com/news/gaming-news/forza-horizon-6-is-the-best-reviewed-game-of-2026-so-far-3946010",
    "published_at": null
  },
  {
    "key": "steamcharts-com-app-2483190",
    "kind": "news",
    "outlet": "SteamCharts",
    "title": "SteamCharts: Forza Horizon 6",
    "url": "https://steamcharts.com/app/2483190",
    "published_at": null
  },
  {
    "key": "godisageek-com-2026-08-forza-horizon-6-ps5-2027-delay",
    "kind": "news",
    "outlet": "God is a Geek",
    "title": "God is a Geek: Forza Horizon 6 PS5 release looks increasingly unlikely before 2027",
    "url": "https://godisageek.com/2026/08/forza-horizon-6-ps5-2027-delay/",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-fable-2027-video-game",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Fable (2027 video game)",
    "url": "https://en.wikipedia.org/wiki/Fable_(2027_video_game)",
    "published_at": null
  },
  {
    "key": "www-videogameschronicle-com-news-after-being-delayed-to-2027-fable-final",
    "kind": "news",
    "outlet": "VGC",
    "title": "VGC: After being delayed to 2027, Fable finally has an actual release date",
    "url": "https://www.videogameschronicle.com/news/after-being-delayed-to-2027-fable-finally-has-an-actual-release-date/",
    "published_at": null
  },
  {
    "key": "gamingbolt-com-fable-what-the-heck-is-going-on",
    "kind": "news",
    "outlet": "GamingBolt",
    "title": "GamingBolt: Fable – What the heck is going on?",
    "url": "https://gamingbolt.com/fable-what-the-heck-is-going-on",
    "published_at": null
  },
  {
    "key": "purexbox-com-news-2026-06-xboxs-30-minute-fable-gameplay-is-getting-grea",
    "kind": "news",
    "outlet": "Pure Xbox",
    "title": "Pure Xbox: Xbox's 30-minute Fable gameplay is getting great feedback",
    "url": "https://purexbox.com/news/2026/06/xboxs-30-minute-fable-gameplay-is-getting-great-feedback-aside-from-minor-concerns",
    "published_at": null
  },
  {
    "key": "case-rockstar",
    "kind": "news",
    "outlet": "GGMetric case file",
    "title": "Case file 03 · Rockstar Games (Rockstar North)",
    "url": null,
    "published_at": null
  },
  {
    "key": "critic-rockstar",
    "kind": "news",
    "outlet": "Case file critic chart",
    "title": "Critic scores printed on the Rockstar Games (Rockstar North) case file",
    "url": null,
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-rockstar-games",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Rockstar Games",
    "url": "https://en.wikipedia.org/wiki/Rockstar_Games",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-rockstar-north",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Rockstar North",
    "url": "https://en.wikipedia.org/wiki/Rockstar_North",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-leslie-benzies",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Leslie Benzies",
    "url": "https://en.wikipedia.org/wiki/Leslie_Benzies",
    "published_at": null
  },
  {
    "key": "www-denofgeek-com-games-dan-houser-leaving-rockstar-games",
    "kind": "news",
    "outlet": "Den of Geek",
    "title": "Den of Geek: Rockstar Games Co-Founder Is Leaving the Company",
    "url": "https://www.denofgeek.com/games/dan-houser-leaving-rockstar-games",
    "published_at": null
  },
  {
    "key": "www-gamereactor-eu-rockstar-accounts-speak-of-culture-of-crunch-and-fear",
    "kind": "news",
    "outlet": "Gamereactor",
    "title": "Gamereactor: Rockstar accounts speak of culture of crunch and fear",
    "url": "https://www.gamereactor.eu/rockstar-accounts-speak-of-culture-of-crunch-and-fear/",
    "published_at": null
  },
  {
    "key": "windowscentral-com-gaming-xbox-report-rockstar-games-has-improved-workpl",
    "kind": "news",
    "outlet": "Windows Central",
    "title": "Windows Central: Report: Rockstar Games has improved workplace culture",
    "url": "https://windowscentral.com/gaming/xbox/report-rockstar-games-has-improved-workplace-culture-gta-6-to-feature-female-protagonist",
    "published_at": null
  },
  {
    "key": "www-gamedeveloper-com-production-justice-at-last-feels-within-reach-fire",
    "kind": "news",
    "outlet": "Game Developer",
    "title": "Game Developer: Fired Rockstar workers rally in Glasgow as union busting tribunal begins",
    "url": "https://www.gamedeveloper.com/production/-justice-at-last-feels-within-reach-fired-rockstar-workers-rally-in-glasgow-as-union-busting-tribunal-begins",
    "published_at": null
  },
  {
    "key": "www-expressandstar-com-uk-news-employees-were-not-sacked-in-revenge-agai",
    "kind": "news",
    "outlet": "Express & Star",
    "title": "Express & Star: Employees were not sacked in revenge against union, says Rockstar chief",
    "url": "https://www.expressandstar.com/uk-news/employees-were-not-sacked-in-revenge-against-union-says-rockstar-chief-9290549",
    "published_at": null
  },
  {
    "key": "www-take2games-com-ir-news-rockstar-games-acquire-video-games-deluxe",
    "kind": "news",
    "outlet": "Take-Two",
    "title": "Take-Two: Rockstar Games to Acquire Video Games Deluxe",
    "url": "https://www.take2games.com/ir/news/rockstar-games-acquire-video-games-deluxe",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-rockstar-vancouver",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Rockstar Vancouver",
    "url": "https://en.wikipedia.org/wiki/Rockstar_Vancouver",
    "published_at": null
  },
  {
    "key": "wccftech-com-gta-6-crunch-rockstar-qa-november-deadline-amp",
    "kind": "news",
    "outlet": "Wccftech",
    "title": "Wccftech: GTA 6 final crunch hits Rockstar hard (Glassdoor reports)",
    "url": "https://wccftech.com/gta-6-crunch-rockstar-qa-november-deadline/amp/",
    "published_at": null
  },
  {
    "key": "www-gamedeveloper-com-business-gta-v-surpasses-230-million-sales-months-",
    "kind": "news",
    "outlet": "Game Developer",
    "title": "Game Developer: GTA V surpasses 230 million sales months before GTA VI touches down",
    "url": "https://www.gamedeveloper.com/business/gta-v-surpasses-230-million-sales-months-before-gta-vi-touches-down",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-grand-theft-auto-iv",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Grand Theft Auto IV",
    "url": "https://en.wikipedia.org/wiki/Grand_Theft_Auto_IV",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-red-dead-redemption",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Red Dead Redemption",
    "url": "https://en.wikipedia.org/wiki/Red_Dead_Redemption",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-max-payne-3",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Max Payne 3",
    "url": "https://en.wikipedia.org/wiki/Max_Payne_3",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-rockstar-vancouver-2",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Rockstar Vancouver",
    "url": "https://en.wikipedia.org/wiki/Rockstar_Vancouver",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-grand-theft-auto-v",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Grand Theft Auto V",
    "url": "https://en.wikipedia.org/wiki/Grand_Theft_Auto_V",
    "published_at": null
  },
  {
    "key": "www-gamedeveloper-com-business-gta-v-surpasses-230-million-sales-months--2",
    "kind": "news",
    "outlet": "Game Developer",
    "title": "Game Developer: GTA V surpasses 230 million sales months before GTA VI touches down",
    "url": "https://www.gamedeveloper.com/business/gta-v-surpasses-230-million-sales-months-before-gta-vi-touches-down",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-grand-theft-auto-online",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Grand Theft Auto Online",
    "url": "https://en.wikipedia.org/wiki/Grand_Theft_Auto_Online",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-red-dead-redemption-2",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Red Dead Redemption 2",
    "url": "https://en.wikipedia.org/wiki/Red_Dead_Redemption_2",
    "published_at": null
  },
  {
    "key": "www-gamereactor-eu-rockstar-accounts-speak-of-culture-of-crunch-and-fear-2",
    "kind": "news",
    "outlet": "Gamereactor",
    "title": "Gamereactor: Rockstar accounts speak of culture of crunch and fear",
    "url": "https://www.gamereactor.eu/rockstar-accounts-speak-of-culture-of-crunch-and-fear/",
    "published_at": null
  },
  {
    "key": "www-tweaktown-com-news-63521-red-dead-redemption-2-required-ruthless-cru",
    "kind": "news",
    "outlet": "TweakTown",
    "title": "TweakTown: Red Dead Redemption 2 required ruthless crunch at Rockstar",
    "url": "https://www.tweaktown.com/news/63521/red-dead-redemption-2-required-ruthless-crunch-rockstar/index.html",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-red-dead-online",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Red Dead Online",
    "url": "https://en.wikipedia.org/wiki/Red_Dead_Online",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-grand-theft-auto-the-trilogy-e2-80-93-the-definiti",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Grand Theft Auto: The Trilogy – The Definitive Edition",
    "url": "https://en.wikipedia.org/wiki/Grand_Theft_Auto:_The_Trilogy_%E2%80%93_The_Definitive_Edition",
    "published_at": null
  },
  {
    "key": "www-take2games-com-ir-news-rockstar-games-acquire-video-games-deluxe-2",
    "kind": "news",
    "outlet": "Take-Two",
    "title": "Take-Two: Rockstar Games to Acquire Video Games Deluxe",
    "url": "https://www.take2games.com/ir/news/rockstar-games-acquire-video-games-deluxe",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-grand-theft-auto-vi",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Grand Theft Auto VI",
    "url": "https://en.wikipedia.org/wiki/Grand_Theft_Auto_VI",
    "published_at": null
  },
  {
    "key": "www-thurrott-com",
    "kind": "news",
    "outlet": "Thurrott",
    "title": "Thurrott: GTA VI Has Been Delayed Again to November 19, 2026",
    "url": "https://www.thurrott.com/?p=329342",
    "published_at": null
  },
  {
    "key": "www-gtaboom-com-take-two-says-gta-6-pre-orders-vastly-beat-its-forecasts",
    "kind": "news",
    "outlet": "GTABoom",
    "title": "GTABoom: Take-Two says GTA 6 pre-orders vastly beat its forecasts",
    "url": "https://www.gtaboom.com/take-two-says-gta-6-pre-orders-vastly-beat-its-forecasts-ace9",
    "published_at": null
  },
  {
    "key": "www-notebookcheck-net-gta-6-developers-say-overtime-crunch-is-built-into",
    "kind": "news",
    "outlet": "Notebookcheck",
    "title": "Notebookcheck: GTA 6 developers say overtime crunch is built into Rockstar's contracts",
    "url": "https://www.notebookcheck.net/GTA-6-developers-say-overtime-crunch-is-built-into-Rockstars-contracts.1335475.0.html",
    "published_at": null
  },
  {
    "key": "case-sucker-punch",
    "kind": "news",
    "outlet": "GGMetric case file",
    "title": "Case file 08 · Sucker Punch Productions",
    "url": null,
    "published_at": null
  },
  {
    "key": "critic-sucker-punch",
    "kind": "news",
    "outlet": "Case file critic chart",
    "title": "Critic scores printed on the Sucker Punch Productions case file",
    "url": null,
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-sucker-punch-productions",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Sucker Punch Productions",
    "url": "https://en.wikipedia.org/wiki/Sucker_Punch_Productions",
    "published_at": null
  },
  {
    "key": "gameinformer-com-games-infamous-2-b-ps3-archive-2010-06-09-sly-devils-hi",
    "kind": "news",
    "outlet": "Game Informer",
    "title": "Game Informer: Sly Devils – History of Sucker Punch",
    "url": "https://gameinformer.com/games/infamous_2/b/ps3/archive/2010/06/09/sly-devils-history-of-sucker-punch",
    "published_at": null
  },
  {
    "key": "www-engadget-com-2011-08-02-sony-acquires-infamous-dev-sucker-punch-prod",
    "kind": "news",
    "outlet": "Engadget",
    "title": "Engadget: Sony acquires inFamous dev Sucker Punch Productions",
    "url": "https://www.engadget.com/2011-08-02-sony-acquires-infamous-dev-sucker-punch-productions.html",
    "published_at": null
  },
  {
    "key": "www-engadget-com-2014-08-20-infamous-dev-sucker-punch-hit-by-layoffs-num",
    "kind": "news",
    "outlet": "Engadget",
    "title": "Engadget: Infamous dev Sucker Punch hit by layoffs, numbers unknown",
    "url": "https://www.engadget.com/2014-08-20-infamous-dev-sucker-punch-hit-by-layoffs-numbers-unknown.html",
    "published_at": null
  },
  {
    "key": "www-videogameschronicle-com-news-brian-fleming-co-founder-of-ghost-of-yo",
    "kind": "news",
    "outlet": "VGC",
    "title": "VGC: Brian Fleming, co-founder of Ghost of Yotei studio Sucker Punch, is leaving the studio",
    "url": "https://www.videogameschronicle.com/news/brian-fleming-co-founder-of-ghost-of-yotei-studio-sucker-punch-is-leaving-the-studio",
    "published_at": null
  },
  {
    "key": "www-thegamebusiness-com-p-sucker-punch-co-founder-brian-fleming",
    "kind": "news",
    "outlet": "The Game Business",
    "title": "The Game Business: Sucker Punch co-founder Brian Fleming steps down",
    "url": "https://www.thegamebusiness.com/p/sucker-punch-co-founder-brian-fleming",
    "published_at": null
  },
  {
    "key": "insider-gaming-com-sucker-punch-productions-co-founder-leaves-studio-aft",
    "kind": "news",
    "outlet": "Insider Gaming",
    "title": "Insider Gaming: Sucker Punch Productions co-founder leaves studio after nearly 30 years",
    "url": "https://insider-gaming.com/sucker-punch-productions-co-founder-leaves-studio-after-nearly-30-years/",
    "published_at": null
  },
  {
    "key": "www-ggrecon-com-articles-ghost-of-tsushima-movie-gets-disappointing-rele",
    "kind": "news",
    "outlet": "GGRecon",
    "title": "GGRecon: Ghost of Tsushima movie gets disappointing release update",
    "url": "https://www.ggrecon.com/articles/ghost-of-tsushima-movie-gets-disappointing-release-update/",
    "published_at": null
  },
  {
    "key": "www-levelup-com-noticia-ghost-of-yotei-sucker-punch-responde-a-la-polemi",
    "kind": "news",
    "outlet": "LevelUp",
    "title": "LevelUp: Sucker Punch responde a la polémica 'woke'",
    "url": "https://www.levelup.com/noticia/ghost-of-yotei-sucker-punch-responde-a-la-polemica-woke-y-explica-por-que-atsu-es-la-protagonista-de-la-nueva-entrega/",
    "published_at": null
  },
  {
    "key": "www-digitalcitizen-life-ghost-of-yotei-reportedly-nears-5-million-sales-",
    "kind": "news",
    "outlet": "Digital Citizen",
    "title": "Digital Citizen: Ghost of Yotei reportedly nears 5 million sales",
    "url": "https://www.digitalcitizen.life/ghost-of-yotei-reportedly-nears-5-million-sales-as-playstations-2026-lineup-struggles/",
    "published_at": null
  },
  {
    "key": "stevivor-com-news-here-are-all-the-winners-of-the-game-awards-2025",
    "kind": "news",
    "outlet": "Stevivor",
    "title": "Stevivor: All the winners of The Game Awards 2025",
    "url": "https://stevivor.com/news/here-are-all-the-winners-of-the-game-awards-2025/",
    "published_at": null
  },
  {
    "key": "press-start-com-au-news-playstation-2026-02-13-the-ghost-of-yotei-legend",
    "kind": "news",
    "outlet": "Press Start",
    "title": "Press Start: Ghost of Yotei Legends release date confirmed",
    "url": "https://press-start.com.au/news/playstation/2026/02/13/the-ghost-of-yotei-legends-release-date-has-been-confirmed/",
    "published_at": null
  },
  {
    "key": "www-notebookcheck-net-ghost-of-yotei-leak-backfires-as-redditor-faces-ri",
    "kind": "news",
    "outlet": "Notebookcheck",
    "title": "Notebookcheck: Ghost of Yotei leak backfires as Redditor faces ridicule",
    "url": "https://www.notebookcheck.net/Ghost-of-Yotei-leak-backfires-as-Redditor-faces-ridicule-ahead-of-State-of-Play-reveal.1054675.0.html",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-sly-2-band-of-thieves",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Sly 2: Band of Thieves",
    "url": "https://en.wikipedia.org/wiki/Sly_2:_Band_of_Thieves",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-sly-3-honor-among-thieves",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Sly 3: Honor Among Thieves",
    "url": "https://en.wikipedia.org/wiki/Sly_3:_Honor_Among_Thieves",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-infamous-video-game",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Infamous (video game)",
    "url": "https://en.wikipedia.org/wiki/Infamous_(video_game)",
    "published_at": null
  },
  {
    "key": "gameinformer-com-games-infamous-2-b-ps3-archive-2010-06-09-sly-devils-hi-2",
    "kind": "news",
    "outlet": "Game Informer",
    "title": "Game Informer: Sly Devils – History of Sucker Punch",
    "url": "https://gameinformer.com/games/infamous_2/b/ps3/archive/2010/06/09/sly-devils-history-of-sucker-punch",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-infamous-2",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Infamous 2",
    "url": "https://en.wikipedia.org/wiki/Infamous_2",
    "published_at": null
  },
  {
    "key": "www-engadget-com-2011-08-02-sony-acquires-infamous-dev-sucker-punch-prod-2",
    "kind": "news",
    "outlet": "Engadget",
    "title": "Engadget: Sony acquires inFamous dev Sucker Punch Productions",
    "url": "https://www.engadget.com/2011-08-02-sony-acquires-infamous-dev-sucker-punch-productions.html",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-infamous-second-son",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Infamous Second Son",
    "url": "https://en.wikipedia.org/wiki/Infamous_Second_Son",
    "published_at": null
  },
  {
    "key": "www-engadget-com-2014-08-20-infamous-dev-sucker-punch-hit-by-layoffs-num-2",
    "kind": "news",
    "outlet": "Engadget",
    "title": "Engadget: Infamous dev Sucker Punch hit by layoffs, numbers unknown",
    "url": "https://www.engadget.com/2014-08-20-infamous-dev-sucker-punch-hit-by-layoffs-numbers-unknown.html",
    "published_at": null
  },
  {
    "key": "opencritic-com-game-222-view",
    "kind": "news",
    "outlet": "OpenCritic",
    "title": "OpenCritic: inFamous: First Light",
    "url": "https://opencritic.com/game/222/view",
    "published_at": null
  },
  {
    "key": "www-engadget-com-2014-08-20-infamous-dev-sucker-punch-hit-by-layoffs-num-3",
    "kind": "news",
    "outlet": "Engadget",
    "title": "Engadget: Infamous dev Sucker Punch hit by layoffs, numbers unknown",
    "url": "https://www.engadget.com/2014-08-20-infamous-dev-sucker-punch-hit-by-layoffs-numbers-unknown.html",
    "published_at": null
  },
  {
    "key": "en-wikipedia-org-wiki-ghost-of-tsushima",
    "kind": "news",
    "outlet": "Wikipedia",
    "title": "Wikipedia: Ghost of Tsushima",
    "url": "https://en.wikipedia.org/wiki/Ghost_of_Tsushima",
    "published_at": null
  },
  {
    "key": "gematsu-com-2020-04-the-last-of-us-part-ii-launches-june-19-ghost-of-tsu",
    "kind": "news",
    "outlet": "Gematsu",
    "title": "Gematsu: The Last of Us Part II launches June 19, Ghost of Tsushima delayed to July 17",
    "url": "https://gematsu.com/2020/04/the-last-of-us-part-ii-launches-june-19-ghost-of-tsushima-delayed-to-july-17",
    "published_at": null
  },
  {
    "key": "gameworldobserver-com-2024-05-17-ghost-of-tsushima-57k-concurrent-player",
    "kind": "news",
    "outlet": "Game World Observer",
    "title": "Game World Observer: Ghost of Tsushima 57k concurrent players on Steam launch",
    "url": "https://gameworldobserver.com/2024/05/17/ghost-of-tsushima-57k-concurrent-players-steam-launch",
    "published_at": null
  },
  {
    "key": "press-start-com-au-news-playstation-2022-01-07-ghost-of-tsushima-has-sol",
    "kind": "news",
    "outlet": "Press Start",
    "title": "Press Start: Ghost of Tsushima has sold more than 8 million copies worldwide",
    "url": "https://press-start.com.au/news/playstation/2022/01/07/ghost-of-tsushima-has-sold-more-than-8-million-copies-worldwide/amp/",
    "published_at": null
  },
  {
    "key": "www-gamepro-de-artikel-ghost-of-yotei-metacritic-opencritic-3440102-html",
    "kind": "news",
    "outlet": "GamePro",
    "title": "GamePro: Ghost of Yotei Metacritic/OpenCritic",
    "url": "https://www.gamepro.de/artikel/ghost-of-yotei-metacritic-opencritic,3440102.html",
    "published_at": null
  },
  {
    "key": "www-videogameschronicle-com-news-ghost-of-yotei-sold-3-3-million-copies-",
    "kind": "news",
    "outlet": "VGC",
    "title": "VGC: Ghost of Yotei sold 3.3 million copies in a month, Sony says",
    "url": "https://www.videogameschronicle.com/news/ghost-of-yotei-sold-3-3-million-copies-in-a-month-sony-says/",
    "published_at": null
  },
  {
    "key": "insider-gaming-com-ghost-of-yotei-developers-reveal-why-a-female-protago",
    "kind": "news",
    "outlet": "Insider Gaming",
    "title": "Insider Gaming: Ghost of Yotei developers reveal why a female protagonist was chosen",
    "url": "https://insider-gaming.com/ghost-of-yotei-developers-reveal-why-a-female-protagonist-was-chosen/",
    "published_at": null
  },
  {
    "key": "gamingbolt-com-ghost-of-yotei-sales-are-outpacing-ghost-of-tsushima-in-t",
    "kind": "news",
    "outlet": "GamingBolt",
    "title": "GamingBolt: Ghost of Yōtei sales are outpacing Ghost of Tsushima in their launch periods",
    "url": "https://gamingbolt.com/ghost-of-yotei-sales-are-outpacing-ghost-of-tsushima-in-their-launch-periods",
    "published_at": null
  },
  {
    "key": "www-videogameschronicle-com-news-ghost-of-yotei-is-getting-a-new-story-e",
    "kind": "news",
    "outlet": "VGC",
    "title": "VGC: Ghost of Yotei is getting a new story expansion and roguelike mode in October, plus a Complete Edition",
    "url": "https://www.videogameschronicle.com/news/ghost-of-yotei-is-getting-a-new-story-expansion-and-roguelike-mode-in-october-plus-a-complete-edition/",
    "published_at": null
  },
  {
    "key": "www-pushsquare-com-games-ps5-ghost-of-yotei-echoes-of-sekigahara",
    "kind": "news",
    "outlet": "Push Square",
    "title": "Push Square: Ghost of Yotei: Echoes of Sekigahara",
    "url": "https://www.pushsquare.com/games/ps5/ghost_of_yotei_echoes_of_sekigahara",
    "published_at": null
  },
  {
    "key": "www-tomsguide-com-gaming-playstation-ghost-of-yotei-dlc-echoes-of-sekiga",
    "kind": "news",
    "outlet": "Tom's Guide",
    "title": "Tom's Guide: I finished the new Ghost of Yotei DLC in one sitting",
    "url": "https://www.tomsguide.com/gaming/playstation/ghost-of-yotei-dlc-echoes-of-sekigahara-missing-puzzle-piece",
    "published_at": null
  }
];

export const EXTRA_STUDIO_EVENTS: StudioEvent[] = [
  {
    "type": "founding",
    "studio": "bungie",
    "game": null,
    "people": [],
    "date": "1991-01-01",
    "precision": "year",
    "headline": "Founded in Chicago by Alex Seropian; Jason Jones joins in 1992",
    "summary": "The studio behind Halo and Destiny went independent twice, sold to Sony for $3.6B in 2022, and by 2026 had ended Destiny 2's live updates, cut about 300 more jobs and taken a ~$765M impairment after Marathon fell short. Founded in Chicago in 1991, Bungie made Halo for Microsoft, split off in 2007, and built Destiny under a 10-year Activision deal it ended early in 2019. Sony bought the studio in 2022 for $3.6 billion. Three layoff rounds, two CEO changes and the delayed launch of Marathon followed.",
    "sources": [
      "case-bungie",
      "en-wikipedia-org-wiki-bungie",
      "www-geekwire-com-2025-longtime-bungie-ceo-pete-parsons-steps-down-after-",
      "www-pushsquare-com-news-2025-08-bungie-boss-pete-parsons-departs-as-sony",
      "pushsquare-com-news-2024-03-bungie-shuffles-marathon-leadership-as-fears",
      "www-gameinformer-com-2025-05-16-bungie-confirms-unauthorized-use-of-art-",
      "hitmarker-net-news-bungie-resolves-marathon-art-plagiarism-controversy-w",
      "www-pushsquare-com-news-2025-12-bungies-marathon-locks-in-march-2026-rel",
      "playday-one-2026-05-08-sony-issue-impairment-write-downs-for-bungie-now-",
      "gameinformer-com-2026-06-25-bungie-is-laying-off-most-of-the-destiny-2-d",
      "hitmarker-net-news-bungie-studio-head-justin-truman-has-stepped-down-as-",
      "www-videogameschronicle-com-news-marathons-director-confirms-hes-quit-bu",
      "mp1st-com-news-bungie-promises-new-stories-and-games-in-the-destiny-fran",
      "ingamenews-com-gaming-news-bungie-delays-marathon-symbiosis-update-and-s",
      "notebookcheck-net-sony-halves-bungie-workforce-as-destiny-2-ends-major-u"
    ]
  },
  {
    "type": "acquisition",
    "studio": "bungie",
    "game": null,
    "people": [],
    "date": "2000-06-19",
    "precision": "day",
    "headline": "Microsoft acquires Bungie (June 19)",
    "summary": null,
    "sources": [
      "case-bungie"
    ]
  },
  {
    "type": "restructure",
    "studio": "bungie",
    "game": null,
    "people": [],
    "date": "2007-01-01",
    "precision": "year",
    "headline": "Splits from Microsoft and becomes independent; Microsoft keeps the Halo IP",
    "summary": null,
    "sources": [
      "case-bungie"
    ]
  },
  {
    "type": "policy",
    "studio": "bungie",
    "game": null,
    "people": [],
    "date": "2010-01-01",
    "precision": "year",
    "headline": "Signs 10-year publishing deal with Activision for Destiny",
    "summary": null,
    "sources": [
      "case-bungie"
    ]
  },
  {
    "type": "departure",
    "studio": "bungie",
    "game": null,
    "people": [],
    "date": "2016-01-01",
    "precision": "year",
    "headline": "Harold Ryan steps down; Pete Parsons becomes CEO",
    "summary": null,
    "sources": [
      "case-bungie"
    ]
  },
  {
    "type": "policy",
    "studio": "bungie",
    "game": null,
    "people": [],
    "date": "2018-01-01",
    "precision": "year",
    "headline": "NetEase invests $100M for a minority stake",
    "summary": null,
    "sources": [
      "case-bungie"
    ]
  },
  {
    "type": "restructure",
    "studio": "bungie",
    "game": null,
    "people": [],
    "date": "2019-01-10",
    "precision": "day",
    "headline": "Ends Activision partnership and self-publishes Destiny (Jan 10)",
    "summary": null,
    "sources": [
      "case-bungie"
    ]
  },
  {
    "type": "acquisition",
    "studio": "bungie",
    "game": null,
    "people": [],
    "date": "2022-01-31",
    "precision": "day",
    "headline": "Sony acquires Bungie for $3.6B (announced Jan 31, closed July 15)",
    "summary": null,
    "sources": [
      "case-bungie"
    ]
  },
  {
    "type": "layoffs",
    "studio": "bungie",
    "game": null,
    "people": [],
    "date": "2023-10-30",
    "precision": "day",
    "headline": "~100 layoffs (Oct 30); The Final Shape delayed to June 2024, Marathon to 2025",
    "summary": null,
    "sources": [
      "case-bungie"
    ]
  },
  {
    "type": "layoffs",
    "studio": "bungie",
    "game": null,
    "people": [],
    "date": "2024-07-31",
    "precision": "day",
    "headline": "220 laid off and 155 roles moved to SIE (July 31); Marathon director Chris Barrett fired",
    "summary": null,
    "sources": [
      "case-bungie"
    ]
  },
  {
    "type": "departure",
    "studio": "bungie",
    "game": null,
    "people": [],
    "date": "2025-08-21",
    "precision": "day",
    "headline": "Marathon art plagiarism (May) and indefinite delay (June); Parsons steps down, Justin Truman named CEO (Aug 21)",
    "summary": null,
    "sources": [
      "case-bungie"
    ]
  },
  {
    "type": "controversy",
    "studio": "bungie",
    "game": null,
    "people": [],
    "date": "2026-03-05",
    "precision": "day",
    "headline": "Marathon launches Mar 5; Sony reports ~$765M FY25 impairment on Bungie (May)",
    "summary": null,
    "sources": [
      "case-bungie"
    ]
  },
  {
    "type": "layoffs",
    "studio": "bungie",
    "game": null,
    "people": [],
    "date": "2026-06-09",
    "precision": "day",
    "headline": "Final Destiny 2 content update June 9; 292 laid off and Truman replaced by Poria Torkan (June)",
    "summary": null,
    "sources": [
      "case-bungie"
    ]
  },
  {
    "type": "policy",
    "studio": "bungie",
    "game": null,
    "people": [],
    "date": "2026-09-01",
    "precision": "month",
    "headline": "Bungie reverses course on Destiny 2 and restores vaulted content (Sept)",
    "summary": null,
    "sources": [
      "case-bungie"
    ]
  },
  {
    "type": "founding",
    "studio": "infinity-ward",
    "game": null,
    "people": [],
    "date": "2002-01-01",
    "precision": "year",
    "headline": "Founded by Grant Collier, Jason West and Vince Zampella with Activision funding",
    "summary": "The studio that created Call of Duty's Modern Warfare series lost its founders and dozens of staff in 2010, rebuilt over the following decade, and launched Modern Warfare 4 on Oct 23, 2026. Founded in 2002 by Grant Collier, Jason West and Vince Zampella, Infinity Ward made Call of Duty and redefined the series with Call of Duty 4: Modern Warfare in 2007. Activision fired West and Zampella in March 2010, and at least 20 staff followed within weeks, many to Respawn. The studio now runs offices in California, Poland, Texas, Spain and Mexico.",
    "sources": [
      "case-infinity-ward",
      "en-wikipedia-org-wiki-infinity-ward",
      "en-wikipedia-org-wiki-acquisition-of-activision-blizzard-by-microsoft",
      "www-gameinformer-com-b-news-archive-2010-04-23-four-more-join-infinity-w",
      "www-pcgamesn-com-titanfall-2-titanfall-devs-leave-respawn-infinity-ward",
      "kotaku-com-call-of-duty-layoffs-infinity-ward-raven-sledgehammer-1851198",
      "gameranx-com-updates-id-543749-article-microsoft-layoffs-hit-call-of-dut",
      "www-techspot-com-news-113945-xbox-lays-off-268-more-people-activision-ta",
      "gamespot-com-articles-modern-warfare-dev-infinity-ward-opens-new-studio-",
      "www-videogameschronicle-com-news-infinity-ward-expands-again-with-new-st",
      "purexbox-com-news-2024-05-call-of-duty-black-ops-6-is-launching-day-one-",
      "www-invenglobal-com-articles-23360-call-of-duty-modern-warfare-4-not-inc",
      "www-purexbox-com-news-2025-12-xbox-and-activision-issue-statement-on-the",
      "gematsu-com-2026-05-call-of-duty-modern-warfare-4-announced-for-ps5-xbox",
      "insider-gaming-com-infinity-ward-mw4-beta-problems-tackling-first"
    ]
  },
  {
    "type": "acquisition",
    "studio": "infinity-ward",
    "game": null,
    "people": [],
    "date": "2003-01-01",
    "precision": "year",
    "headline": "Activision acquires full ownership after Call of Duty launches",
    "summary": null,
    "sources": [
      "case-infinity-ward"
    ]
  },
  {
    "type": "launch",
    "studio": "infinity-ward",
    "game": null,
    "people": [],
    "date": "2007-01-01",
    "precision": "year",
    "headline": "Call of Duty 4: Modern Warfare launches; becomes 2007's top seller",
    "summary": null,
    "sources": [
      "case-infinity-ward"
    ]
  },
  {
    "type": "departure",
    "studio": "infinity-ward",
    "game": null,
    "people": [],
    "date": "2010-03-01",
    "precision": "day",
    "headline": "Activision fires West and Zampella (Mar 1) for 'insubordination'",
    "summary": null,
    "sources": [
      "case-infinity-ward"
    ]
  },
  {
    "type": "departure",
    "studio": "infinity-ward",
    "game": null,
    "people": [],
    "date": "2010-04-01",
    "precision": "month",
    "headline": "West and Zampella found Respawn; at least 20 Infinity Ward staff leave by late April, many to Respawn",
    "summary": null,
    "sources": [
      "case-infinity-ward"
    ]
  },
  {
    "type": "policy",
    "studio": "infinity-ward",
    "game": null,
    "people": [],
    "date": "2011-01-01",
    "precision": "year",
    "headline": "Modern Warfare 3 co-developed with Sledgehammer and Raven",
    "summary": null,
    "sources": [
      "case-infinity-ward"
    ]
  },
  {
    "type": "policy",
    "studio": "infinity-ward",
    "game": null,
    "people": [],
    "date": "2012-01-01",
    "precision": "year",
    "headline": "Infinity Ward employee group settles with Activision for $42M",
    "summary": null,
    "sources": [
      "case-infinity-ward"
    ]
  },
  {
    "type": "restructure",
    "studio": "infinity-ward",
    "game": null,
    "people": [],
    "date": "2014-01-01",
    "precision": "year",
    "headline": "Neversoft merged into Infinity Ward",
    "summary": null,
    "sources": [
      "case-infinity-ward"
    ]
  },
  {
    "type": "policy",
    "studio": "infinity-ward",
    "game": null,
    "people": [],
    "date": "2017-01-01",
    "precision": "year",
    "headline": "Kraków, Poland R&D studio opens",
    "summary": null,
    "sources": [
      "case-infinity-ward"
    ]
  },
  {
    "type": "departure",
    "studio": "infinity-ward",
    "game": null,
    "people": [],
    "date": "2021-05-01",
    "precision": "month",
    "headline": "Narrative director Jacob Minkoff and design director Taylor Kurosaki leave (May)",
    "summary": null,
    "sources": [
      "case-infinity-ward"
    ]
  },
  {
    "type": "policy",
    "studio": "infinity-ward",
    "game": null,
    "people": [],
    "date": "2021-10-01",
    "precision": "month",
    "headline": "Infinity Ward Austin opens (Oct)",
    "summary": null,
    "sources": [
      "case-infinity-ward"
    ]
  },
  {
    "type": "acquisition",
    "studio": "infinity-ward",
    "game": null,
    "people": [],
    "date": "2023-10-13",
    "precision": "day",
    "headline": "Microsoft completes Activision Blizzard acquisition (Oct 13, $75.4B)",
    "summary": null,
    "sources": [
      "case-infinity-ward"
    ]
  },
  {
    "type": "layoffs",
    "studio": "infinity-ward",
    "game": null,
    "people": [],
    "date": "2024-01-01",
    "precision": "month",
    "headline": "Microsoft cuts ~1,900 gaming jobs; Infinity Ward among CoD studios affected (Jan)",
    "summary": null,
    "sources": [
      "case-infinity-ward"
    ]
  },
  {
    "type": "reveal",
    "studio": "infinity-ward",
    "game": null,
    "people": [],
    "date": "2026-05-28",
    "precision": "day",
    "headline": "Modern Warfare 4 announced (May 28) and launches Oct 23 without day-one Game Pass",
    "summary": null,
    "sources": [
      "case-infinity-ward"
    ]
  },
  {
    "type": "rename",
    "studio": "insomniac",
    "game": null,
    "people": [],
    "date": "1994-01-01",
    "precision": "year",
    "headline": "Ted Price founds Xtreme Software, renamed Insomniac Games in 1995",
    "summary": "The Ratchet & Clank and Resistance studio became PlayStation's Marvel powerhouse after Spider-Man, but its first post-founder release, Marvel's Wolverine, landed as its lowest-rated original game in a decade. Founded by Ted Price in 1994, Insomniac spent the PS3 era alternating Resistance and Ratchet & Clank before detouring through EA (Fuse) and Microsoft (Sunset Overdrive). Marvel's Spider-Man (2018) led to Sony buying the studio in 2019, and the Spider-Man games have since sold tens of millions of copies. Marvel's Wolverine shipped on September 15, 2026.",
    "sources": [
      "case-insomniac",
      "en-wikipedia-org-wiki-insomniac-games",
      "gematsu-com-2019-08-sony-interactive-entertainment-acquires-insomniac-ga",
      "gematsu-com-2025-01-insomniac-games-ceo-ted-price-to-retire-from-games-i",
      "www-gameinformer-com-news-2023-12-22-insomniac-addresses-ransomware-hack",
      "www-gematsu-com-2024-02-sony-interactive-entertainment-lays-off-900-staf",
      "www-videogameschronicle-com-news-insomniac-calls-this-weeks-layoffs-a-so",
      "www-gfinityesports-com-article-insomniac-to-be-affected-by-more-sony-lay",
      "godisageek-com-2026-09-insomniac-venom-still-in-development",
      "www-notebookcheck-net-marvel-s-wolverine-insomniac-s-worst-rated-game-in",
      "insider-gaming-com-insomniac-marvels-wolverine-no-generative-ai",
      "vgtimes-com-articles-164714-why-marvels-wolverine-is-already-facing-crit",
      "www-pushsquare-com-news-2026-06-wolverine-isnt-out-until-september-but-i"
    ]
  },
  {
    "type": "launch",
    "studio": "insomniac",
    "game": null,
    "people": [],
    "date": "2006-01-01",
    "precision": "year",
    "headline": "Resistance: Fall of Man ships as a PS3 launch title",
    "summary": null,
    "sources": [
      "case-insomniac"
    ]
  },
  {
    "type": "policy",
    "studio": "insomniac",
    "game": null,
    "people": [],
    "date": "2008-01-01",
    "precision": "year",
    "headline": "North Carolina studio opens, led by Chad Dezern and Shaun McCabe",
    "summary": null,
    "sources": [
      "case-insomniac"
    ]
  },
  {
    "type": "reveal",
    "studio": "insomniac",
    "game": null,
    "people": [],
    "date": "2010-01-01",
    "precision": "year",
    "headline": "EA Partners deal announced for Insomniac's first multiplatform game (Fuse)",
    "summary": null,
    "sources": [
      "case-insomniac"
    ]
  },
  {
    "type": "policy",
    "studio": "insomniac",
    "game": null,
    "people": [],
    "date": "2012-01-01",
    "precision": "year",
    "headline": "Ted Price says Insomniac will make no more Resistance games",
    "summary": null,
    "sources": [
      "case-insomniac"
    ]
  },
  {
    "type": "policy",
    "studio": "insomniac",
    "game": null,
    "people": [],
    "date": "2014-01-01",
    "precision": "year",
    "headline": "Sunset Overdrive released by Microsoft; Insomniac keeps the IP",
    "summary": null,
    "sources": [
      "case-insomniac"
    ]
  },
  {
    "type": "acquisition",
    "studio": "insomniac",
    "game": null,
    "people": [],
    "date": "2019-11-15",
    "precision": "day",
    "headline": "Sony announces the acquisition (Aug), completed Nov 15 for ~$229M",
    "summary": null,
    "sources": [
      "case-insomniac"
    ]
  },
  {
    "type": "reveal",
    "studio": "insomniac",
    "game": null,
    "people": [],
    "date": "2021-01-01",
    "precision": "year",
    "headline": "Spider-Man 2 and Wolverine announced at PlayStation Showcase",
    "summary": null,
    "sources": [
      "case-insomniac"
    ]
  },
  {
    "type": "controversy",
    "studio": "insomniac",
    "game": null,
    "people": [],
    "date": "2023-01-01",
    "precision": "year",
    "headline": "Rhysida ransomware attack leaks 1.3M+ files, including a Wolverine build and the studio roadmap",
    "summary": null,
    "sources": [
      "case-insomniac"
    ]
  },
  {
    "type": "layoffs",
    "studio": "insomniac",
    "game": null,
    "people": [],
    "date": "2024-02-27",
    "precision": "day",
    "headline": "Sony lays off ~900 staff, Insomniac included (Feb 27); Wolverine creative director Brian Horton departs (summer)",
    "summary": null,
    "sources": [
      "case-insomniac"
    ]
  },
  {
    "type": "departure",
    "studio": "insomniac",
    "game": null,
    "people": [],
    "date": "2025-03-01",
    "precision": "month",
    "headline": "Ted Price retires (Mar); Chad Dezern, Ryan Schneider and Jen Huang become co-studio heads",
    "summary": null,
    "sources": [
      "case-insomniac"
    ]
  },
  {
    "type": "launch",
    "studio": "insomniac",
    "game": null,
    "people": [],
    "date": "2026-09-15",
    "precision": "day",
    "headline": "Marvel's Wolverine launches Sep 15 to a ~77 Metacritic",
    "summary": null,
    "sources": [
      "case-insomniac"
    ]
  },
  {
    "type": "founding",
    "studio": "playground",
    "game": null,
    "people": [],
    "date": "2010-01-01",
    "precision": "year",
    "headline": "Playground Games opens in Leamington Spa, founded by ex-Codemasters staff Gavin Raeburn, Trevor Williams and Ralph Fulton",
    "summary": "Playground Games, founded by UK racing veterans in 2010, has shipped six critically acclaimed Forza Horizon games and is now finishing its long-gestating Fable reboot, due February 23, 2027. Playground was founded in 2010 by Gavin Raeburn, Trevor Williams and Ralph Fulton, with staff drawn from Codemasters, Bizarre Creations, Black Rock and other UK racing studios, to build an open-world Forza spin-off with Turn 10. Microsoft acquired it in June 2018, partly on the strength of a second team formed in 2017 to make an open-world RPG that became the Fable reboot. Every Forza Horizon has scored 85 or higher on Metacritic.",
    "sources": [
      "case-playground",
      "en-wikipedia-org-wiki-playground-games",
      "gamespot-com-articles-forza-horizon-forza-goes-open-world-1100-6380081",
      "wccftech-com-playground-rpg-influenced-deal-microsoft",
      "www-gameinformer-com-2022-01-05-playground-games-co-founder-leaving-forz",
      "www-gtplanet-net-microsoft-layoffs-turn10-20250702",
      "www-videogameschronicle-com-news-xbox-has-officially-delayed-fable-to-20",
      "heise-de-11312930",
      "www-thestar-com-my-tech-tech-news-2026-07-07-microsofts-xbox-to-cut-3200",
      "www-gosugamers-net-entertainment-news-79245-xbox-merges-playground-games",
      "www-notebookcheck-net-microsoft-lays-off-xbox-employees-in-major-studio-",
      "wccftech-com-fable-development-slow-microsoft-insistence-in-house-engine",
      "www-gamenguide-com-articles-108683-20260729-fable-reportedly-goes-uncomf"
    ]
  },
  {
    "type": "launch",
    "studio": "playground",
    "game": null,
    "people": [],
    "date": "2012-01-01",
    "precision": "year",
    "headline": "Forza Horizon launches; the studio grows from 19 to 108 staff",
    "summary": null,
    "sources": [
      "case-playground"
    ]
  },
  {
    "type": "reveal",
    "studio": "playground",
    "game": null,
    "people": [],
    "date": "2017-01-01",
    "precision": "year",
    "headline": "Second studio announced for a non-racing open-world game (the future Fable)",
    "summary": null,
    "sources": [
      "case-playground"
    ]
  },
  {
    "type": "acquisition",
    "studio": "playground",
    "game": null,
    "people": [],
    "date": "2018-06-01",
    "precision": "month",
    "headline": "Microsoft acquires Playground Games (announced at E3, June)",
    "summary": null,
    "sources": [
      "case-playground"
    ]
  },
  {
    "type": "reveal",
    "studio": "playground",
    "game": null,
    "people": [],
    "date": "2020-01-01",
    "precision": "year",
    "headline": "Fable reboot officially announced at the Xbox Games Showcase",
    "summary": null,
    "sources": [
      "case-playground"
    ]
  },
  {
    "type": "departure",
    "studio": "playground",
    "game": null,
    "people": [],
    "date": "2022-01-01",
    "precision": "year",
    "headline": "Co-founder Gavin Raeburn leaves; Trevor Williams becomes studio head",
    "summary": null,
    "sources": [
      "case-playground"
    ]
  },
  {
    "type": "policy",
    "studio": "playground",
    "game": null,
    "people": [],
    "date": "2022-01-01",
    "precision": "year",
    "headline": "Bloomberg reports Eidos-Montréal is co-developing Fable",
    "summary": null,
    "sources": [
      "case-playground"
    ]
  },
  {
    "type": "policy",
    "studio": "playground",
    "game": null,
    "people": [],
    "date": "2024-01-01",
    "precision": "year",
    "headline": "Third Leamington Spa studio opened to support Fable",
    "summary": null,
    "sources": [
      "case-playground"
    ]
  },
  {
    "type": "delay",
    "studio": "playground",
    "game": null,
    "people": [],
    "date": "2025-02-01",
    "precision": "month",
    "headline": "Fable delayed from 2025 to 2026 (Feb)",
    "summary": null,
    "sources": [
      "case-playground"
    ]
  },
  {
    "type": "launch",
    "studio": "playground",
    "game": null,
    "people": [],
    "date": "2025-04-01",
    "precision": "month",
    "headline": "Forza Horizon 5 launches on PS5 (Apr)",
    "summary": null,
    "sources": [
      "case-playground"
    ]
  },
  {
    "type": "layoffs",
    "studio": "playground",
    "game": null,
    "people": [],
    "date": "2025-07-01",
    "precision": "month",
    "headline": "Turn 10 (Forza Motorsport) cut by nearly 50% in Xbox layoffs (Jul)",
    "summary": null,
    "sources": [
      "case-playground"
    ]
  },
  {
    "type": "launch",
    "studio": "playground",
    "game": null,
    "people": [],
    "date": "2026-05-19",
    "precision": "day",
    "headline": "Forza Horizon 6 launches (May 19); Fable moved to Feb 2027",
    "summary": null,
    "sources": [
      "case-playground"
    ]
  },
  {
    "type": "layoffs",
    "studio": "playground",
    "game": null,
    "people": [],
    "date": "2026-07-01",
    "precision": "month",
    "headline": "Xbox announces 3,200 job cuts and divests five studios; Playground not among those named (Jul)",
    "summary": null,
    "sources": [
      "case-playground"
    ]
  },
  {
    "type": "restructure",
    "studio": "playground",
    "game": null,
    "people": [],
    "date": "2026-09-22",
    "precision": "day",
    "headline": "Xbox merges Turn 10 into Playground as one Forza/Fable studio under Trevor Williams (Sep 22)",
    "summary": null,
    "sources": [
      "case-playground"
    ]
  },
  {
    "type": "founding",
    "studio": "rockstar",
    "game": null,
    "people": [],
    "date": "1988-01-01",
    "precision": "year",
    "headline": "David Jones founds DMA Design in Dundee (later Rockstar North)",
    "summary": "Take-Two's flagship label, led creatively by Edinburgh's Rockstar North, made GTA IV, GTA V and Red Dead Redemption 2 into some of the best-selling games ever, and is now finishing Grand Theft Auto VI for a November 19, 2026 launch after two delays, a 2022 hack, and a disputed 2025 dismissal of 34 staff. Rockstar North began as DMA Design in Dundee in 1988, was bought by Take-Two in 1999 and renamed Rockstar North in 2002. Since GTA IV it has led a network of Rockstar studios that pool into very large single teams per game. GTA V has shipped over 230 million units and Red Dead Redemption 2 over 87 million.",
    "sources": [
      "case-rockstar",
      "en-wikipedia-org-wiki-rockstar-games",
      "en-wikipedia-org-wiki-rockstar-north",
      "en-wikipedia-org-wiki-leslie-benzies",
      "www-denofgeek-com-games-dan-houser-leaving-rockstar-games",
      "www-gamereactor-eu-rockstar-accounts-speak-of-culture-of-crunch-and-fear",
      "windowscentral-com-gaming-xbox-report-rockstar-games-has-improved-workpl",
      "www-gamedeveloper-com-production-justice-at-last-feels-within-reach-fire",
      "www-expressandstar-com-uk-news-employees-were-not-sacked-in-revenge-agai",
      "www-take2games-com-ir-news-rockstar-games-acquire-video-games-deluxe",
      "en-wikipedia-org-wiki-rockstar-vancouver",
      "wccftech-com-gta-6-crunch-rockstar-qa-november-deadline-amp",
      "www-gamedeveloper-com-business-gta-v-surpasses-230-million-sales-months-"
    ]
  },
  {
    "type": "acquisition",
    "studio": "rockstar",
    "game": null,
    "people": [],
    "date": "1999-12-01",
    "precision": "month",
    "headline": "Take-Two buys DMA Design; Rockstar Games label formally announced (founded Dec 1998)",
    "summary": null,
    "sources": [
      "case-rockstar"
    ]
  },
  {
    "type": "rename",
    "studio": "rockstar",
    "game": null,
    "people": [],
    "date": "2002-01-01",
    "precision": "year",
    "headline": "DMA renamed Rockstar North; Rockstar San Diego, Rockstar Lincoln and Rockstar Vancouver (ex-Barking Dog) join the network",
    "summary": null,
    "sources": [
      "case-rockstar"
    ]
  },
  {
    "type": "acquisition",
    "studio": "rockstar",
    "game": null,
    "people": [],
    "date": "2008-01-01",
    "precision": "year",
    "headline": "Rockstar New England acquired; GTA IV ships",
    "summary": null,
    "sources": [
      "case-rockstar"
    ]
  },
  {
    "type": "restructure",
    "studio": "rockstar",
    "game": null,
    "people": [],
    "date": "2012-01-01",
    "precision": "year",
    "headline": "Rockstar Vancouver folded into Rockstar Toronto after Max Payne 3",
    "summary": null,
    "sources": [
      "case-rockstar"
    ]
  },
  {
    "type": "reveal",
    "studio": "rockstar",
    "game": null,
    "people": [],
    "date": "2016-02-01",
    "precision": "month",
    "headline": "Leslie Benzies' exit announced; he sues Rockstar and Take-Two for $150M in royalties (settled confidentially Feb 2019)",
    "summary": null,
    "sources": [
      "case-rockstar"
    ]
  },
  {
    "type": "launch",
    "studio": "rockstar",
    "game": null,
    "people": [],
    "date": "2018-01-01",
    "precision": "year",
    "headline": "Houser '100-hour weeks' remark and Kotaku crunch report (77 staff) precede RDR2 launch",
    "summary": null,
    "sources": [
      "case-rockstar"
    ]
  },
  {
    "type": "acquisition",
    "studio": "rockstar",
    "game": null,
    "people": [],
    "date": "2020-03-11",
    "precision": "day",
    "headline": "Co-founder Dan Houser leaves (Mar 11); Ruffian Games acquired as Rockstar Dundee (Oct)",
    "summary": null,
    "sources": [
      "case-rockstar"
    ]
  },
  {
    "type": "controversy",
    "studio": "rockstar",
    "game": null,
    "people": [],
    "date": "2022-09-01",
    "precision": "month",
    "headline": "Hacker leaks 90 GTA VI development videos from Rockstar's Slack (Sept)",
    "summary": null,
    "sources": [
      "case-rockstar"
    ]
  },
  {
    "type": "acquisition",
    "studio": "rockstar",
    "game": null,
    "people": [],
    "date": "2025-11-19",
    "precision": "day",
    "headline": "Video Games Deluxe acquired as Rockstar Australia (Mar); GTA VI delayed to May 2026, then to Nov 19, 2026",
    "summary": null,
    "sources": [
      "case-rockstar"
    ]
  },
  {
    "type": "layoffs",
    "studio": "rockstar",
    "game": null,
    "people": [],
    "date": "2025-10-01",
    "precision": "month",
    "headline": "Rockstar fires 34 staff (31 UK, 3 Canada) citing leaks of confidential info; IWGB alleges union busting (Oct)",
    "summary": null,
    "sources": [
      "case-rockstar"
    ]
  },
  {
    "type": "policy",
    "studio": "rockstar",
    "game": null,
    "people": [],
    "date": "2026-05-01",
    "precision": "month",
    "headline": "Rockstar Games Workers Union formed under IWGB (May); Glasgow unfair-dismissal tribunal opens (Sept)",
    "summary": null,
    "sources": [
      "case-rockstar"
    ]
  },
  {
    "type": "founding",
    "studio": "sucker-punch",
    "game": null,
    "people": [],
    "date": "1997-10-01",
    "precision": "month",
    "headline": "Founded in October by ex-Microsoft staff including Brian Fleming and Chris Zimmerman",
    "summary": "Ex-Microsoft founders turned a Sony-published platformer studio into the maker of Sly Cooper, inFamous and Ghost of Tsushima; after Ghost of Yōtei, co-founder Brian Fleming handed the studio to new heads in January 2026. Sucker Punch was founded in October 1997 by former Microsoft staff including Brian Fleming and Chris Zimmerman. It built the Sly Cooper trilogy for Sony, moved to open-world action with inFamous, and was acquired by Sony in August 2011. The studio releases a new game roughly every five years, and its Ghost games are its biggest sellers.",
    "sources": [
      "case-sucker-punch",
      "en-wikipedia-org-wiki-sucker-punch-productions",
      "gameinformer-com-games-infamous-2-b-ps3-archive-2010-06-09-sly-devils-hi",
      "www-engadget-com-2011-08-02-sony-acquires-infamous-dev-sucker-punch-prod",
      "www-engadget-com-2014-08-20-infamous-dev-sucker-punch-hit-by-layoffs-num",
      "www-videogameschronicle-com-news-brian-fleming-co-founder-of-ghost-of-yo",
      "www-thegamebusiness-com-p-sucker-punch-co-founder-brian-fleming",
      "insider-gaming-com-sucker-punch-productions-co-founder-leaves-studio-aft",
      "www-ggrecon-com-articles-ghost-of-tsushima-movie-gets-disappointing-rele",
      "www-levelup-com-noticia-ghost-of-yotei-sucker-punch-responde-a-la-polemi",
      "www-digitalcitizen-life-ghost-of-yotei-reportedly-nears-5-million-sales-",
      "stevivor-com-news-here-are-all-the-winners-of-the-game-awards-2025",
      "press-start-com-au-news-playstation-2026-02-13-the-ghost-of-yotei-legend",
      "www-notebookcheck-net-ghost-of-yotei-leak-backfires-as-redditor-faces-ri"
    ]
  },
  {
    "type": "policy",
    "studio": "sucker-punch",
    "game": null,
    "people": [],
    "date": "1999-01-01",
    "precision": "year",
    "headline": "First game, Rocket: Robot on Wheels, published by Ubisoft",
    "summary": null,
    "sources": [
      "case-sucker-punch"
    ]
  },
  {
    "type": "launch",
    "studio": "sucker-punch",
    "game": null,
    "people": [],
    "date": "2002-01-01",
    "precision": "year",
    "headline": "Sly Cooper launches with Sony as publisher",
    "summary": null,
    "sources": [
      "case-sucker-punch"
    ]
  },
  {
    "type": "policy",
    "studio": "sucker-punch",
    "game": null,
    "people": [],
    "date": "2009-01-01",
    "precision": "year",
    "headline": "inFamous, the studio's first open-world game and first new IP in years",
    "summary": null,
    "sources": [
      "case-sucker-punch"
    ]
  },
  {
    "type": "acquisition",
    "studio": "sucker-punch",
    "game": null,
    "people": [],
    "date": "2011-08-02",
    "precision": "day",
    "headline": "Sony acquires Sucker Punch (Aug 2); founders keep day-to-day control",
    "summary": null,
    "sources": [
      "case-sucker-punch"
    ]
  },
  {
    "type": "layoffs",
    "studio": "sucker-punch",
    "game": null,
    "people": [],
    "date": "2014-03-01",
    "precision": "month",
    "headline": "Lead designer Jaime Griesemer leaves in March; Sony confirms layoffs in August",
    "summary": null,
    "sources": [
      "case-sucker-punch"
    ]
  },
  {
    "type": "delay",
    "studio": "sucker-punch",
    "game": null,
    "people": [],
    "date": "2020-01-01",
    "precision": "year",
    "headline": "Ghost of Tsushima ships after a COVID delay; the studio's longest project, at six years",
    "summary": null,
    "sources": [
      "case-sucker-punch"
    ]
  },
  {
    "type": "reveal",
    "studio": "sucker-punch",
    "game": null,
    "people": [],
    "date": "2021-01-01",
    "precision": "year",
    "headline": "Ghost of Tsushima film announced with Chad Stahelski directing; still in development",
    "summary": null,
    "sources": [
      "case-sucker-punch"
    ]
  },
  {
    "type": "reveal",
    "studio": "sucker-punch",
    "game": null,
    "people": [],
    "date": "2024-05-01",
    "precision": "month",
    "headline": "Tsushima PC port by Nixxes (May); Ghost of Yōtei announced (Sep)",
    "summary": null,
    "sources": [
      "case-sucker-punch"
    ]
  },
  {
    "type": "launch",
    "studio": "sucker-punch",
    "game": null,
    "people": [],
    "date": "2025-10-02",
    "precision": "day",
    "headline": "Ghost of Yōtei launches Oct 2; 3.3M sold in its first month",
    "summary": null,
    "sources": [
      "case-sucker-punch"
    ]
  },
  {
    "type": "departure",
    "studio": "sucker-punch",
    "game": null,
    "people": [],
    "date": "2025-12-16",
    "precision": "day",
    "headline": "Brian Fleming steps down (announced Dec 16); Jason Connell and Adrian Bentley named studio heads",
    "summary": null,
    "sources": [
      "case-sucker-punch"
    ]
  },
  {
    "type": "policy",
    "studio": "sucker-punch",
    "game": null,
    "people": [],
    "date": "2026-01-01",
    "precision": "day",
    "headline": "Connell and Bentley take over Jan 1; Yōtei Legends (Mar); Echoes of Sekigahara (Oct 1)",
    "summary": null,
    "sources": [
      "case-sucker-punch"
    ]
  }
];

export const EXTRA_EXPECTED_FLOP_RISK: Record<string, number> = {
  "halo-3": 15,
  "halo-3-odst": 23,
  "halo-reach": 13,
  "destiny": 33,
  "destiny-2": 26,
  "destiny-2-forsaken": 23,
  "destiny-2-the-witch-queen": 13,
  "destiny-2-lightfall": 22,
  "destiny-2-the-final-shape": 29,
  "destiny-2-the-edge-of-fate": 38,
  "marathon": 51,
  "call-of-duty-4-modern-warfare": 13,
  "call-of-duty-modern-warfare-2": 13,
  "call-of-duty-modern-warfare-3": 39,
  "call-of-duty-ghosts": 32,
  "call-of-duty-infinite-warfare": 37,
  "call-of-duty-modern-warfare-2019": 17,
  "call-of-duty-warzone": 19,
  "call-of-duty-modern-warfare-ii-2022": 27,
  "call-of-duty-modern-warfare-4": 26,
  "resistance-fall-of-man": 26,
  "ratchet-and-clank-future-tools-of-destruction": 12,
  "resistance-2": 15,
  "ratchet-and-clank-future-a-crack-in-time": 9,
  "resistance-3": 20,
  "fuse": 43,
  "sunset-overdrive": 19,
  "ratchet-and-clank-2016": 15,
  "marvels-spider-man": 16,
  "marvels-spider-man-miles-morales": 15,
  "ratchet-and-clank-rift-apart": 11,
  "marvels-spider-man-2": 11,
  "marvels-wolverine": 47,
  "forza-horizon": 13,
  "forza-horizon-2": 9,
  "forza-horizon-3": 6,
  "forza-horizon-4": 6,
  "forza-horizon-5": 10,
  "forza-horizon-6": 16,
  "fable": 44,
  "grand-theft-auto-iv": 16,
  "red-dead-redemption": 24,
  "max-payne-3": 39,
  "grand-theft-auto-v": 13,
  "grand-theft-auto-online": 21,
  "red-dead-redemption-2": 21,
  "red-dead-online": 21,
  "grand-theft-auto-the-trilogy-the-definitive-edition": 43,
  "grand-theft-auto-vi": 30,
  "sly-2-band-of-thieves": 9,
  "sly-3-honor-among-thieves": 12,
  "infamous": 21,
  "infamous-2": 19,
  "infamous-second-son": 17,
  "infamous-first-light": 18,
  "ghost-of-tsushima": 22,
  "ghost-of-yotei": 13,
  "ghost-of-yotei-echoes-of-sekigahara": 10
};
