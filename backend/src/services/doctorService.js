import { query } from "../db/pool.js";
import { AppError } from "../middleware/appError.js";

const DOCTOR_HAS_APPOINTMENTS_MESSAGE =
  "Cannot delete a doctor who has existing appointments. Reassign or remove their appointments first, or mark the doctor inactive.";

function doctorNotFoundError(id) {
  return new AppError(
    404,
    "DOCTOR_NOT_FOUND",
    `Doctor with ID ${id} was not found.`
  );
}

function duplicateEmailError() {
  return new AppError(
    409,
    "DUPLICATE_EMAIL",
    "A doctor with this email address already exists.",
    { email: "This email is already in use." }
  );
}

export async function listDoctors({ search = "", active = null } = {}) {
  const searchPattern = search ? `%${search}%` : null;

  const result = await query(
    `SELECT
       d.id,
       d.name,
       d.specialization,
       d.phone,
       d.email,
       d.availability,
       d.is_active,
       COUNT(a.id)::int AS appointment_count,
       d.created_at,
       d.updated_at
     FROM doctors d
     LEFT JOIN appointments a ON a.doctor_id = d.id
     WHERE ($1::text IS NULL
            OR d.name ILIKE $1
            OR d.specialization ILIKE $1
            OR d.email ILIKE $1)
       AND ($2::boolean IS NULL OR d.is_active = $2)
     GROUP BY d.id
     ORDER BY d.name ASC`,
    [searchPattern, active]
  );

  return result.rows;
}

export async function getDoctorById(id) {
  const doctorResult = await query(
    `SELECT
       id,
       name,
       specialization,
       phone,
       email,
       availability,
       is_active,
       created_at,
       updated_at
     FROM doctors
     WHERE id = $1`,
    [id]
  );

  if (doctorResult.rowCount === 0) {
    throw doctorNotFoundError(id);
  }

  const appointmentsResult = await query(
    `SELECT
       id,
       patient_name,
       patient_contact,
       appointment_date,
       TO_CHAR(start_time, 'HH24:MI') AS start_time,
       duration_minutes,
       reason,
       status
     FROM appointments
     WHERE doctor_id = $1
     ORDER BY appointment_date DESC, start_time DESC`,
    [id]
  );

  return {
    ...doctorResult.rows[0],
    appointments: appointmentsResult.rows,
  };
}

export async function createDoctor(data) {
  try {
    const result = await query(
      `INSERT INTO doctors (name, specialization, phone, email, availability, is_active)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING
         id,
         name,
         specialization,
         phone,
         email,
         availability,
         is_active,
         created_at,
         updated_at`,
      [
        data.name,
        data.specialization,
        data.phone,
        data.email,
        data.availability,
        data.is_active,
      ]
    );

    return result.rows[0];
  } catch (error) {
    if (error.code === "23505") {
      throw duplicateEmailError();
    }
    throw error;
  }
}

export async function updateDoctor(id, data) {
  try {
    const result = await query(
      `UPDATE doctors
       SET name = $1,
           specialization = $2,
           phone = $3,
           email = $4,
           availability = $5,
           is_active = $6,
           updated_at = NOW()
       WHERE id = $7
       RETURNING
         id,
         name,
         specialization,
         phone,
         email,
         availability,
         is_active,
         created_at,
         updated_at`,
      [
        data.name,
        data.specialization,
        data.phone,
        data.email,
        data.availability,
        data.is_active,
        id,
      ]
    );

    if (result.rowCount === 0) {
      throw doctorNotFoundError(id);
    }

    return result.rows[0];
  } catch (error) {
    if (error.code === "23505") {
      throw duplicateEmailError();
    }
    throw error;
  }
}

export async function deleteDoctor(id) {
  try {
    const result = await query(
      "DELETE FROM doctors WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rowCount === 0) {
      throw doctorNotFoundError(id);
    }

    return result.rows[0];
  } catch (error) {
    // PostgreSQL 18 reports ON DELETE RESTRICT as 23001. Older servers use 23503.
    if (error.code === "23503" || error.code === "23001") {
      throw new AppError(
        409,
        "DOCTOR_HAS_APPOINTMENTS",
        DOCTOR_HAS_APPOINTMENTS_MESSAGE
      );
    }
    throw error;
  }
}
