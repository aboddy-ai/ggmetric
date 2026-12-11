import { query } from "@/lib/db";
import { ENSURE_SOCIAL, POSTS_PER_RUN } from "@/ingest/social";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Social queue for the scheduled Claude in Chrome run on Aaron's computer (it posts from his X account).
 * Needs the SOCIAL_TOKEN secret as an x-social-token header, ?token=, or a token form field (approval page).
 * GET: the next posts, approved chime-ins, and threads already handled (one reply per thread).
 * POST (JSON, from the run): posted | skipped {id}, replied {thread_url}, chimein_draft {post_url, reply_text, ...},
 *   chimein_posted | chimein_skipped {id}.
 * POST (form, from /social): approve | reject {id, reply_text?}.
 */
function authorized(request: Request, form?: FormData): boolean {
  const secret = process.env.SOCIAL_TOKEN;
  if (!secret) return false;
  const url = new URL(request.url);
  return (
    (request.headers.get("x-social-token") ??
      url.searchParams.get("token") ??
      form?.get("token")) === secret
  );
}

async function ensure() {
  for (const sql of ENSURE_SOCIAL) await query(sql);
}

export async function GET(request: Request) {
  if (!authorized(request))
    return Response.json({ error: "unauthorized" }, { status: 401 });
  await ensure();
  const posts = await query<{
    id: string;
    kind: string;
    text: string;
    link: string | null;
    created_at: string;
  }>(
    `SELECT id::text, kind, text, link, created_at::text FROM social_posts
     WHERE status = 'pending' ORDER BY priority, created_at LIMIT $1`,
    [POSTS_PER_RUN],
  );
  const chimeins = await query<{
    id: string;
    post_url: string;
    reply_text: string;
    link: string | null;
  }>(
    `SELECT id::text, post_url, reply_text, link FROM social_chimeins WHERE status = 'approved' ORDER BY created_at LIMIT 3`,
  );
  const handled = await query<{ url: string }>(
    `SELECT thread_url AS url FROM social_replies WHERE replied_at > now() - interval '30 days'
     UNION SELECT post_url FROM social_chimeins WHERE created_at > now() - interval '30 days'`,
  );
  const today = await query<{ posts: number; replies: number }>(
    `SELECT (SELECT count(*)::int FROM social_posts WHERE status = 'posted' AND posted_at > now() - interval '24 hours') AS posts,
            ((SELECT count(*)::int FROM social_replies WHERE replied_at > now() - interval '24 hours')
             + (SELECT count(*)::int FROM social_chimeins WHERE status = 'posted' AND posted_at > now() - interval '24 hours')) AS replies`,
  );
  return Response.json(
    {
      posts,
      approvedChimeins: chimeins,
      handledThreads: handled.map((r) => r.url),
      last24h: today[0],
    },
    { headers: { "cache-control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const form = (request.headers.get("content-type") ?? "").includes("form")
    ? await request.formData()
    : undefined;
  if (!authorized(request, form))
    return Response.json({ error: "unauthorized" }, { status: 401 });
  await ensure();
  const body: Record<string, string | undefined> = form
    ? Object.fromEntries([...form.entries()].map(([k, v]) => [k, String(v)]))
    : ((await request.json().catch(() => ({}))) as Record<
        string,
        string | undefined
      >);
  const cut = (value: string | undefined, n: number) =>
    value ? value.slice(0, n) : null;

  if (
    form &&
    (body.action === "approve" || body.action === "reject") &&
    body.id
  ) {
    await query(
      `UPDATE social_chimeins SET status = $2, reply_text = COALESCE(NULLIF($3, ''), reply_text)
       WHERE id::text = $1 AND status = 'draft'`,
      [
        body.id,
        body.action === "approve" ? "approved" : "skipped",
        cut(body.reply_text, 280) ?? "",
      ],
    );
    return Response.redirect(
      new URL(
        `/social?token=${encodeURIComponent(body.token ?? "")}`,
        request.url,
      ),
      303,
    );
  }
  if ((body.action === "posted" || body.action === "skipped") && body.id) {
    await query(
      `UPDATE social_posts SET status = $2, post_url = COALESCE($3, post_url), note = $4,
         posted_at = CASE WHEN $2 = 'posted' THEN now() ELSE posted_at END
       WHERE id::text = $1 AND status = 'pending'`,
      [body.id, body.action, cut(body.post_url, 500), cut(body.note, 500)],
    );
    return Response.json({ ok: true });
  }
  if (body.action === "replied" && body.thread_url) {
    await query(
      `INSERT INTO social_replies (thread_url, reply_url, text) VALUES ($1, $2, $3) ON CONFLICT (thread_url) DO NOTHING`,
      [
        cut(body.thread_url, 500),
        cut(body.reply_url, 500),
        cut(body.text, 500),
      ],
    );
    return Response.json({ ok: true });
  }
  if (body.action === "chimein_draft" && body.post_url && body.reply_text) {
    await query(
      `INSERT INTO social_chimeins (post_url, author, post_text, reply_text, link) VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (post_url) DO NOTHING`,
      [
        cut(body.post_url, 500),
        cut(body.author, 100),
        cut(body.post_text, 1000),
        cut(body.reply_text, 280),
        cut(body.link, 500),
      ],
    );
    return Response.json({ ok: true });
  }
  if (
    (body.action === "chimein_posted" || body.action === "chimein_skipped") &&
    body.id
  ) {
    await query(
      `UPDATE social_chimeins SET status = $2, reply_url = $3, posted_at = CASE WHEN $2 = 'posted' THEN now() ELSE posted_at END
       WHERE id::text = $1 AND status = 'approved'`,
      [
        body.id,
        body.action === "chimein_posted" ? "posted" : "skipped",
        cut(body.reply_url, 500),
      ],
    );
    return Response.json({ ok: true });
  }
  return Response.json({ error: "unknown action" }, { status: 400 });
}
