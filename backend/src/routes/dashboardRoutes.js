import express from "express";
import { getDashboardSummary } from "../services/dashboardService.js";

const router = express.Router();

router.get("/", async (request, response, next) => {
  try {
    const summary = await getDashboardSummary();
    response.status(200).json({ data: summary });
  } catch (error) {
    next(error);
  }
});

export default router;
