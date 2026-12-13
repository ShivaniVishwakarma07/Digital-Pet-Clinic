import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  Download,
  Plus,
  Eye,
  Pencil,
  MoreHorizontal,
  CheckCircle2,
  Clock3,
  Ban,
  PawPrint,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { supabase } from "../../../lib/supabase.js";

const PAGE_SIZE = 8;

function initials(name = "") {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "P"
  );
}

function dateLabel(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function timeLabel(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatusBadge({ status }) {
  const value = (status || "active").toLowerCase();
  const style =
    value === "active"
      ? "bg-emerald-50 text-emerald-700"
      : value === "pending"
        ? "bg-amber-50 text-amber-700"
        : "bg-rose-50 text-rose-700";
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${style}`}
    >
      {value}
    </span>
  );
}

async function loadParents() {
  const [parentsResult, petsResult, consultationsResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, email, phone, status, created_at")
      .eq("role", "parent")
      .order("created_at", { ascending: false }),
    supabase.from("pets").select("id, owner_id, name"),
    supabase
      .from("consultations")
      .select("parent_id, created_at")
      .order("created_at", { ascending: false }),
  ]);
  const error =
    parentsResult.error || petsResult.error || consultationsResult.error;
  if (error) throw new Error(error.message);
  const petsByOwner = new Map();
  for (const pet of petsResult.data || []) {
    const list = petsByOwner.get(pet.owner_id) || [];
    list.push(pet);
    petsByOwner.set(pet.owner_id, list);
  }
  const activityByParent = new Map();
  for (const item of consultationsResult.data || []) {
    if (!activityByParent.has(item.parent_id))
      activityByParent.set(item.parent_id, item.created_at);
  }
  return (parentsResult.data || []).map((parent) => ({
    ...parent,
    pets: petsByOwner.get(parent.id) || [],
    lastActivity: activityByParent.get(parent.id) || null,
  }));
}

function exportCsv(rows) {
  const columns = ["full_name", "email", "phone", "status", "created_at"];
  const csv = [
    columns.join(","),
    ...rows.map((row) =>
      columns
        .map((key) => `"${String(row[key] ?? "").replaceAll('"', '""')}"`)
        .join(","),
    ),
  ].join("\n");
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "digital-pet-clinic-parents.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export default function AdminPetParents() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [period, setPeriod] = useState("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setRows(await loadParents());
    } catch (err) {
      setError(err.message || "Unable to load pet parents.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(
    () =>
      rows.filter((row) => {
        const query = search.trim().toLowerCase();
        const matchesSearch =
          !query ||
          [
            row.full_name,
            row.email,
            row.phone,
            ...row.pets.map((pet) => pet.name),
          ].some((value) =>
            String(value || "")
              .toLowerCase()
              .includes(query),
          );
        const normalized = (row.status || "active").toLowerCase();
        const matchesStatus = status === "all" || normalized === status;
        const created = row.created_at ? new Date(row.created_at) : null;
        const days =
          period === "7"
            ? 7
            : period === "30"
              ? 30
              : period === "365"
                ? 365
                : null;
        const matchesPeriod =
          !days ||
          (created && Date.now() - created.getTime() <= days * 86400000);
        return matchesSearch && matchesStatus && matchesPeriod;
      }),
    [rows, search, status, period],
  );

  useEffect(() => setPage(1), [search, status, period]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const counts = {
    total: rows.length,
    active: rows.filter(
      (row) => (row.status || "active").toLowerCase() === "active",
    ).length,
    pending: rows.filter(
      (row) => (row.status || "").toLowerCase() === "pending",
    ).length,
    suspended: rows.filter(
      (row) => (row.status || "").toLowerCase() === "suspended",
    ).length,
  };

  const saveParent = async () => {
    if (!editing) return;
    setBusy(true);
    setError("");
    setNotice("");
    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        full_name: editing.full_name.trim(),
        phone: editing.phone.trim() || null,
        status: editing.status,
      })
      .eq("id", editing.id)
      .eq("role", "parent");
    setBusy(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setEditing(null);
    setNotice("Pet parent details updated.");
    await load();
  };

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-[#0875b9]">
            <Users size={19} /> Admin Management
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900">
            Pet Parents
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review parent accounts, their pets and manage account status.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => exportCsv(filtered)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold"
          >
            <Download size={16} /> Export
          </button>
          <button
            onClick={() =>
              setNotice(
                "Parent accounts must be created through the secure signup or invitation flow. Direct creation from this browser page is intentionally disabled.",
              )
            }
            className="inline-flex items-center gap-2 rounded-xl bg-[#0875b9] px-4 py-3 text-sm font-semibold text-white"
          >
            <Plus size={17} /> Add Pet Parent
          </button>
        </div>
      </div>

      {notice && (
        <div className="flex items-start justify-between gap-3 rounded-xl bg-sky-50 p-3 text-sm text-sky-800">
          <span>{notice}</span>
          <button onClick={() => setNotice("")}>
            <X size={16} />
          </button>
        </div>
      )}
      {error && (
        <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          [Users, "Total Pet Parents", counts.total, "bg-sky-50 text-sky-700"],
          [
            CheckCircle2,
            "Active",
            counts.active,
            "bg-emerald-50 text-emerald-700",
          ],
          [Clock3, "Pending", counts.pending, "bg-amber-50 text-amber-700"],
          [Ban, "Suspended", counts.suspended, "bg-rose-50 text-rose-700"],
        ].map(([Icon, label, value, tone]) => (
          <div
            key={label}
            className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
          >
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}
            >
              <Icon size={23} />
            </span>
            <div>
              <p className="text-sm text-slate-500">{label}</p>
              <strong className="text-2xl text-slate-900">
                {value.toLocaleString("en-IN")}
              </strong>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 xl:flex-row">
        <div className="relative flex-1">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, phone or pet name..."
            className="w-full rounded-full border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-sky-500"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="suspended">Suspended</option>
        </select>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
        >
          <option value="all">All Time</option>
          <option value="7">Last 7 Days</option>
          <option value="30">Last 30 Days</option>
          <option value="365">Last Year</option>
        </select>
        <button
          onClick={() => {
            setSearch("");
            setStatus("all");
            setPeriod("all");
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-600"
        >
          <RefreshCw size={15} /> Reset
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        {loading ? (
          <p className="p-10 text-center text-sm text-slate-500">
            Loading pet parents…
          </p>
        ) : pageRows.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">
            No pet parents found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                <tr>
                  {[
                    "",
                    "Pet Parent",
                    "Contact Details",
                    "Pets",
                    "Registered On",
                    "Last Activity",
                    "Status",
                    "Actions",
                  ].map((h, i) => (
                    <th key={i} className="px-4 py-4">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-t border-slate-100 hover:bg-slate-50/60"
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        aria-label={`Select ${row.full_name || "parent"}`}
                        className="h-4 w-4 rounded border-slate-300"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-100 text-sm font-bold text-sky-700">
                          {initials(row.full_name)}
                        </span>
                        <span>
                          <strong className="block text-slate-800">
                            {row.full_name || "Unnamed parent"}
                          </strong>
                          <small className="text-slate-500">
                            {row.email || "—"}
                          </small>
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="block">{row.phone || "—"}</span>
                      <small className="text-slate-500">
                        {row.email || "—"}
                      </small>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
                        <PawPrint size={13} />
                        {row.pets.length}{" "}
                        {row.pets.length === 1 ? "Pet" : "Pets"}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {dateLabel(row.created_at)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {timeLabel(row.lastActivity)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          title="View parent"
                          onClick={() => setSelected(row)}
                          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          title="Edit parent"
                          onClick={() =>
                            setEditing({
                              id: row.id,
                              full_name: row.full_name || "",
                              phone: row.phone || "",
                              status: row.status || "active",
                            })
                          }
                          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          title="More actions"
                          onClick={() =>
                            setEditing({
                              id: row.id,
                              full_name: row.full_name || "",
                              phone: row.phone || "",
                              status:
                                row.status === "suspended"
                                  ? "active"
                                  : "suspended",
                            })
                          }
                          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                        >
                          <MoreHorizontal size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-3 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <span>
          Showing {filtered.length ? (page - 1) * PAGE_SIZE + 1 : 0}–
          {Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} pet
          parents
        </span>
        <div className="flex items-center gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((v) => v - 1)}
            className="rounded-lg border p-2 disabled:opacity-40"
          >
            <ChevronLeft size={17} />
          </button>
          <span>
            Page {page} of {pageCount}
          </span>
          <button
            disabled={page >= pageCount}
            onClick={() => setPage((v) => v + 1)}
            className="rounded-lg border p-2 disabled:opacity-40"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
          onMouseDown={(e) => e.target === e.currentTarget && setSelected(null)}
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold">Pet Parent Details</h2>
              <button onClick={() => setSelected(null)}>
                <X />
              </button>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-100 font-bold text-sky-700">
                {initials(selected.full_name)}
              </span>
              <div>
                <strong>{selected.full_name || "Unnamed parent"}</strong>
                <p className="text-sm text-slate-500">{selected.email}</p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-slate-50 p-3">
                <small className="text-slate-500">Phone</small>
                <p>{selected.phone || "—"}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <small className="text-slate-500">Status</small>
                <p className="capitalize">{selected.status || "active"}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <small className="text-slate-500">Registered</small>
                <p>{dateLabel(selected.created_at)}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <small className="text-slate-500">Pets</small>
                <p>{selected.pets.length}</p>
              </div>
            </div>
            <h3 className="mt-5 font-semibold">Registered Pets</h3>
            {selected.pets.length ? (
              <ul className="mt-2 space-y-2">
                {selected.pets.map((pet) => (
                  <li
                    key={pet.id}
                    className="rounded-lg bg-slate-50 px-3 py-2 text-sm"
                  >
                    {pet.name}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-slate-500">No pets registered.</p>
            )}
          </div>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Edit Pet Parent</h2>
              <button onClick={() => setEditing(null)}>
                <X />
              </button>
            </div>
            <label className="block text-sm font-medium">
              Full name
              <input
                value={editing.full_name}
                onChange={(e) =>
                  setEditing({ ...editing, full_name: e.target.value })
                }
                className="mt-1 w-full rounded-xl border px-3 py-2.5"
              />
            </label>
            <label className="block text-sm font-medium">
              Phone
              <input
                value={editing.phone}
                onChange={(e) =>
                  setEditing({ ...editing, phone: e.target.value })
                }
                className="mt-1 w-full rounded-xl border px-3 py-2.5"
              />
            </label>
            <label className="block text-sm font-medium">
              Account status
              <select
                value={editing.status}
                onChange={(e) =>
                  setEditing({ ...editing, status: e.target.value })
                }
                className="mt-1 w-full rounded-xl border px-3 py-2.5"
              >
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="suspended">Suspended</option>
              </select>
            </label>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditing(null)}
                className="rounded-xl border px-4 py-2.5"
              >
                Cancel
              </button>
              <button
                disabled={busy || !editing.full_name.trim()}
                onClick={saveParent}
                className="rounded-xl bg-[#0875b9] px-4 py-2.5 font-semibold text-white disabled:opacity-50"
              >
                {busy ? "Saving…" : "Save changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
