import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL ?? "";

// `postgres()` connects lazily, so this is safe to evaluate at import time even
// when DATABASE_URL is unset (e.g. during a build with no DB). Queries will
// fail loudly at runtime if it is missing.
const globalForDb = globalThis as unknown as {
  workproofClient?: ReturnType<typeof postgres>;
};

const client =
  globalForDb.workproofClient ??
  postgres(connectionString, {
    // Neon's pooled endpoint (pgbouncer) does not support prepared statements.
    prepare: false,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.workproofClient = client;
}

export const db = drizzle(client, { schema, casing: "snake_case" });

export type Database = typeof db;
