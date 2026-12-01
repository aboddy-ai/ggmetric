import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { citationLine } from "./citation";

describe("citation line", () => {
  it("keeps the score, the date, and a permalink slot on one line", () => {
    const line = citationLine({
      subject: "Fable",
      detail: "Flop Risk 45 (Mixed), October 25, 2026",
    });
    assert.equal(line, 'GGMetric, "Fable," Flop Risk 45 (Mixed), October 25, 2026. {url}');
    assert.equal(line.includes("\n"), false);
  });
});
