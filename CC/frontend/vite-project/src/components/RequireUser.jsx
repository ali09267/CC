import { Navigate, Outlet } from "react-router-dom";
import { useUser } from "../UserContext";

export default function RequireUser() {
  const { currentUser, loading } = useUser();

  if (loading) {
    return <p className="muted">Restoring your session...</p>;
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
