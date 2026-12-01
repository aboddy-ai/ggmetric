import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Next's dev flight encoder calls String.fromCodePoint(...chunk). A home-page
// payload bigger than the engine argument limit throws Maximum call stack size
// exceeded while piping `/`. Encode in slices instead.
const needle = "btoa(String.fromCodePoint(...chunk))";
const replacement =
  "btoa(function(b){var s='',i=0,n=8192,c;for(;i<b.length;i+=n){c=b.subarray?b.subarray(i,i+n):b.slice(i,i+n);s+=String.fromCodePoint.apply(String,c)}return s}(chunk))";

const files = [
  "app-page-turbo.runtime.dev.js",
  "app-page.runtime.dev.js",
  "app-page-turbo-experimental.runtime.dev.js",
  "app-page-experimental.runtime.dev.js",
];

const root = join(process.cwd(), "node_modules/next/dist/compiled/next-server");
let patched = 0;
for (const name of files) {
  const path = join(root, name);
  const source = readFileSync(path, "utf8");
  if (!source.includes(needle)) {
    if (!source.includes("b.subarray?b.subarray(i,i+n)")) {
      throw new Error(`flight encoder pattern missing in ${name}`);
    }
    continue;
  }
  writeFileSync(path, source.replaceAll(needle, replacement));
  patched += 1;
}
console.log(`flight encoder patched in ${patched} file(s)`);
