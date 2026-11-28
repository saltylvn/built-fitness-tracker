// Applies each db/migrations/*.sql file once, in order: `npm run db:migrate`.
// Uses the owner connection (DATABASE_URL_OWNER). It never creates roles or changes
// passwords; that is `npm run db:setup-role`, a separate, deliberate step.
import { readdir, readFile } from "node:fs/promises";
import pg from "pg";

const ownerUrl = process.env.DATABASE_URL_OWNER;
if (!ownerUrl) {
  console.error("Set DATABASE_URL_OWNER (see .env.example).");
  process.exit(1);
}

const client = new pg.Client({ connectionString: ownerUrl });
await client.connect();
try {
  const role = await client.query("select 1 from pg_roles where rolname = 'built_app'");
  if (role.rowCount === 0) {
    console.error("The built_app role doesn't exist yet. Run `npm run db:setup-role` first.");
    process.exitCode = 1;
  } else {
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
  }
} finally {
  await client.end();
}
