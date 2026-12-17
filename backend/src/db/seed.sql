-- Starter data for BrightSmile Dental Clinic.
-- Rows are inserted only when the target table is empty, so re-running is safe.

INSERT INTO doctors (name, specialization, phone, email, availability, is_active)
SELECT name, specialization, phone, email, availability, is_active
FROM (
  VALUES
    ('Dr. Ayesha Tariq', 'General Dentistry', '+92 300 5550101', 'ayesha.tariq@brightsmile.clinic', 'Mon-Fri, 09:00-17:00', TRUE),
    ('Dr. Bilal Mahmood', 'Orthodontics', '+92 321 5550102', 'bilal.mahmood@brightsmile.clinic', 'Mon-Sat, 11:00-19:00', TRUE),
    ('Dr. Sana Qureshi', 'Endodontics', '+92 301 5550103', 'sana.qureshi@brightsmile.clinic', 'Mon-Thu, 10:00-18:00', TRUE),
    ('Dr. Usman Farooq', 'Periodontics', '+92 333 5550104', 'usman.farooq@brightsmile.clinic', 'Tue-Sat, 09:00-16:00', TRUE),
    ('Dr. Hina Raza', 'Pediatric Dentistry', '+92 345 5550105', 'hina.raza@brightsmile.clinic', 'Mon-Fri, 10:00-16:00', TRUE),
    ('Dr. Kamran Shah', 'Prosthodontics', '+92 302 5550106', 'kamran.shah@brightsmile.clinic', 'Wed-Sat, 12:00-18:00', FALSE)
) AS seed(name, specialization, phone, email, availability, is_active)
WHERE NOT EXISTS (SELECT 1 FROM doctors);

-- Dr. Hina Raza has zero appointments so her record can be deleted cleanly.
-- Dr. Kamran Shah is inactive so inactive-doctor booking rules can be tested.
INSERT INTO appointments (
  patient_name,
  patient_contact,
  doctor_id,
  appointment_date,
  start_time,
  duration_minutes,
  reason,
  status
)
SELECT
  seed.patient_name,
  seed.patient_contact,
  doctors.id,
  seed.appointment_date,
  seed.start_time::time,
  seed.duration_minutes,
  seed.reason,
  seed.status
FROM (
  VALUES
    ('Hamza Siddiqui', '+92 300 4112233', 'ayesha.tariq@brightsmile.clinic', CURRENT_DATE, '10:00', 30, 'Routine scaling and checkup', 'confirmed'),
    ('Zara Malik', '+92 333 9876543', 'bilal.mahmood@brightsmile.clinic', CURRENT_DATE, '11:30', 45, 'Braces adjustment', 'pending'),
    ('Imran Sheikh', '+92 321 4567890', 'sana.qureshi@brightsmile.clinic', CURRENT_DATE, '14:00', 60, 'Root canal follow-up', 'confirmed'),
    ('Fatima Noor', 'fatima.noor@example.com', 'ayesha.tariq@brightsmile.clinic', CURRENT_DATE + 1, '09:30', 30, 'Tooth sensitivity consultation', 'pending'),
    ('Ali Raza', '+92 345 1122334', 'usman.farooq@brightsmile.clinic', CURRENT_DATE + 1, '13:00', 45, 'Deep cleaning and periodontal review', 'confirmed'),
    ('Sara Ahmed', '+92 302 7788990', 'ayesha.tariq@brightsmile.clinic', CURRENT_DATE + 2, '10:00', 30, 'Dental filling replacement', 'pending'),
    ('Omar Khalid', '+92 315 6655443', 'bilal.mahmood@brightsmile.clinic', CURRENT_DATE + 2, '15:00', 45, 'Retainer fitting', 'pending'),
    ('Nadia Khan', '+92 300 1234567', 'ayesha.tariq@brightsmile.clinic', CURRENT_DATE - 1, '11:00', 30, 'Routine dental checkup', 'completed'),
    ('Tariq Javed', '+92 322 3344556', 'sana.qureshi@brightsmile.clinic', CURRENT_DATE - 2, '16:00', 60, 'Root canal treatment', 'completed'),
    ('Rabia Basri', '+92 311 2233445', 'usman.farooq@brightsmile.clinic', CURRENT_DATE - 3, '10:00', 30, 'Consultation for gum bleeding', 'cancelled')
) AS seed(patient_name, patient_contact, doctor_email, appointment_date, start_time, duration_minutes, reason, status)
JOIN doctors ON doctors.email = seed.doctor_email
WHERE NOT EXISTS (SELECT 1 FROM appointments);
