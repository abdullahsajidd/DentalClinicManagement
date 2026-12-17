import PageHeader from "../components/layout/PageHeader.jsx";
import Card from "../components/ui/Card.jsx";

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Clinic overview"
        subtitle="Live schedule and doctor summary for today."
      />
      <Card
        title="Dashboard"
        subtitle="Clinic metrics and recent appointments arrive in Phase 5."
      >
        <p className="placeholder-note">
          The clinic shell and reusable components are in place. This page
          becomes live in Phase 5.
        </p>
      </Card>
    </>
  );
}
