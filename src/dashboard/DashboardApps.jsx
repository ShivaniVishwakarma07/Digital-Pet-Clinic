import { Route, Routes } from "react-router-dom";
import "./dashboard.css";
import { DashboardAuthProvider } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import ComingSoon from "./pages/ComingSoon.jsx";
import ParentLayout from "./pages/parent/ParentLayout.jsx";
import ParentDashboard from "./pages/parent/ParentDashboard.jsx";
import AdminDashboard, { AdminLayout } from "./pages/admin/AdminDashboard.jsx";

// Mounted by the website router at /parent/* and /admin/*
export function ParentApp() {
  return (
    <DashboardAuthProvider>
      <Routes>
        <Route
          element={
            <ProtectedRoute role="parent">
              <ParentLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<ParentDashboard />} />
          <Route path="*" element={<ComingSoon />} />
        </Route>
      </Routes>
    </DashboardAuthProvider>
  );
}

export function AdminApp() {
  return (
    <DashboardAuthProvider>
      <Routes>
        <Route
          element={
            <ProtectedRoute role="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="*" element={<ComingSoon />} />
        </Route>
      </Routes>
    </DashboardAuthProvider>
  );
}
