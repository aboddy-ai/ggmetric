import { BAND_HEX, loadShareScore } from "@/lib/share-score";

export const dynamic = "force-dynamic";

function escape(text: string): string {
  return text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);
}

/** Rough text width for 11px Verdana, the usual badge font. */
function width(text: string): number {
  return Math.round(text.length * 6.6) + 14;
}

/** A live score badge for forums, wikis, and stream panels. Always shows the current score. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const score = await loadShareScore(slug).catch(() => null);
  const label = "GGMetric Flop Risk";
  const value = !score
    ? "not found"
    : score.cancelled
      ? "cancelled"
      : score.flopRisk == null
        ? score.outcome && score.outcome in BAND_HEX
          ? `${score.outcome} (no call)`
          : "not scored"
        : score.outcome && score.outcome in BAND_HEX
          ? `${score.outcome} (called ${score.flopRisk})`
          : `${score.flopRisk} ${score.band ?? ""}`.trim();
  const color = score?.cancelled ? "#ff6b6b" : (score?.outcome && BAND_HEX[score.outcome]) || (score?.band && BAND_HEX[score.band]) || "#9ca3af";
  const left = width(label);
  const right = width(value);
  const total = left + right;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${total}" height="20" role="img" aria-label="${escape(`${label}: ${value}`)}">
<title>${escape(`${score?.title ?? slug}: ${label} ${value}`)}</title>
<clipPath id="r"><rect width="${total}" height="20" rx="3"/></clipPath>
<g clip-path="url(#r)"><rect width="${left}" height="20" fill="#111"/><rect x="${left}" width="${right}" height="20" fill="${color}"/></g>
<g font-family="Verdana,DejaVu Sans,sans-serif" font-size="11" text-anchor="middle">
<text x="${left / 2}" y="14" fill="#5ee08a">${escape(label)}</text>
<text x="${left + right / 2}" y="14" fill="#0b0b0b" font-weight="bold">${escape(value)}</text>
</g></svg>`;
  return new Response(svg, {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      "cache-control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
