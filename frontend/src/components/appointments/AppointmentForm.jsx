import { useEffect, useRef, useState } from "react";
import Button from "../ui/Button.jsx";
import FormField from "../ui/FormField.jsx";
import { ApiError } from "../../services/api.js";

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const DURATION_OPTIONS = [15, 30, 45, 60, 90, 120];
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function getTodayLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getInitialValues(appointment) {
  if (appointment) {
    return {
      patient_name: appointment.patient_name ?? "",
      patient_contact: appointment.patient_contact ?? "",
      doctor_id: String(appointment.doctor_id ?? ""),
      appointment_date: appointment.appointment_date ?? "",
      start_time: appointment.start_time ?? "",
      duration_minutes: String(appointment.duration_minutes ?? 30),
      reason: appointment.reason ?? "",
      status: appointment.status ?? "pending",
    };
  }

  return {
    patient_name: "",
    patient_contact: "",
    doctor_id: "",
    appointment_date: getTodayLocalDate(),
    start_time: "10:00",
    duration_minutes: "30",
    reason: "",
    status: "pending",
  };
}

function isValidDateString(value) {
  if (!DATE_PATTERN.test(value)) {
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

function validateAppointmentForm(values) {
  const errors = {};

  const patient_name = values.patient_name.trim();
  if (!patient_name) {
    errors.patient_name = "Patient name is required.";
  } else if (patient_name.length > 120) {
    errors.patient_name = "Patient name must be 120 characters or fewer.";
  }

  const patient_contact = values.patient_contact.trim();
  if (!patient_contact) {
    errors.patient_contact = "Patient contact is required.";
  } else if (patient_contact.length > 160) {
    errors.patient_contact = "Patient contact must be 160 characters or fewer.";
  }

  const doctorIdText = String(values.doctor_id).trim();
  if (!doctorIdText) {
    errors.doctor_id = "Doctor is required.";
  } else if (!/^[1-9]\d*$/.test(doctorIdText)) {
    errors.doctor_id = "Doctor ID must be a positive integer.";
  }

  const appointment_date = values.appointment_date.trim();
  if (!appointment_date) {
    errors.appointment_date = "Appointment date is required.";
  } else if (!isValidDateString(appointment_date)) {
    errors.appointment_date = "Use YYYY-MM-DD date format.";
  }

  const start_time = values.start_time.trim();
  if (!start_time) {
    errors.start_time = "Start time is required.";
  } else if (!TIME_PATTERN.test(start_time)) {
    errors.start_time = "Use HH:MM 24-hour time format.";
  }

  const durationValue = Number(values.duration_minutes);
  if (
    !Number.isInteger(durationValue) ||
    durationValue < 15 ||
    durationValue > 240
  ) {
    errors.duration_minutes = "Duration must be between 15 and 240 minutes.";
  }

  const reason = values.reason.trim();
  if (!reason) {
    errors.reason = "Reason for visit is required.";
  }

  if (!STATUS_OPTIONS.some((option) => option.value === values.status)) {
    errors.status =
      "Status must be pending, confirmed, completed, or cancelled.";
  }

  return errors;
}

export default function AppointmentForm({
  appointment = null,
  doctors = [],
  onSubmit,
  onCancel,
}) {
  const isEditing = Boolean(appointment);
  const [values, setValues] = useState(() => getInitialValues(appointment));
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const alertRef = useRef(null);

  useEffect(() => {
    if (formError) {
      alertRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [formError]);

  const doctorOptions = doctors.filter(
    (doctor) =>
      doctor.is_active ||
      (appointment && doctor.id === appointment.doctor_id)
  );

  if (
    appointment &&
    !doctorOptions.some((doctor) => doctor.id === appointment.doctor_id)
  ) {
    doctorOptions.push({
      id: appointment.doctor_id,
      name: appointment.doctor_name || `Doctor #${appointment.doctor_id}`,
      specialization: appointment.doctor_specialization || "",
      is_active: false,
    });
  }

  const currentDuration = Number(values.duration_minutes);
  const durationOptions = DURATION_OPTIONS.includes(currentDuration)
    ? DURATION_OPTIONS
    : [...DURATION_OPTIONS, currentDuration].sort((a, b) => a - b);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setValues((current) => ({ ...current, [name]: value }));

    setFieldErrors((current) => {
      if (!current[name]) {
        return current;
      }
      const nextErrors = { ...current };
      delete nextErrors[name];
      return nextErrors;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validateAppointmentForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setFormError("Please fix the highlighted fields.");
      return;
    }

    const payload = {
      patient_name: values.patient_name.trim(),
      patient_contact: values.patient_contact.trim(),
      doctor_id: Number(values.doctor_id),
      appointment_date: values.appointment_date.trim(),
      start_time: values.start_time.trim(),
      duration_minutes: Number(values.duration_minutes),
      reason: values.reason.trim(),
      status: values.status,
    };

    setIsSubmitting(true);
    setFormError("");
    setFieldErrors({});

    try {
      await onSubmit(payload);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.details && typeof error.details === "object") {
          setFieldErrors(error.details);
        }
        setFormError(error.message);
      } else {
        setFormError("Could not save the appointment. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="form-stack" onSubmit={handleSubmit} noValidate>
      {formError && (
        <div ref={alertRef} className="form-alert" role="alert">
          {formError}
        </div>
      )}

      <FormField
        id="appointment-patient-name"
        label="Patient name"
        required
        error={fieldErrors.patient_name}
      >
        <input
          id="appointment-patient-name"
          name="patient_name"
          type="text"
          value={values.patient_name}
          onChange={handleChange}
          placeholder="Hamza Siddiqui"
          maxLength={120}
          autoComplete="off"
          disabled={isSubmitting}
        />
      </FormField>

      <FormField
        id="appointment-patient-contact"
        label="Patient contact"
        required
        hint="Phone number or email"
        error={fieldErrors.patient_contact}
      >
        <input
          id="appointment-patient-contact"
          name="patient_contact"
          type="text"
          value={values.patient_contact}
          onChange={handleChange}
          placeholder="+92 300 4112233 or patient@example.com"
          maxLength={160}
          autoComplete="off"
          disabled={isSubmitting}
        />
      </FormField>

      <FormField
        id="appointment-doctor"
        label="Doctor"
        required
        hint={
          doctorOptions.length === 0
            ? "No active doctors are available. Add a doctor before booking."
            : undefined
        }
        error={fieldErrors.doctor_id}
      >
        <select
          id="appointment-doctor"
          name="doctor_id"
          value={values.doctor_id}
          onChange={handleChange}
          disabled={isSubmitting || doctorOptions.length === 0}
        >
          <option value="" disabled>
            Select a doctor
          </option>
          {doctorOptions.map((doctor) => (
            <option key={doctor.id} value={String(doctor.id)}>
              {doctor.name} — {doctor.specialization}
              {doctor.is_active ? "" : " (Inactive)"}
            </option>
          ))}
        </select>
      </FormField>

      <div className="form-grid">
        <FormField
          id="appointment-date"
          label="Date"
          required
          error={fieldErrors.appointment_date}
        >
          <input
            id="appointment-date"
            name="appointment_date"
            type="date"
            value={values.appointment_date}
            onChange={handleChange}
            className="tabular-nums"
            disabled={isSubmitting}
          />
        </FormField>

        <FormField
          id="appointment-time"
          label="Start time"
          required
          error={fieldErrors.start_time}
        >
          <input
            id="appointment-time"
            name="start_time"
            type="time"
            value={values.start_time}
            onChange={handleChange}
            className="tabular-nums"
            disabled={isSubmitting}
          />
        </FormField>
      </div>

      <div className="form-grid">
        <FormField
          id="appointment-duration"
          label="Duration"
          required
          error={fieldErrors.duration_minutes}
        >
          <select
            id="appointment-duration"
            name="duration_minutes"
            value={values.duration_minutes}
            onChange={handleChange}
            disabled={isSubmitting}
          >
            {durationOptions.map((minutes) => (
              <option key={minutes} value={String(minutes)}>
                {minutes} minutes
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          id="appointment-status"
          label="Status"
          required
          error={fieldErrors.status}
        >
          <select
            id="appointment-status"
            name="status"
            value={values.status}
            onChange={handleChange}
            disabled={isSubmitting}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <FormField
        id="appointment-reason"
        label="Reason for visit"
        required
        error={fieldErrors.reason}
      >
        <textarea
          id="appointment-reason"
          name="reason"
          value={values.reason}
          onChange={handleChange}
          placeholder="Routine scaling and checkup"
          rows={2}
          disabled={isSubmitting}
        />
      </FormField>

      <div className="modal-actions">
        <Button
          variant="secondary"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" variant="primary" loading={isSubmitting}>
          {isEditing ? "Save changes" : "Book appointment"}
        </Button>
      </div>
    </form>
  );
}
