import { query } from "../db/pool.js";
import { AppError } from "../middleware/appError.js";

const APPOINTMENT_SELECT = `
  SELECT
    a.id,
    a.patient_name,
    a.patient_contact,
    a.doctor_id,
    d.name AS doctor_name,
    d.specialization AS doctor_specialization,
    a.appointment_date,
    TO_CHAR(a.start_time, 'HH24:MI') AS start_time,
    a.duration_minutes,
    a.reason,
    a.status,
    a.created_at,
    a.updated_at
  FROM appointments a
  JOIN doctors d ON d.id = a.doctor_id
`;

function appointmentNotFoundError(id) {
  return new AppError(
    404,
    "APPOINTMENT_NOT_FOUND",
    `Appointment with ID ${id} was not found.`
  );
}

function calculateEndTime(startTime, durationMinutes) {
  const [hours, minutes] = startTime.split(":").map(Number);
  const totalMinutes = (hours * 60 + minutes + durationMinutes) % (24 * 60);
  const endHours = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const endMinutes = String(totalMinutes % 60).padStart(2, "0");
  return `${endHours}:${endMinutes}`;
}

export async function listAppointments({
  status = null,
  doctor_id: doctorId = null,
  date = null,
  search = "",
} = {}) {
  const searchPattern = search ? `%${search}%` : null;

  const result = await query(
    `${APPOINTMENT_SELECT}
     WHERE ($1::text IS NULL OR a.status = $1)
       AND ($2::integer IS NULL OR a.doctor_id = $2)
       AND ($3::date IS NULL OR a.appointment_date = $3)
       AND ($4::text IS NULL
            OR a.patient_name ILIKE $4
            OR a.patient_contact ILIKE $4
            OR a.reason ILIKE $4
            OR d.name ILIKE $4)
     ORDER BY a.appointment_date ASC, a.start_time ASC`,
    [status, doctorId, date, searchPattern]
  );

  return result.rows;
}

export async function getAppointmentById(id) {
  const result = await query(
    `${APPOINTMENT_SELECT}
     WHERE a.id = $1`,
    [id]
  );

  if (result.rowCount === 0) {
    throw appointmentNotFoundError(id);
  }

  return result.rows[0];
}

export async function assertDoctorAvailableForBooking(
  doctorId,
  { requireActive } = { requireActive: true }
) {
  const result = await query(
    "SELECT id, name, is_active FROM doctors WHERE id = $1",
    [doctorId]
  );

  if (result.rowCount === 0) {
    throw new AppError(404, "DOCTOR_NOT_FOUND", "Selected doctor does not exist.", {
      doctor_id: "Please choose a valid doctor.",
    });
  }

  const doctor = result.rows[0];

  if (requireActive && !doctor.is_active) {
    throw new AppError(
      400,
      "DOCTOR_INACTIVE",
      "Cannot book an appointment with an inactive doctor.",
      { doctor_id: "This doctor is currently inactive." }
    );
  }

  return doctor;
}

export async function assertNoOverlap({
  doctorId,
  appointmentDate,
  startTime,
  durationMinutes,
  status,
  excludeId = null,
}) {
  if (status === "cancelled") {
    return;
  }

  const result = await query(
    `SELECT
       a.id,
       a.patient_name,
       TO_CHAR(a.start_time, 'HH24:MI') AS start_time,
       a.duration_minutes
     FROM appointments a
     WHERE a.doctor_id = $1
       AND a.appointment_date = $2
       AND a.status <> 'cancelled'
       AND ($5::int IS NULL OR a.id <> $5)
       AND a.start_time < ($3::time + make_interval(mins => $4))
       AND $3::time < (a.start_time + make_interval(mins => a.duration_minutes))
     LIMIT 1`,
    [doctorId, appointmentDate, startTime, durationMinutes, excludeId]
  );

  if (result.rowCount === 0) {
    return;
  }

  const conflict = result.rows[0];
  const endTime = calculateEndTime(conflict.start_time, conflict.duration_minutes);
  const doctorResult = await query("SELECT name FROM doctors WHERE id = $1", [
    doctorId,
  ]);
  const doctorName = doctorResult.rows[0]?.name || "The selected doctor";

  throw new AppError(
    409,
    "APPOINTMENT_OVERLAP",
    `${doctorName} already has an appointment from ${conflict.start_time} to ${endTime} on ${appointmentDate}.`,
    {
      start_time: "Selected time overlaps an existing booking for this doctor.",
    }
  );
}

