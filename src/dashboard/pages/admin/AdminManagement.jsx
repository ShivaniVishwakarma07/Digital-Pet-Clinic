import { useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Pencil,
  Trash2,
  RefreshCw,
  Users,
  PawPrint,
  Stethoscope,
  CalendarDays,
} from "lucide-react";
import { supabase } from "../../../lib/supabase.js";
import { useLoad } from "../../lib/useLoad.js";
import { AddVetModal } from "../../components/modals.jsx";

const CONFIG = {
  users: {
    title: "Pet Parents",
    description: "Review parent accounts and manage account status.",
    icon: Users,
  },
  pets: {
    title: "Pets",
    description: "Review registered pets and update basic pet details.",
    icon: PawPrint,
  },
  veterinarians: {
    title: "Veterinarians",
    description: "Manage veterinarian profiles and availability.",
    icon: Stethoscope,
  },
  consultations: {
    title: "Consultations",
    description: "Review bookings and update consultation status.",
    icon: CalendarDays,
  },
  appointments: {
    title: "Appointments",
    description: "Review and manage consultation appointments.",
    icon: CalendarDays,
  },
};

async function loadRows(section) {
  let query;
  if (section === "users")
    query = supabase
      .from("profiles")
      .select("id, full_name, role, status")
      .eq("role", "parent")
      .order("full_name");
  else if (section === "pets")
    query = supabase
      .from("pets")
      .select(
        "id, owner_id, name, species, breed, gender, date_of_birth, weight_kg",
      )
      .order("created_at", { ascending: false });
  else if (section === "veterinarians")
    query = supabase
      .from("veterinarians")
      .select(
        "id, full_name, specialization, email, phone, consultation_fee, status",
      )
      .order("full_name");
  else
    query = supabase
      .from("consultations")
      .select(
        "id, ticket, type, status, scheduled_at, pet:pets(name), parent:profiles!parent_id(full_name), vet:veterinarians(full_name)",
      )
      .order("scheduled_at", { ascending: false });
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data || [];
}

