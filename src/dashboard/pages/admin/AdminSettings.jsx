import { useState } from "react";
import {
  Settings,
  Bell,
  ShieldCheck,
  UserRound,
  Building2,
  Save,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { supabase } from "../../../lib/supabase.js";

const sections = [
  {
    id: "clinic",
    label: "Clinic Information",
    icon: Building2,
    desc: "Manage the clinic name, contact details and address.",
  },
  {
    id: "profile",
    label: "Admin Profile",
    icon: UserRound,
    desc: "Your administrator account is protected by Supabase authentication.",
  },
  {
    id: "notifications",
    label: "Notifications",
    icon: Bell,
    desc: "Notification preferences for platform activity.",
  },
  {
    id: "security",
    label: "Security & Access",
    icon: ShieldCheck,
    desc: "Access is controlled by authenticated roles and Supabase Row Level Security.",
  },
  {
    id: "storage",
    label: "Document Storage",
    icon: Settings,
    desc: "Medical documents are stored in a private Supabase Storage bucket.",
  },
];
export default function AdminSettings() {
  const { user } = useAuth();
  const [active, setActive] = useState("clinic");
  const [clinic, setClinic] = useState({
    name: "Digital Pet Clinic",
    email: "",
    phone: "",
    address: "",
  });
  const [notice, setNotice] = useState("");
  const current = sections.find((x) => x.id === active);
  const Icon = current.icon;
  return (
    <div className="mx-auto max-w-[1300px] space-y-5">
      <header>
        <p className="flex items-center gap-2 text-sm font-semibold text-[#0877b7]">
          <Settings size={17} /> Administration
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your Digital Pet Clinic platform preferences.
        </p>
      </header>
      <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
        <nav className="dash-card h-fit p-2">
          {sections.map((s) => {
            const I = s.icon;
            return (
              <button
                key={s.id}
                onClick={() => setActive(s.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold ${active === s.id ? "bg-sky-50 text-[#0877b7]" : "text-slate-600 hover:bg-slate-50"}`}
              >
                <I size={18} />
                {s.label}
              </button>
            );
          })}
        </nav>
        <section className="dash-card p-5 sm:p-7">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-sky-50 p-3 text-[#0877b7]">
              <Icon size={22} />
            </span>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {current.label}
              </h2>
              <p className="text-sm text-slate-500">{current.desc}</p>
            </div>
          </div>
          {active === "clinic" && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[
                ["Clinic name", "name"],
                ["Contact email", "email"],
                ["Phone number", "phone"],
                ["Address", "address"],
              ].map(([label, key]) => (
                <label key={key} className="text-sm font-medium text-slate-700">
                  {label}
                  <input
                    value={clinic[key]}
                    onChange={(e) =>
                      setClinic((v) => ({ ...v, [key]: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 p-3"
                  />
                </label>
              ))}
              <button
                onClick={() =>
                  setNotice(
                    "These clinic details are currently a local form only. A persistent settings table is not present in your database yet.",
                  )
                }
                className="sm:col-span-2 inline-flex w-fit items-center gap-2 rounded-xl bg-[#0877b7] px-4 py-3 text-sm font-semibold text-white"
              >
                <Save size={16} />
                Save settings
              </button>
            </div>
          )}
          {active === "profile" && (
            <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm">
              <p>
                <b>Signed-in admin:</b> {user?.email || "—"}
              </p>
              <p className="mt-2 text-slate-500">
                Profile and role are managed by the existing authentication
                system.
              </p>
            </div>
          )}
          {active === "notifications" && (
            <div className="mt-6 space-y-3 text-sm text-slate-600">
              <p>
                In-app and email notification preferences are not stored in the
                current database schema.
              </p>
              <p>
                Vaccination reminders are currently calculated from each pet's
                due date and given date in the Parent Dashboard.
              </p>
            </div>
          )}
          {active === "security" && (
            <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
              Admin access uses the existing protected Admin route. Database
              access must continue to be enforced by Supabase RLS policies.
            </div>
          )}
          {active === "storage" && (
            <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
              <b>Required private bucket:</b> medical-documents
              <p className="mt-2">
                Uploaded medical records and prescriptions are stored here.
                Parents should receive access only to files belonging to their
                own account.
              </p>
            </div>
          )}
          {notice && (
            <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
              {notice}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
