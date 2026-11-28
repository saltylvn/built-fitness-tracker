// Creates the least-privilege `built_app` role, with the password from DATABASE_URL:
// `npm run db:setup-role`. Run once per database, before the first `npm run db:migrate`.
//
// It refuses to touch a role that already exists, because changing the password of a
// database the live app is using would lock the app out. To rotate a password on purpose,
// pass --rotate, then update DATABASE_URL wherever the app runs (e.g. Vercel) right away.
import pg from "pg";

const ownerUrl = process.env.DATABASE_URL_OWNER;
const appUrl = process.env.DATABASE_URL;
if (!ownerUrl || !appUrl) {
  console.error("Set DATABASE_URL_OWNER and DATABASE_URL (see .env.example).");
  process.exit(1);
}

const app = new URL(appUrl);
const appPassword = decodeURIComponent(app.password);
if (decodeURIComponent(app.username) !== "built_app" || appPassword.length < 24) {
  console.error("DATABASE_URL must use the built_app role with a long random password.");
  process.exit(1);
}
if (new URL(ownerUrl).host !== app.host) {
  console.error("DATABASE_URL and DATABASE_URL_OWNER point at different databases. Nothing changed.");
  process.exit(1);
}

const rotate = process.argv.includes("--rotate");
const client = new pg.Client({ connectionString: ownerUrl });
await client.connect();
try {
  const exists = (await client.query("select 1 from pg_roles where rolname = 'built_app'")).rowCount > 0;
  if (exists && !rotate) {
    console.log("built_app already exists; left unchanged. (Use --rotate to set a new password on purpose.)");
  } else {
    // A password can't be a bound parameter in CREATE/ALTER ROLE; quote it as a literal.
    const literal = (await client.query("select quote_literal($1) as q", [appPassword])).rows[0].q;
    await client.query(`${exists ? "alter" : "create"} role built_app with login password ${literal}`);
    console.log(exists ? `rotated the built_app password on ${app.host}` : "created role built_app");
  }
} finally {
  await client.end();
}
