import express from "express";
import { AppError } from "../middleware/appError.js";
import {
  parsePositiveIntId,
  validateDoctor,
} from "../validators/doctorValidator.js";
import {
  createDoctor,
  deleteDoctor,
  getDoctorById,
  listDoctors,
  updateDoctor,
} from "../services/doctorService.js";

const router = express.Router();

function parseActiveFilter(rawActive) {
  if (rawActive === undefined || rawActive === "") {
    return null;
  }
  if (rawActive === "true") {
    return true;
  }
  if (rawActive === "false") {
    return false;
  }

  throw new AppError(400, "VALIDATION_ERROR", "Please correct the doctor filters.", {
    active: "Active filter must be true or false.",
  });
}

router.get("/", async (request, response, next) => {
  try {
    const search =
      typeof request.query.search === "string"
        ? request.query.search.trim()
        : "";
    const active = parseActiveFilter(request.query.active);
    const doctors = await listDoctors({ search, active });

    response.status(200).json({
      data: doctors,
      meta: { count: doctors.length },
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (request, response, next) => {
  try {
    const id = parsePositiveIntId(request.params.id, "Doctor ID");
    const doctor = await getDoctorById(id);
    response.status(200).json({ data: doctor });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (request, response, next) => {
  try {
    const data = validateDoctor(request.body);
    const doctor = await createDoctor(data);
    response.status(201).json({ data: doctor });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (request, response, next) => {
  try {
    const id = parsePositiveIntId(request.params.id, "Doctor ID");
    const data = validateDoctor(request.body);
    const doctor = await updateDoctor(id, data);
    response.status(200).json({ data: doctor });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (request, response, next) => {
  try {
    const id = parsePositiveIntId(request.params.id, "Doctor ID");
    const deleted = await deleteDoctor(id);
    response.status(200).json({
      data: deleted,
      message: "Doctor deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
});

export default router;
