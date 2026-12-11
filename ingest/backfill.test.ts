import assert from "node:assert/strict";
import { test } from "node:test";
import { historySamples, tryable } from "./backfill";

const ELDEN = [
  { month: "2022-06", peak: 88390 },
  { month: "2022-05", peak: 192569 },
  { month: "2022-04", peak: 457067 },
  { month: "2022-03", peak: 952523 },
];

test("a late-month launch uses the first full month as the launch peak and never repeats it", () => {
  assert.deepEqual(historySamples("2022-02-25", ELDEN), [
    { asOf: "2022-02-25", value: 952523, label: "launch" },
    { asOf: "2022-05-26", value: 192569, label: "90 days" },
  ]);
});

test("an early-month launch gets launch, 30 and 90 day samples from three months", () => {
  const months = [
    { month: "2024-03", peak: 10000 },
    { month: "2024-04", peak: 4000 },
    { month: "2024-06", peak: 2500 },
  ];
  assert.deepEqual(
    historySamples("2024-03-05", months).map((s) => [s.label, s.value]),
    [
      ["launch", 10000],
      ["30 days", 4000],
      ["90 days", 2500],
    ],
  );
});

test("no launch month, or a tiny one, gives nothing", () => {
  assert.deepEqual(
    historySamples("2024-03-05", [{ month: "2024-05", peak: 900 }]),
    [],
  );
  assert.deepEqual(
    historySamples("2024-03-05", [{ month: "2024-03", peak: 30 }]),
    [],
  );
});

test("a measure stops being tried once found or after three misses", () => {
  const sql = tryable("g", "igdb");
  assert.match(sql, /b\.found OR b\.attempts >= 3/);
  assert.match(sql, /interval '14 days'/);
});
