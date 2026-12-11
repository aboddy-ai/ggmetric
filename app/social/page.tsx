import type { Metadata } from "next";
import { query } from "@/lib/db";
import { ENSURE_SOCIAL } from "@/ingest/social";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Social queue",
  robots: { index: false, follow: false },
};

type Draft = {
  id: string;
  post_url: string;
  author: string | null;
  post_text: string | null;
  reply_text: string;
  link: string | null;
};

/** Aaron's private approval page for chime-ins (needs ?token=SOCIAL_TOKEN). Approved replies go out on the next run. */
export default async function SocialPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  if (!process.env.SOCIAL_TOKEN || token !== process.env.SOCIAL_TOKEN) {
    return <main className="mx-auto max-w-2xl p-6">Not found.</main>;
  }
  for (const sql of ENSURE_SOCIAL) await query(sql);
  const drafts = await query<Draft>(
    `SELECT id::text, post_url, author, post_text, reply_text, link FROM social_chimeins WHERE status = 'draft' ORDER BY created_at DESC LIMIT 30`,
  );
  const posted = await query<{
    text: string;
    post_url: string | null;
    posted_at: string;
  }>(
    `SELECT text, post_url, posted_at::text FROM social_posts WHERE status = 'posted' ORDER BY posted_at DESC LIMIT 10`,
  );
  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">Chime-Ins Waiting On You</h1>
      {drafts.length === 0 && (
        <p className="opacity-70">
          Nothing waiting. New drafts show up after each run.
        </p>
      )}
      {drafts.map((d) => (
        <form
          key={d.id}
          method="post"
          action="/api/social/queue"
          className="space-y-2 rounded-xl border border-white/10 p-4"
        >
          <input type="hidden" name="token" value={token} />
          <input type="hidden" name="id" value={d.id} />
          <a
            href={d.post_url}
            target="_blank"
            rel="noreferrer"
            className="block text-sm opacity-70 underline"
          >
            {d.author ?? "Post"}: {(d.post_text ?? "").slice(0, 280)}
          </a>
          <textarea
            name="reply_text"
            defaultValue={d.reply_text}
            maxLength={280}
            rows={3}
            className="w-full rounded-lg bg-black/30 p-2"
          />
          {d.link && <p className="text-xs opacity-60">Link: {d.link}</p>}
          <div className="flex gap-2">
            <button
              name="action"
              value="approve"
              className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold"
            >
              Post It
            </button>
            <button
              name="action"
              value="reject"
              className="rounded-lg bg-white/10 px-3 py-1.5"
            >
              Skip
            </button>
          </div>
        </form>
      ))}
      <h2 className="pt-4 text-lg font-semibold">Recently Posted</h2>
      <ul className="space-y-2 text-sm">
        {posted.map((p) => (
          <li key={p.posted_at}>
            {p.post_url ? (
              <a href={p.post_url} className="underline">
                {p.text}
              </a>
            ) : (
              p.text
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
