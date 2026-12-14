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
import {
  MedicalRecords,
  Vaccinations,
  Certificates,
  Payments,
  SavedDoctors,
} from "./pages/parent/ParentRecords.jsx";
import Support from "./pages/parent/Support.jsx";
import AdminAppointments from "./pages/admin/AdminAppointments.jsx";
import AdminPetParents from "./pages/admin/AdminPetParents.jsx";
import AdminConsultations from "./pages/admin/AdminConsultations.jsx";
import AdminDataManagement from "./pages/admin/AdminDataManagement.jsx";
import AdminContentManagement from "./pages/admin/AdminContentManagement.jsx";
import AdminReports from "./pages/admin/AdminReports.jsx";
import AdminClinicalManagement from "./pages/admin/AdminClinicalManagement.jsx";
import AdminSettings from "./pages/admin/AdminSettings.jsx";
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
          <Route path="records" element={<MedicalRecords />} />
          <Route path="vaccinations" element={<Vaccinations />} />
          <Route path="certificates" element={<Certificates />} />
          <Route path="payments" element={<Payments />} />
          <Route path="doctors" element={<SavedDoctors />} />
          <Route path="support" element={<Support />} />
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
          <Route path="appointments" element={<AdminAppointments />} />
          <Route path="users" element={<AdminPetParents />} />
          <Route path="pets" element={<AdminDataManagement />} />
          <Route path="veterinarians" element={<AdminDataManagement />} />
          <Route path="prescriptions" element={<AdminClinicalManagement />} />
          <Route path="medical-records" element={<AdminClinicalManagement />} />
          <Route path="vaccinations" element={<AdminClinicalManagement />} />
          <Route path="payments" element={<AdminDataManagement />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="content" element={<AdminContentManagement />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="*" element={<ComingSoon />} />
        </Route>
      </Routes>
    </DashboardAuthProvider>
  );
}
