import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { ROLE_HOME } from "../lib/roles.js";

export const Spinner = () => (
  <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
    Loading…
  </div>
);

// Only lets `role` users in. Not logged in -> the website /login page. Wrong role -> their own area.
// (This is for navigation only – the real protection is Row Level Security in the database.)
export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role)
    return <Navigate to={ROLE_HOME[user.role] || "/"} replace />;
  return children;
}
