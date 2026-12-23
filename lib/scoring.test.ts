import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CASE_GAMES } from "../db/case-data";
import { bandsOff, bandsOffLabel } from "./format";
import {
  EXPECTED_CASE_FILE_FLOP_RISK,
  EXPECTED_V1_IF_SENTIMENT_ZERO,
} from "./expected-flop-risk";
import {
  bandFromFlopRisk,
  bandFromSuccess,
  CASE_FILE_WEIGHTS,
  caseFileWeightsFor,
  capSignalUpdate,
  flopRisk,
  isLowSample,
  caseFileCall,
  legacyCaseFileBand,
  liveRisk,
  successScore,
  studioSuccessScore,
  VERSION_1_WEIGHTS,
  WEIGHT_VERSIONS,
  type SignalValues,
} from "./scoring";

describe("flop risk", () => {
  it("reproduces every case-file score from the hand-entered signals", () => {
    const scored = CASE_GAMES.filter((game) => game.signals);
    assert.equal(scored.length, Object.keys(EXPECTED_CASE_FILE_FLOP_RISK).length);
    for (const game of scored) {
      const { weights } = caseFileWeightsFor(game.signals as SignalValues);
      const got = flopRisk(game.signals as SignalValues, weights);
      assert.equal(got, EXPECTED_CASE_FILE_FLOP_RISK[game.slug], game.slug);
    }
  });

  it("matches the headline case-file figures", () => {
    assert.equal(EXPECTED_CASE_FILE_FLOP_RISK["knights-of-the-old-republic"], 12);
    assert.equal(EXPECTED_CASE_FILE_FLOP_RISK["dragon-age-the-veilguard"], 82);
    assert.equal(EXPECTED_CASE_FILE_FLOP_RISK["gears-of-war-e-day"], 43);
  });

  it("rounds a .5 total up, as the case-file scorer does for Dragon Age: Origins", () => {
    assert.equal(EXPECTED_CASE_FILE_FLOP_RISK["dragon-age-origins"], 17);
  });

  it("returns null when Public Sentiment is missing from version 1", () => {
    for (const game of CASE_GAMES) {
      if (!game.signals) continue;
      if (game.signals.public_sentiment != null) {
        assert.equal(
          flopRisk(game.signals, VERSION_1_WEIGHTS),
          EXPECTED_CASE_FILE_FLOP_RISK[game.slug],
          game.slug,
        );
        continue;
      }
      assert.equal(flopRisk(game.signals, VERSION_1_WEIGHTS), null, game.slug);
    }
  });

  it("does not match the case file if Public Sentiment is zero-filled", () => {
    for (const [slug, expected] of Object.entries(EXPECTED_V1_IF_SENTIMENT_ZERO)) {
      const game = CASE_GAMES.find((item) => item.slug === slug);
      assert.ok(game?.signals, slug);
      const got = flopRisk(
        { ...game.signals, public_sentiment: 0 },
        VERSION_1_WEIGHTS,
      );
      assert.equal(got, expected, slug);
      if (expected !== EXPECTED_CASE_FILE_FLOP_RISK[slug]) {
        assert.notEqual(got, EXPECTED_CASE_FILE_FLOP_RISK[slug], slug);
      }
    }
    assert.equal(EXPECTED_V1_IF_SENTIMENT_ZERO["gears-of-war-e-day"], 39);
    assert.notEqual(
      bandFromFlopRisk(39),
      bandFromFlopRisk(EXPECTED_CASE_FILE_FLOP_RISK["gears-of-war-e-day"]),
    );
  });

  it("rejects a signal outside 0–10 and a weight set that does not sum to 1", () => {
    assert.throws(() => flopRisk({ veteran_exodus: 11 }, { veteran_exodus: 1 }));
    assert.throws(() =>
      flopRisk({ veteran_exodus: 1, dev_turmoil: 1 }, { veteran_exodus: 0.5, dev_turmoil: 0.4 }),
    );
  });
});