export async function createAppointment(data) {
  await assertDoctorAvailableForBooking(data.doctor_id, { requireActive: true });

  await assertNoOverlap({
    doctorId: data.doctor_id,
    appointmentDate: data.appointment_date,
    startTime: data.start_time,
    durationMinutes: data.duration_minutes,
    status: data.status,
  });

  const result = await query(
    `INSERT INTO appointments (
       patient_name,
       patient_contact,
       doctor_id,
       appointment_date,
       start_time,
       duration_minutes,
       reason,
       status
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id`,
    [
      data.patient_name,
      data.patient_contact,
      data.doctor_id,
      data.appointment_date,
      data.start_time,
      data.duration_minutes,
      data.reason,
      data.status,
    ]
  );

  return getAppointmentById(result.rows[0].id);
}

export async function updateAppointment(id, data) {
  const existingResult = await query(
    "SELECT id, doctor_id FROM appointments WHERE id = $1",
    [id]
  );

  if (existingResult.rowCount === 0) {
    throw appointmentNotFoundError(id);
  }

  const existing = existingResult.rows[0];
  const isReassigningDoctor = existing.doctor_id !== data.doctor_id;

  await assertDoctorAvailableForBooking(data.doctor_id, {
    requireActive: isReassigningDoctor,
  });

  await assertNoOverlap({
    doctorId: data.doctor_id,
    appointmentDate: data.appointment_date,
    startTime: data.start_time,
    durationMinutes: data.duration_minutes,
    status: data.status,
    excludeId: id,
  });

  await query(
    `UPDATE appointments
     SET patient_name = $1,
         patient_contact = $2,
         doctor_id = $3,
         appointment_date = $4,
         start_time = $5,
         duration_minutes = $6,
         reason = $7,
         status = $8,
         updated_at = NOW()
     WHERE id = $9`,
    [
      data.patient_name,
      data.patient_contact,
      data.doctor_id,
      data.appointment_date,
      data.start_time,
      data.duration_minutes,
      data.reason,
      data.status,
      id,
    ]
  );

  return getAppointmentById(id);
}

export async function updateAppointmentStatus(id, status) {
  const existingResult = await query(
    `SELECT
       id,
       doctor_id,
       appointment_date,
       TO_CHAR(start_time, 'HH24:MI') AS start_time,
       duration_minutes,
       status
     FROM appointments
     WHERE id = $1`,
    [id]
  );

  if (existingResult.rowCount === 0) {
    throw appointmentNotFoundError(id);
  }

  const existing = existingResult.rows[0];

  if (existing.status === "cancelled" && status !== "cancelled") {
    await assertNoOverlap({
      doctorId: existing.doctor_id,
      appointmentDate: existing.appointment_date,
      startTime: existing.start_time,
      durationMinutes: existing.duration_minutes,
      status,
      excludeId: id,
    });
  }

  await query(
    `UPDATE appointments
     SET status = $1,
         updated_at = NOW()
     WHERE id = $2`,
    [status, id]
  );

  return getAppointmentById(id);
}

export async function deleteAppointment(id) {
  const result = await query(
    "DELETE FROM appointments WHERE id = $1 RETURNING id",
    [id]
  );

  if (result.rowCount === 0) {
    throw appointmentNotFoundError(id);
  }

  return result.rows[0];
}
