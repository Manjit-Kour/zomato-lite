import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function loadEnvFile(file) {
  try {
    const contents = readFileSync(path.join(root, file), "utf8");
    for (const line of contents.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (!process.env[key]) process.env[key] = value;
    }
  } catch {
    // Missing optional env file is fine.
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is missing. Add it to .env.local and try again.");
  process.exit(1);
}

const sql = neon(connectionString);

function statementsFrom(file) {
  const raw = readFileSync(path.join(root, "db", file), "utf8");
  const withoutComments = raw.replace(/--.*$/gm, "");
  return withoutComments
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
}

async function main() {
  console.log("Applying db/schema.sql ...");
  for (const statement of statementsFrom("schema.sql")) {
    await sql.query(statement);
  }

  console.log("Applying db/seed.sql ...");
  for (const statement of statementsFrom("seed.sql")) {
    await sql.query(statement);
  }

  const restaurants = await sql.query(
    "SELECT id, name, cuisine, area FROM restaurants ORDER BY id"
  );
  const reviews = await sql.query(
    "SELECT id, restaurant_id, rating, comment, created_at FROM reviews ORDER BY created_at"
  );

  console.log("\nrestaurants:");
  console.table(restaurants);
  console.log("\nreviews:");
  console.table(reviews);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
