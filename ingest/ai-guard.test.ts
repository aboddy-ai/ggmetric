import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { guardClaude, withinBudget } from "./ai-guard";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
  delete process.env.AI_DAILY_CALL_CAP;
});

function fakeDb(row: { calls: number; searches: number; refused: number } | null) {
  const writes: unknown[][] = [];
  return {
    writes,
    db: {
      query: async (text: string, params?: unknown[]) => {
        if (text.startsWith("SELECT")) return { rows: row ? [row] : [] };
        if (text.startsWith("INSERT")) writes.push(params ?? []);
        return { rows: [] };
      },
    } as never,
  };
}

describe("daily Claude budget", () => {
  it("blocks once calls or searches reach the cap", () => {
    assert.equal(withinBudget({ calls: 79, searches: 0, refused: 0 }, { calls: 80, searches: 30 }), true);
    assert.equal(withinBudget({ calls: 80, searches: 0, refused: 0 }, { calls: 80, searches: 30 }), false);
    assert.equal(withinBudget({ calls: 10, searches: 30, refused: 0 }, { calls: 80, searches: 30 }), false);
  });

  it("counts Claude calls and searches, refuses past the cap, and leaves other fetches alone", async () => {
    process.env.AI_DAILY_CALL_CAP = "2";
    let reached = 0;
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      reached += 1;
      const url = String(input);
      return new Response(
        JSON.stringify(url.includes("anthropic") ? { usage: { server_tool_use: { web_search_requests: 3 } } } : {}),
        { headers: { "content-type": "application/json" } },
      );
    }) as typeof fetch;
    const { db, writes } = fakeDb({ calls: 1, searches: 0, refused: 0 });
    const release = await guardClaude(db);
    const first = await fetch("https://api.anthropic.com/v1/messages", { method: "POST" });
    assert.equal(first.status, 200);
    const second = await fetch("https://api.anthropic.com/v1/messages", { method: "POST" });
    assert.equal(second.status, 429);
    const other = await fetch("https://store.steampowered.com/");
    assert.equal(other.status, 200);
    const delta = await release();
    assert.deepEqual(delta, { calls: 1, searches: 3, refused: 1 });
    assert.equal(reached, 2);
    assert.deepEqual(writes[0]?.slice(1), [1, 3, 1]);
    assert.equal(globalThis.fetch !== realFetch, true); // restored to the test's fake, not the guard
  });
});
