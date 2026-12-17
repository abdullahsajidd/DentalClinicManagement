import { Navigate, useNavigate } from "react-router-dom";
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
          <span className="brand-mark" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M12 6v12M6 12h12" />
            </svg>
          </span>
          <div>
            <h1 className="login-title">BrightSmile Dental Clinic</h1>
            <p className="login-subtitle">
              Demo clinic staff portal. Sign in as Reception Desk to manage
              doctors and appointments.
            </p>
          </div>
          <Button variant="primary" size="md" onClick={handleEnter}>
            Enter clinic portal
          </Button>
        </div>
      </Card>
    </main>
  );
}
