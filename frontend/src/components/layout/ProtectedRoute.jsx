import { Navigate, Outlet } from "react-router-dom";
import { isSignedIn } from "../../services/auth.js";

export default function ProtectedRoute() {
  if (!isSignedIn()) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
