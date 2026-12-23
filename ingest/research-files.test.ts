import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { checkResearchFile, linkCounts, researchUrls, type ResearchFile } from "./research-files";
import { RESEARCH_FILES } from "../content/research";

const studio = {
  kind: "studio",
  slug: "bioware",
  mode: "refresh",
  researched: "2026-12-24",
  by: "cursor",
  data: {
    summary: "A studio.",
    events: [
      {
        date: "2023-08-24",
        precision: "day",
        type: "layoffs",
        headline: "BioWare Cuts About 50 Jobs",
        url: "https://www.ign.com/articles/bioware-layoffs",
        outlet: "IGN",
      },
    ],
    people: [{ name: "Gary McKay", title: "General Manager", start: "2020-01-01", end: null, url: "https://example.com/a" }],
    owner: { name: "Electronic Arts", since: "2007-10-11", url: "https://example.com/b" },
  },
};

describe("research desk files", () => {
  it("accepts a well-formed studio file", () => {
    assert.deepEqual(checkResearchFile("studios/bioware-2026-12-24.json", studio), []);
  });

  it("rejects a fact without a source, a bad type and a name mismatch", () => {
    const bad = structuredClone(studio) as typeof studio;
    delete (bad.data.events[0] as { url?: string }).url;
    bad.data.events[0].type = "rumor";
    const problems = checkResearchFile("studios/bioware-2026-12-25.json", bad);
    assert.ok(problems.some((p) => p.includes("no source url")));
    assert.ok(problems.some((p) => p.includes("isn't allowed")));
    assert.ok(problems.some((p) => p.includes("doesn't match the file name")));
  });

  it("needs a source for a person's bio and roles", () => {
    const person = {
      kind: "person",
      slug: "gary-mckay",
      researched: "2026-12-24",
      by: "cursor",
      data: { bio: "Gary McKay is the general manager of BioWare, the studio behind Mass Effect and Dragon Age.", roles: [{ title: "General Manager", company: "BioWare" }] },
    };
    const problems = checkResearchFile("people/gary-mckay-2026-12-24.json", person);
    assert.ok(problems.some((p) => p.includes("bio has no bio_url")));
    assert.ok(problems.some((p) => p.includes("roles[0] has no source url")));
  });

  it("collects every source link and counts bot-blocked pages as live", () => {
    assert.equal(researchUrls(studio as ResearchFile).length, 3);
    assert.equal(linkCounts(200), true);
    assert.equal(linkCounts(403), true);
    assert.equal(linkCounts(404), false);
    assert.equal(linkCounts(null), false);
  });

  it("only has checked files in the generated index", () => {
    for (const { path, file } of RESEARCH_FILES) assert.deepEqual(checkResearchFile(path, file), []);
  });
});
