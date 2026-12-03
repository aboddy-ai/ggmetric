import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CiteControl } from "@/components/cite-control";
import { ScoreRing } from "@/components/score-ring";
import { JsonLd } from "@/components/json-ld";
import { MissingSlug } from "@/components/missing";
import { citationLine } from "@/lib/citation";
import { formatLongUtc, isLaunchDayCall, snapshotKindLabel } from "@/lib/format";
import { crumbGraph, pageMeta, siteOrigin } from "@/lib/search";
import { LEGACY_GAME_SLUGS } from "@/lib/snapshot-link";
import { getSnapshotPermalink } from "@/lib/site-pages";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}): Promise<Metadata> {
  const { slug, id } = await params;
  const canonicalSlug = LEGACY_GAME_SLUGS[slug] ?? slug;
  const snapshot = await getSnapshotPermalink(canonicalSlug, id);
  if (!snapshot) return { title: "Snapshot not found · GGMetric", robots: { index: false, follow: true } };
  const when = formatLongUtc(snapshot.created_at);
  const score = snapshot.flop_risk == null ? "No Flop Risk stored" : `Flop Risk ${snapshot.flop_risk}`;
  const band = snapshot.band ? ` (${snapshot.band})` : "";
  return pageMeta({
    title: `${snapshot.title} snapshot · GGMetric`,
    description: `Stored snapshot from ${when}. ${score}${band}. Opening this page does not change the score.`,
    path: `/games/${snapshot.slug}/snapshots/${snapshot.key}`,
    index: false,
  });
}

export default async function SnapshotPermalinkPage({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}) {
  const { slug, id } = await params;
  const nextSlug = LEGACY_GAME_SLUGS[slug];
  if (nextSlug) redirect(`/games/${nextSlug}/snapshots/${id}`);
  const snapshot = await getSnapshotPermalink(slug, id);
  if (!snapshot) return <MissingSlug kind="snapshot" slug={id} />;
  if (id !== snapshot.key) redirect(`/games/${snapshot.slug}/snapshots/${snapshot.key}`);

  const path = `/games/${snapshot.slug}/snapshots/${snapshot.key}`;
  const when = formatLongUtc(snapshot.created_at);
  const score = snapshot.flop_risk == null ? "No Flop Risk stored" : `Flop Risk ${snapshot.flop_risk}`;
  const band = snapshot.band ? ` (${snapshot.band})` : "";
  const today = new Date().toISOString().slice(0, 10);
  const launchCall = isLaunchDayCall({
    official: snapshot.is_official_prediction,
    snapshotAt: snapshot.created_at,
    releaseDate: snapshot.release_date,
    phase: snapshot.phase,
    today,
  });
  const kindLabel = snapshotKindLabel(snapshot.kind, launchCall);
  const ourCall = snapshot.is_official_prediction && (snapshot.change_note ?? "").startsWith("Our call,");
  const call = ourCall ? ", our call" : launchCall ? ", launch-day call" : "";

  const description = `Stored snapshot from ${when}. ${score}${band}. Opening this page does not change the score.`;
  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-4">
      <JsonLd
        data={crumbGraph(
          siteOrigin(),
          [
            { name: "Scoreboard", path: "/" },
            { name: snapshot.title, path: `/games/${snapshot.slug}` },
            { name: "Snapshot", path },
          ],
          {
            "@type": "WebPage",
            name: `${snapshot.title} snapshot`,
            description,
            url: `${siteOrigin()}${path}`,
            ...(snapshot.flop_risk == null
              ? {}
              : {
                  additionalProperty: {
                    "@type": "PropertyValue",
                    name: "GGMetric Flop Risk",
                    value: snapshot.flop_risk,
                    description: "Stored snapshot. Not a review rating.",
                  },
                }),
          },
        )}
      />
      <p className="text-xs text-muted-foreground">
        <Link href={`/games/${snapshot.slug}`} className="hover:text-[#5ee08a]">
          {snapshot.title}
        </Link>
        {" / "}
        Snapshot
      </p>
      <h1 className="text-4xl font-extrabold tracking-tight">{snapshot.title}</h1>
      <p className="text-base leading-7 text-white/85">
        This page shows the stored snapshot from {when}. Opening it does not change the score.
      </p>
      {snapshot.flop_risk == null ? (
        <p className="text-lg text-white/80">{score}</p>
      ) : (
        <div className="flex items-center gap-4">
          <ScoreRing value={snapshot.flop_risk} caption="FLOP RISK" band={snapshot.band} />
          {snapshot.band ? <p className="text-lg font-extrabold">{snapshot.band}</p> : null}
        </div>
      )}
      <p className="text-sm text-muted-foreground">
        {when}
        {" · "}
        {kindLabel}
        {ourCall ? " · Our call" : launchCall ? " · Launch-day call" : ""}
      </p>
      {snapshot.change_note ? <p className="text-sm leading-6 text-white/75">{snapshot.change_note}</p> : null}
      <CiteControl
        path={path}
        citation={citationLine({
          subject: snapshot.title,
          detail: `${score}${band}${call}, ${kindLabel} snapshot, ${when}`,
        })}
      />
    </article>
  );
}
