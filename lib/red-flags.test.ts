import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { EXPECTED_CASE_FILE_FLOP_RISK } from "./expected-flop-risk";
import {
  assessGame,
  confidenceRange,
  FLAG_CAP,
  halfWidth,
  sweepAlreadyCounted,
  type FlagEvent,
  type FlagGame,
} from "./red-flags";
import { caseFileWeightsFor, flopRisk, type SignalValues } from "./scoring";

const AS_OF = "2026-10-25";

const FABLE: FlagGame = {
  title: "Fable",
  slug: "fable",
  studioName: "Playground Games",
  devStart: "2017-01-01",
  releaseDate: "2027-02-23",
};

function event(partial: Partial<FlagEvent> & Pick<FlagEvent, "id" | "headline">): FlagEvent {
  return {
    type: "note",
    date: "2024-01-01",
    datePrecision: "day",
    summary: null,
    status: "confirmed",
    gameSlug: null,
    sourceCount: 1,
    ...partial,
  };
}

describe("confidence range", () => {
  it("starts at 15, discounts sourced events and a near firm date, and floors at 4", () => {
    assert.equal(halfWidth(0, false), 15);
    assert.equal(halfWidth(1, false), 14);
    assert.equal(halfWidth(8, false), 7);
    assert.equal(halfWidth(9, false), 7);
    assert.equal(halfWidth(0, true), 13);
    assert.equal(halfWidth(3, true), 10);
    assert.equal(halfWidth(8, true), 5);
    assert.ok(halfWidth(100, true) >= 4);
  });

  it("formats the current Flop Risk plus and minus the half-width, clamped to 0–100", () => {
    assert.equal(confidenceRange(45, 8).label, "45 (likely 37–53)");
    assert.equal(confidenceRange(2, 15).label, "2 (likely 0–17)");
    assert.equal(confidenceRange(99, 15).label, "99 (likely 84–100)");
  });
});

