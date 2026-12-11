/**
 * Ask Claude for a list of rows and get structured JSON back, using a forced tool call (no text parsing, no
 * prefill, which newer models reject). Returns null when ANTHROPIC_API_KEY isn't set.
 */
export async function askForRows<T>(input: {
  prompt: string;
  /** JSON Schema for one row. */
  row: Record<string, unknown>;
  maxTokens?: number;
}): Promise<T[] | null> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    signal: AbortSignal.timeout(90_000),
    body: JSON.stringify({
      model: process.env.ANTHROPIC_EXTRACTION_MODEL ?? "claude-haiku-5-5",
      max_tokens: input.maxTokens ?? 3000,
      tools: [
        {
          name: "submit_rows",
          description: "Submit the answer, one row per numbered item.",
          input_schema: {
            type: "object",
            properties: { rows: { type: "array", items: input.row } },
            required: ["rows"],
          },
        },
      ],
      tool_choice: { type: "tool", name: "submit_rows" },
      messages: [{ role: "user", content: input.prompt }],
    }),
  });
  if (!response.ok)
    throw new Error(
      `Claude ${response.status}: ${(await response.text()).slice(0, 200)}`,
    );
  const body = (await response.json()) as {
    content?: { type: string; input?: { rows?: T[] } }[];
    stop_reason?: string;
  };
  const rows = body.content?.find((part) => part.type === "tool_use")?.input
    ?.rows;
  if (!Array.isArray(rows))
    throw new Error(
      `Claude returned no rows${body.stop_reason === "max_tokens" ? " (ran out of room)" : ""}`,
    );
  return rows;
}
