import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

test("checker passes the committed research files and rebuilds the index", () => {
  const result = spawnSync(process.execPath, ["scripts/check-research.mjs"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /Research files(: none| ok: \d+)/);
  assert.match(readFileSync("content/research/index.ts", "utf8"), /RESEARCH_FILES/);
});
