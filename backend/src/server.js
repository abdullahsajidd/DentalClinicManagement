import express from "express";
import { env } from "./config/env.js";

const app = express();
const port = env.port;

app.use(express.json());

// Placeholder health check. Phase 3 replaces this with database-backed health routes.
app.get("/api/health", (request, response) => {
  response.status(200).json({
    status: "ok",
    service: "brightsmile-dental-clinic-api",
    timestamp: new Date().toISOString(),
  });
});

app.listen(port, () => {
  console.log(`BrightSmile API listening on http://localhost:${port}`);
});
