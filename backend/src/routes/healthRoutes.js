import express from "express";
import { testConnection } from "../db/pool.js";
import { AppError } from "../middleware/appError.js";

const router = express.Router();

router.get("/", async (request, response, next) => {
  try {
    await testConnection();

    response.status(200).json({
      status: "ok",
      database: "postgresql",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Health check failed:", error.message);
    next(
      new AppError(
        503,
        "DATABASE_UNAVAILABLE",
        "Database connection check failed."
      )
    );
  }
});

export default router;
