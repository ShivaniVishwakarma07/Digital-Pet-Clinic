import {
  Award,
  Bell,
  CalendarDays,
  CreditCard,
  FileText,
  FolderOpen,
  Headphones,
  Heart,
  LayoutDashboard,
  PawPrint,
  Pill,
  Settings,
} from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout.jsx";

const links = [
  { to: "/parent", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/parent/pets", label: "My Pets", icon: PawPrint },
  { to: "/parent/consultations", label: "Consultations", icon: CalendarDays },
  { to: "/parent/records", label: "Medical Records", icon: FolderOpen },
  { to: "/parent/prescriptions", label: "Prescriptions", icon: Pill },
  { to: "/parent/vaccinations", label: "Vaccination & Reminders", icon: Bell },
  { to: "/parent/certificates", label: "Certificates", icon: Award },
  { to: "/parent/payments", label: "Payments", icon: CreditCard },
  { to: "/parent/doctors", label: "Saved Doctors", icon: Heart },
  { to: "/parent/support", label: "Support", icon: Headphones },
  { to: "/parent/settings", label: "Profile & Settings", icon: Settings },
];

const Help = (
  <>
    <PawPrint className="mb-2 text-[#0077b6]" />
    <p className="font-bold">Need Help?</p>
    <p className="mb-3 text-sm text-slate-600">Chat with our pet care team.</p>
    <button className="rounded-full bg-[#0077b6] px-4 py-2 text-sm font-semibold text-white">
      Start Chat →
    </button>
  </>
);

export default function ParentLayout() {
  return (
    <DashboardLayout
      links={links}
      searchPlaceholder="Search doctors, services, or pet care topics..."
      support={Help}
    />
  );
}
