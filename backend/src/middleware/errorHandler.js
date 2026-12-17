import { AppError } from "./appError.js";

const DOCTOR_HAS_APPOINTMENTS_MESSAGE =
  "Cannot delete a doctor who has existing appointments. Reassign or remove their appointments first, or mark the doctor inactive.";

export function errorHandler(error, request, response, next) {
  if (response.headersSent) {
    return next(error);
  }

  if (error instanceof AppError) {
    const payload = {
      error: {
        code: error.code,
        message: error.message,
      },
    };

    if (error.details !== undefined) {
      payload.error.details = error.details;
    }

    return response.status(error.statusCode).json(payload);
  }

  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return response.status(400).json({
      error: {
        code: "INVALID_JSON",
        message: "Request body contains invalid JSON.",
      },
    });
  }

  if (error?.code === "23505") {
    const constraintName = String(error.constraint || "").toLowerCase();

    if (constraintName.includes("email")) {
      return response.status(409).json({
        error: {
          code: "DUPLICATE_EMAIL",
          message: "A doctor with this email address already exists.",
          details: { email: "This email is already in use." },
        },
      });
    }

    return response.status(409).json({
      error: {
        code: "DUPLICATE_ENTRY",
        message: "A record with this value already exists.",
      },
    });
  }

  if (error?.code === "23503" || error?.code === "23001") {
    const constraintName = String(error.constraint || "").toLowerCase();
    const requestPath = String(request.originalUrl || request.url || "");
    const blocksDoctorDelete =
      constraintName.includes("doctor_id") ||
      constraintName.includes("doctors") ||
      requestPath.includes("/doctors");

    if (request.method === "DELETE" && blocksDoctorDelete) {
      return response.status(409).json({
        error: {
          code: "DOCTOR_HAS_APPOINTMENTS",
          message: DOCTOR_HAS_APPOINTMENTS_MESSAGE,
        },
      });
    }

    return response.status(400).json({
      error: {
        code: "INVALID_REFERENCE",
        message: "A referenced record does not exist.",
      },
    });
  }

  if (error?.code === "22P02") {
    return response.status(400).json({
      error: {
        code: "INVALID_INPUT",
        message: "One or more input values have an invalid format.",
      },
    });
  }

  console.error("Unhandled server error:", error);

  return response.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "An unexpected server error occurred.",
    },
  });
}
