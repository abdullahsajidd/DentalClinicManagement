import PageHeader from "../components/layout/PageHeader.jsx";
import Card from "../components/ui/Card.jsx";

export default function AppointmentsPage() {
  return (
    <>
      <PageHeader
        title="Appointments"
        subtitle="Track every booking and prevent schedule conflicts."
      />
      <Card
        title="Appointment schedule"
        subtitle="Filters, booking, and status controls arrive in Phase 7."
      >
        <p className="placeholder-note">
          The clinic shell and reusable components are in place. This page
          becomes live in Phase 7.
        </p>
      </Card>
    </>
  );
}
