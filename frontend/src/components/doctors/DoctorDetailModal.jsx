import { useEffect, useState } from "react";
import Badge from "../ui/Badge.jsx";
import Modal from "../ui/Modal.jsx";
import StateDisplay from "../ui/StateDisplay.jsx";
import Table from "../ui/Table.jsx";
import { ApiError, getDoctorById } from "../../services/api.js";
import { formatDate, formatStatus } from "../../utils/formatters.js";

export default function DoctorDetailModal({ doctorId, isOpen, onClose }) {
  const [doctor, setDoctor] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    if (!isOpen || !doctorId) {
      return undefined;
    }

    let isCurrent = true;
    setIsLoading(true);
    setErrorMessage("");
    setDoctor(null);

    getDoctorById(doctorId)
      .then((response) => {
        if (isCurrent) {
          setDoctor(response.data);
        }
      })
      .catch((error) => {
        if (isCurrent) {
          setErrorMessage(
            error instanceof ApiError
              ? error.message
              : "Could not load doctor details. Please try again."
          );
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoading(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [isOpen, doctorId, reloadToken]);

  return (
    <Modal
      isOpen={isOpen}
      title={doctor ? doctor.name : "Doctor details"}
      onClose={onClose}
      size="lg"
    >
      {isLoading ? (
        <StateDisplay variant="loading" title="Loading doctor details" />
      ) : errorMessage ? (
        <StateDisplay
          variant="error"
          title="Could not load doctor details"
          description={errorMessage}
          actionLabel="Try again"
          onAction={() => setReloadToken((token) => token + 1)}
        />
      ) : doctor ? (
        <div className="doctor-detail">
          <div className="doctor-detail-header">
            <div>
              <h3 className="doctor-detail-name">{doctor.name}</h3>
              <p className="doctor-detail-specialization">
                {doctor.specialization}
              </p>
            </div>
            <Badge tone={doctor.is_active ? "active" : "inactive"}>
              {doctor.is_active ? "Active" : "Inactive"}
            </Badge>
          </div>

          <dl className="detail-grid">
            <div>
              <dt className="detail-term">Email</dt>
              <dd className="detail-value">{doctor.email}</dd>
            </div>
            <div>
              <dt className="detail-term">Phone</dt>
              <dd className="detail-value tabular-nums">{doctor.phone}</dd>
            </div>
            <div className="detail-item--full">
              <dt className="detail-term">Availability</dt>
              <dd className="detail-value">{doctor.availability}</dd>
            </div>
          </dl>

          <section className="doctor-detail-section">
            <div className="doctor-detail-section-header">
              <h3 className="section-title">Scheduled appointments</h3>
              <span className="section-count tabular-nums">
                {doctor.appointments.length}
              </span>
            </div>

            {doctor.appointments.length === 0 ? (
              <StateDisplay
                variant="empty"
                title="No appointments yet"
                description="This doctor has no scheduled appointments."
              />
            ) : (
              <Table
                columns={["Patient", "Date & time", "Reason", "Status"]}
                rows={doctor.appointments}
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
                  <Badge key="status" tone={appointment.status}>
                    {formatStatus(appointment.status)}
                  </Badge>,
                ]}
              />
            )}
          </section>
        </div>
      ) : null}
    </Modal>
  );
}
