import { AppError } from "../middleware/appError.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_POSTGRES_INTEGER = 2147483647;

export function parsePositiveIntId(rawId, label = "ID") {
  const text = String(rawId ?? "").trim();
  const value = Number(text);

  if (
    !/^[1-9]\d*$/.test(text) ||
    !Number.isSafeInteger(value) ||
    value > MAX_POSTGRES_INTEGER
  ) {
    throw new AppError(400, "VALIDATION_ERROR", `Invalid ${label}.`, {
      id: `${label} must be a positive integer.`,
    });
  }

  return value;
}

export function validateDoctor(payload) {
  const input =
    payload && typeof payload === "object" && !Array.isArray(payload)
      ? payload
      : {};
  const errors = {};

  const name = typeof input.name === "string" ? input.name.trim() : "";
  if (!name) {
    errors.name = "Doctor name is required.";
  } else if (name.length > 120) {
    errors.name = "Doctor name must be 120 characters or fewer.";
  }

  const specialization =
    typeof input.specialization === "string" ? input.specialization.trim() : "";
  if (!specialization) {
    errors.specialization = "Specialization is required.";
  } else if (specialization.length > 120) {
    errors.specialization = "Specialization must be 120 characters or fewer.";
  }

  const phone = typeof input.phone === "string" ? input.phone.trim() : "";
  if (!phone) {
    errors.phone = "Phone number is required.";
  } else if (phone.length < 7) {
    errors.phone = "Phone number must be at least 7 characters.";
  } else if (phone.length > 30) {
    errors.phone = "Phone number must be 30 characters or fewer.";
  }

  const email =
    typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  if (!email) {
    errors.email = "Email address is required.";
  } else if (email.length > 160) {
    errors.email = "Email address must be 160 characters or fewer.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  const availability =
    typeof input.availability === "string" ? input.availability.trim() : "";
  if (!availability) {
    errors.availability = "Availability is required.";
  } else if (availability.length > 200) {
    errors.availability = "Availability must be 200 characters or fewer.";
  }

  let is_active = true;
  if (input.is_active !== undefined) {
    if (typeof input.is_active !== "boolean") {
      errors.is_active = "Active status must be true or false.";
    } else {
      is_active = input.is_active;
    }
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "Please correct the doctor details.",
      errors
    );
  }

  return { name, specialization, phone, email, availability, is_active };
}
