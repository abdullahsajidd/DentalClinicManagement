import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageHeader from "../components/layout/PageHeader.jsx";
import Badge from "../components/ui/Badge.jsx";
import Button from "../components/ui/Button.jsx";
import Card from "../components/ui/Card.jsx";
import StatCard from "../components/ui/StatCard.jsx";
import StateDisplay from "../components/ui/StateDisplay.jsx";
import Table from "../components/ui/Table.jsx";
import { ApiError, getDashboard } from "../services/api.js";
import { formatDate, formatStatus } from "../utils/formatters.js";

export default function DashboardPage() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await getDashboard();
      setSummary(response.data);
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : "Could not load the clinic overview. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const openNewAppointment = () => {
    navigate("/appointments?new=1");
  };

  return (
    <>
      <PageHeader
        title="Clinic overview"
        subtitle="Live schedule and doctor summary for today."
        action={
          <>
            <Button variant="secondary" onClick={() => navigate("/doctors")}>
              View doctors
            </Button>
            <Button variant="primary" onClick={openNewAppointment}>
              Book appointment
            </Button>
          </>
        }
      />

      {isLoading ? (
        <StateDisplay variant="loading" title="Loading clinic overview" />
      ) : errorMessage ? (
        <StateDisplay
          variant="error"
          title="Could not load clinic overview"
          description={errorMessage}
          actionLabel="Try again"
          onAction={loadDashboard}
        />
      ) : (
        <>
          <div className="stat-grid">
            <StatCard
              label="Total doctors"
              value={summary.stats.totalDoctors}
              hint={`${summary.stats.activeDoctors} active`}
              accent
            />
            <StatCard
              label="Upcoming appointments"
              value={summary.stats.upcomingAppointments}
              hint="Scheduled ahead"
            />
            <StatCard
              label="Today's appointments"
              value={summary.stats.todaysAppointments}
              hint="Across the clinic"
            />
            <StatCard
              label="Pending approval"
              value={summary.stats.pendingAppointments}
              hint="Needs confirmation"
            />
          </div>

          <div className="dashboard-section">
            <Card
              title="Upcoming & recent appointments"
              subtitle="Next visits and latest activity across the clinic."
              action={
                <Link className="text-link" to="/appointments">
                  View all
                </Link>
              }
              padding={
                summary.recentAppointments.length === 0 ? "md" : "none"
              }
            >
              {summary.recentAppointments.length === 0 ? (
                <StateDisplay
                  variant="empty"
                  title="No appointments yet"
                  description="Book the first appointment to see it here."
                  actionLabel="Book appointment"
                  onAction={openNewAppointment}
                />
              ) : (
                <Table
                  columns={[
                    "Patient",
                    "Doctor",
                    "Date & time",
                    "Reason",
                    "Status",
                  ]}
                  rows={summary.recentAppointments}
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
                    <Badge key="status" tone={appointment.status}>
                      {formatStatus(appointment.status)}
                    </Badge>,
                  ]}
                />
              )}
            </Card>
          </div>
        </>
      )}
    </>
  );
}
