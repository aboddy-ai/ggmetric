import type { SourceView } from "@/lib/queries";

export function SourceLine({ source }: { source: SourceView }) {
  const label = source.outlet ?? "Source";
  return (
    <li className="flex flex-col gap-0.5 border-b border-border py-2 last:border-0">
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-[10px] tracking-wide text-muted-foreground uppercase">{source.kind}</span>
      </div>
      {source.title ? <span className="text-sm text-muted-foreground">{source.title}</span> : null}
      {source.url ? (
        <a href={source.url} target="_blank" rel="noopener" className="text-sm text-[#5ee08a] hover:underline">
          {source.url}
        </a>
      ) : (
        <span className="font-mono text-[11px] text-muted-foreground">No URL in the case file</span>
      )}
    </li>
  );
}

const SIGNAL_LABELS: Record<string, string> = {
  veteran_exodus: "Veteran Exodus",
  dev_turmoil: "Dev Turmoil",
  publisher_interference: "Publisher Interference",
  franchise_drift: "Franchise Drift",
  messaging_over_story: "Messaging Over Story",
  audience_stance: "Audience Stance",
  team_genre_fit: "Team-Genre Fit",
  public_sentiment: "Public Sentiment",
};

export function SourceGroups({
  groups,
}: {
  groups: { label: string; sources: SourceView[] }[];
}) {
  const filled = groups.filter((group) => group.sources.length > 0);
  if (filled.length === 0) {
    return <p className="text-muted-foreground">No sources are linked on this page yet.</p>;
  }
  return (
    <div className="flex flex-col gap-4">
      {filled.map((group) => (
        <section key={group.label} className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
          <h2 className="font-display text-base font-bold">{SIGNAL_LABELS[group.label] ?? group.label}</h2>
          <ul>
            {group.sources.map((source) => (
              <SourceLine key={`${group.label}-${source.id}`} source={source} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
