import { useEffect, useState } from "react";
import PageHeader from "../components/layout/PageHeader.jsx";
import DoctorDetailModal from "../components/doctors/DoctorDetailModal.jsx";
import DoctorForm from "../components/doctors/DoctorForm.jsx";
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
  createDoctor,
  deleteDoctor,
  getDoctors,
  updateDoctor,
} from "../services/api.js";

const FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export default function DoctorsPage() {
  const { showToast } = useToast();
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [doctors, setDoctors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [refreshToken, setRefreshToken] = useState(0);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [viewingDoctorId, setViewingDoctorId] = useState(null);
  const [doctorToDelete, setDoctorToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [searchInput]);

  useEffect(() => {
    let isCurrent = true;

    const loadDoctors = async () => {
      setIsLoading(true);
      setErrorMessage("");

      const params = {};
      if (debouncedSearch) {
        params.search = debouncedSearch;
      }
      if (activeFilter === "active") {
        params.active = true;
      } else if (activeFilter === "inactive") {
        params.active = false;
      }

      try {
        const response = await getDoctors(params);
        if (isCurrent) {
          setDoctors(response.data);
        }
      } catch (error) {
        if (isCurrent) {
          setErrorMessage(
            error instanceof ApiError
              ? error.message
              : "Could not load doctors. Please try again."
          );
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    };

    loadDoctors();

    return () => {
      isCurrent = false;
    };
  }, [debouncedSearch, activeFilter, refreshToken]);

  const refreshDoctors = () => {
    setRefreshToken((token) => token + 1);
  };

  const hasActiveFilters =
    Boolean(debouncedSearch) || activeFilter !== "all";

  const handleClearFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setActiveFilter("all");
  };

  const handleOpenAdd = () => {
    setEditingDoctor(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (doctor) => {
    setEditingDoctor(doctor);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingDoctor(null);
  };

  const handleSaveDoctor = async (payload) => {
    if (editingDoctor) {
      const response = await updateDoctor(editingDoctor.id, payload);
      handleCloseForm();
      showToast(`Saved changes to ${response.data.name}.`);
    } else {
      const response = await createDoctor(payload);
      handleCloseForm();
      showToast(`Added ${response.data.name}.`);
    }

    refreshDoctors();
  };

  const handleDeleteDoctor = async () => {
    if (!doctorToDelete) {
      return;
    }

    const doctorName = doctorToDelete.name;
    setIsDeleting(true);

    try {
      await deleteDoctor(doctorToDelete.id);
      setDoctorToDelete(null);
      showToast(`Deleted ${doctorName}.`);
      refreshDoctors();
    } catch (error) {
      // Includes 409 DOCTOR_HAS_APPOINTMENTS with the clinic-safe explanation.
      if (error instanceof ApiError) {
        showToast(error.message, "error");
      } else {
        showToast("Could not delete the doctor. Please try again.", "error");
      }
      setDoctorToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Doctors"
        subtitle="Manage clinic doctors and their availability."
        action={
          <Button variant="primary" onClick={handleOpenAdd}>
            Add doctor
          </Button>
        }
      />

      <div className="toolbar">
        <div className="toolbar-search">
          <label className="sr-only" htmlFor="doctor-search">
            Search doctors
          </label>
          <input
            id="doctor-search"
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by name, specialization, or email..."
          />
        </div>

        <div
          className="segmented"
          role="group"
          aria-label="Filter by active status"
        >
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`segmented-button${
                activeFilter === option.value
                  ? " segmented-button--active"
                  : ""
              }`}
              aria-pressed={activeFilter === option.value}
              onClick={() => setActiveFilter(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <StateDisplay variant="loading" title="Loading doctors" />
      ) : errorMessage ? (
        <StateDisplay
          variant="error"
          title="Could not load doctors"
          description={errorMessage}
          actionLabel="Try again"
          onAction={refreshDoctors}
        />
      ) : doctors.length === 0 ? (
        <StateDisplay
          variant="empty"
          title={
            hasActiveFilters
              ? "No doctors match these filters"
              : "No doctors yet"
          }
          description={
            hasActiveFilters
              ? "Try a different search or clear the filters to see all doctors."
              : "Add the first doctor to start building the clinic directory."
          }
          actionLabel={hasActiveFilters ? "Clear filters" : "Add doctor"}
          onAction={hasActiveFilters ? handleClearFilters : handleOpenAdd}
        />
      ) : (
        <Card padding="none">
          <Table
            columns={[
              "Doctor",
              "Specialization",
              "Phone",
              "Availability",
              "Status",
              { label: "Actions", align: "right" },
            ]}
            rows={doctors}
            keyField="id"
            renderRow={(doctor) => [
              <div className="cell-stack" key="doctor">
                <span className="cell-primary">{doctor.name}</span>
                <span className="cell-secondary">{doctor.email}</span>
              </div>,
              <span key="specialization">{doctor.specialization}</span>,
              <span className="tabular-nums" key="phone">
                {doctor.phone}
              </span>,
              <span key="availability">{doctor.availability}</span>,
              <Badge
                key="status"
                tone={doctor.is_active ? "active" : "inactive"}
              >
                {doctor.is_active ? "Active" : "Inactive"}
              </Badge>,
              <div className="table-actions" key="actions">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewingDoctorId(doctor.id)}
                >
                  View
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleOpenEdit(doctor)}
                >
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="btn--danger-text"
                  onClick={() => setDoctorToDelete(doctor)}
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
        title={editingDoctor ? "Edit doctor" : "Add doctor"}
        onClose={handleCloseForm}
        size="lg"
      >
        {isFormOpen && (
          <DoctorForm
            doctor={editingDoctor}
            onSubmit={handleSaveDoctor}
            onCancel={handleCloseForm}
          />
        )}
      </Modal>

      <DoctorDetailModal
        doctorId={viewingDoctorId}
        isOpen={Boolean(viewingDoctorId)}
        onClose={() => setViewingDoctorId(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(doctorToDelete)}
        title="Delete doctor"
        message={
          doctorToDelete
            ? `Delete ${doctorToDelete.name}? This permanently removes the doctor record. Doctors with existing appointments cannot be deleted.`
            : ""
        }
        confirmLabel="Delete doctor"
        loading={isDeleting}
        onConfirm={handleDeleteDoctor}
        onCancel={() => {
          if (!isDeleting) {
            setDoctorToDelete(null);
          }
        }}
      />
    </>
  );
}
