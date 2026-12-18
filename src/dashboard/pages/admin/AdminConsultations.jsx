import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  CheckCircle2,
  XCircle,
  Search,
  Video,
  MapPin,
  MoreVertical,
  X,
  RefreshCw,
  PawPrint,
  UserRound,
  Stethoscope,
  FileText,
  Images,
  Mic,
  ClipboardList,
  Download,
  Link2,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  Play,
} from "lucide-react";
import { supabase } from "../../../lib/supabase.js";
import { useLoad } from "../../lib/useLoad.js";
import { ageLabel, fmtDay, fmtTime } from "../../lib/format.js";
import { petImageFor } from "../../lib/petImages.js";

const STATUSES = ["all", "scheduled", "in_progress", "completed", "cancelled"];
const STATUS_LABEL = {
  scheduled: "Scheduled",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};
const STATUS_STYLE = {
  scheduled: "bg-sky-100 text-sky-700",
  in_progress: "bg-amber-100 text-amber-700",
  completed: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-rose-100 text-rose-700",
};

async function loadConsultations() {
  const { data, error } = await supabase
    .from("consultations")
    .select(
      "id, ticket, type, status, scheduled_at, created_at, notes, pet:pets(id, name, species, breed, date_of_birth, weight_kg, image_url, photo_url), parent:profiles!parent_id(id, full_name), vet:veterinarians(id, full_name, specialization)",
    )
    .order("scheduled_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data || [];
}

function StatusPill({ status }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${STATUS_STYLE[status] || "bg-slate-100 text-slate-600"}`}
    >
      {STATUS_LABEL[status] || status || "Unknown"}
    </span>
  );
}

function Metric({ icon: Icon, label, value, tone }) {
  const styles = {
    blue: "bg-sky-50 text-sky-700",
    amber: "bg-amber-50 text-amber-700",
    green: "bg-emerald-50 text-emerald-700",
    red: "bg-rose-50 text-rose-700",
  };
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 bg-white px-3 py-3 shadow-sm">
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${styles[tone]}`}
      >
        <Icon size={19} />
      </span>
      <span className="min-w-0">
        <strong className="block text-xl leading-6 text-slate-900">
          {value}
        </strong>
        <small className="text-xs text-slate-500">{label}</small>
      </span>
    </div>
  );
}

