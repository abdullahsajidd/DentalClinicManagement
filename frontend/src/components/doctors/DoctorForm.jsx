import { useEffect, useRef, useState } from "react";
import Button from "../ui/Button.jsx";
import FormField from "../ui/FormField.jsx";
import { ApiError } from "../../services/api.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getInitialValues(doctor) {
  return {
    name: doctor?.name ?? "",
    specialization: doctor?.specialization ?? "",
    phone: doctor?.phone ?? "",
    email: doctor?.email ?? "",
    availability: doctor?.availability ?? "",
    is_active: doctor ? doctor.is_active : true,
  };
}

function validateDoctorForm(values) {
  const errors = {};

  const name = values.name.trim();
  if (!name) {
    errors.name = "Doctor name is required.";
  } else if (name.length > 120) {
    errors.name = "Doctor name must be 120 characters or fewer.";
  }

  const specialization = values.specialization.trim();
  if (!specialization) {
    errors.specialization = "Specialization is required.";
  } else if (specialization.length > 120) {
    errors.specialization = "Specialization must be 120 characters or fewer.";
  }

  const phone = values.phone.trim();
  if (!phone) {
    errors.phone = "Phone number is required.";
  } else if (phone.length < 7) {
    errors.phone = "Phone number must be at least 7 characters.";
  } else if (phone.length > 30) {
    errors.phone = "Phone number must be 30 characters or fewer.";
  }

  const email = values.email.trim().toLowerCase();
  if (!email) {
    errors.email = "Email address is required.";
  } else if (email.length > 160) {
    errors.email = "Email address must be 160 characters or fewer.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  const availability = values.availability.trim();
  if (!availability) {
    errors.availability = "Availability is required.";
  } else if (availability.length > 200) {
    errors.availability = "Availability must be 200 characters or fewer.";
  }

  return errors;
}

export default function DoctorForm({ doctor = null, onSubmit, onCancel }) {
  const isEditing = Boolean(doctor);
  const [values, setValues] = useState(() => getInitialValues(doctor));
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const alertRef = useRef(null);

  useEffect(() => {
    if (formError) {
      alertRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [formError]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    const nextValue = type === "checkbox" ? checked : value;

    setValues((current) => ({ ...current, [name]: nextValue }));

    setFieldErrors((current) => {
      if (!current[name]) {
        return current;
      }
      const nextErrors = { ...current };
      delete nextErrors[name];
      return nextErrors;
    });

    if (formError) {
      setFormError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validateDoctorForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setFormError("Please fix the highlighted fields.");
      return;
    }

    const payload = {
      name: values.name.trim(),
      specialization: values.specialization.trim(),
      phone: values.phone.trim(),
      email: values.email.trim().toLowerCase(),
      availability: values.availability.trim(),
      is_active: values.is_active,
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
        setFormError("Could not save the doctor. Please try again.");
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
        id="doctor-name"
        label="Full name"
        required
        error={fieldErrors.name}
      >
        <input
          id="doctor-name"
          name="name"
          type="text"
          value={values.name}
          onChange={handleChange}
          placeholder="Dr. Ayesha Tariq"
          maxLength={120}
          autoComplete="off"
          disabled={isSubmitting}
        />
      </FormField>

      <div className="form-grid">
        <FormField
          id="doctor-specialization"
          label="Specialization"
          required
          error={fieldErrors.specialization}
        >
          <input
            id="doctor-specialization"
            name="specialization"
            type="text"
            value={values.specialization}
            onChange={handleChange}
            placeholder="Orthodontics"
            maxLength={120}
            autoComplete="off"
            disabled={isSubmitting}
          />
        </FormField>

        <FormField
          id="doctor-phone"
          label="Phone"
          required
          error={fieldErrors.phone}
        >
          <input
            id="doctor-phone"
            name="phone"
            type="tel"
            value={values.phone}
            onChange={handleChange}
            placeholder="+92 300 5550101"
            maxLength={30}
            autoComplete="off"
            className="tabular-nums"
            disabled={isSubmitting}
          />
        </FormField>
      </div>

      <FormField
        id="doctor-email"
        label="Email"
        required
        error={fieldErrors.email}
      >
        <input
          id="doctor-email"
          name="email"
          type="email"
          value={values.email}
          onChange={handleChange}
          placeholder="doctor@brightsmile.clinic"
          maxLength={160}
          autoComplete="off"
          disabled={isSubmitting}
        />
      </FormField>

      <FormField
        id="doctor-availability"
        label="Availability"
        required
        hint="Example: Mon-Fri, 09:00-17:00"
        error={fieldErrors.availability}
      >
        <input
          id="doctor-availability"
          name="availability"
          type="text"
          value={values.availability}
          onChange={handleChange}
          placeholder="Mon-Fri, 09:00-17:00"
          maxLength={200}
          autoComplete="off"
          disabled={isSubmitting}
        />
      </FormField>

      <label className="form-checkbox" htmlFor="doctor-active">
        <input
          id="doctor-active"
          name="is_active"
          type="checkbox"
          checked={values.is_active}
          onChange={handleChange}
          disabled={isSubmitting}
        />
        <span>
          <span className="form-checkbox-label">
            Active — accepting new appointments
          </span>
          <span className="form-checkbox-hint">
            Inactive doctors stay in records but cannot receive new bookings.
          </span>
        </span>
      </label>

      {fieldErrors.is_active && (
        <p className="form-error" role="alert">
          {fieldErrors.is_active}
        </p>
      )}

      <div className="modal-actions">
        <Button
          variant="secondary"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" variant="primary" loading={isSubmitting}>
          {isEditing ? "Save changes" : "Add doctor"}
        </Button>
      </div>
    </form>
  );
}
