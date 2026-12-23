/**
 * Applies supabase/schema.sql to the project database.
 * Usage: SUPABASE_DB_PASSWORD=xxx node scripts/apply-schema.mjs
 * Tries the direct host first, then the ap-south-1 pooler.
 */
import { readFileSync } from "node:fs";
import pg from "pg";

const REF = "lpdiyargtfguadexxvpk";
const password = process.env.SUPABASE_DB_PASSWORD;
if (!password) {
  console.error("SUPABASE_DB_PASSWORD env var required");
  process.exit(1);
}

const sql = readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8");

const candidates = [
  { host: `db.${REF}.supabase.co`, port: 5432, user: "postgres", database: "postgres" },
  { host: "aws-0-ap-south-1.pooler.supabase.com", port: 5432, user: `postgres.${REF}`, database: "postgres" },
  { host: "aws-0-ap-southeast-1.pooler.supabase.com", port: 5432, user: `postgres.${REF}`, database: "postgres" },
];

for (const c of candidates) {
  const client = new pg.Client({
    ...c,
    password,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 8000,
  });
  try {
    console.log(`trying ${c.host}…`);
    await client.connect();
    await client.query(sql);
    const { rows } = await client.query(
      "select table_name from information_schema.tables where table_schema = 'public' order by 1",
    );
    console.log("✓ schema applied — tables:", rows.map((r) => r.table_name).join(", "));
    await client.end();
    process.exit(0);
  } catch (e) {
    console.log(`  ✗ ${e.message.split("\n")[0]}`);
    await client.end().catch(() => {});
  }
}
console.error("all connection candidates failed");
process.exit(1);
