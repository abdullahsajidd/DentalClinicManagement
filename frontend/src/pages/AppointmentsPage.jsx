import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import AppointmentForm from "../components/appointments/AppointmentForm.jsx";
import PageHeader from "../components/layout/PageHeader.jsx";
import Badge from "../components/ui/Badge.jsx";
import Button from "../components/ui/Button.jsx";
import Card from "../components/ui/Card.jsx";
import ConfirmDialog from "../components/ui/ConfirmDialog.jsx";
import Modal from "../components/ui/Modal.jsx";
import StateDisplay from "../components/ui/StateDisplay.jsx";
import Table from "../components/ui/Table.jsx";
import { useToast } from "../components/ui/ToastContext.jsx";
import {
  ApiError,
  createAppointment,
  deleteAppointment,
  getAppointments,
  getDoctors,
  updateAppointment,
  updateAppointmentStatus,
} from "../services/api.js";
import { formatDate, formatStatus } from "../utils/formatters.js";

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function AppointmentsPage() {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [doctorFilter, setDoctorFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [refreshToken, setRefreshToken] = useState(0);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [appointmentToDelete, setAppointmentToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let isCurrent = true;

    getDoctors()
      .then((response) => {
        if (isCurrent) {
          setDoctors(response.data);
        }
      })
      .catch((error) => {
        if (isCurrent) {
          showToast(
            error instanceof ApiError
              ? error.message
              : "Could not load doctors for the filters and booking form.",
            "error"
          );
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [showToast]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [searchInput]);

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setEditingAppointment(null);
      setIsFormOpen(true);

      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("new");
      setSearchParams(nextParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    let isCurrent = true;

    const loadAppointments = async () => {
      setIsLoading(true);
      setErrorMessage("");

      const params = {};
      if (debouncedSearch) {
        params.search = debouncedSearch;
      }
      if (statusFilter) {
        params.status = statusFilter;
      }
      if (doctorFilter) {
        params.doctor_id = doctorFilter;
      }
      if (dateFilter) {
        params.date = dateFilter;
      }

      try {
        const response = await getAppointments(params);
        if (isCurrent) {
          setAppointments(response.data);
        }
      } catch (error) {
        if (isCurrent) {
          setErrorMessage(
            error instanceof ApiError
              ? error.message
              : "Could not load appointments. Please try again."
          );
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    };

    loadAppointments();

    return () => {
      isCurrent = false;
    };
  }, [debouncedSearch, statusFilter, doctorFilter, dateFilter, refreshToken]);

  const refreshAppointments = () => {
    setRefreshToken((token) => token + 1);
  };

  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    Boolean(statusFilter) ||
    Boolean(doctorFilter) ||
    Boolean(dateFilter);

  const handleClearFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setStatusFilter("");
    setDoctorFilter("");
    setDateFilter("");
  };

  const handleOpenBook = () => {
    setEditingAppointment(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (appointment) => {
    setEditingAppointment(appointment);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingAppointment(null);
  };

  const handleSaveAppointment = async (payload) => {
    if (editingAppointment) {
      const response = await updateAppointment(editingAppointment.id, payload);
      handleCloseForm();
      showToast(`Saved changes for ${response.data.patient_name}.`);
    } else {
      const response = await createAppointment(payload);
      handleCloseForm();
      showToast(`Booked appointment for ${response.data.patient_name}.`);
    }

    refreshAppointments();
  };

  const handleStatusChange = async (appointment, nextStatus) => {
    if (nextStatus === appointment.status) {
      return;
    }

    setUpdatingId(appointment.id);

    try {
      await updateAppointmentStatus(appointment.id, nextStatus);
      showToast(
        `Marked ${appointment.patient_name}'s appointment as ${nextStatus}.`
      );
      refreshAppointments();
    } catch (error) {
      if (error instanceof ApiError) {
        showToast(error.message, "error");
      } else {
        showToast(
          "Could not update the appointment status. Please try again.",
          "error"
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteAppointment = async () => {
    if (!appointmentToDelete) {
      return;
    }

    const patientName = appointmentToDelete.patient_name;
    setIsDeleting(true);

    try {
      await deleteAppointment(appointmentToDelete.id);
      setAppointmentToDelete(null);
      showToast(`Deleted ${patientName}'s appointment.`);
      refreshAppointments();
    } catch (error) {
      if (error instanceof ApiError) {
        showToast(error.message, "error");
      } else {
        showToast("Could not delete the appointment. Please try again.", "error");
      }
      setAppointmentToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Appointments"
        subtitle="Track every booking and prevent schedule conflicts."
        action={
          <Button variant="primary" onClick={handleOpenBook}>
            Book appointment
          </Button>
        }
      />

      <div className="toolbar">
        <div className="toolbar-search">
          <label className="sr-only" htmlFor="appointment-search">
            Search appointments
          </label>
          <input
            id="appointment-search"
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search patient, contact, reason, or doctor..."
          />
        </div>

        <div className="toolbar-field">
          <label className="sr-only" htmlFor="appointment-status-filter">
            Filter by status
          </label>
          <select
            id="appointment-status-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="toolbar-field">
          <label className="sr-only" htmlFor="appointment-doctor-filter">
            Filter by doctor
          </label>
          <select
            id="appointment-doctor-filter"
            value={doctorFilter}
            onChange={(event) => setDoctorFilter(event.target.value)}
          >
            <option value="">All doctors</option>
            {doctors.map((doctor) => (
              <option key={doctor.id} value={String(doctor.id)}>
                {doctor.name}
                {doctor.is_active ? "" : " (Inactive)"}
              </option>
            ))}
          </select>
        </div>

        <div className="toolbar-field">
          <label className="sr-only" htmlFor="appointment-date-filter">
            Filter by date
          </label>
          <input
            id="appointment-date-filter"
            type="date"
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value)}
            className="tabular-nums"
          />
        </div>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={handleClearFilters}>
            Clear filters
          </Button>
        )}
      </div>

      {isLoading ? (
        <StateDisplay variant="loading" title="Loading appointments" />
      ) : errorMessage ? (
        <StateDisplay
          variant="error"
          title="Could not load appointments"
          description={errorMessage}
          actionLabel="Try again"
          onAction={refreshAppointments}
        />
      ) : appointments.length === 0 ? (
        <StateDisplay
          variant="empty"
          title={
            hasActiveFilters
              ? "No appointments match these filters"
              : "No appointments yet"
          }
          description={
            hasActiveFilters
              ? "Try a different search or clear the filters to see all appointments."
              : "Book the first appointment to start the clinic schedule."
          }
          actionLabel={hasActiveFilters ? "Clear filters" : "Book appointment"}
          onAction={hasActiveFilters ? handleClearFilters : handleOpenBook}
        />
      ) : (
        <Card padding="none">
          <Table
            columns={[
              "Patient",
              "Doctor",
              "Date & time",
              "Reason",
              "Status",
              "Actions",
            ]}
            rows={appointments}
            keyField="id"
            renderRow={(appointment) => [
              <div className="cell-stack" key="patient">
                <span className="cell-primary">
                  {appointment.patient_name}
                </span>
                <span className="cell-secondary tabular-nums">
                  {appointment.patient_contact}
                </span>
              </div>,
              <div className="cell-stack" key="doctor">
                <span className="cell-primary">
                  {appointment.doctor_name}
                </span>
                <span className="cell-secondary">
                  {appointment.doctor_specialization}
                </span>
              </div>,
              <div className="cell-stack tabular-nums" key="date">
                <span className="cell-primary">
                  {formatDate(appointment.appointment_date)}
                </span>
                <span className="cell-secondary">
                  {appointment.start_time} ·{" "}
                  {appointment.duration_minutes} min
                </span>
              </div>,
              <span key="reason">{appointment.reason}</span>,
              <div className="status-cell" key="status">
                <Badge tone={appointment.status}>
                  {formatStatus(appointment.status)}
                </Badge>
                <select
                  className="status-select"
                  aria-label={`Status for ${appointment.patient_name}`}
                  value={appointment.status}
                  onChange={(event) =>
                    handleStatusChange(appointment, event.target.value)
                  }
                  disabled={updatingId === appointment.id}
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>,
              <div className="table-actions" key="actions">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleOpenEdit(appointment)}
                >
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="btn--danger-text"
                  onClick={() => setAppointmentToDelete(appointment)}
                >
                  Delete
                </Button>
              </div>,
            ]}
          />
        </Card>
      )}

      <Modal
        isOpen={isFormOpen}
        title={editingAppointment ? "Edit appointment" : "Book appointment"}
        onClose={handleCloseForm}
        size="lg"
      >
        {isFormOpen && (
          <AppointmentForm
            appointment={editingAppointment}
            doctors={doctors}
            onSubmit={handleSaveAppointment}
            onCancel={handleCloseForm}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(appointmentToDelete)}
        title="Delete appointment"
        message={
          appointmentToDelete
            ? `Delete the appointment for ${appointmentToDelete.patient_name} with ${appointmentToDelete.doctor_name} on ${formatDate(appointmentToDelete.appointment_date)} at ${appointmentToDelete.start_time}? This cannot be undone.`
            : ""
        }
        confirmLabel="Delete appointment"
        loading={isDeleting}
        onConfirm={handleDeleteAppointment}
        onCancel={() => {
          if (!isDeleting) {
            setAppointmentToDelete(null);
          }
        }}
      />
    </>
  );
}
