import { drizzle } from "drizzle-orm/node-postgres";
import * as entities from "@/db/entities";
import { Pool } from "pg";

// Disable self-signed certificate verification for managed DB (Aiven)
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("[ERROR]: DATABASE_URL missing");
  process.exit(1);
}

export const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
});

export const client = pool;

try {
  await pool.query("SELECT 1");
  console.info("[INFO]: Database connection established successfully.");
} catch (error) {
  console.error(
    "[ERROR]: Failed to connect to the database. ",
    error instanceof Error ? error.message : "",
  );
  process.exit(1);
}

export const db = drizzle(pool, { schema: { ...entities } });

export type Database = typeof db;