export default function AdminManagement() {
  const section = useLocation().pathname.split("/").filter(Boolean).pop();
  const config = CONFIG[section] || CONFIG.consultations;
  const { data, loading, error, reload } = useLoad(
    () => loadRows(section),
    [section],
  );
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [addVet, setAddVet] = useState(false);
  const Icon = config.icon;

  const run = async (id, action) => {
    setBusy(id);
    setNotice("");
    setActionError("");
    try {
      await action();
      setNotice("Changes saved successfully.");
      reload();
    } catch (err) {
      setActionError(err.message || "The action could not be completed.");
    } finally {
      setBusy("");
    }
  };

  const editParent = (row) => {
    const value = window.prompt("Update parent name:", row.full_name || "");
    if (value === null) return;
    run(row.id, async () => {
      const { error } = await supabase
        .from("profiles")
        .update({ full_name: value.trim() })
        .eq("id", row.id)
        .eq("role", "parent");
      if (error) throw error;
    });
  };
  const toggleParent = (row) =>
    run(row.id, async () => {
      const { error } = await supabase
        .from("profiles")
        .update({ status: row.status === "suspended" ? "active" : "suspended" })
        .eq("id", row.id)
        .eq("role", "parent");
      if (error) throw error;
    });
  const editPet = (row) => {
    const value = window.prompt("Update pet name:", row.name || "");
    if (value === null) return;
    run(row.id, async () => {
      const { error } = await supabase
        .from("pets")
        .update({ name: value.trim() })
        .eq("id", row.id);
      if (error) throw error;
    });
  };
  const deletePet = (row) => {
    if (
      !window.confirm(
        `Delete ${row.name || "this pet"}? Related records may prevent deletion.`,
      )
    )
      return;
    run(row.id, async () => {
      const { error } = await supabase.from("pets").delete().eq("id", row.id);
      if (error) throw error;
    });
  };
  const toggleVet = (row) =>
    run(row.id, async () => {
      const { error } = await supabase
        .from("veterinarians")
        .update({ status: row.status === "active" ? "inactive" : "active" })
        .eq("id", row.id);
      if (error) throw error;
    });
  const editVet = (row) => {
    const value = window.prompt(
      "Update veterinarian name:",
      row.full_name || "",
    );
    if (value === null) return;
    run(row.id, async () => {
      const { error } = await supabase
        .from("veterinarians")
        .update({ full_name: value.trim() })
        .eq("id", row.id);
      if (error) throw error;
    });
  };
  const updateConsultation = (row, status) =>
    run(row.id, async () => {
      const { error } = await supabase
        .from("consultations")
        .update({ status })
        .eq("id", row.id);
      if (error) throw error;
    });

  if (loading && !data)
    return (
      <p className="p-6 text-slate-500">
        Loading {config.title.toLowerCase()}…
      </p>
    );

  return (
    <div className="mx-auto max-w-[1450px] space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[#0077b6]">
            <Icon size={20} />
            <span className="text-sm font-semibold">Admin Management</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900">
            {config.title}
          </h1>
          <p className="mt-1 text-slate-500">{config.description}</p>
        </div>
        {section === "veterinarians" && (
          <button
            onClick={() => setAddVet(true)}
            className="rounded-xl bg-[#0077b6] px-4 py-3 text-sm font-semibold text-white"
          >
            Add Veterinarian
          </button>
        )}
        <button
          onClick={reload}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700"
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>
      {notice && (
        <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
          {notice}
        </p>
      )}
      {(error || actionError) && (
        <p
          className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
          role="alert"
        >
          {actionError || error}
        </p>
      )}
      {loading && <p className="text-sm text-slate-500">Refreshing records…</p>}
      <div className="dash-card overflow-hidden">
        {!data?.length ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500">
            No records found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  {(section === "users"
                    ? ["Parent", "Role", "Status", "Actions"]
                    : section === "pets"
                      ? ["Pet", "Species", "Breed", "Owner ID", "Actions"]
                      : section === "veterinarians"
                        ? [
                            "Veterinarian",
                            "Specialization",
                            "Email",
                            "Status",
                            "Actions",
                          ]
                        : [
                            "Booking",
                            "Pet",
                            "Parent",
                            "Veterinarian",
                            "Date & Time",
                            "Status",
                          ]
                  ).map((h) => (
                    <th key={h} className="px-4 py-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((row) => (
                  <tr key={row.id} className="border-t border-slate-100">
                    {section === "users" ? (
                      <>
                        <td className="px-4 py-4 font-semibold text-slate-800">
                          {row.full_name || "—"}
                        </td>
                        <td className="px-4 py-4 capitalize">{row.role}</td>
                        <td className="px-4 py-4 capitalize">
                          {row.status || "active"}
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex gap-2">
                            <button
                              disabled={busy === row.id}
                              onClick={() => editParent(row)}
                              className="rounded-lg border px-3 py-2 text-xs"
                            >
                              Edit name
                            </button>
                            <button
                              disabled={busy === row.id}
                              onClick={() => toggleParent(row)}
                              className="rounded-lg border px-3 py-2 text-xs"
                            >
                              {row.status === "suspended"
                                ? "Activate"
                                : "Suspend"}
                            </button>
                          </div>
                        </td>
                      </>
                    ) : section === "pets" ? (
                      <>
                        <td className="px-4 py-4 font-semibold text-slate-800">
                          {row.name}
                        </td>
                        <td className="px-4 py-4 capitalize">{row.species}</td>
                        <td className="px-4 py-4">{row.breed || "—"}</td>
                        <td className="px-4 py-4 text-xs text-slate-500">
                          {row.owner_id}
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex gap-2">
                            <button
                              disabled={busy === row.id}
                              onClick={() => editPet(row)}
                              className="rounded-lg border px-3 py-2 text-xs"
                            >
                              <Pencil size={13} className="inline" /> Edit
                            </button>
                            <button
                              disabled={busy === row.id}
                              onClick={() => deletePet(row)}
                              className="rounded-lg border border-red-100 px-3 py-2 text-xs text-red-600"
                            >
                              <Trash2 size={13} className="inline" /> Delete
                            </button>
                          </div>
                        </td>
                      </>
                    ) : section === "veterinarians" ? (
                      <>
                        <td className="px-4 py-4 font-semibold text-slate-800">
                          {row.full_name}
                        </td>
                        <td className="px-4 py-4">
                          {row.specialization || "—"}
                        </td>
                        <td className="px-4 py-4">{row.email || "—"}</td>
                        <td className="px-4 py-4 capitalize">
                          {row.status || "active"}
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex gap-2">
                            <button
                              disabled={busy === row.id}
                              onClick={() => editVet(row)}
                              className="rounded-lg border px-3 py-2 text-xs"
                            >
                              Edit
                            </button>
                            <button
                              disabled={busy === row.id}
                              onClick={() => toggleVet(row)}
                              className="rounded-lg border px-3 py-2 text-xs"
                            >
                              {row.status === "active"
                                ? "Deactivate"
                                : "Activate"}
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-4 py-4 font-semibold text-slate-800">
                          {row.ticket ? `C-${row.ticket}` : row.id.slice(0, 8)}
                          <span className="block text-xs font-normal capitalize text-slate-500">
                            {row.type || "Consultation"}
                          </span>
                        </td>
                        <td className="px-4 py-4">{row.pet?.name || "—"}</td>
                        <td className="px-4 py-4">
                          {row.parent?.full_name || "—"}
                        </td>
                        <td className="px-4 py-4">
                          {row.vet?.full_name || "—"}
                        </td>
                        <td className="px-4 py-4">
                          {row.scheduled_at
                            ? new Date(row.scheduled_at).toLocaleString()
                            : "—"}
                        </td>
                        <td className="px-4 py-4">
                          <select
                            value={row.status || "scheduled"}
                            disabled={busy === row.id}
                            onChange={(e) =>
                              updateConsultation(row, e.target.value)
                            }
                            className="rounded-lg border border-slate-200 px-2 py-2 text-xs"
                          >
                            <option value="scheduled">Scheduled</option>
                            <option value="in_progress">In progress</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {addVet && (
        <AddVetModal
          onClose={() => setAddVet(false)}
          onSaved={() => {
            setAddVet(false);
            reload();
          }}
        />
      )}
    </div>
  );
}
