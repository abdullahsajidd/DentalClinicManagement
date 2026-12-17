import { query } from "../db/pool.js";

export async function getDashboardSummary() {
  const statsResult = await query(
    `SELECT
       (SELECT COUNT(*) FROM doctors)::int AS "totalDoctors",
       (SELECT COUNT(*) FROM doctors WHERE is_active = TRUE)::int AS "activeDoctors",
       (SELECT COUNT(*) FROM appointments
        WHERE status <> 'cancelled' AND appointment_date >= CURRENT_DATE)::int AS "upcomingAppointments",
       (SELECT COUNT(*) FROM appointments
        WHERE status <> 'cancelled' AND appointment_date = CURRENT_DATE)::int AS "todaysAppointments",
       (SELECT COUNT(*) FROM appointments
        WHERE status = 'pending')::int AS "pendingAppointments"`
  );

  const recentAppointmentsResult = await query(
    `SELECT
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
       a.status
     FROM appointments a
     JOIN doctors d ON d.id = a.doctor_id
     ORDER BY
       CASE WHEN a.appointment_date >= CURRENT_DATE THEN 0 ELSE 1 END,
       CASE WHEN a.appointment_date >= CURRENT_DATE THEN a.appointment_date END ASC,
       CASE WHEN a.appointment_date < CURRENT_DATE THEN a.appointment_date END DESC,
       CASE WHEN a.appointment_date >= CURRENT_DATE THEN a.start_time END ASC,
       CASE WHEN a.appointment_date < CURRENT_DATE THEN a.start_time END DESC
     LIMIT 8`
  );

  return {
    stats: statsResult.rows[0],
    recentAppointments: recentAppointmentsResult.rows,
  };
}
