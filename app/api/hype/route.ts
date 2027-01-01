import { cookies } from "next/headers";
import { castVote, ensureCrowd, myPick, tally, VOTER_COOKIE } from "@/lib/crowd";
import {
  cleanInitials,
  HYPE_ANSWERS,
  type HypeKind,
  hypeStage,
  nextHype,
  openKinds,
  parseHypeSlug,
  type HypeTally,
} from "@/lib/hype-check";
import { castHype, hypeBoard, hypeCandidates, hypeGame, myHypeAnswer, myHypeAnswered, setHypeInitials, tallyHype } from "@/lib/hype-queries";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const today = () => new Date().toISOString().slice(0, 10);
const VOTER_SHAPE = /^[0-9a-f-]{36}$/;

async function voterId(): Promise<string | null> {
  const value = (await cookies()).get(VOTER_COOKIE)?.value ?? null;
  return value && VOTER_SHAPE.test(value) ? value : null;
}

/** Same salted network hash as Your Call, so the per-network cap means the same thing on both. */
async function networkHash(request: Request): Promise<string> {
  const ip =
    request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const salt = process.env.VOTE_SALT ?? "ggmetric-your-call";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:${ip}`));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

async function state(kind: HypeKind, gameId: string, voter: string | null, open: boolean) {
  if (kind === "good") {
    await ensureCrowd();
    const [t, mine] = await Promise.all([tally(gameId), myPick(gameId, voter)]);
    const result: HypeTally = { counts: t.counts, total: t.total };
    return { open, ...result, mine };
  }
  const [t, mine] = await Promise.all([tallyHype(kind, gameId), myHypeAnswer(kind, gameId, voter)]);
  return { open, ...t, mine };
}

async function load(slug: string) {
  const parsed = parseHypeSlug(slug);
  if (!parsed) return null;
  const game = await hypeGame(parsed.gameSlug);
  if (!game) return null;
  const stage = hypeStage({ releaseDate: game.release_date, graded: game.outcome != null }, today());
  return { ...parsed, game, open: openKinds(stage).includes(parsed.kind) };
}

/** GET ?q=<question slug>: the tally and your answer. GET ?next=<question slug>&seen=a,b: the next card's slug. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  if (url.searchParams.get("board")) return json(await hypeBoard(await voterId()));
  if (url.searchParams.get("mine")) {
    const voter = await voterId();
    const [answered, board] = await Promise.all([myHypeAnswered(voter), hypeBoard(voter)]);
    return json({ answered, board });
  }
  const next = url.searchParams.get("next");
  if (next) {
    const from = parseHypeSlug(next);
    if (!from) return json({ error: "unknown question" }, 404);
    const seen = new Set((url.searchParams.get("seen") ?? "").split(",").filter(Boolean).slice(-60));
    const slug = nextHype(from, await hypeCandidates(today()), seen, Math.random());
    return json({ slug });
  }
  const found = await load(url.searchParams.get("q") ?? "");
  if (!found) return json({ error: "unknown question" }, 404);
  const voter = await voterId();
  const [current, answered] = await Promise.all([state(found.kind, found.game.id, voter, found.open), myHypeAnswered(voter)]);
  return json({ ...current, answered });
}

/** POST { q, answer }: answer or change your answer while the question is open. */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? new URL(request.url).host;
  if (origin && new URL(origin).host !== host) return json({ error: "cross-site answer" }, 403);
  const body = (await request.json().catch(() => ({}))) as { q?: string; answer?: string; initials?: string };
  if (body.initials !== undefined) {
    const initials = cleanInitials(body.initials);
    if (!initials) return json({ error: "Three letters or numbers." }, 400);
    const voter = await voterId();
    if (!voter) return json({ error: "Answer a question first." }, 400);
    await setHypeInitials(voter, initials);
    return json(await hypeBoard(voter));
  }
  const found = await load(body.q ?? "");
  if (!found) return json({ error: "unknown question" }, 404);
  if (!found.open) return json({ error: "This one's closed." }, 409);
  const answer = HYPE_ANSWERS[found.kind].find((a) => a.key === body.answer);
  if (!answer) return json({ error: "Pick one of the answers." }, 400);

  const jar = await cookies();
  let voter = await voterId();
  if (!voter) {
    voter = crypto.randomUUID();
    jar.set(VOTER_COOKIE, voter, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 730 });
  }
  const net = await networkHash(request);
  const result =
    found.kind === "good"
      ? (await ensureCrowd(), await castVote({ gameId: found.game.id, voter, net, pick: answer.band! }))
      : await castHype({ kind: found.kind, gameId: found.game.id, voter, net, answer: answer.key });
  if (!result.ok) return json({ error: result.reason }, 429);
  return json(await state(found.kind, found.game.id, voter, true));
}
