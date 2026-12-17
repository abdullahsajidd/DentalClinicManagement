import { AppError } from "../middleware/appError.js";

export const APPOINTMENT_STATUSES = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
];

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const MAX_POSTGRES_INTEGER = 2147483647;

export function isValidDateString(value) {
  if (typeof value !== "string" || !DATE_PATTERN.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function validateAppointment(payload) {
  const input =
    payload && typeof payload === "object" && !Array.isArray(payload)
      ? payload
      : {};
  const errors = {};

  const patient_name =
    typeof input.patient_name === "string" ? input.patient_name.trim() : "";
  if (!patient_name) {
    errors.patient_name = "Patient name is required.";
  } else if (patient_name.length > 120) {
    errors.patient_name = "Patient name must be 120 characters or fewer.";
  }

  const patient_contact =
    typeof input.patient_contact === "string"
      ? input.patient_contact.trim()
      : "";
  if (!patient_contact) {
    errors.patient_contact = "Patient contact is required.";
  } else if (patient_contact.length > 160) {
    errors.patient_contact = "Patient contact must be 160 characters or fewer.";
  }

  const doctorIdText = String(input.doctor_id ?? "").trim();
  const doctorIdValue = Number(doctorIdText);
  let doctor_id = null;
  if (doctorIdText === "") {
    errors.doctor_id = "Doctor is required.";
  } else if (
    !/^[1-9]\d*$/.test(doctorIdText) ||
    !Number.isSafeInteger(doctorIdValue) ||
    doctorIdValue > MAX_POSTGRES_INTEGER
  ) {
    errors.doctor_id = "Doctor ID must be a positive integer.";
  } else {
    doctor_id = doctorIdValue;
  }

  const appointment_date =
    typeof input.appointment_date === "string"
      ? input.appointment_date.trim()
      : "";
  if (!appointment_date) {
    errors.appointment_date = "Appointment date is required.";
  } else if (!isValidDateString(appointment_date)) {
    errors.appointment_date = "Use YYYY-MM-DD date format.";
  }

  const start_time =
    typeof input.start_time === "string" ? input.start_time.trim() : "";
  if (!start_time) {
    errors.start_time = "Start time is required.";
  } else if (!TIME_PATTERN.test(start_time)) {
    errors.start_time = "Use HH:MM 24-hour time format.";
  }

  let duration_minutes = 30;
  if (input.duration_minutes !== undefined) {
    const durationValue = Number(input.duration_minutes);
    if (!Number.isInteger(durationValue)) {
      errors.duration_minutes = "Duration must be a whole number.";
    } else if (durationValue < 15 || durationValue > 240) {
      errors.duration_minutes = "Duration must be between 15 and 240 minutes.";
    } else {
      duration_minutes = durationValue;
    }
  }

  const reason = typeof input.reason === "string" ? input.reason.trim() : "";
  if (!reason) {
    errors.reason = "Reason for visit is required.";
  }

  let status = "pending";
  if (input.status !== undefined) {
    if (
      typeof input.status !== "string" ||
      !APPOINTMENT_STATUSES.includes(input.status)
    ) {
      errors.status =
        "Status must be pending, confirmed, completed, or cancelled.";
    } else {
      status = input.status;
    }
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "Please correct the appointment details.",
      errors
    );
  }

  return {
    patient_name,
    patient_contact,
    doctor_id,
    appointment_date,
    start_time,
    duration_minutes,
    reason,
    status,
  };
}

export function validateStatusUpdate(payload) {
  const input =
    payload && typeof payload === "object" && !Array.isArray(payload)
      ? payload
      : {};
  const errors = {};
  const status = input.status;

  if (status === undefined || status === null || status === "") {
    errors.status = "Status is required.";
  } else if (
    typeof status !== "string" ||
    !APPOINTMENT_STATUSES.includes(status)
  ) {
    errors.status = "Status must be pending, confirmed, completed, or cancelled.";
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "Please correct the appointment status.",
      errors
    );
  }

  return { status };
}
