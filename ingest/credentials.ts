/** Keys the spec names. The RSS sweep does not read them. */
export const OPTIONAL_CREDENTIALS: { env: string; service: string }[] = [
  { env: "ANTHROPIC_API_KEY", service: "Claude extraction and judgment proposals" },
  { env: "IGDB_CLIENT_ID", service: "IGDB" },
  { env: "IGDB_CLIENT_SECRET", service: "IGDB" },
  { env: "STEAM_WEB_API_KEY", service: "Steam Web API" },
  { env: "YOUTUBE_API_KEY", service: "YouTube Data API" },
  { env: "TWITCH_CLIENT_ID", service: "Twitch" },
  { env: "TWITCH_CLIENT_SECRET", service: "Twitch" },
  { env: "BLUESKY_IDENTIFIER", service: "Bluesky" },
  { env: "BLUESKY_APP_PASSWORD", service: "Bluesky" },
  { env: "OPENCRITIC_API_KEY", service: "OpenCritic" },
  { env: "SUPABASE_URL", service: "Supabase" },
  { env: "SUPABASE_SERVICE_ROLE_KEY", service: "Supabase" },
];

export function missingCredentials(env: NodeJS.ProcessEnv = process.env): string[] {
  return OPTIONAL_CREDENTIALS.filter((item) => !env[item.env]).map((item) => item.env);
}

/** Sources that need a key. RSS does not. Missing keys are skipped, not invented. */
export function skippedSources(env: NodeJS.ProcessEnv = process.env): string[] {
  return OPTIONAL_CREDENTIALS.filter((item) => !env[item.env]).map(
    (item) => `${item.service} skipped: ${item.env} is unset`,
  );
}

export type JudgmentProposal = {
  franchise_drift?: number;
  messaging_over_story?: number;
  audience_stance?: number;
};

/**
 * Optional. Returns null when ANTHROPIC_API_KEY is unset or the call fails.
 * Sends the one-line claim only, never an article body.
 */
export async function proposeJudgment(claim: string): Promise<JudgmentProposal | null> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      signal: AbortSignal.timeout(20_000),
      body: JSON.stringify({
        model: process.env.ANTHROPIC_EXTRACTION_MODEL ?? "claude-haiku-5-5",
        max_tokens: 200,
        messages: [
          {
            role: "user",
            content:
              "Return JSON only with keys franchise_drift, messaging_over_story, and audience_stance. " +
              "Each value is a proposed 0-10 score or null if this claim does not speak to that signal. " +
              "Do not invent facts. Claim: " +
              claim,
          },
        ],
      }),
    });
    if (!response.ok) return null;
    const body = (await response.json()) as { content?: { text?: string }[] };
    const text = body.content?.map((part) => part.text ?? "").join("") ?? "";
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;
    const parsed = JSON.parse(match[0]) as JudgmentProposal;
    const proposal: JudgmentProposal = {};
    for (const signal of ["franchise_drift", "messaging_over_story", "audience_stance"] as const) {
      const value = parsed[signal];
      if (typeof value === "number" && value >= 0 && value <= 10) proposal[signal] = value;
    }
    return proposal;
  } catch {
    return null;
  }
}
