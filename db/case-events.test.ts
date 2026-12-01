import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { eventFromStatusNote, isStudioStatusNote } from "./case-events";
import { parseCaseJson } from "./parse-case-html";

const STUDIO_NOW =
  "Co-studio heads Mark Grigsby and Jack O'Hara led Modern Warfare 4. Xbox plans about 3,200 more job losses through July 2027.";

describe("case-file status notes", () => {
  it("does not turn a note without a date and a type into an event", () => {
    assert.equal(eventFromStatusNote({ text: STUDIO_NOW }), null);
    assert.equal(eventFromStatusNote({ text: STUDIO_NOW, date: "2027-01-01" }), null);
    assert.equal(eventFromStatusNote({ text: STUDIO_NOW, type: "layoffs" }), null);
  });

  it("keeps a note only when the file gives it both a date and a type", () => {
    assert.deepEqual(
      eventFromStatusNote({ text: "Microsoft cuts 1,900 jobs", date: "2024-01-01", type: "layoffs" }),
      { text: "Microsoft cuts 1,900 jobs", date: "2024-01-01", type: "layoffs" },
    );
  });

  it("drops a status paragraph that was copied into the event list", () => {
    const parsed = parseCaseJson({
      slug: "infinity-ward",
      name: "Infinity Ward",
      studioNow: STUDIO_NOW,
      events: [
        [2024, "Microsoft cuts ~1,900 gaming jobs; Infinity Ward among CoD studios affected (Jan)"],
        [2027, STUDIO_NOW],
      ],
    });
    assert.deepEqual(
      parsed.events.map((event) => event.text),
      ["Microsoft cuts ~1,900 gaming jobs; Infinity Ward among CoD studios affected (Jan)"],
    );
    assert.equal(isStudioStatusNote(STUDIO_NOW, parsed.studioNow), true);
    assert.equal(eventFromStatusNote({ text: parsed.studioNow }), null);
  });
});
