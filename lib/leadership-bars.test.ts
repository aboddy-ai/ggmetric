import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { leadershipBars } from "./leadership-bars";

const PEOPLE = [
  { name: "Casey Hudson" },
  { name: "Mike Laidlaw" },
  { name: "David Gaider" },
  { name: "Mark Darrah" },
  { name: "Ray Muzyka" },
  { name: "Greg Zeschuk" },
];

describe("leadership bars", () => {
  it("draws partial tenures from stored credits and departures", () => {
    const bars = leadershipBars(
      [
        { personName: "Ray Muzyka", title: "Co-founder", start: "1995-01-01", end: "2012-01-01", gameRelease: null },
        { personName: "Greg Zeschuk", title: "Co-founder", start: "1995-01-01", end: "2012-01-01", gameRelease: null },
        { personName: "Casey Hudson", title: "Director", start: null, end: null, gameRelease: "2003-07-01" },
        { personName: "Casey Hudson", title: "Director", start: null, end: null, gameRelease: "2007-11-01" },
        { personName: "Casey Hudson", title: "Director", start: null, end: null, gameRelease: "2012-03-01" },
        { personName: "Mike Laidlaw", title: "Creative director", start: null, end: "2017-01-01", gameRelease: null },
        { personName: "Mike Laidlaw", title: "Creative director", start: null, end: null, gameRelease: "2011-03-01" },
        { personName: "David Gaider", title: "Franchise lead", start: null, end: "2016-01-01", gameRelease: "2014-11-01" },
      ],
      [
        { type: "departure", date: "2014-01-01", headline: "Casey Hudson leaves" },
        { type: "departure", date: "2016-01-01", headline: "David Gaider leaves" },
        { type: "departure", date: "2017-01-01", headline: "Mike Laidlaw leaves" },
        { type: "departure", date: "2020-01-01", headline: "Casey Hudson and Mark Darrah leave" },
      ],
      PEOPLE,
    );

    const hudson = bars.find((bar) => bar.name === "Casey Hudson");
    const laidlaw = bars.find((bar) => bar.name === "Mike Laidlaw");
    const gaider = bars.find((bar) => bar.name === "David Gaider");
    const darrah = bars.find((bar) => bar.name === "Mark Darrah");
    const founder = bars.find((bar) => bar.name === "Ray Muzyka");
    assert.ok(hudson && laidlaw && gaider && darrah && founder);
    assert.deepEqual(hudson.segments, [
      { from: "2003-07-01", to: "2014-01-01", partial: true },
      { from: "2020-01-01", to: "2020-01-01", partial: true },
    ]);
    assert.equal(hudson.segments.some((segment) => segment.from < "2014-01-01" && segment.to === "2020-01-01"), false);
    assert.deepEqual(laidlaw.segments, [{ from: "2011-03-01", to: "2017-01-01", partial: true }]);
    assert.deepEqual(gaider.segments, [{ from: "2014-11-01", to: "2016-01-01", partial: true }]);
    assert.deepEqual(darrah.segments, [{ from: "2020-01-01", to: "2020-01-01", partial: true }]);
    assert.equal(darrah.title, "");
    assert.deepEqual(founder.segments, [{ from: "1995-01-01", to: "2012-01-01", partial: false }]);
  });

  it("does not draw a person who has no stored date", () => {
    const bars = leadershipBars(
      [{ personName: "Casey Hudson", title: "Director", start: null, end: null, gameRelease: null }],
      [],
      PEOPLE,
    );
    assert.equal(bars.length, 0);
  });
});