function DetailTab({ active, icon: Icon, children, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-xs font-semibold transition ${active ? "border-sky-600 text-sky-700" : "border-transparent text-slate-500 hover:text-slate-800"}`}
    >
      <Icon size={15} />
      {children}
    </button>
  );
}

export default function AdminConsultations() {
  const { data, loading, error, reload } = useLoad(loadConsultations, []);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [vet, setVet] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);
  const [detailsClosed, setDetailsClosed] = useState(false);
  const [tab, setTab] = useState("overview");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const [tabRows, setTabRows] = useState([]);
  const [tabLoading, setTabLoading] = useState(false);
  const [tabError, setTabError] = useState("");
  const [tabRefresh, setTabRefresh] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [fileUrls, setFileUrls] = useState({});
  const rows = data || [];
  const selected = detailsClosed
    ? null
    : rows.find((row) => row.id === selectedId) || rows[0] || null;

  useEffect(() => {
    let active = true;

    async function loadSelectedTab() {
      if (!selected || tab === "overview") {
        setTabRows([]);
        setTabError("");
        return;
      }

      setTabLoading(true);
      setTabError("");
      setFileUrls({});

      try {
        let result;

        if (tab === "media") {
          result = await supabase
            .from("consultation_media")
            .select("*")
            .eq("consultation_id", selected.id)
            .order("created_at", { ascending: false });
        } else if (tab === "recordings") {
          result = await supabase
            .from("consultation_recordings")
            .select("*")
            .eq("consultation_id", selected.id)
            .order("created_at", { ascending: false });
        } else if (tab === "prescription") {
          result = await supabase
            .from("prescriptions")
            .select("*")
            .eq("consultation_id", selected.id)
            .order("created_at", { ascending: false });
        } else {
          result = await supabase
            .from("consultation_activity")
            .select("*")
            .eq("consultation_id", selected.id)
            .order("created_at", { ascending: false });
        }

        if (result.error) throw result.error;
        const records = result.data || [];
        if (!active) return;
        setTabRows(records);

        const paths = records
          .filter((record) => record.storage_path)
          .map((record) => ({
            id: record.id,
            bucket:
              tab === "media"
                ? "consultation-media"
                : "consultation-recordings",
            path: record.storage_path,
          }));

        if (paths.length) {
          const signed = await Promise.all(
            paths.map(async ({ id, bucket, path }) => {
              const { data: signedData, error: signedError } =
                await supabase.storage
                  .from(bucket)
                  .createSignedUrl(path, 60 * 60);
              if (signedError) return [id, null];
              return [id, signedData?.signedUrl || null];
            }),
          );
          if (active) setFileUrls(Object.fromEntries(signed));
        }
      } catch (loadError) {
        if (active)
          setTabError(loadError.message || "Could not load this section.");
      } finally {
        if (active) setTabLoading(false);
      }
    }

    loadSelectedTab();
    return () => {
      active = false;
    };
  }, [selected?.id, tab, tabRefresh]);

  const uploadConsultationFile = async (file, kind) => {
    if (!selected || !file) return;
    setUploading(true);
    setTabError("");
    setNotice("");

    const bucket =
      kind === "media" ? "consultation-media" : "consultation-recordings";
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storagePath = `${selected.id}/${Date.now()}-${safeName}`;

    try {
      const { error: storageError } = await supabase.storage
        .from(bucket)
        .upload(storagePath, file, {
          contentType: file.type || undefined,
          upsert: false,
        });
      if (storageError) throw storageError;

      const row =
        kind === "media"
          ? {
              consultation_id: selected.id,
              file_name: file.name,
              storage_path: storagePath,
              mime_type: file.type || null,
              file_size_bytes: file.size,
              category: file.type.startsWith("image/")
                ? "image"
                : file.type === "application/pdf"
                  ? "report"
                  : "document",
              uploaded_by:
                (await supabase.auth.getUser()).data.user?.id || null,
            }
          : {
              consultation_id: selected.id,
              title: file.name,
              storage_path: storagePath,
              recorded_at: new Date().toISOString(),
              uploaded_by:
                (await supabase.auth.getUser()).data.user?.id || null,
            };

      const table =
        kind === "media" ? "consultation_media" : "consultation_recordings";
      const { error: insertError } = await supabase.from(table).insert(row);
      if (insertError) {
        await supabase.storage.from(bucket).remove([storagePath]);
        throw insertError;
      }

      setNotice(
        kind === "media"
          ? "File uploaded successfully."
          : "Recording uploaded successfully.",
      );
      setTabRefresh((value) => value + 1);
    } catch (uploadError) {
      setTabError(uploadError.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const deleteConsultationFile = async (record, kind) => {
    const table =
      kind === "media" ? "consultation_media" : "consultation_recordings";
    const bucket =
      kind === "media" ? "consultation-media" : "consultation-recordings";
    setTabError("");
    setNotice("");

    try {
      if (record.storage_path) {
        const { error: storageError } = await supabase.storage
          .from(bucket)
          .remove([record.storage_path]);
        if (storageError) throw storageError;
      }
      const { error: deleteError } = await supabase
        .from(table)
        .delete()
        .eq("id", record.id);
      if (deleteError) throw deleteError;
      setNotice("Item deleted.");
      setTabRefresh((value) => value + 1);
    } catch (deleteError) {
      setTabError(deleteError.message || "Could not delete this item.");
    }
  };

  const counts = useMemo(
    () => ({
      all: rows.length,
      scheduled: rows.filter((r) => r.status === "scheduled").length,
      in_progress: rows.filter((r) => r.status === "in_progress").length,
      completed: rows.filter((r) => r.status === "completed").length,
      cancelled: rows.filter((r) => r.status === "cancelled").length,
    }),
    [rows],
  );

  const vetOptions = useMemo(
    () => [
      ...new Map(
        rows.filter((r) => r.vet?.id).map((r) => [r.vet.id, r.vet]),
      ).values(),
    ],
    [rows],
  );
  const filtered = useMemo(
    () =>
      rows.filter((r) => {
        const q = search.trim().toLowerCase();
        const matchesSearch =
          !q ||
          [
            r.ticket ? `c-${r.ticket}` : "",
            r.id,
            r.pet?.name,
            r.parent?.full_name,
            r.vet?.full_name,
          ].some((v) =>
            String(v || "")
              .toLowerCase()
              .includes(q),
          );
        const d = r.scheduled_at ? new Date(r.scheduled_at) : null;
        return (
          matchesSearch &&
          (status === "all" || r.status === status) &&
          (type === "all" || r.type === type) &&
          (vet === "all" || r.vet?.id === vet) &&
          (!dateFrom || (d && d >= new Date(`${dateFrom}T00:00:00`))) &&
          (!dateTo || (d && d <= new Date(`${dateTo}T23:59:59`)))
        );
      }),
    [rows, search, status, type, vet, dateFrom, dateTo],
  );

  const pageSize = 5;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const updateStatus = async (nextStatus) => {
    if (!selected) return;
    setBusy(true);
    setActionError("");
    setNotice("");
    const { error: updateError } = await supabase
      .from("consultations")
      .update({ status: nextStatus })
      .eq("id", selected.id);
    setBusy(false);
    if (updateError) {
      setActionError(updateError.message);
      return;
    }
    setNotice("Consultation status updated.");
    reload();
  };

  const copyBookingLink = async () => {
    const url = `${window.location.origin}/admin/consultations`;
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Admin consultation page link copied.");
    } catch {
      setActionError("Could not copy the link in this browser.");
    }
  };

  const shareWhatsApp = () => {
    if (!selected) return;
    const text = `Consultation ${selected.ticket ? `C-${selected.ticket}` : selected.id.slice(0, 8)} for ${selected.pet?.name || "your pet"} is ${STATUS_LABEL[selected.status] || selected.status}.`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  if (loading && !data)
    return (
      <div className="rounded-2xl bg-white p-8 text-slate-500">
        Loading consultations…
      </div>
    );

  return (
    <div className="mx-auto max-w-[1600px]">
      <div
        className={`grid min-w-0 gap-4 ${selected ? "2xl:grid-cols-[minmax(0,1.08fr)_minmax(420px,.92fr)]" : "grid-cols-1"}`}
      >
        <section className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="mb-2 flex items-center gap-2 text-[#0877b7]">
                <CalendarDays size={18} />
                <span className="text-sm font-semibold">Consultations</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
                Consultations
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Manage video and clinic consultations, media, and records.
              </p>
            </div>
            <button
              onClick={reload}
              className="inline-flex items-center gap-2 rounded-xl bg-[#087dbb] px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#06699f]"
            >
              <RefreshCw size={16} /> Refresh
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <Metric
              icon={CalendarDays}
              label="Total"
              value={counts.all}
              tone="blue"
            />
            <Metric
              icon={Clock3}
              label="Upcoming"
              value={counts.scheduled}
              tone="amber"
            />
            <Metric
              icon={CheckCircle2}
              label="Completed"
              value={counts.completed}
              tone="green"
            />
            <Metric
              icon={XCircle}
              label="Cancelled"
              value={counts.cancelled}
              tone="red"
            />
          </div>

          <div className="flex gap-1 overflow-x-auto rounded-full bg-white p-1 shadow-sm">
            {STATUSES.map((key) => (
              <button
                key={key}
                onClick={() => {
                  setStatus(key);
                  setPage(1);
                }}
                className={`shrink-0 rounded-full px-3 py-2 text-xs font-semibold ${status === key ? "bg-[#087dbb] text-white" : "text-slate-600 hover:bg-slate-100"}`}
              >
                {key === "all"
                  ? `All (${counts.all})`
                  : `${STATUS_LABEL[key]} (${counts[key]})`}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(180px,1.5fr)_auto_auto_auto]">
              <label className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by ID, pet or parent..."
                  className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-sky-500"
                />
              </label>
              <select
                value={type}
                onChange={(e) => {
                  setType(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-600"
              >
                <option value="all">All Types</option>
                {[...new Set(rows.map((r) => r.type).filter(Boolean))].map(
                  (v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ),
                )}
              </select>
              <select
                value={vet}
                onChange={(e) => {
                  setVet(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-600"
              >
                <option value="all">All Veterinarians</option>
                {vetOptions.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.full_name}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <input
                  aria-label="From date"
                  type="date"
                  value={dateFrom}
                  onChange={(e) => {
                    setDateFrom(e.target.value);
                    setPage(1);
                  }}
                  className="min-w-0 w-full rounded-lg border border-slate-200 px-2 py-2 text-xs"
                />
                <input
                  aria-label="To date"
                  type="date"
                  value={dateTo}
                  onChange={(e) => {
                    setDateTo(e.target.value);
                    setPage(1);
                  }}
                  className="min-w-0 w-full rounded-lg border border-slate-200 px-2 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          {(error || actionError) && (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700"
            >
              {actionError || error}
            </p>
          )}
          {notice && (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
              {notice}
            </p>
          )}

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left">
                <thead className="bg-slate-50 text-[11px] font-semibold text-slate-500">
                  <tr>
                    {[
                      "Booking",
                      "Pet",
                      "Pet Parent",
                      "Type",
                      "Date & Time",
                      "Status",
                      "",
                    ].map((h, i) => (
                      <th key={i} className="px-3 py-3">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((r) => {
                    const active = selected?.id === r.id;
                    return (
                      <tr
                        key={r.id}
                        onClick={() => {
                          setSelectedId(r.id);
                          setDetailsClosed(false);
                          setTab("overview");
                        }}
                        className={`cursor-pointer border-t border-slate-100 transition hover:bg-sky-50 ${active ? "bg-sky-50" : ""}`}
                      >
                        <td className="px-3 py-3 text-xs font-bold text-slate-800">
                          {r.ticket ? `C-${r.ticket}` : `C-${r.id.slice(0, 6)}`}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-xl">
                              <img
                                src={
                                  r.pet?.image_url ||
                                  r.pet?.photo_url ||
                                  petImageFor(r.pet?.species)
                                }
                                alt={r.pet?.name || "Pet"}
                                className="h-full w-full rounded-xl object-contain"
                              />
                            </span>
                            <span className="min-w-0">
                              <strong className="block max-w-[100px] truncate text-xs text-slate-800">
                                {r.pet?.name || "—"}
                              </strong>
                              <small className="text-[10px] capitalize text-slate-500">
                                {r.pet?.species || "Pet"}
                              </small>
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-xs text-slate-700">
                          {r.parent?.full_name || "—"}
                        </td>
                        <td className="px-3 py-3">
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-600">
                            {String(r.type || "")
                              .toLowerCase()
                              .includes("video") ? (
                              <Video size={13} />
                            ) : (
                              <MapPin size={13} />
                            )}
                            <span className="capitalize">{r.type || "—"}</span>
                          </span>
                        </td>
                        <td className="px-3 py-3 text-xs text-slate-700">
                          <span className="block whitespace-nowrap">
                            {fmtDay(r.scheduled_at)}
                          </span>
                          <small className="text-slate-500">
                            {fmtTime(r.scheduled_at)}
                          </small>
                        </td>
                        <td className="px-3 py-3">
                          <StatusPill status={r.status} />
                        </td>
                        <td className="px-2 py-3 text-slate-400">
                          <MoreVertical size={16} />
                        </td>
                      </tr>
                    );
                  })}
                  {!visible.length && (
                    <tr>
                      <td
                        colSpan="7"
                        className="px-4 py-12 text-center text-sm text-slate-500"
                      >
                        No consultations match these filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
              <span>
                Showing {filtered.length ? (currentPage - 1) * pageSize + 1 : 0}
                –{Math.min(currentPage * pageSize, filtered.length)} of{" "}
                {filtered.length} consultations
              </span>
              <div className="flex items-center gap-1">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border p-2 disabled:opacity-30"
                >
                  <ChevronLeft size={15} />
                </button>
                <span className="px-2 font-semibold text-slate-700">
                  {currentPage} / {pageCount}
                </span>
                <button
                  disabled={currentPage === pageCount}
                  onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                  className="rounded-lg border p-2 disabled:opacity-30"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {selected && (
          <aside className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-extrabold text-slate-950">
                      Consultation{" "}
                      {selected.ticket
                        ? `C-${selected.ticket}`
                        : `C-${selected.id.slice(0, 6)}`}
                    </h2>
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-1 text-[10px] font-semibold text-sky-700">
                      <Video size={12} />
                      {selected.type || "Consultation"}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <StatusPill status={selected.status} />
                    <span>
                      {fmtDay(selected.scheduled_at)} ·{" "}
                      {fmtTime(selected.scheduled_at)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setDetailsClosed(true)}
                  title="Close details"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                >
                  <X size={19} />
                </button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={shareWhatsApp}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#13a76b] px-3 py-2 text-xs font-semibold text-white"
                >
                  <MessageCircle size={14} /> Share on WhatsApp
                </button>
                <button
                  onClick={copyBookingLink}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700"
                >
                  <Link2 size={14} /> Copy Link
                </button>
                <button
                  disabled
                  title="A video-call URL is not currently available in the consultation record."
                  className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-400"
                >
                  <Video size={14} /> Start / Join Call
                </button>
                {selected.status !== "completed" &&
                  selected.status !== "cancelled" && (
                    <button
                      disabled={busy}
                      onClick={() => updateStatus("completed")}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50"
                    >
                      <CheckCircle2 size={14} /> Mark Completed
                    </button>
                  )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 border-b border-slate-100 p-4">
              <div className="min-w-0">
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-2xl">
                  <img
                    src={
                      selected.pet?.image_url ||
                      selected.pet?.photo_url ||
                      petImageFor(selected.pet?.species)
                    }
                    alt={selected.pet?.name || "Pet"}
                    className="h-full w-full rounded-xl object-contain"
                  />
                </div>
                <strong className="block truncate text-xs text-slate-800">
                  {selected.pet?.name || "Pet"}
                </strong>
                <small className="block truncate text-[10px] capitalize text-slate-500">
                  {[selected.pet?.species, selected.pet?.breed]
                    .filter(Boolean)
                    .join(" · ")}
                </small>
                <small className="text-[10px] text-slate-500">
                  {selected.pet?.date_of_birth
                    ? ageLabel(selected.pet.date_of_birth)
                    : ""}
                  {selected.pet?.weight_kg
                    ? ` · ${selected.pet.weight_kg} kg`
                    : ""}
                </small>
              </div>
              <div className="min-w-0">
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                  <UserRound size={23} />
                </div>
                <strong className="block truncate text-xs text-slate-800">
                  Pet Parent
                </strong>
                <small className="block truncate text-[11px] text-slate-600">
                  {selected.parent?.full_name || "—"}
                </small>
              </div>
              <div className="min-w-0">
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Stethoscope size={23} />
                </div>
                <strong className="block truncate text-xs text-slate-800">
                  Veterinarian
                </strong>
                <small className="block truncate text-[11px] text-slate-600">
                  {selected.vet?.full_name || "Not assigned"}
                </small>
                <small className="block truncate text-[10px] text-slate-500">
                  {selected.vet?.specialization || ""}
                </small>
              </div>
            </div>

            <div className="flex overflow-x-auto border-b border-slate-100 px-2">
              <DetailTab
                active={tab === "overview"}
                icon={ClipboardList}
                onClick={() => setTab("overview")}
              >
                Overview
              </DetailTab>
              <DetailTab
                active={tab === "media"}
                icon={Images}
                onClick={() => setTab("media")}
              >
                Media & Files
              </DetailTab>
              <DetailTab
                active={tab === "recordings"}
                icon={Mic}
                onClick={() => setTab("recordings")}
              >
                Recordings
              </DetailTab>
              <DetailTab
                active={tab === "prescription"}
                icon={FileText}
                onClick={() => setTab("prescription")}
              >
                Prescription
              </DetailTab>
              <DetailTab
                active={tab === "activity"}
                icon={Clock3}
                onClick={() => setTab("activity")}
              >
                Activity
              </DetailTab>
            </div>

            <div className="min-h-[260px] p-4 sm:p-5">
              {tab === "overview" && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-900">
                    Consultation Overview
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-slate-50 p-3">
                      <small className="text-xs text-slate-500">
                        Booking ID
                      </small>
                      <strong className="mt-1 block text-sm text-slate-800">
                        {selected.ticket ? `C-${selected.ticket}` : selected.id}
                      </strong>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <small className="text-xs text-slate-500">
                        Consultation Type
                      </small>
                      <strong className="mt-1 block text-sm capitalize text-slate-800">
                        {selected.type || "—"}
                      </strong>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <small className="text-xs text-slate-500">
                        Scheduled Date
                      </small>
                      <strong className="mt-1 block text-sm text-slate-800">
                        {fmtDay(selected.scheduled_at)} ·{" "}
                        {fmtTime(selected.scheduled_at)}
                      </strong>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <small className="text-xs text-slate-500">
                        Current Status
                      </small>
                      <div className="mt-1">
                        <StatusPill status={selected.status} />
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="mb-1 text-xs font-bold text-slate-800">
                      Parent Notes
                    </h4>
                    <p className="rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-600">
                      {selected.notes ||
                        "No notes were added to this consultation."}
                    </p>
                  </div>
                </div>
              )}
              {tab !== "overview" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      {tab === "media"
                        ? "Media & Files"
                        : tab === "recordings"
                          ? "Consultation Recordings"
                          : tab === "prescription"
                            ? "Prescriptions"
                            : "Activity Timeline"}
                    </h3>
                    {tab === "media" && (
                      <label
                        className={`cursor-pointer rounded-lg bg-[#087dbb] px-3 py-2 text-xs font-semibold text-white ${uploading ? "pointer-events-none opacity-50" : ""}`}
                      >
                        {uploading ? "Uploading…" : "Upload file"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,application/pdf,.doc,.docx"
                          className="hidden"
                          disabled={uploading}
                          onChange={(event) => {
                            uploadConsultationFile(
                              event.target.files?.[0],
                              "media",
                            );
                            event.target.value = "";
                          }}
                        />
                      </label>
                    )}
                    {tab === "recordings" && (
                      <label
                        className={`cursor-pointer rounded-lg bg-[#087dbb] px-3 py-2 text-xs font-semibold text-white ${uploading ? "pointer-events-none opacity-50" : ""}`}
                      >
                        {uploading ? "Uploading…" : "Upload recording"}
                        <input
                          type="file"
                          accept="video/mp4,video/webm,video/quicktime,audio/mpeg,audio/mp4,audio/webm,audio/wav"
                          className="hidden"
                          disabled={uploading}
                          onChange={(event) => {
                            uploadConsultationFile(
                              event.target.files?.[0],
                              "recordings",
                            );
                            event.target.value = "";
                          }}
                        />
                      </label>
                    )}
                  </div>

                  {tabError && (
                    <p
                      role="alert"
                      className="rounded-lg bg-rose-50 p-3 text-xs text-rose-700"
                    >
                      {tabError}
                    </p>
                  )}
                  {tabLoading ? (
                    <p className="py-8 text-center text-xs text-slate-500">
                      Loading…
                    </p>
                  ) : tab === "media" || tab === "recordings" ? (
                    tabRows.length ? (
                      <div className="space-y-2">
                        {tabRows.map((record) => {
                          const title =
                            tab === "media" ? record.file_name : record.title;
                          const url =
                            fileUrls[record.id] || record.external_url;
                          return (
                            <div
                              key={record.id}
                              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
                            >
                              <div className="min-w-0">
                                <p className="break-all text-xs font-semibold text-slate-800">
                                  {title}
                                </p>
                                <p className="mt-1 text-[10px] text-slate-500">
                                  {new Date(record.created_at).toLocaleString()}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                {url && (
                                  <a
                                    href={url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-sky-700"
                                  >
                                    View / Download
                                  </a>
                                )}
                                <button
                                  onClick={() =>
                                    deleteConsultationFile(record, tab)
                                  }
                                  className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="rounded-xl bg-slate-50 p-6 text-center text-xs text-slate-500">
                        {tab === "media"
                          ? "No files uploaded for this consultation yet."
                          : "No recordings uploaded for this consultation yet."}
                      </p>
                    )
                  ) : tab === "prescription" ? (
                    tabRows.length ? (
                      <div className="space-y-3">
                        {tabRows.map((record) => (
                          <article
                            key={record.id}
                            className="rounded-xl border border-slate-200 p-3"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <strong className="text-sm text-slate-800">
                                {record.title || "Prescription"}
                              </strong>
                              <span className="text-[10px] text-slate-500">
                                {record.issued_on ||
                                  record.created_at?.slice(0, 10) ||
                                  ""}
                              </span>
                            </div>
                            <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-600">
                              {record.details || "No prescription details."}
                            </p>
                            {record.file_url && (
                              <a
                                href={record.file_url}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-3 inline-block text-xs font-semibold text-sky-700"
                              >
                                Open prescription file
                              </a>
                            )}
                          </article>
                        ))}
                      </div>
                    ) : (
                      <p className="rounded-xl bg-slate-50 p-6 text-center text-xs text-slate-500">
                        No prescriptions are linked to this consultation yet.
                      </p>
                    )
                  ) : tabRows.length ? (
                    <ol className="space-y-3">
                      {tabRows.map((record) => (
                        <li
                          key={record.id}
                          className="relative border-l-2 border-sky-100 pb-2 pl-4"
                        >
                          <span className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-sky-600" />
                          <p className="text-xs font-semibold text-slate-800">
                            {record.description || record.event_type}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-500">
                            {new Date(record.created_at).toLocaleString()}
                          </p>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="rounded-xl bg-slate-50 p-6 text-center text-xs text-slate-500">
                      No activity has been recorded for this consultation yet.
                      New consultation changes will appear here automatically.
                    </p>
                  )}
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
