import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  PawPrint,
  Stethoscope,
  Pill,
  FileText,
  CreditCard,
  Search,
  RefreshCw,
  Download,
  Eye,
  Pencil,
  X,
  CheckCircle2,
  Clock3,
  AlertCircle,
  IndianRupee,
} from "lucide-react";
import { supabase } from "../../../lib/supabase.js";

const CONFIG = {
  pets: {
    title: "Pets",
    description:
      "Review registered pets, their owners and profile information.",
    icon: PawPrint,
    table: "pets",
    columns: [
      "Pet",
      "Species",
      "Breed",
      "Pet Parent",
      "Gender",
      "Weight",
      "Registered",
    ],
    search: ["name", "species", "breed"],
  },
  veterinarians: {
    title: "Veterinarians",
    description:
      "Manage veterinarian profiles, specializations and availability.",
    icon: Stethoscope,
    table: "veterinarians",
    columns: [
      "Veterinarian",
      "Specialization",
      "Email",
      "Phone",
      "Consultation Fee",
      "Status",
    ],
    search: ["full_name", "specialization", "email", "phone"],
  },
  prescriptions: {
    title: "Prescriptions",
    description:
      "Review prescriptions issued for pets and their consultations.",
    icon: Pill,
    table: "prescriptions",
    columns: [
      "Prescription",
      "Pet",
      "Pet Parent",
      "Veterinarian",
      "Issued On",
      "File",
    ],
    search: ["title", "details"],
  },
  "medical-records": {
    title: "Medical Records",
    description:
      "Review medical documents and notes associated with registered pets.",
    icon: FileText,
    table: "medical_records",
    columns: [
      "Record",
      "Pet",
      "Pet Parent",
      "Record Type",
      "Recorded On",
      "File",
    ],
    search: ["title", "record_type", "notes"],
  },
  payments: {
    title: "Payments",
    description: "Monitor consultation payments, amounts and payment status.",
    icon: CreditCard,
    table: "payments",
    columns: [
      "Payment",
      "Consultation",
      "Pet Parent",
      "Amount",
      "Method",
      "Paid On",
      "Status",
    ],
    search: ["method", "status"],
  },
};

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
const date = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";
const dateTime = (value) =>
  value
    ? new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";
const statusTone = (status) => {
  const s = String(status || "").toLowerCase();
  if (["active", "paid", "completed", "success"].includes(s))
    return "bg-green-100 text-green-700";
  if (["pending", "scheduled", "unpaid"].includes(s))
    return "bg-amber-100 text-amber-700";
  if (["suspended", "inactive", "failed", "cancelled", "refunded"].includes(s))
    return "bg-red-100 text-red-700";
  return "bg-sky-100 text-sky-700";
};

async function loadSection(section) {
  const cfg = CONFIG[section];
  const orderColumn =
    section === "pets"
      ? "created_at"
      : section === "veterinarians"
        ? "full_name"
        : section === "prescriptions"
          ? "issued_on"
          : section === "medical-records"
            ? "recorded_on"
            : "created_at";
  const { data, error } = await supabase
    .from(cfg.table)
    .select("*")
    .order(orderColumn, { ascending: false, nullsFirst: false });
  if (error) throw error;
  const rows = data || [];
  const ids = (key) => [...new Set(rows.map((r) => r[key]).filter(Boolean))];
  const [ownerIds, petIds, vetIds, parentIds, consultationIds] = [
    ids("owner_id"),
    ids("pet_id"),
    ids("vet_id"),
    ids("parent_id"),
    ids("consultation_id"),
  ];
  const fetchMap = async (table, key, list, fields) => {
    if (!list.length) return {};
    const result = await supabase.from(table).select(fields).in(key, list);
    if (result.error) throw result.error;
    return Object.fromEntries((result.data || []).map((r) => [r[key], r]));
  };
  const [owners, initialPets, vets, parents, consultations] = await Promise.all(
    [
      fetchMap("profiles", "id", ownerIds, "id,full_name,email,phone"),
      fetchMap(
        "pets",
        "id",
        petIds,
        "id,name,species,owner_id,image_url,photo_url",
      ),
      fetchMap("veterinarians", "id", vetIds, "id,full_name,specialization"),
      fetchMap("profiles", "id", parentIds, "id,full_name,email,phone"),
      fetchMap(
        "consultations",
        "id",
        consultationIds,
        "id,ticket,pet_id,parent_id,scheduled_at,status",
      ),
    ],
  );
  const linkedPetIds = [
    ...new Set(
      Object.values(consultations)
        .map((c) => c.pet_id)
        .filter(Boolean),
    ),
  ];
  const linkedPets = await fetchMap(
    "pets",
    "id",
    linkedPetIds,
    "id,name,species,owner_id,image_url,photo_url",
  );
  const pets = { ...initialPets, ...linkedPets };
  return rows.map((r) => ({
    ...r,
    owner: owners[r.owner_id] || null,
    pet:
      pets[r.pet_id] ||
      pets[consultations[r.consultation_id]?.pet_id] ||
      (section === "pets" ? r : null),
    vet: vets[r.vet_id] || null,
    parent: parents[r.parent_id] || (r.owner_id ? owners[r.owner_id] : null),
    consultation: consultations[r.consultation_id] || null,
  }));
}

