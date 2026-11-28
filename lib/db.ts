import { Pool } from "pg";

// One shared connection pool per server instance. DATABASE_URL is the least-privilege
// `built_app` role (rows only, no schema changes); migrations use DATABASE_URL_OWNER.
const globalForPool = globalThis as unknown as { builtPool?: Pool };

export const pool =
  globalForPool.builtPool ??
  new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });

if (process.env.NODE_ENV !== "production") globalForPool.builtPool = pool;
