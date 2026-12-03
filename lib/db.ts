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

export async function query<T extends Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const edgeUrl = hyperdriveUrl();
  if (edgeUrl) {
    const client = new Client({ connectionString: edgeUrl });
    await client.connect();
    try {
      const result = await client.query(text, params);
      return voiceRows(result.rows as T[]);
    } finally {
      await client.end();
    }
  }
  const result = await localPool().query(text, params);
  return voiceRows(result.rows as T[]);
}
