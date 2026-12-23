// Renders X clips from GGMetric data.
//   node render.mjs <data URL or JSON file> <output folder>
// Writes <date>-<kind>-<slug>-<format>.mp4 files and manifest.json (newest first). Clips already listed in the
// output folder's manifest.json are skipped, so the weekly run only renders what's new.
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const [source = "https://ggmetric.com/api/clips", outDir = path.join(here, "out")] = process.argv.slice(2);
const SITE = "https://ggmetric.com";
const FORMATS = ["vertical", "square"];
const KEEP_DAYS = 45;

const data = /^https?:/.test(source)
  ? await (await fetch(source, { headers: { "user-agent": "ggmetric-clips" } })).json()
  : JSON.parse(readFileSync(source, "utf8"));
mkdirSync(outDir, { recursive: true });
const manifestPath = path.join(outDir, "manifest.json");
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : { clips: [] };
const have = new Set(manifest.clips.map((clip) => clip.id));
const today = new Date().toISOString().slice(0, 10);

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const longDate = (iso) => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}, ${iso.slice(0, 4)}`;
const ORDER = ["Hit", "Solid", "Mixed", "Flop"];

// Each job: a stable id (so a clip is never rendered twice), the composition, its props, and a suggested post.
const jobs = [];
for (const g of data.gradeDay ?? []) {
  const off = ORDER.indexOf(g.outcome) - ORDER.indexOf(g.calledBand);
  const take = off === 0 ? "We called it." : off > 0 ? `We missed by ${off}.` : `It beat our call by ${-off}.`;
  jobs.push({
    id: `grade-${g.slug}-${g.gradedAt}`,
    kind: "grade-day",
    slug: g.slug,
    title: g.title,
    composition: "GradeDay",
    props: { title: g.title, studio: g.studio, flopRisk: g.flopRisk, calledBand: g.calledBand, outcome: g.outcome, finalScore: g.finalScore, art: g.art },
    text: `${g.title} hit Grade Day. Our call before launch: ${g.calledBand}, Flop Risk ${g.flopRisk}. Final grade: ${g.outcome}. ${take}`,
    link: `${SITE}/games/${g.slug}`,
  });
}
for (const c of data.newCalls ?? []) {
  jobs.push({
    id: `call-${c.slug}-${c.calledAt}`,
    kind: "new-call",
    slug: c.slug,
    title: c.title,
    composition: "NewCall",
    props: { title: c.title, studio: c.studio, flopRisk: c.flopRisk, band: c.band, releaseLabel: longDate(c.releaseDate), art: c.art },
    text: `Our call on ${c.title}: Flop Risk ${c.flopRisk}, ${c.band}. Out ${longDate(c.releaseDate)}. We get graded 90 days after launch.`,
    link: `${SITE}/games/${c.slug}`,
  });
}
const risers = data.movers?.risers ?? [];
const fallers = data.movers?.fallers ?? [];
if (risers.length + fallers.length >= 2) {
  const week = today;
  const top = [...risers, ...fallers].sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))[0];
  jobs.push({
    id: `movers-${week}`,
    kind: "movers",
    slug: top.slug,
    title: "Biggest Flop Risk moves",
    composition: "Movers",
    props: { weekLabel: `Week of ${longDate(week)}`, risers, fallers },
    text: `This week's biggest Flop Risk moves. ${top.title} ${top.delta > 0 ? "got riskier" : "got safer"} by ${Math.abs(top.delta)} points.`,
    link: `${SITE}/games/${top.slug}`,
  });
}

const todo = jobs.filter((job) => !have.has(job.id));
console.log(`${jobs.length} clip(s) in the data, ${todo.length} new.`);
if (todo.length) {
  const serveUrl = await bundle({ entryPoint: path.join(here, "src", "index.ts") });
  for (const job of todo) {
    const files = {};
    try {
    for (const format of FORMATS) {
      const id = `${job.composition}-${format}`;
      const composition = await selectComposition({ serveUrl, id, inputProps: job.props, browserExecutable: process.env.REMOTION_CHROME || null });
      const file = `${today}-${job.kind}-${job.slug}-${format}.mp4`;
      await renderMedia({
        composition,
        serveUrl,
        codec: "h264",
        crf: 23,
        x264Preset: "veryfast",
        inputProps: job.props,
        outputLocation: path.join(outDir, file),
        browserExecutable: process.env.REMOTION_CHROME || null,
      });
      files[format] = file;
      console.log(`Rendered ${file}`);
    }
    } catch (error) {
      // Usually game art that won't load. A clip without its art isn't posted, so skip it and keep going.
      console.error(`Skipped ${job.id}: ${error instanceof Error ? error.message.split("\n")[0] : error}`);
      continue;
    }
    manifest.clips.unshift({ id: job.id, kind: job.kind, slug: job.slug, title: job.title, date: today, files, text: job.text, link: job.link });
  }
}
// Keep the manifest (and the branch) small: drop entries older than KEEP_DAYS.
const cutoff = new Date(Date.now() - KEEP_DAYS * 86_400_000).toISOString().slice(0, 10);
manifest.clips = manifest.clips.filter((clip) => clip.date >= cutoff);
manifest.updated = new Date().toISOString();
manifest.base = "https://raw.githubusercontent.com/aboddy-ai/ggmetric/clips/";
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
