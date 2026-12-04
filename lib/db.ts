import { getCloudflareContext } from "@opennextjs/cloudflare";
import { Client, Pool, types } from "pg";
import { voiceRows } from "./voice";

types.setTypeParser(1082, (value) => value);
types.setTypeParser(1114, (value) => value);
types.setTypeParser(1184, (value) => value);

const LOCAL_URL = "postgresql://ggmetric:ggmetric@127.0.0.1:54329/ggmetric";

/**
 * On Cloudflare Workers the database is reached through the HYPERDRIVE binding,
 * which pools connections for us. A Worker cannot reuse a socket across requests,
 * so each query opens a short-lived client there. Locally (Node), a normal pool is used.
 */
export function hyperdriveUrl(): string | undefined {
  try {
    const env = getCloudflareContext().env as { HYPERDRIVE?: { connectionString: string } };
    return env.HYPERDRIVE?.connectionString;
  } catch {
    return undefined;
  }
}

const globalForPg = globalThis as unknown as { ggmetricPool?: Pool };

function localPool(): Pool {
  if (!globalForPg.ggmetricPool) {
    globalForPg.ggmetricPool = new Pool({ connectionString: process.env.DATABASE_URL ?? LOCAL_URL });
  }
  return globalForPg.ggmetricPool;
}

/** Dropped or refused connections, which are safe to retry for reads. */
export function isConnectionDrop(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /connection (closed|terminated|refused|reset)|socket hang up|ECONNRESET|ECONNREFUSED|EPIPE|timeout exceeded when trying to connect/i.test(
    message,
  );
}

/** Reads only (SELECT / WITH ... SELECT). Writes are never retried, so nothing can be saved twice. */
export function isReadQuery(text: string): boolean {
  const sql = text.replace(/^\s*(--[^\n]*\n\s*)*/, "").trimStart();
  return /^(select|with)\b/i.test(sql) && !/\b(insert|update|delete|alter|create|drop)\b/i.test(sql);
}

const READ_RETRIES = 2;

export async function query<T extends Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const edgeUrl = hyperdriveUrl();
  if (edgeUrl) {
    const attempts = isReadQuery(text) ? READ_RETRIES + 1 : 1;
    for (let attempt = 1; ; attempt++) {
      const client = new Client({ connectionString: edgeUrl });
      try {
        await client.connect();
        const result = await client.query(text, params);
        return voiceRows(result.rows as T[]);
      } catch (error) {
        if (attempt >= attempts || !isConnectionDrop(error)) throw error;
        await new Promise((resolve) => setTimeout(resolve, 150 * attempt));
      } finally {
        await client.end().catch(() => undefined);
      }
    }
  }
  const result = await localPool().query(text, params);
  return voiceRows(result.rows as T[]);
}
