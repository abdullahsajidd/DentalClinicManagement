import express from "express";
import { AppError } from "../middleware/appError.js";
import { parsePositiveIntId } from "../validators/doctorValidator.js";
import {
  APPOINTMENT_STATUSES,
  isValidDateString,
  validateAppointment,
  validateStatusUpdate,
} from "../validators/appointmentValidator.js";
import {
  createAppointment,
  deleteAppointment,
  getAppointmentById,
  listAppointments,
  updateAppointment,
  updateAppointmentStatus,
} from "../services/appointmentService.js";

const router = express.Router();

function parseListFilters(requestQuery) {
  const rawStatus = requestQuery.status;
  let status = null;
  if (rawStatus !== undefined && rawStatus !== "") {
    if (
      typeof rawStatus !== "string" ||
      !APPOINTMENT_STATUSES.includes(rawStatus)
    ) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        "Please correct the appointment filters.",
        {
          status:
            "Status must be pending, confirmed, completed, or cancelled.",
        }
      );
    }
    status = rawStatus;
  }

  const rawDoctorId = requestQuery.doctor_id;
  const doctor_id =
    rawDoctorId === undefined || rawDoctorId === ""
      ? null
      : parsePositiveIntId(rawDoctorId, "Doctor ID");

  const rawDate = requestQuery.date;
  let date = null;
  if (rawDate !== undefined && rawDate !== "") {
    if (typeof rawDate !== "string" || !isValidDateString(rawDate)) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        "Please correct the appointment filters.",
        { date: "Use YYYY-MM-DD date format." }
      );
    }
    date = rawDate;
  }

  const search =
    typeof requestQuery.search === "string" ? requestQuery.search.trim() : "";

  return { status, doctor_id, date, search };
}

router.get("/", async (request, response, next) => {
  try {
    const filters = parseListFilters(request.query);
    const appointments = await listAppointments(filters);

    response.status(200).json({
      data: appointments,
      meta: { count: appointments.length },
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (request, response, next) => {
  try {
    const id = parsePositiveIntId(request.params.id, "Appointment ID");
    const appointment = await getAppointmentById(id);
    response.status(200).json({ data: appointment });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (request, response, next) => {
  try {
    const data = validateAppointment(request.body);
    const appointment = await createAppointment(data);
    response.status(201).json({ data: appointment });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (request, response, next) => {
  try {
    const id = parsePositiveIntId(request.params.id, "Appointment ID");
    const data = validateAppointment(request.body);
    const appointment = await updateAppointment(id, data);
    response.status(200).json({ data: appointment });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id/status", async (request, response, next) => {
  try {
    const id = parsePositiveIntId(request.params.id, "Appointment ID");
    const { status } = validateStatusUpdate(request.body);
    const appointment = await updateAppointmentStatus(id, status);
    response.status(200).json({ data: appointment });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (request, response, next) => {
  try {
    const id = parsePositiveIntId(request.params.id, "Appointment ID");
    const deleted = await deleteAppointment(id);
    response.status(200).json({
      data: deleted,
      message: "Appointment deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
});

export default router;