describe("bands", () => {
  it("uses one scale from announcement to lock", () => {
    assert.equal(bandFromSuccess(100), "Hit");
    assert.equal(bandFromSuccess(80), "Hit");
    assert.equal(bandFromSuccess(79.9), "Solid");
    assert.equal(bandFromSuccess(60), "Solid");
    assert.equal(bandFromSuccess(59.9), "Mixed");
    assert.equal(bandFromSuccess(40), "Mixed");
    assert.equal(bandFromSuccess(39.9), "Flop");
    assert.equal(bandFromSuccess(0), "Flop");
    assert.equal(bandFromFlopRisk(0), "Hit");
    assert.equal(bandFromFlopRisk(20), "Hit");
    assert.equal(bandFromFlopRisk(21), "Solid");
    assert.equal(bandFromFlopRisk(40), "Solid");
    assert.equal(bandFromFlopRisk(41), "Mixed");
    assert.equal(bandFromFlopRisk(43), "Mixed");
    assert.equal(bandFromFlopRisk(60), "Mixed");
    assert.equal(bandFromFlopRisk(61), "Flop");
    assert.equal(bandFromFlopRisk(82), "Flop");
    assert.equal(bandFromFlopRisk(100), "Flop");
  });

  it("keeps the case-file band names off the current scale", () => {
    assert.equal(legacyCaseFileBand(30), "Safe Bet");
    assert.equal(legacyCaseFileBand(31), "Coin Flip");
    assert.equal(legacyCaseFileBand(55), "Coin Flip");
    assert.equal(legacyCaseFileBand(56), "Flop Watch");
    assert.equal(bandFromFlopRisk(43), "Mixed");
    assert.equal(legacyCaseFileBand(43), "Coin Flip");
    assert.equal(caseFileCall(16, "Solid"), "Correct");
    assert.equal(caseFileCall(34, "Hit"), "Miss");
    assert.equal(caseFileCall(58, "Flop"), "Correct");
    assert.equal(caseFileCall(82, "Flop"), "Correct");
    assert.equal(bandsOff("Flop", "Flop"), 0);
    assert.equal(bandsOffLabel(0), "Called it");
    assert.equal(bandsOff("Hit", "Solid"), 1);
    assert.equal(bandsOffLabel(1), "Missed by 1");
    assert.equal(bandsOff("Mixed", "Hit"), -2);
    assert.equal(bandsOffLabel(-2), "Better by 2");
  });
});

describe("success score, live risk, studio score", () => {
  it("weights the five success components", () => {
    const score = successScore({
      critic_reception: 80,
      owner_reviews: 70,
      commercial_performance: 60,
      player_retention: 50,
      studio_aftermath: 40,
    });
    assert.equal(score, 62);
  });

  it("blocks a success score when a component is missing", () => {
    assert.equal(
      successScore({
        critic_reception: 80,
        owner_reviews: 70,
        commercial_performance: 60,
        player_retention: 50,
      }),
      null,
    );
  });

  it("blends live risk and lands on the grade at lock", () => {
    assert.equal(liveRisk(40, 70, 0), 35);
    assert.equal(liveRisk(40, 70, 90, 180), 32.5);
    assert.equal(liveRisk(40, 70, 90), 30);
    assert.equal(liveRisk(40, 70, 400), 30);
    assert.equal(liveRisk(40, 70, -5), 35);
  });

  it("pulls a short studio history toward 50", () => {
    assert.equal(studioSuccessScore([{ successScore: 80, ageYears: 0 }]), 60);
    const two = studioSuccessScore([
      { successScore: 80, ageYears: 0 },
      { successScore: 40, ageYears: 5 },
    ]);
    assert.ok(Math.abs(two - 200 / 3.5) < 1e-9);
    assert.equal(studioSuccessScore([]), 50);
    assert.equal(isLowSample(2), true);
    assert.equal(isLowSample(3), false);
  });
});

describe("judgment cap", () => {
  it("caps judgment signals at 2 points and leaves objective signals alone", () => {
    assert.equal(capSignalUpdate("franchise_drift", 5, 9), 7);
    assert.equal(capSignalUpdate("audience_stance", 5, 6), 6);
    assert.equal(capSignalUpdate("messaging_over_story", 5, 1), 3);
    assert.equal(capSignalUpdate("franchise_drift", 0, 10), 2);
    assert.equal(capSignalUpdate("veteran_exodus", 5, 9), 9);
    assert.equal(capSignalUpdate("dev_turmoil", 1, 0), 0);
  });
});

describe("weight versions", () => {
  it("ships the draft and version 1", () => {
    assert.deepEqual(
      WEIGHT_VERSIONS.map((version) => version.id),
      ["case-file-draft", "v1", "v1.1", "v1.2"],
    );
    assert.equal(WEIGHT_VERSIONS[1].weights.signals.public_sentiment, 0.1);
    assert.equal(CASE_FILE_WEIGHTS.public_sentiment, undefined);
    assert.equal(VERSION_1_WEIGHTS.publisher_interference, 0.1);
  });
});
