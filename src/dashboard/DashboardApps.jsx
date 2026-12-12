import { Route, Routes } from "react-router-dom";
import "./dashboard.css";
import { DashboardAuthProvider } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import ComingSoon from "./pages/ComingSoon.jsx";
import ParentLayout from "./pages/parent/ParentLayout.jsx";
import ParentDashboard from "./pages/parent/ParentDashboard.jsx";
import MyPets from "./pages/parent/MyPets.jsx";
import Consultations from "./pages/parent/Consultations.jsx";
import Prescriptions from "./pages/parent/Prescriptions.jsx";
import ProfileSettings from "./pages/parent/ProfileSettings.jsx";
import AdminManagement from "./pages/admin/AdminManagement.jsx";
import AdminConsultations from "./pages/admin/AdminConsultations.jsx";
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
          <Route path="pets" element={<MyPets />} />
          <Route path="consultations" element={<Consultations />} />
          <Route path="prescriptions" element={<Prescriptions />} />
          <Route path="settings" element={<ProfileSettings />} />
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
          <Route path="consultations" element={<AdminConsultations />} />
          <Route path="appointments" element={<AdminManagement />} />
          <Route path="users" element={<AdminManagement />} />
          <Route path="pets" element={<AdminManagement />} />
          <Route path="veterinarians" element={<AdminManagement />} />
          <Route path="*" element={<ComingSoon />} />
        </Route>
      </Routes>
    </DashboardAuthProvider>
  );
}
