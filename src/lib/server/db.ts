import "server-only";
import postgres from "postgres";

/**
 * One shared Postgres pool per server instance.
 * DATABASE_URL comes from the hosting provider (Vercel → Storage → Neon/Supabase).
 * Use the *pooled* connection string on Vercel.
 */
const globalForDb = globalThis as unknown as { __tshSql?: postgres.Sql };

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("DATABASE_URL is not set");
  }
}

export const isDatabaseConfigured = () => Boolean(process.env.DATABASE_URL);

export function sql(): postgres.Sql {
  const url = process.env.DATABASE_URL;
  if (!url) throw new DatabaseNotConfiguredError();
  if (!globalForDb.__tshSql) {
    const local = /@(localhost|127\.0\.0\.1)(:\d+)?\//.test(url);
    globalForDb.__tshSql = postgres(url, {
      // Connections per server instance (DATABASE_POOL_MAX overrides, e.g. 1 for single-connection test databases).
      max: Number(process.env.DATABASE_POOL_MAX) || (local ? 4 : 5),
      idle_timeout: 20,
      connect_timeout: 10,
      // Transaction-mode poolers (Neon/Supabase) don't support prepared statements.
      prepare: false,
      // Local dev servers (e.g. embedded Postgres) may not handle pipelined queries.
      ...(local ? { max_pipeline: 1 } : {}),
      // Hosted databases must use TLS; only a local dev database may skip it.
      ssl: local ? false : "require",
      onnotice: () => {},
    });
  }
  return globalForDb.__tshSql;
}
