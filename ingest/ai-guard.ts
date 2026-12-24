import type pg from "pg";

type Db = Pick<pg.Client, "query">;

/**
 * Daily spending cap for every Claude call the site makes (scoring new games, grading, the editor, X posts,
 * research, date checks). Each ingest run wraps fetch: calls to api.anthropic.com are counted against today's
 * total (UTC) and refused once the cap is reached, so a surge of new games can't run up the bill. A refused call
 * looks like an API error to the caller, which skips that item and tries again on a later run.
 *
 * Caps (Worker env, optional): AI_DAILY_CALL_CAP (default 80 calls) and AI_DAILY_SEARCH_CAP (default 30 web
 * searches). Totals are kept in the ai_daily_usage table.
 */
const ENSURE = `CREATE TABLE IF NOT EXISTS ai_daily_usage (
  day date PRIMARY KEY,
  calls int NOT NULL DEFAULT 0,
  searches int NOT NULL DEFAULT 0,
  refused int NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
)`;

export const DEFAULT_CALL_CAP = 80;
export const DEFAULT_SEARCH_CAP = 30;

function cap(name: string, fallback: number): number {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

export type BudgetState = { calls: number; searches: number; refused: number };

/** True when one more call fits under the caps. Searches only block once the search cap is used up. */
export function withinBudget(used: BudgetState, caps: { calls: number; searches: number }): boolean {
  return used.calls < caps.calls && used.searches < caps.searches;
}

const isClaude = (input: unknown) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : (input as Request)?.url;
  return typeof url === "string" && url.startsWith("https://api.anthropic.com/");
};

/**
 * Start counting Claude calls for this run. Returns a function that stops counting and saves today's totals;
 * call it in a finally block.
 */
export async function guardClaude(db: Db): Promise<() => Promise<BudgetState>> {
  const day = new Date().toISOString().slice(0, 10);
  const caps = { calls: cap("AI_DAILY_CALL_CAP", DEFAULT_CALL_CAP), searches: cap("AI_DAILY_SEARCH_CAP", DEFAULT_SEARCH_CAP) };
  let start: BudgetState = { calls: 0, searches: 0, refused: 0 };
  try {
    await db.query(ENSURE);
    const row = (
      await db.query<{ calls: number; searches: number; refused: number }>(
        "SELECT calls, searches, refused FROM ai_daily_usage WHERE day = $1::date",
        [day],
      )
    ).rows[0];
    if (row) start = { calls: Number(row.calls), searches: Number(row.searches), refused: Number(row.refused) };
  } catch {
    // If the budget table can't be read, still count from zero for this run rather than run unguarded.
  }
  const delta: BudgetState = { calls: 0, searches: 0, refused: 0 };
  const original = globalThis.fetch;
  const guarded: typeof fetch = async (input, init) => {
    if (!isClaude(input)) return original(input, init);
    const used = { calls: start.calls + delta.calls, searches: start.searches + delta.searches, refused: 0 };
    if (!withinBudget(used, caps)) {
      delta.refused += 1;
      return new Response(
        JSON.stringify({
          type: "error",
          error: { type: "budget_exceeded", message: "GGMetric daily Claude budget reached; will retry tomorrow." },
        }),
        { status: 429, headers: { "content-type": "application/json" } },
      );
    }
    delta.calls += 1;
    const response = await original(input, init);
    try {
      const body = (await response.clone().json()) as { usage?: { server_tool_use?: { web_search_requests?: number } } };
      delta.searches += Number(body.usage?.server_tool_use?.web_search_requests ?? 0);
    } catch {
      // Streaming or non-JSON response: the call is counted, searches aren't.
    }
    return response;
  };
  globalThis.fetch = guarded;

  return async () => {
    if (globalThis.fetch === guarded) globalThis.fetch = original;
    if (delta.calls || delta.searches || delta.refused) {
      await db
        .query(
          `INSERT INTO ai_daily_usage (day, calls, searches, refused) VALUES ($1::date, $2, $3, $4)
           ON CONFLICT (day) DO UPDATE SET calls = ai_daily_usage.calls + $2, searches = ai_daily_usage.searches + $3,
             refused = ai_daily_usage.refused + $4, updated_at = now()`,
          [day, delta.calls, delta.searches, delta.refused],
        )
        .catch(() => undefined);
    }
    return delta;
  };
}
