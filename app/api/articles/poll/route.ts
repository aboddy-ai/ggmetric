import { castVote } from "@/lib/article-polls";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** One vote on an article poll. The browser remembers the vote so a reader can't stack votes casually. */
export async function POST(request: Request) {
  let body: { poll?: unknown; option?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "bad request" }, { status: 400 });
  }
  if (typeof body.poll !== "string" || typeof body.option !== "number") {
    return Response.json({ error: "bad request" }, { status: 400 });
  }
  try {
    const counts = await castVote(body.poll, body.option);
    if (!counts) return Response.json({ error: "unknown poll" }, { status: 404 });
    return Response.json({ counts }, { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json({ error: "could not save vote" }, { status: 503 });
  }
}
