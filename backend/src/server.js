import "dotenv/config";
import express from "express";

const app = express();
const port = process.env.PORT || 5000;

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
