import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnvPath = path.resolve(__dirname, "../../../.env");

// Load the repository root .env first; fall back to the current working directory.
const rootEnvResult = dotenv.config({ path: rootEnvPath });
if (rootEnvResult.error) {
  dotenv.config();
}

const rawPort = process.env.PORT;
const parsedPort = Number(rawPort);
export const port =
  rawPort && Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 5001;

export const nodeEnv = process.env.NODE_ENV || "development";
export const isProduction = nodeEnv === "production";
export const databaseUrl = process.env.DATABASE_URL || "";
export const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";

const sslRequired =
  isProduction ||
  databaseUrl.includes("render.com") ||
  databaseUrl.includes("sslmode=require");
const isLocalDatabase = /localhost|127\.0\.0\.1/.test(databaseUrl);

export const dbSsl =
  sslRequired && !isLocalDatabase ? { rejectUnauthorized: false } : false;

export const env = {
  port,
  nodeEnv,
  isProduction,
  databaseUrl,
  clientOrigin,
  dbSsl,
};

export default env;

export function requireDatabaseUrl() {
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL is missing. Set DATABASE_URL in the repository root .env file before connecting to PostgreSQL."
    );
  }

  return databaseUrl;
}