describe("red flags", () => {
  it("does not change the case-file Fable integer or feed points into flopRisk", () => {
    assert.equal(EXPECTED_CASE_FILE_FLOP_RISK.fable, 44);
    const signals: SignalValues = {
      veteran_exodus: 4,
      dev_turmoil: 8,
      publisher_interference: 4,
      franchise_drift: 4,
      messaging_over_story: 2,
      audience_stance: 1,
      team_genre_fit: 7,
      public_sentiment: 3,
    };
    const { weights } = caseFileWeightsFor(signals);
    const before = flopRisk(signals, weights);
    const report = assessGame({
      game: FABLE,
      events: [],
      flopRisk: 45,
      asOf: AS_OF,
    });
    assert.equal(flopRisk(signals, weights), before);
    assert.equal(before, 44);
    assert.equal(signals.dev_turmoil, 8);
    assert.equal(report.added, 0);
    assert.equal(report.range?.label.startsWith("45 "), true);
  });

  it("caps active points at +4 per signal and keeps a cleared flag in history", () => {
    const report = assessGame({
      game: {
        title: "Example",
        slug: "example",
        studioName: "Example Studio",
        devStart: "2020-01-01",
        releaseDate: "2028-06-01",
      },
      asOf: AS_OF,
      flopRisk: 50,
      baselineDate: "2019-01-01",
      events: [
        event({ id: "early", type: "reveal", headline: "Example announced", date: "2022-06-01", gameSlug: "example" }),
        event({ id: "d1", type: "delay", headline: "Example delayed to 2026", date: "2024-01-01" }),
        event({ id: "d2", type: "delay", headline: "Example delayed to March 2027", date: "2024-06-01" }),
        event({ id: "d3", type: "delay", headline: "Example delayed to April 2028", date: "2025-01-01" }),
        event({ id: "d4", type: "delay", headline: "Example moved to May 2028", date: "2025-03-01" }),
        event({ id: "r", type: "restart", headline: "Example rebooted", date: "2025-04-01", gameSlug: "example" }),
        event({
          id: "l",
          type: "layoffs",
          headline: "Example Studio hit by company-wide layoffs",
          date: "2025-05-01",
        }),
        event({ id: "q1", type: "reveal", headline: "Example shown", date: "2024-02-01", gameSlug: "example" }),
        event({ id: "q2", type: "reveal", headline: "Example returns", date: "2026-03-01", gameSlug: "example" }),
      ],
    });
    const delays = report.flags.find((flag) => flag.key === "delays");
    const reboot = report.flags.find((flag) => flag.key === "reboot");
    const layoffs = report.flags.find((flag) => flag.key === "layoffs");
    const silence = report.flags.find((flag) => flag.key === "radio-silence");
    assert.equal(delays?.points, 3);
    assert.equal(delays?.counted, 3);
    assert.equal(reboot?.points, 3);
    assert.equal(reboot?.counted, 1);
    assert.equal(layoffs?.counted, 0);
    assert.equal(silence?.status, "cleared");
    assert.equal(silence?.points, 2);
    assert.equal(silence?.counted, 0);
    const activeDev = report.flags
      .filter((flag) => flag.parent === "dev_turmoil" && flag.status === "active")
      .reduce((sum, flag) => sum + flag.counted, 0);
    assert.equal(activeDev, FLAG_CAP);
  });

  it("reads Fable from the events already stored", () => {
    const report = assessGame({
      game: FABLE,
      flopRisk: 45,
      asOf: AS_OF,
      baselineDate: "2026-10-22",
      events: [
        event({
          id: "genre",
          type: "reveal",
          date: "2017-01-01",
          datePrecision: "year",
          headline: "Second studio announced for a non-racing open-world game (the future Fable)",
        }),
        event({
          id: "owner",
          type: "acquisition",
          date: "2018-06-01",
          datePrecision: "month",
          headline: "Microsoft acquires Playground Games (announced at E3, June)",
        }),
        event({
          id: "announce",
          type: "reveal",
          date: "2020-01-01",
          datePrecision: "year",
          headline: "Fable reboot officially announced at the Xbox Games Showcase",
        }),
        event({
          id: "eidos",
          type: "policy",
          date: "2022-01-01",
          datePrecision: "year",
          headline: "Bloomberg reports Eidos-Montréal is co-developing Fable",
        }),
        event({
          id: "gavin",
          type: "departure",
          date: "2022-01-01",
          datePrecision: "year",
          headline: "Co-founder Gavin Raeburn leaves; Trevor Williams becomes studio head",
        }),
        event({
          id: "support",
          type: "policy",
          date: "2024-01-01",
          datePrecision: "year",
          headline: "Third Leamington Spa studio opened to support Fable",
        }),
        event({
          id: "slip-2026",
          type: "delay",
          date: "2025-02-01",
          datePrecision: "month",
          headline: "Fable delayed from 2025 to 2026 (Feb)",
        }),
        event({
          id: "turn10",
          type: "layoffs",
          date: "2025-07-01",
          datePrecision: "month",
          headline: "Turn 10 (Forza Motorsport) cut by nearly 50% in Xbox layoffs (Jul)",
        }),
        event({
          id: "moved",
          type: "launch",
          date: "2026-05-19",
          headline: "Forza Horizon 6 launches (May 19); Fable moved to Feb 2027",
        }),
        event({
          id: "not-cut",
          type: "layoffs",
          date: "2026-07-01",
          datePrecision: "month",
          headline: "Xbox announces 3,200 job cuts and divests five studios; Playground not among those named (Jul)",
        }),
        event({
          id: "merge",
          type: "restructure",
          date: "2026-09-22",
          headline: "Xbox merges Turn 10 into Playground as one Forza/Fable studio under Trevor Williams (Sep 22)",
        }),
        event({
          id: "trailer",
          type: "reveal",
          date: "2026-10-20",
          headline: "Dexerto reports Fable gets new release date at Summer Game Fest 2026, trailer, more.",
          gameSlug: "fable",
        }),
        event({
          id: "slip-2027",
          type: "delay",
          date: "2026-10-21",
          headline: "Tech Edition reports Fable delayed to February 2027 as Microsoft seeks a clearer release window.",
          gameSlug: "fable",
        }),
        event({
          id: "mistype",
          type: "layoffs",
          date: "2027-01-01",
          datePrecision: "year",
          headline: "Forza Horizon 6 (May 2026) is the series' biggest launch on Steam, and Fable is dated for February 23, 2027.",
        }),
        event({
          id: "launch",
          type: "launch",
          date: "2027-02-23",
          headline: "Fable releases",
          summary:
            "Led by Ralph Fulton (game director). Narrative lead Anna Megill left in 2023. Co-developer: Eidos-Montréal. It is the racing studio's first RPG. No reported layoffs at Playground itself.",
          gameSlug: "fable",
          sourceCount: 5,
        }),
      ],
    });

    const active = report.flags.filter((flag) => flag.status === "active").map((flag) => [flag.name, flag.counted, flag.effect]);
    assert.deepEqual(active, [
      ["Delays", 0, "in-score"],
      ["Ownership Change Mid-Dev", 0, "in-score"],
      ["Outsourced Core Dev", 0, "in-score"],
      ["New Genre for Team", 0, "in-score"],
    ]);
    assert.equal(report.added, 0);
    assert.equal(report.range?.label, "45 (likely 40–50)");
    const silence = report.flags.find((flag) => flag.key === "radio-silence");
    assert.equal(silence?.status, "cleared");
    assert.equal(silence?.points, 2);
    assert.equal(silence?.counted, 0);
    assert.match(silence?.detail ?? "", /February 2025/);
    assert.equal(report.flags.find((flag) => flag.name === "Outsourced Core Dev")?.detail, "Bloomberg reports Eidos-Montréal is co-developing Fable");
    assert.equal(
      report.flags.find((flag) => flag.name === "New Genre for Team")?.detail,
      "Second studio announced for a non-racing open-world game (the future Fable)",
    );
    const delays = report.flags.find((flag) => flag.key === "delays");
    assert.equal(
      delays?.detail,
      "Fable delayed from 2025 to 2026 (Feb) · Tech Edition reports Fable delayed to February 2027 as Microsoft seeks a clearer release window.",
    );
    assert.equal(delays?.detail.includes("Horizon"), false);
    assert.equal(report.flags.some((flag) => flag.name === "Director Left"), false);
    assert.equal(report.flags.some((flag) => flag.name === "Reboot Reported"), false);
    assert.equal(report.flags.some((flag) => flag.name === "Studio Layoffs Mid-Dev"), false);
    assert.equal(report.range?.halfWidth, 5);
  });

  it("leaves Fable's baseline delays in the score and adds only a later delay", () => {
    const stored = [
      event({
        id: "slip-2026",
        type: "delay",
        date: "2025-02-01",
        datePrecision: "month",
        headline: "Fable delayed from 2025 to 2026 (Feb)",
      }),
      event({
        id: "slip-2027",
        type: "delay",
        date: "2026-10-21",
        headline: "Tech Edition reports Fable delayed to February 2027 as Microsoft seeks a clearer release window.",
        gameSlug: "fable",
      }),
    ];
    const held = assessGame({
      game: FABLE,
      flopRisk: 44,
      asOf: AS_OF,
      baselineDate: "2026-10-22",
      events: stored,
    });
    assert.equal(held.added, 0);
    assert.equal(held.flags.find((flag) => flag.key === "delays")?.effect, "in-score");
    assert.equal(held.flags.find((flag) => flag.key === "delays")?.counted, 0);
    assert.equal(held.range?.label.startsWith("44 "), true);

    const sameDay = assessGame({
      game: FABLE,
      flopRisk: 44,
      asOf: AS_OF,
      baselineDate: "2026-10-22",
      events: [
        ...stored,
        event({
          id: "same-day",
          type: "delay",
          date: "2026-10-22",
          headline: "Fable delayed to January 2027",
          gameSlug: "fable",
        }),
      ],
    });
    assert.equal(sameDay.added, 0);

    const later = assessGame({
      game: FABLE,
      flopRisk: 44,
      asOf: "2026-10-26",
      baselineDate: "2026-10-22",
      events: [
        ...stored,
        event({
          id: "later",
          type: "delay",
          date: "2026-10-26",
          headline: "Fable delayed to March 2027",
          gameSlug: "fable",
        }),
      ],
    });
    const inScore = later.flags.find((flag) => flag.key === "delays" && flag.effect === "in-score");
    const moved = later.flags.find((flag) => flag.key === "delays" && flag.effect === "moved");
    assert.equal(inScore?.counted, 0);
    assert.equal(inScore?.points, 2);
    assert.match(inScore?.detail ?? "", /2026 \(Feb\)/);
    assert.equal(moved?.counted, 1);
    assert.equal(moved?.points, 1);
    assert.match(moved?.detail ?? "", /March 2027/);
    assert.equal(later.added, 1);
    assert.equal(later.range?.label.startsWith("45 "), true);
  });

  it("does not add a delay the displayed sweep already applied", () => {
    const note =
      "News sweep 2026-10-19 to 2026-10-26. Weight version v1. Flop Risk moved from 16 to 18. Dev Turmoil moved from 3 to 4 by formula (delay +1, restart +2, engine switch +1, confirmed layoff +1). Veteran Exodus stayed at the stored baseline. No confirmed creative-lead departure applied. Not a Big Move. Game events in the sweep: 1 delay.";
    assert.deepEqual(sweepAlreadyCounted(note), { since: "2026-10-19", until: "2026-10-26", delays: 1 });
    assert.equal(
      sweepAlreadyCounted(
        "News sweep 2026-10-19 to 2026-10-26. Dev Turmoil stayed at the stored baseline. No confirmed delay, restart, engine switch, or layoff applied. Game events in the sweep: 1 delay.",
      ),
      null,
    );
    assert.equal(
      sweepAlreadyCounted(
        "News sweep 2026-10-19 to 2026-10-26. Dev Turmoil moved from 3 to 4 by formula (delay +1, restart +2, engine switch +1, confirmed layoff +1). Game events in the sweep: 1 reveal.",
      ),
      null,
    );
    assert.deepEqual(sweepAlreadyCounted("Case-file refresh. Weight version v1."), null);

    const forza: FlagGame = {
      title: "Forza Horizon 6",
      slug: "forza-horizon-6",
      studioName: "Playground Games",
      devStart: "2023-01-01",
      releaseDate: "2027-01-01",
    };
    const delay = event({
      id: "fh6-delay",
      type: "delay",
      date: "2026-10-24",
      headline: "IOL reports Forza Horizon 6 PS5 release delayed to early 2027 to avoid GTA 6 clash.",
      gameSlug: "forza-horizon-6",
    });
    const held = assessGame({
      game: forza,
      flopRisk: 18,
      asOf: "2026-10-26",
      baselineDate: "2026-10-22",
      sweepNote: note,
      events: [delay],
    });
    assert.equal(held.added, 0);
    assert.equal(held.flags.find((flag) => flag.key === "delays")?.effect, "in-score");
    assert.equal(held.flags.find((flag) => flag.key === "delays")?.counted, 0);
    assert.equal(held.range?.label.startsWith("18 "), true);

    const later = assessGame({
      game: forza,
      flopRisk: 18,
      asOf: "2026-10-27",
      baselineDate: "2026-10-22",
      sweepNote: note,
      events: [
        delay,
        event({
          id: "fh6-later",
          type: "delay",
          date: "2026-10-27",
          headline: "Forza Horizon 6 delayed to March 2027",
          gameSlug: "forza-horizon-6",
        }),
      ],
    });
    const absorbed = later.flags.find((flag) => flag.key === "delays" && flag.effect === "in-score");
    const moved = later.flags.find((flag) => flag.key === "delays" && flag.effect === "moved");
    assert.match(absorbed?.detail ?? "", /early 2027/);
    assert.equal(absorbed?.counted, 0);
    assert.match(moved?.detail ?? "", /March 2027/);
    assert.equal(moved?.counted, 1);
    assert.equal(later.added, 1);
  });

  it("does not treat another game's move in the same headline as this game's delay", () => {
    const report = assessGame({
      game: {
        title: "Forza Horizon 6",
        slug: "forza-horizon-6",
        studioName: "Playground Games",
        devStart: "2023-01-01",
        releaseDate: "2026-05-19",
      },
      flopRisk: 16,
      asOf: AS_OF,
      baselineDate: "2026-10-22",
      events: [
        event({
          id: "both",
          type: "launch",
          date: "2026-05-19",
          headline: "Forza Horizon 6 launches (May 19); Fable moved to Feb 2027",
        }),
      ],
    });
    assert.equal(report.flags.some((flag) => flag.key === "delays"), false);
    assert.equal(report.added, 0);
  });

  it("raises Director Left to +3 only for a day-precision departure in the final year", () => {
    const base = {
      title: "Example",
      slug: "example",
      studioName: "Example Studio",
      devStart: "2020-01-01",
      releaseDate: "2027-02-23",
    };
    const early = assessGame({
      game: base,
      flopRisk: 10,
      asOf: AS_OF,
      events: [
        event({
          id: "early",
          type: "departure",
          date: "2026-06-01",
          headline: "Example director leaves",
          gameSlug: "example",
        }),
      ],
    });
    const late = assessGame({
      game: base,
      flopRisk: 10,
      asOf: AS_OF,
      events: [
        event({
          id: "late",
          type: "departure",
          date: "2026-12-15",
          headline: "Example director leaves",
          gameSlug: "example",
        }),
      ],
    });
    assert.equal(early.flags.find((flag) => flag.key === "director-left")?.points, 3);
    assert.equal(late.flags.find((flag) => flag.key === "director-left")?.points, 2);
  });

  it("does not treat a six-month quiet stretch as radio silence", () => {
    const report = assessGame({
      game: FABLE,
      flopRisk: 45,
      asOf: AS_OF,
      events: [
        event({ id: "a", type: "reveal", date: "2026-04-01", headline: "Fable update", gameSlug: "fable" }),
        event({
          id: "launch",
          type: "launch",
          date: "2027-02-23",
          headline: "Fable releases",
          gameSlug: "fable",
        }),
      ],
    });
    assert.equal(report.flags.some((flag) => flag.key === "radio-silence"), false);
  });
});
