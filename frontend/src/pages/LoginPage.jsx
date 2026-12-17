import { Navigate, useNavigate } from "react-router-dom";
import BrandLogo from "../components/ui/BrandLogo.jsx";
import Button from "../components/ui/Button.jsx";
import Card from "../components/ui/Card.jsx";
import { isSignedIn, signIn } from "../services/auth.js";

export default function LoginPage() {
  const navigate = useNavigate();

  if (isSignedIn()) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleEnter = () => {
    signIn();
    navigate("/dashboard", { replace: true });
  };

  return (
    <main className="login-page">
      <Card padding="lg" className="login-card">
        <div className="login-content">
          <div className="login-brand">
            <BrandLogo size={52} />
            <h1 className="login-title">BrightSmile Dental Clinic</h1>
          </div>
          <p className="login-subtitle">
            Demo clinic staff portal. Sign in as Reception Desk to manage
            doctors and appointments.
          </p>
          <Button variant="primary" size="md" onClick={handleEnter}>
            Enter clinic portal
          </Button>
        </div>
      </Card>
    </main>
  );
}