function Stat({ icon: Icon, label, value, tone = "blue" }) {
  const tones = {
    blue: "bg-sky-50 text-[#0877b7]",
    green: "bg-green-50 text-green-700",
    amber: "bg-amber-50 text-amber-700",
    red: "bg-rose-50 text-rose-700",
  };
  return (
    <div className="dash-card flex min-w-0 items-center gap-3 p-4">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${tones[tone]}`}
      >
        <Icon size={21} />
      </div>
      <div className="min-w-0">
        <p className="text-xl font-extrabold text-slate-900">{value}</p>
        <p className="text-xs text-slate-500">{label}</p>
      </div>
    </div>
  );
}

function DetailModal({ row, section, onClose }) {
  if (!row) return null;
  const entries = Object.entries(row).filter(
    ([key, value]) =>
      ![
        "id",
        "owner_id",
        "parent_id",
        "pet_id",
        "vet_id",
        "consultation_id",
        "owner",
        "pet",
        "vet",
        "parent",
        "consultation",
      ].includes(key) &&
      value !== null &&
      value !== undefined &&
      typeof value !== "object",
  );
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-[#0877b7]">
              Admin Management
            </p>
            <h2 className="text-xl font-bold text-slate-900">
              {CONFIG[section].title} Details
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {entries.map(([key, value]) => (
            <div key={key} className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs capitalize text-slate-500">
                {key.replaceAll("_", " ")}
              </p>
              <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                {String(value)}
              </p>
            </div>
          ))}
        </div>
        {row.owner && (
          <div className="mt-3 rounded-xl bg-sky-50 p-3 text-sm">
            <b>Pet Parent:</b> {row.owner.full_name || "—"} ·{" "}
            {row.owner.email || "—"}
          </div>
        )}
        {row.parent && (
          <div className="mt-3 rounded-xl bg-sky-50 p-3 text-sm">
            <b>Pet Parent:</b> {row.parent.full_name || "—"} ·{" "}
            {row.parent.email || "—"}
          </div>
        )}
        {row.pet && (
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-sky-50 p-3 text-sm">
            {row.pet.image_url || row.pet.photo_url ? (
              <img
                src={row.pet.image_url || row.pet.photo_url}
                alt={row.pet.name || "Pet"}
                className="h-14 w-14 rounded-xl object-cover"
              />
            ) : (
              <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-white text-2xl">
                🐾
              </span>
            )}
            <div>
              <b>Pet:</b> {row.pet.name || "—"}
              <div className="text-xs text-slate-500">
                {row.pet.species || ""}
              </div>
            </div>
          </div>
        )}
        {row.vet && (
          <div className="mt-3 rounded-xl bg-sky-50 p-3 text-sm">
            <b>Veterinarian:</b> {row.vet.full_name || "—"}
          </div>
        )}
        {row.consultation && (
          <div className="mt-3 rounded-xl bg-sky-50 p-3 text-sm">
            <b>Consultation:</b>{" "}
            {row.consultation.ticket
              ? `C-${row.consultation.ticket}`
              : row.consultation.id}{" "}
            · {dateTime(row.consultation.scheduled_at)}
          </div>
        )}
        {(row.details || row.notes) && (
          <div className="mt-3 rounded-xl border border-slate-200 p-3">
            <p className="text-xs font-semibold text-slate-500">
              Notes / Details
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
              {row.details || row.notes}
            </p>
          </div>
        )}
        {row.file_url && (
          <a
            href={row.file_url}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex rounded-xl bg-[#0877b7] px-4 py-2.5 text-sm font-semibold text-white"
          >
            Open attached file
          </a>
        )}
      </div>
    </div>
  );
}

export default function AdminDataManagement() {
  const section = useLocation().pathname.split("/").filter(Boolean).pop();
  const cfg = CONFIG[section] || CONFIG.pets;
  const Icon = cfg.icon;
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  const pageSize = 8;

  const reload = async () => {
    setLoading(true);
    setError("");
    try {
      setRows(await loadSection(section));
    } catch (e) {
      setError(e.message || "Could not load records.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    reload();
  }, [section]);

  const hasStatus = ["veterinarians", "payments"].includes(section);
  const filtered = useMemo(
    () =>
      rows.filter((r) => {
        const q = search.trim().toLowerCase();
        const values = [
          ...cfg.search.map((key) => r[key]),
          r.pet?.name,
          r.owner?.full_name,
          r.parent?.full_name,
          r.vet?.full_name,
          r.consultation?.ticket,
        ];
        const matches =
          !q ||
          values.some((v) =>
            String(v || "")
              .toLowerCase()
              .includes(q),
          );
        const rowStatus = String(r.status || "active").toLowerCase();
        return (
          matches && (!hasStatus || status === "all" || rowStatus === status)
        );
      }),
    [rows, search, status, cfg],
  );

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  const activeCount = hasStatus
    ? rows.filter((r) =>
        ["active", "paid", "completed"].includes(
          String(r.status || "").toLowerCase(),
        ),
      ).length
    : rows.filter((r) =>
        section === "pets"
          ? Boolean(r.owner_id)
          : section === "prescriptions"
            ? Boolean(r.file_url)
            : Boolean(r.file_url),
      ).length;
  const pendingCount = hasStatus
    ? rows.filter((r) =>
        ["pending", "scheduled", "unpaid"].includes(
          String(r.status || "").toLowerCase(),
        ),
      ).length
    : rows.filter((r) => (section === "pets" ? !r.owner_id : !r.file_url))
        .length;
  const inactiveCount = hasStatus
    ? rows.filter((r) =>
        ["inactive", "suspended", "failed", "cancelled", "refunded"].includes(
          String(r.status || "").toLowerCase(),
        ),
      ).length
    : rows.filter((r) =>
        section === "pets" ? !r.owner_id : !r.consultation_id,
      ).length;

  const updateStatus = async (row, value) => {
    if (!["veterinarians", "payments"].includes(section)) return;
    setBusy(row.id);
    setNotice("");
    setError("");
    try {
      const { error: updateError } = await supabase
        .from(cfg.table)
        .update({ status: value })
        .eq("id", row.id);
      if (updateError) throw updateError;
      setNotice("Status updated successfully.");
      await reload();
    } catch (e) {
      setError(e.message || "Could not update status.");
    } finally {
      setBusy("");
    }
  };

  const exportCsv = () => {
    const csvRows = filtered.map((r) =>
      cfg.columns
        .map((label) => {
          let value = "";
          if (section === "pets")
            value = {
              Pet: r.name,
              Species: r.species,
              Breed: r.breed,
              "Pet Parent": r.owner?.full_name,
              Gender: r.gender,
              Weight: r.weight_kg,
              Registered: date(r.created_at),
            }[label];
          if (section === "veterinarians")
            value = {
              Veterinarian: r.full_name,
              Specialization: r.specialization,
              Email: r.email,
              Phone: r.phone,
              "Consultation Fee": r.consultation_fee,
              Status: r.status,
            }[label];
          if (section === "prescriptions")
            value = {
              Prescription: r.title,
              Pet: r.pet?.name,
              "Pet Parent": r.parent?.full_name,
              Veterinarian: r.vet?.full_name,
              "Issued On": date(r.issued_on),
              File: r.file_url,
            }[label];
          if (section === "medical-records")
            value = {
              Record: r.title,
              Pet: r.pet?.name,
              "Pet Parent": r.parent?.full_name,
              "Record Type": r.record_type,
              "Recorded On": date(r.recorded_on),
              File: r.file_url,
            }[label];
          if (section === "payments")
            value = {
              Payment: r.id,
              Consultation: r.consultation?.ticket
                ? `C-${r.consultation.ticket}`
                : r.consultation_id,
              "Pet Parent": r.parent?.full_name,
              Amount: r.amount,
              Method: r.method,
              "Paid On": date(r.paid_at),
              Status: r.status,
            }[label];
          return `"${String(value ?? "").replaceAll('"', '""')}"`;
        })
        .join(","),
    );
    const content = [
      cfg.columns.map((v) => `"${v}"`).join(","),
      ...csvRows,
    ].join("\n");
    const url = URL.createObjectURL(
      new Blob([content], { type: "text/csv;charset=utf-8;" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `${section}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderCells = (r) => {
    if (section === "pets")
      return (
        <>
          <td className="px-4 py-4">
            <b className="text-slate-900">{r.name || "—"}</b>
            <span className="block text-xs text-slate-500">
              {r.species || "—"}
            </span>
          </td>
          <td className="px-4 py-4 capitalize">{r.species || "—"}</td>
          <td className="px-4 py-4">{r.breed || "—"}</td>
          <td className="px-4 py-4">{r.owner?.full_name || "—"}</td>
          <td className="px-4 py-4 capitalize">{r.gender || "—"}</td>
          <td className="px-4 py-4">
            {r.weight_kg ? `${r.weight_kg} kg` : "—"}
          </td>
          <td className="px-4 py-4">{date(r.created_at)}</td>
        </>
      );
    if (section === "veterinarians")
      return (
        <>
          <td className="px-4 py-4">
            <b className="text-slate-900">{r.full_name || "—"}</b>
          </td>
          <td className="px-4 py-4">{r.specialization || "—"}</td>
          <td className="px-4 py-4">{r.email || "—"}</td>
          <td className="px-4 py-4">{r.phone || "—"}</td>
          <td className="px-4 py-4">{money(r.consultation_fee)}</td>
          <td className="px-4 py-4">
            <select
              disabled={busy === r.id}
              value={r.status || "active"}
              onChange={(e) => updateStatus(r, e.target.value)}
              className={`rounded-full border-0 px-3 py-1.5 text-xs font-semibold ${statusTone(r.status)}`}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </td>
        </>
      );
    if (section === "prescriptions")
      return (
        <>
          <td className="px-4 py-4">
            <b className="text-slate-900">{r.title || "Prescription"}</b>
            <span className="block max-w-[220px] truncate text-xs text-slate-500">
              {r.details || ""}
            </span>
          </td>
          <td className="px-4 py-4">{r.pet?.name || "—"}</td>
          <td className="px-4 py-4">{r.parent?.full_name || "—"}</td>
          <td className="px-4 py-4">{r.vet?.full_name || "—"}</td>
          <td className="px-4 py-4">{date(r.issued_on)}</td>
          <td className="px-4 py-4">
            {r.file_url ? (
              <a
                className="font-semibold text-[#0877b7]"
                href={r.file_url}
                target="_blank"
                rel="noreferrer"
              >
                View file
              </a>
            ) : (
              "—"
            )}
          </td>
        </>
      );
    if (section === "medical-records")
      return (
        <>
          <td className="px-4 py-4">
            <b className="text-slate-900">{r.title || "Medical Record"}</b>
            <span className="block max-w-[220px] truncate text-xs text-slate-500">
              {r.notes || ""}
            </span>
          </td>
          <td className="px-4 py-4">{r.pet?.name || "—"}</td>
          <td className="px-4 py-4">{r.parent?.full_name || "—"}</td>
          <td className="px-4 py-4 capitalize">{r.record_type || "—"}</td>
          <td className="px-4 py-4">{date(r.recorded_on)}</td>
          <td className="px-4 py-4">
            {r.file_url ? (
              <a
                className="font-semibold text-[#0877b7]"
                href={r.file_url}
                target="_blank"
                rel="noreferrer"
              >
                View file
              </a>
            ) : (
              "—"
            )}
          </td>
        </>
      );
    return (
      <>
        <td className="px-4 py-4">
          <b className="text-slate-900">
            {String(r.id).slice(0, 8).toUpperCase()}
          </b>
        </td>
        <td className="px-4 py-4">
          {r.consultation?.ticket ? `C-${r.consultation.ticket}` : "—"}
        </td>
        <td className="px-4 py-4">{r.parent?.full_name || "—"}</td>
        <td className="px-4 py-4 font-semibold">{money(r.amount)}</td>
        <td className="px-4 py-4 capitalize">{r.method || "—"}</td>
        <td className="px-4 py-4">{date(r.paid_at)}</td>
        <td className="px-4 py-4">
          <select
            disabled={busy === r.id}
            value={r.status || "pending"}
            onChange={(e) => updateStatus(r, e.target.value)}
            className={`rounded-full border-0 px-3 py-1.5 text-xs font-semibold ${statusTone(r.status)}`}
          >
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </td>
      </>
    );
  };

  return (
    <div className="mx-auto max-w-[1600px] space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[#0877b7]">
            <Icon size={19} />
            <span className="text-sm font-semibold">Admin Management</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
            {cfg.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{cfg.description}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={exportCsv}
            disabled={!filtered.length}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 disabled:opacity-50"
          >
            <Download size={16} /> Export
          </button>
          <button
            onClick={reload}
            className="inline-flex items-center gap-2 rounded-xl bg-[#087dbb] px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#06699f]"
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </div>
      {notice && (
        <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
          {notice}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat icon={Icon} label={`Total ${cfg.title}`} value={rows.length} />
        <Stat
          icon={CheckCircle2}
          label={
            hasStatus
              ? "Active / Successful"
              : section === "pets"
                ? "Linked to Parent"
                : "With Attached File"
          }
          value={activeCount}
          tone="green"
        />
        <Stat
          icon={Clock3}
          label={
            hasStatus
              ? "Pending"
              : section === "pets"
                ? "Owner Not Linked"
                : "Without Attached File"
          }
          value={pendingCount}
          tone="amber"
        />
        <Stat
          icon={AlertCircle}
          label={hasStatus ? "Inactive / Failed" : "Other / Not Linked"}
          value={inactiveCount}
          tone="red"
        />
      </div>
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:flex-row lg:items-center">
        <label className="relative min-w-0 flex-1">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={`Search ${cfg.title.toLowerCase()}...`}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm outline-none focus:border-[#0877b7]"
          />
        </label>
        {hasStatus && (
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600"
          >
            <option value="all">All Status</option>
            {[
              ...new Set(
                rows.map((r) => String(r.status || "pending").toLowerCase()),
              ),
            ].map((s) => (
              <option key={s} value={s}>
                {s
                  .replaceAll("_", " ")
                  .replace(/\b\w/g, (c) => c.toUpperCase())}
              </option>
            ))}
          </select>
        )}
        <button
          onClick={() => {
            setSearch("");
            setStatus("all");
            setPage(1);
          }}
          className="rounded-xl px-3 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          Reset
        </button>
      </div>
      <div className="dash-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
              <tr>
                {cfg.columns.map((h) => (
                  <th key={h} className="px-4 py-4 font-semibold">
                    {h}
                  </th>
                ))}
                <th className="px-4 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={cfg.columns.length + 1}
                    className="px-4 py-12 text-center text-slate-500"
                  >
                    Loading {cfg.title.toLowerCase()}…
                  </td>
                </tr>
              ) : !visible.length ? (
                <tr>
                  <td
                    colSpan={cfg.columns.length + 1}
                    className="px-4 py-12 text-center text-slate-500"
                  >
                    No records found.
                  </td>
                </tr>
              ) : (
                visible.map((r) => (
                  <tr
                    key={r.id}
                    className="border-t border-slate-100 transition hover:bg-sky-50/40"
                  >
                    {renderCells(r)}
                    <td className="px-4 py-4">
                      <div className="flex justify-end">
                        <button
                          title="View details"
                          onClick={() => setSelected(r)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-sky-50 hover:text-[#0877b7]"
                        >
                          <Eye size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
          <span>
            Showing {filtered.length ? (page - 1) * pageSize + 1 : 0}–
            {Math.min(page * pageSize, filtered.length)} of {filtered.length}{" "}
            records
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border px-3 py-2 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="font-semibold text-slate-700">
              {page} / {pageCount}
            </span>
            <button
              disabled={page >= pageCount}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border px-3 py-2 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
      {selected && (
        <DetailModal
          row={selected}
          section={section}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
