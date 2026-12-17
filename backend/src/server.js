import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { initDatabase } from "./db/init.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";
import healthRoutes from "./routes/healthRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDistPath = path.resolve(__dirname, "../../frontend/dist");
const frontendIndexPath = path.join(frontendDistPath, "index.html");

const app = express();

if (!env.isProduction) {
  app.use(cors({ origin: env.clientOrigin }));
}

app.use(express.json());

app.use("/api/health", healthRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);

app.use("/api", notFound);

if (env.isProduction && fs.existsSync(frontendIndexPath)) {
  app.use(express.static(frontendDistPath));
  app.get("*", (request, response) => {
    response.sendFile(frontendIndexPath);
  });
}

app.use(errorHandler);

try {
  await initDatabase();
  app.listen(env.port, () => {
    console.log(`BrightSmile API listening on http://localhost:${env.port}`);
  });
} catch (error) {
  console.error("Failed to start server:", error.message);
  process.exit(1);
}
