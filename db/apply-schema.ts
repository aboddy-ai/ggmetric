import { readFileSync } from "node:fs";
import pg from "pg";

const FALLBACK = "postgresql://ggmetric:ggmetric@127.0.0.1:54329/ggmetric";

function loadEnv() {
  if (process.env.DATABASE_URL) return;
  let text: string;
  try {
    text = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
  }
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const match = trimmed.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match) process.env[match[1]] = match[2].replace(/\r$/, "");
  }
}

async function connect(connectionString: string) {
  let last: unknown;
  for (let attempt = 1; attempt <= 30; attempt += 1) {
    const client = new pg.Client({ connectionString });
    try {
      await client.connect();
      return client;
    } catch (error) {
      last = error;
      await client.end().catch(() => undefined);
      if (attempt === 30) break;
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
  throw last;
}

async function main() {
  loadEnv();
  const sql = readFileSync(new URL("./schema.sql", import.meta.url), "utf8");
  const client = await connect(process.env.DATABASE_URL ?? FALLBACK);
  try {
    await client.query(sql);
  } finally {
    await client.end();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
