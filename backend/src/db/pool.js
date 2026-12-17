import pg from "pg";
import { dbSsl, requireDatabaseUrl } from "../config/env.js";

const { Pool } = pg;

// Keep PostgreSQL DATE values as exact YYYY-MM-DD strings without timezone shifts.
pg.types.setTypeParser(1082, (value) => value);

const pool = new Pool({
  connectionString: requireDatabaseUrl(),
  ssl: dbSsl,
});

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL pool error:", error.message);
});

export async function query(text, params = []) {
  return pool.query(text, params);
}

export async function testConnection() {
  await query("SELECT 1");
  return true;
}

export { pool };
export default pool;
