import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pool, query } from "./pool.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.join(__dirname, "schema.sql");
const seedPath = path.join(__dirname, "seed.sql");

async function getTableCounts() {
  const doctorsResult = await query("SELECT COUNT(*)::int AS count FROM doctors");
  const appointmentsResult = await query(
    "SELECT COUNT(*)::int AS count FROM appointments"
  );

  return {
    doctors: doctorsResult.rows[0].count,
    appointments: appointmentsResult.rows[0].count,
  };
}

export async function initDatabase() {
  const schemaSql = await fs.readFile(schemaPath, "utf8");
  await query(schemaSql);

  const doctorsResult = await query("SELECT COUNT(*)::int AS count FROM doctors");
  if (doctorsResult.rows[0].count === 0) {
    const seedSql = await fs.readFile(seedPath, "utf8");
    await query(seedSql);
  }

  return getTableCounts();
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  try {
    const counts = await initDatabase();
    console.log(
      `Database ready. Doctors: ${counts.doctors}, Appointments: ${counts.appointments}`
    );
  } catch (error) {
    console.error(`Database initialization failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
