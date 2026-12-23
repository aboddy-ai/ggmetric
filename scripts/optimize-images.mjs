// Makes resized WebP copies of game covers and studio logos, and cleans SVG logos with SVGO.
// Originals stay where they are. Outputs go to public/<folder>/opt/, and lib/optimized-art.json lists what
// exists so the image loader can point next/image at the smaller files (with the original as fallback).
// Runs in GitHub Actions (.github/workflows/optimize-images.yml); sharp can't run inside the Cloudflare Worker.
import { readdir, readFile, writeFile, mkdir, stat, rm } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { optimize } from "svgo";

const ROOT = process.cwd();
const FOLDERS = ["covers", "logos"];
// Widths next/image asks for on this site (next.config.ts deviceSizes + imageSizes).
const WIDTHS = [64, 128, 256, 384, 640, 828, 1200, 1920];
const RASTER = /\.(jpe?g|png|webp)$/i;

const manifest = {};
let before = 0;
let after = 0;

for (const folder of FOLDERS) {
  const dir = path.join(ROOT, "public", folder);
  const outDir = path.join(dir, "opt");
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });
  for (const name of (await readdir(dir)).sort()) {
    const file = path.join(dir, name);
    if (!(await stat(file)).isFile()) continue;
    const key = `/${folder}/${name}`;
    const base = name.replace(/\.[^.]+$/, "");
    if (/\.svg$/i.test(name)) {
      const source = await readFile(file, "utf8");
      const { data } = optimize(source, { multipass: true, path: file });
      before += Buffer.byteLength(source);
      if (Buffer.byteLength(data) < Buffer.byteLength(source)) {
        await writeFile(path.join(outDir, name), data);
        after += Buffer.byteLength(data);
        manifest[key] = { svg: `/${folder}/opt/${name}` };
      } else {
        after += Buffer.byteLength(source);
      }
      continue;
    }
    if (!RASTER.test(name)) continue;
    const input = await readFile(file);
    before += input.length;
    const { width: original = 0 } = await sharp(input).metadata();
    const widths = WIDTHS.filter((w) => w < original);
    if (!widths.includes(original) && original > 0 && original <= 1920) widths.push(original);
    const made = [];
    let largest = 0;
    for (const width of widths) {
      const out = await sharp(input).resize({ width, withoutEnlargement: true }).webp({ quality: 78, effort: 5 }).toBuffer();
      await writeFile(path.join(outDir, `${base}-${width}.webp`), out);
      made.push(width);
      largest = out.length;
    }
    // Counted as the biggest copy a browser would load in place of the original.
    after += made.length ? largest : input.length;
    if (made.length) manifest[key] = { base: `/${folder}/opt/${base}`, widths: made };
  }
}

await writeFile(path.join(ROOT, "lib", "optimized-art.json"), `${JSON.stringify(manifest, null, 2)}\n`);
const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
console.log(`Originals: ${kb(before)}. Largest optimized copies: ${kb(after)} (${Math.round((1 - after / before) * 100)}% smaller).`);
