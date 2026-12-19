import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addDays,
  ga4Windows,
  gscWindows,
  parseServiceAccount,
  runSiteHealthGoogle,
} from "./site-health-google.mjs";

test("addDays stays on calendar dates", () => {
  assert.equal(addDays("2026-12-18", -2), "2026-12-16");
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
});

test("GSC windows are 7 days ending two days ago in Pacific", () => {
  const windows = gscWindows(new Date("2026-12-19T06:00:00Z"));
  assert.equal(windows.current.endDate, "2026-12-16");
  assert.equal(windows.current.startDate, "2026-12-10");
  assert.equal(windows.previous.endDate, "2026-12-09");
  assert.equal(windows.previous.startDate, "2026-12-03");
});

test("GA4 windows end yesterday in Chicago", () => {
  const windows = ga4Windows(new Date("2026-12-19T06:00:00Z"));
  assert.equal(windows.current.endDate, "2026-12-18");
  assert.equal(windows.current.startDate, "2026-12-12");
});

test("parseServiceAccount rejects OAuth client JSON", () => {
  assert.throws(
    () => parseServiceAccount(JSON.stringify({ installed: { client_id: "x" } })),
    /not a service account key/,
  );
});

test("missing service account JSON is reported without throwing", async () => {
  const result = await runSiteHealthGoogle({});
  assert.equal(result.ok, false);
  assert.deepEqual(result.missing, ["GOOGLE_SERVICE_ACCOUNT_JSON"]);
});
