// One-command database setup: `npm run db:migrate`.
// 1. Creates (or updates the password of) the least-privilege `built_app` role from DATABASE_URL.
// 2. Applies each db/migrations/*.sql file once, in order, as the owner (DATABASE_URL_OWNER).
import { readdir, readFile } from "node:fs/promises";
import pg from "pg";

const ownerUrl = process.env.DATABASE_URL_OWNER;
const appUrl = process.env.DATABASE_URL;
if (!ownerUrl || !appUrl) {
  console.error("Set DATABASE_URL_OWNER and DATABASE_URL (see .env.example).");
  process.exit(1);
}

const app = new URL(appUrl);
const appRole = decodeURIComponent(app.username);
const appPassword = decodeURIComponent(app.password);
if (appRole !== "built_app" || appPassword.length < 24) {
  console.error("DATABASE_URL must use the built_app role with a long random password.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: ownerUrl });
await client.connect();
try {
  const { rows } = await client.query("select 1 from pg_roles where rolname = $1", [appRole]);
  const verb = rows.length ? "alter" : "create";
  // Role names and passwords can't be bound parameters; format them as a quoted literal.
  const literal = (await client.query("select quote_literal($1) as q", [appPassword])).rows[0].q;
  await client.query(`${verb} role built_app with login password ${literal}`);
  console.log(`${verb === "create" ? "created" : "updated"} role built_app`);

  await client.query(
    "create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())",
  );
  const done = new Set((await client.query("select name from schema_migrations")).rows.map((r) => r.name));
  const files = (await readdir(new URL("../db/migrations/", import.meta.url))).filter((f) => f.endsWith(".sql")).sort();

  for (const file of files) {
    if (done.has(file)) continue;
    const sql = await readFile(new URL(`../db/migrations/${file}`, import.meta.url), "utf8");
    await client.query("begin");
    try {
      await client.query(sql);
      await client.query("insert into schema_migrations (name) values ($1)", [file]);
      await client.query("commit");
      console.log(`applied ${file}`);
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
  }
  console.log("database is up to date");
} finally {
  await client.end();
}
