import { cookies } from "next/headers";
import {
  BANDS,
  castVote,
  ensureCrowd,
  myPick,
  tally,
  VOTER_COOKIE,
  voterRecord,
  voteGame,
  votingOpen,
} from "@/lib/crowd";
import type { Band } from "@/lib/scoring";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const today = () => new Date().toISOString().slice(0, 10);
const VOTER_SHAPE = /^[0-9a-f-]{36}$/;

async function voterId(): Promise<string | null> {
  const value = (await cookies()).get(VOTER_COOKIE)?.value ?? null;
  return value && VOTER_SHAPE.test(value) ? value : null;
}

async function networkHash(request: Request): Promise<string> {
  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  const salt = process.env.VOTE_SALT ?? "ggmetric-your-call";
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`${salt}:${ip}`),
  );
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 32);
}

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "cache-control": "no-store" } });

/** GET ?game=slug: the tally and your pick. GET ?me=1: your record. */
export async function GET(request: Request) {
  await ensureCrowd();
  const url = new URL(request.url);
  const voter = await voterId();
  if (url.searchParams.get("me")) {
    return json(
      voter ? await voterRecord(voter) : { graded: 0, right: 0, picks: [] },
    );
  }
  const game = await voteGame(url.searchParams.get("game") ?? "");
  if (!game) return json({ error: "unknown game" }, 404);
  const [counts, mine] = await Promise.all([
    tally(game.id),
    myPick(game.id, voter),
  ]);
  return json({
    open: votingOpen(game, today()),
    ...counts,
    mine,
    ourCall: game.call_band,
    outcome: game.outcome,
  });
}

/** POST { game, pick }: cast or change your pick while voting is open. */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host =
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    new URL(request.url).host;
  if (origin && new URL(origin).host !== host)
    return json({ error: "cross-site vote" }, 403);
  await ensureCrowd();
  const body = (await request.json().catch(() => ({}))) as {
    game?: string;
    pick?: string;
  };
  const pick = BANDS.find((band) => band === body.pick) as Band | undefined;
  if (!pick || !body.game)
    return json({ error: "Pick Hit, Solid, Mixed or Flop." }, 400);
  const game = await voteGame(body.game);
  if (!game) return json({ error: "unknown game" }, 404);
  if (!votingOpen(game, today()))
    return json({ error: "Voting closed when the final grade posted." }, 409);

  const jar = await cookies();
  let voter = await voterId();
  if (!voter) {
    voter = crypto.randomUUID();
    jar.set(VOTER_COOKIE, voter, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 730,
    });
  }
  const result = await castVote({
    gameId: game.id,
    voter,
    net: await networkHash(request),
    pick,
  });
  if (!result.ok) return json({ error: result.reason }, 429);
  const counts = await tally(game.id);
  return json({
    open: true,
    ...counts,
    mine: pick,
    ourCall: game.call_band,
    outcome: game.outcome,
  });
}
