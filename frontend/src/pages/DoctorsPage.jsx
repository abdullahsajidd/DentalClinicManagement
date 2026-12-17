import PageHeader from "../components/layout/PageHeader.jsx";
import Card from "../components/ui/Card.jsx";

export default function DoctorsPage() {
  return (
    <>
      <PageHeader
        title="Doctors"
        subtitle="Manage clinic doctors and their availability."
      />
      <Card
        title="Doctors directory"
        subtitle="Doctor search, profiles, and editing arrive in Phase 6."
      >
        <p className="placeholder-note">
          The clinic shell and reusable components are in place. This page
          becomes live in Phase 6.
        </p>
      </Card>
    </>
  );
}
