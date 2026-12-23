import type pg from "pg";
import { normUrl, saveStudioFindings, studioForResearch } from "./deep-research";
import { savePersonFindings } from "./person-research";
import { checkResearchFile, linkCounts, researchUrls, type ResearchFile } from "./research-files";

type Db = Pick<pg.Client, "query">;

/**
 * Files research the Cursor research desk committed (content/research/index.ts). Runs alongside the site's own
 * once-a-day Claude research until Aaron decides Cursor is good enough on its own. Each file is filed once.
 */
const ENSURE = `CREATE TABLE IF NOT EXISTS research_files (
  path text PRIMARY KEY,
  kind text NOT NULL,
  slug text NOT NULL,
  processed_at timestamptz NOT NULL DEFAULT now(),
  result text
)`;

/** At most this many files a run, so a big batch can't stall the hourly job. */
const FILES_PER_RUN = 4;
/** At most this many links checked per file. */
const LINKS_PER_FILE = 60;

export type CursorResearchSummary = { filed: string[]; skipped: string[]; error?: string };

async function linkStatus(url: string): Promise<number | null> {
  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(8_000),
      headers: { "user-agent": "Mozilla/5.0 (compatible; GGMetricBot/1.0; +https://ggmetric.com)" },
    });
    await response.body?.cancel().catch(() => undefined);
    return response.status;
  } catch {
    return null;
  }
}

/** The links in a file that load (or exist but block bots), normalized like the API path's search hits. */
async function liveLinks(file: ResearchFile): Promise<Set<string>> {
  const urls = researchUrls(file).slice(0, LINKS_PER_FILE);
  const live = new Set<string>();
  for (let i = 0; i < urls.length; i += 6) {
    const batch = urls.slice(i, i + 6);
    const statuses = await Promise.all(batch.map(linkStatus));
    batch.forEach((url, j) => {
      if (linkCounts(statuses[j])) live.add(normUrl(url));
    });
  }
  return live;
}

export async function fileCursorResearch(
  db: Db,
  files: { path: string; file: ResearchFile }[],
): Promise<CursorResearchSummary> {
  const summary: CursorResearchSummary = { filed: [], skipped: [] };
  if (!files.length) return summary;
  await db.query(ENSURE);
  const done = new Set(
    (await db.query<{ path: string }>("SELECT path FROM research_files")).rows.map((row) => row.path),
  );
  const todo = files.filter((f) => !done.has(f.path)).slice(0, FILES_PER_RUN);
  for (const { path, file } of todo) {
    const record = (result: string) =>
      db.query(
        "INSERT INTO research_files (path, kind, slug, result) VALUES ($1, $2, $3, $4) ON CONFLICT (path) DO NOTHING",
        [path, file.kind, file.slug, result.slice(0, 500)],
      );
    try {
      // Same checks Cursor ran before committing, in case a bad file got in.
      const problems = checkResearchFile(path, file);
      if (problems.length) {
        await record(`rejected: ${problems.slice(0, 3).join("; ")}`);
        summary.skipped.push(`${path}: ${problems[0]}`);
        continue;
      }
      const live = await liveLinks(file);
      const backed = (url: unknown): url is string => typeof url === "string" && live.has(normUrl(url));
      if (file.kind === "studio") {
        const studio = await studioForResearch(db, file.slug);
        if (!studio) {
          await record("skipped: no studio with that slug");
          summary.skipped.push(`${path}: no studio ${file.slug}`);
          continue;
        }
        // Cursor's founded/location carry their own source links; only keep them when the link checks out.
        const data = {
          ...file.data,
          founded: backed(file.data.founded_url) ? file.data.founded : null,
          location: backed(file.data.location_url) ? file.data.location : null,
        };
        const { added, reviews } = await saveStudioFindings(db, studio, data, backed, file.mode === "refresh");
        await record(`filed: ${added}; ${reviews} score reviews`);
        summary.filed.push(`${file.slug} (${added})`);
      } else {
        const person = (
          await db.query<{ id: string; slug: string; name: string }>("SELECT id, slug, name FROM people WHERE slug = $1", [
            file.slug,
          ])
        ).rows[0];
        if (!person) {
          await record("skipped: no person with that slug");
          summary.skipped.push(`${path}: no person ${file.slug}`);
          continue;
        }
        const added = await savePersonFindings(db, person, file.data, backed);
        await record(`filed: ${added}`);
        summary.filed.push(`${file.slug} (${added})`);
      }
    } catch (error) {
      // Not recorded, so it's retried next run.
      summary.skipped.push(`${path}: ${error instanceof Error ? error.message : "failed"}`);
    }
  }
  return summary;
}
