// import { useEffect, useMemo, useState } from "react";
// import {
//   CalendarDays,
//   Clock3,
//   CheckCircle2,
//   XCircle,
//   Search,
//   Video,
//   MapPin,
//   Eye,
//   Pencil,
//   MoreHorizontal,
//   Plus,
//   RefreshCw,
//   ChevronLeft,
//   ChevronRight,
//   X,
// } from "lucide-react";
// import { supabase } from "../../../lib/supabase.js";
// import { getPetImage } from "../../lib/petImages.js";
// import dogCatHero from "../../../assets/pets/dog-cat-hero.png";

// const PAGE_SIZE = 8;
// const LABEL = {
//   scheduled: "Scheduled",
//   in_progress: "In Consultation",
//   completed: "Completed",
//   cancelled: "Cancelled",
// };
// const badgeStyle = {
//   scheduled: "bg-sky-50 text-sky-700",
//   in_progress: "bg-amber-50 text-amber-700",
//   completed: "bg-emerald-50 text-emerald-700",
//   cancelled: "bg-rose-50 text-rose-700",
// };

// function dateTime(value) {
//   if (!value) return "—";
//   const date = new Date(value);
//   return `${date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })} · ${date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`;
// }

// function Status({ value }) {
//   return (
//     <span
//       className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${badgeStyle[value] || "bg-slate-100 text-slate-600"}`}
//     >
//       {LABEL[value] || value || "Unknown"}
//     </span>
//   );
// }

// async function loadAppointments() {
//   const [appointments, vets, parents, pets] = await Promise.all([
//     supabase
//       .from("consultations")
//       .select(
//         "id, ticket, parent_id, pet_id, vet_id, type, scheduled_at, status, fee, notes, created_at, pet:pets(id, name, species, breed, image_url, photo_url), parent:profiles!parent_id(id, full_name, phone, email), vet:veterinarians(id, full_name, specialization)",
//       )
//       .order("scheduled_at", { ascending: false }),
//     supabase
//       .from("veterinarians")
//       .select("id, full_name, specialization")
//       .order("full_name"),
//     supabase
//       .from("profiles")
//       .select("id, full_name, email, phone")
//       .eq("role", "parent")
//       .order("full_name"),
//     supabase.from("pets").select("id, owner_id, name, species").order("name"),
//   ]);
//   const error = appointments.error || vets.error || parents.error || pets.error;
//   if (error) throw new Error(error.message);
//   return {
//     rows: appointments.data || [],
//     vets: vets.data || [],
//     parents: parents.data || [],
//     pets: pets.data || [],
//   };
// }

// function exportCsv(rows) {
//   const headers = [
//     "ticket",
//     "pet",
//     "parent",
//     "veterinarian",
//     "type",
//     "scheduled_at",
//     "status",
//   ];
//   const csv = [
//     headers.join(","),
//     ...rows.map((r) =>
//       [
//         r.ticket || r.id,
//         r.pet?.name,
//         r.parent?.full_name,
//         r.vet?.full_name,
//         r.type,
//         r.scheduled_at,
//         r.status,
//       ]
//         .map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`)
//         .join(","),
//     ),
//   ].join("\n");
//   const url = URL.createObjectURL(
//     new Blob([csv], { type: "text/csv;charset=utf-8" }),
//   );
//   const link = document.createElement("a");
//   link.href = url;
//   link.download = "digital-pet-clinic-appointments.csv";
//   link.click();
//   URL.revokeObjectURL(url);
// }

// export default function AdminAppointments() {
//   const [dataset, setDataset] = useState({
//     rows: [],
//     vets: [],
//     parents: [],
//     pets: [],
//   });
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [notice, setNotice] = useState("");
//   const [search, setSearch] = useState("");
//   const [tab, setTab] = useState("all");
//   const [dateFilter, setDateFilter] = useState("all");
//   const [vetFilter, setVetFilter] = useState("all");
//   const [typeFilter, setTypeFilter] = useState("all");
//   const [statusFilter, setStatusFilter] = useState("all");
//   const [page, setPage] = useState(1);
//   const [selected, setSelected] = useState(null);
//   const [editing, setEditing] = useState(null);
//   const [creating, setCreating] = useState(false);
//   const [busy, setBusy] = useState(false);

//   const load = async () => {
//     setLoading(true);
//     setError("");
//     try {
//       setDataset(await loadAppointments());
//     } catch (err) {
//       setError(err.message || "Unable to load appointments.");
//     } finally {
//       setLoading(false);
//     }
//   };
//   useEffect(() => {
//     load();
//   }, []);

//   const { rows, vets, parents, pets } = dataset;
//   const counts = {
//     total: rows.length,
//     scheduled: rows.filter((r) => r.status === "scheduled").length,
//     in_progress: rows.filter((r) => r.status === "in_progress").length,
//     completed: rows.filter((r) => r.status === "completed").length,
//     cancelled: rows.filter((r) => r.status === "cancelled").length,
//   };

//   const filtered = useMemo(
//     () =>
//       rows.filter((row) => {
//         const q = search.trim().toLowerCase();
//         const matchesSearch =
//           !q ||
//           [
//             row.ticket,
//             row.id,
//             row.pet?.name,
//             row.parent?.full_name,
//             row.parent?.phone,
//             row.vet?.full_name,
//           ].some((v) =>
//             String(v || "")
//               .toLowerCase()
//               .includes(q),
//           );
//         const matchesTab = tab === "all" || row.status === tab;
//         const matchesStatus =
//           statusFilter === "all" || row.status === statusFilter;
//         const matchesVet = vetFilter === "all" || row.vet_id === vetFilter;
//         const matchesType = typeFilter === "all" || row.type === typeFilter;
//         const date = row.scheduled_at ? new Date(row.scheduled_at) : null;
//         const now = new Date();
//         const matchesDate =
//           dateFilter === "all" ||
//           (dateFilter === "today" &&
//             date?.toDateString() === now.toDateString()) ||
//           (dateFilter === "upcoming" &&
//             date >= new Date(now.setHours(0, 0, 0, 0))) ||
//           (dateFilter === "past" && date < new Date());
//         return (
//           matchesSearch &&
//           matchesTab &&
//           matchesStatus &&
//           matchesVet &&
//           matchesType &&
//           matchesDate
//         );
//       }),
//     [rows, search, tab, statusFilter, vetFilter, typeFilter, dateFilter],
//   );

//   useEffect(
//     () => setPage(1),
//     [search, tab, statusFilter, vetFilter, typeFilter, dateFilter],
//   );
//   const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
//   const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

//   const saveStatus = async (row, status) => {
//     setBusy(true);
//     setError("");
//     setNotice("");
//     const { error: updateError } = await supabase
//       .from("consultations")
//       .update({ status })
//       .eq("id", row.id);
//     setBusy(false);
//     if (updateError) {
//       setError(updateError.message);
//       return;
//     }
//     setNotice("Appointment status updated.");
//     setEditing(null);
//     await load();
//   };

//   const saveAppointment = async () => {
//     if (!editing) return;
//     setBusy(true);
//     setError("");
//     setNotice("");
//     const { error: updateError } = await supabase
//       .from("consultations")
//       .update({
//         scheduled_at: new Date(editing.scheduled_at).toISOString(),
//         vet_id: editing.vet_id || null,
//         type: editing.type,
//         notes: editing.notes || null,
//       })
//       .eq("id", editing.id);
//     setBusy(false);
//     if (updateError) {
//       setError(updateError.message);
//       return;
//     }
//     setNotice("Appointment details updated.");
//     setEditing(null);
//     await load();
//   };

//   const createAppointment = async (form) => {
//     setBusy(true);
//     setError("");
//     setNotice("");
//     const { error: insertError } = await supabase.from("consultations").insert({
//       parent_id: form.parent_id,
//       pet_id: form.pet_id,
//       vet_id: form.vet_id || null,
//       type: form.type,
//       scheduled_at: new Date(form.scheduled_at).toISOString(),
//       status: "scheduled",
//       notes: form.notes || null,
//     });
//     setBusy(false);
//     if (insertError) {
//       setError(insertError.message);
//       return;
//     }
//     setCreating(false);
//     setNotice("Appointment created.");
//     await load();
//   };

//   const resetFilters = () => {
//     setSearch("");
//     setTab("all");
//     setDateFilter("all");
//     setVetFilter("all");
//     setTypeFilter("all");
//     setStatusFilter("all");
//   };

//   return (
//     <div className="mx-auto max-w-[1500px] space-y-5">
//       <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//         <div>
//           <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-[#0875b9]">
//             <CalendarDays size={19} /> Admin Management
//           </div>
//           <h1 className="text-3xl font-extrabold text-slate-900">
//             Appointments
//           </h1>
//           <p className="mt-1 text-sm text-slate-500">
//             Manage, monitor and oversee consultation appointments across the
//             platform.
//           </p>
//         </div>
//         <button
//           onClick={() => setCreating(true)}
//           className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0875b9] px-5 py-3 text-sm font-semibold text-white"
//         >
//           <Plus size={17} /> New Appointment
//         </button>
//       </div>
//       {notice && (
//         <div className="flex items-center justify-between rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
//           <span>{notice}</span>
//           <button onClick={() => setNotice("")}>
//             <X size={16} />
//           </button>
//         </div>
//       )}
//       {error && (
//         <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
//           {error}
//         </div>
//       )}

//       <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
//         {[
//           [
//             CalendarDays,
//             "Total Appointments",
//             counts.total,
//             "bg-sky-50 text-sky-700",
//           ],
//           [Clock3, "Scheduled", counts.scheduled, "bg-blue-50 text-blue-700"],
//           [
//             CheckCircle2,
//             "Completed",
//             counts.completed,
//             "bg-emerald-50 text-emerald-700",
//           ],
//           [XCircle, "Cancelled", counts.cancelled, "bg-rose-50 text-rose-700"],
//         ].map(([Icon, label, value, tone]) => (
//           <div
//             key={label}
//             className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
//           >
//             <span
//               className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}
//             >
//               <Icon size={23} />
//             </span>
//             <div>
//               <p className="text-sm text-slate-500">{label}</p>
//               <strong className="text-2xl text-slate-900">
//                 {value.toLocaleString("en-IN")}
//               </strong>
//             </div>
//           </div>
//         ))}
//       </div>

//       <div className="flex gap-5 overflow-x-auto border-b border-slate-200 text-sm font-semibold">
//         {[
//           ["all", "All Appointments", counts.total],
//           ["scheduled", "Scheduled", counts.scheduled],
//           ["in_progress", "In Consultation", counts.in_progress],
//           ["completed", "Completed", counts.completed],
//           ["cancelled", "Cancelled", counts.cancelled],
//         ].map(([value, label, count]) => (
//           <button
//             key={value}
//             onClick={() => setTab(value)}
//             className={`flex shrink-0 items-center gap-2 border-b-2 px-2 py-3 ${tab === value ? "border-sky-600 text-sky-700" : "border-transparent text-slate-500"}`}
//           >
//             {label}
//             <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">
//               {count}
//             </span>
//           </button>
//         ))}
//       </div>

//       <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(250px,1fr)_repeat(4,auto)_auto]">
//         <div className="relative">
//           <Search
//             className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
//             size={17}
//           />
//           <input
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//             placeholder="Search booking ID, pet, parent or veterinarian..."
//             className="w-full rounded-full border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-sky-500"
//           />
//         </div>
//         <select
//           value={dateFilter}
//           onChange={(e) => setDateFilter(e.target.value)}
//           className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm"
//         >
//           <option value="all">All Dates</option>
//           <option value="today">Today</option>
//           <option value="upcoming">Upcoming</option>
//           <option value="past">Past</option>
//         </select>
//         <select
//           value={vetFilter}
//           onChange={(e) => setVetFilter(e.target.value)}
//           className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm"
//         >
//           <option value="all">All Veterinarians</option>
//           {vets.map((v) => (
//             <option key={v.id} value={v.id}>
//               {v.full_name}
//             </option>
//           ))}
//         </select>
//         <select
//           value={typeFilter}
//           onChange={(e) => setTypeFilter(e.target.value)}
//           className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm"
//         >
//           <option value="all">All Types</option>
//           {[...new Set(rows.map((r) => r.type).filter(Boolean))].map((type) => (
//             <option key={type} value={type}>
//               {type}
//             </option>
//           ))}
//         </select>
//         <select
//           value={statusFilter}
//           onChange={(e) => setStatusFilter(e.target.value)}
//           className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm"
//         >
//           <option value="all">All Status</option>
//           {Object.entries(LABEL).map(([value, label]) => (
//             <option key={value} value={value}>
//               {label}
//             </option>
//           ))}
//         </select>
//         <button
//           onClick={resetFilters}
//           className="inline-flex items-center justify-center gap-2 rounded-xl px-3 text-sm text-slate-600"
//         >
//           <RefreshCw size={15} /> Reset
//         </button>
//       </div>

//       <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
//         {loading ? (
//           <p className="p-10 text-center text-sm text-slate-500">
//             Loading appointments…
//           </p>
//         ) : pageRows.length === 0 ? (
//           <p className="p-10 text-center text-sm text-slate-500">
//             No appointments found.
//           </p>
//         ) : (
//           <div className="overflow-x-auto">
//             <table className="w-full min-w-[1150px] text-left text-sm">
//               <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
//                 <tr>
//                   {[
//                     "",
//                     "Booking ID",
//                     "Pet",
//                     "Pet Parent",
//                     "Veterinarian",
//                     "Consultation",
//                     "Date & Time",
//                     "Status",
//                     "Actions",
//                   ].map((h, i) => (
//                     <th key={i} className="px-3 py-4">
//                       {h}
//                     </th>
//                   ))}
//                 </tr>
//               </thead>
//               <tbody>
//                 {pageRows.map((row) => (
//                   <tr
//                     key={row.id}
//                     className="border-t border-slate-100 hover:bg-slate-50/60"
//                   >
//                     <td className="px-3 py-3">
//                       <input
//                         type="checkbox"
//                         aria-label={`Select ${row.ticket || row.id}`}
//                         className="h-4 w-4"
//                       />
//                     </td>
//                     <td className="px-3 py-3 whitespace-nowrap">
//                       <strong>
//                         {row.ticket
//                           ? `C-${row.ticket}`
//                           : `C-${row.id.slice(0, 6)}`}
//                       </strong>
//                       <small className="block capitalize text-slate-500">
//                         {row.type || "Consultation"}
//                       </small>
//                     </td>
//                     <td className="px-3 py-3">
//                       <strong className="block">{row.pet?.name || "—"}</strong>
//                       <small className="text-slate-500">
//                         {[row.pet?.species, row.pet?.breed]
//                           .filter(Boolean)
//                           .join(" · ")}
//                       </small>
//                     </td>
//                     <td className="px-3 py-3">
//                       <strong className="block">
//                         {row.parent?.full_name || "—"}
//                       </strong>
//                       <small className="text-slate-500">
//                         {row.parent?.phone || row.parent?.email || ""}
//                       </small>
//                     </td>
//                     <td className="px-3 py-3">
//                       <strong className="block">
//                         {row.vet?.full_name || "—"}
//                       </strong>
//                       <small className="text-slate-500">
//                         {row.vet?.specialization || ""}
//                       </small>
//                     </td>
//                     <td className="px-3 py-3">
//                       <span
//                         className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${row.type === "video" ? "bg-violet-50 text-violet-700" : "bg-sky-50 text-sky-700"}`}
//                       >
//                         {row.type === "video" ? (
//                           <Video size={13} />
//                         ) : (
//                           <MapPin size={13} />
//                         )}{" "}
//                         {row.type || "Clinic"}
//                       </span>
//                     </td>
//                     <td className="px-3 py-3 whitespace-nowrap">
//                       {dateTime(row.scheduled_at)}
//                     </td>
//                     <td className="px-3 py-3">
//                       <Status value={row.status} />
//                     </td>
//                     <td className="px-3 py-3">
//                       <div className="flex items-center gap-1">
//                         <button
//                           title="View appointment"
//                           onClick={() => setSelected(row)}
//                           className="rounded-lg p-2 hover:bg-slate-100"
//                         >
//                           <Eye size={17} />
//                         </button>
//                         <button
//                           title="Edit appointment"
//                           onClick={() =>
//                             setEditing({
//                               id: row.id,
//                               scheduled_at: row.scheduled_at
//                                 ? new Date(row.scheduled_at)
//                                     .toISOString()
//                                     .slice(0, 16)
//                                 : "",
//                               vet_id: row.vet_id || "",
//                               type: row.type || "clinic",
//                               notes: row.notes || "",
//                             })
//                           }
//                           className="rounded-lg p-2 hover:bg-slate-100"
//                         >
//                           <Pencil size={16} />
//                         </button>
//                         <button
//                           title="Change status"
//                           onClick={() =>
//                             setEditing({
//                               id: row.id,
//                               scheduled_at: row.scheduled_at
//                                 ? new Date(row.scheduled_at)
//                                     .toISOString()
//                                     .slice(0, 16)
//                                 : "",
//                               vet_id: row.vet_id || "",
//                               type: row.type || "clinic",
//                               notes: row.notes || "",
//                             })
//                           }
//                           className="rounded-lg p-2 hover:bg-slate-100"
//                         >
//                           <MoreHorizontal size={17} />
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </div>
//       <div className="flex flex-col gap-3 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
//         <span>
//           Showing {filtered.length ? (page - 1) * PAGE_SIZE + 1 : 0}–
//           {Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}{" "}
//           appointments
//         </span>
//         <div className="flex items-center gap-2">
//           <button
//             disabled={page <= 1}
//             onClick={() => setPage((p) => p - 1)}
//             className="rounded-lg border p-2 disabled:opacity-40"
//           >
//             <ChevronLeft size={17} />
//           </button>
//           <span>
//             Page {page} of {pageCount}
//           </span>
//           <button
//             disabled={page >= pageCount}
//             onClick={() => setPage((p) => p + 1)}
//             className="rounded-lg border p-2 disabled:opacity-40"
//           >
//             <ChevronRight size={17} />
//           </button>
//           <button
//             onClick={() => exportCsv(filtered)}
//             className="ml-2 inline-flex items-center gap-2 rounded-lg border px-3 py-2"
//           >
//             <DownloadIcon /> Export
//           </button>
//         </div>
//       </div>

//       {selected && (
//         <div
//           className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
//           onMouseDown={(e) => e.target === e.currentTarget && setSelected(null)}
//         >
//           <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
//             <div className="mb-4 flex items-center justify-between">
//               <h2 className="text-xl font-bold">Appointment Details</h2>
//               <button onClick={() => setSelected(null)}>
//                 <X />
//               </button>
//             </div>
//             <div className="grid grid-cols-2 gap-3 text-sm">
//               {[
//                 [
//                   "Booking ID",
//                   selected.ticket ? `C-${selected.ticket}` : selected.id,
//                 ],
//                 ["Pet", selected.pet?.name],
//                 ["Pet Parent", selected.parent?.full_name],
//                 ["Phone", selected.parent?.phone],
//                 ["Veterinarian", selected.vet?.full_name],
//                 ["Consultation", selected.type],
//                 ["Date & Time", dateTime(selected.scheduled_at)],
//                 ["Status", LABEL[selected.status] || selected.status],
//               ].map(([label, value]) => (
//                 <div key={label} className="rounded-xl bg-slate-50 p-3">
//                   <small className="text-slate-500">{label}</small>
//                   <p className="mt-1 font-medium">{value || "—"}</p>
//                 </div>
//               ))}
//             </div>
//             {selected.notes && (
//               <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm">
//                 <small className="text-slate-500">Notes</small>
//                 <p>{selected.notes}</p>
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {editing && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
//           <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl">
//             <div className="flex items-center justify-between">
//               <h2 className="text-xl font-bold">Edit Appointment</h2>
//               <button onClick={() => setEditing(null)}>
//                 <X />
//               </button>
//             </div>
//             <label className="block text-sm font-medium">
//               Date and time
//               <input
//                 type="datetime-local"
//                 value={editing.scheduled_at}
//                 onChange={(e) =>
//                   setEditing({ ...editing, scheduled_at: e.target.value })
//                 }
//                 className="mt-1 w-full rounded-xl border px-3 py-2.5"
//               />
//             </label>
//             <label className="block text-sm font-medium">
//               Veterinarian
//               <select
//                 value={editing.vet_id}
//                 onChange={(e) =>
//                   setEditing({ ...editing, vet_id: e.target.value })
//                 }
//                 className="mt-1 w-full rounded-xl border px-3 py-2.5"
//               >
//                 <option value="">Unassigned</option>
//                 {vets.map((v) => (
//                   <option key={v.id} value={v.id}>
//                     {v.full_name}
//                   </option>
//                 ))}
//               </select>
//             </label>
//             <label className="block text-sm font-medium">
//               Consultation type
//               <select
//                 value={editing.type}
//                 onChange={(e) =>
//                   setEditing({ ...editing, type: e.target.value })
//                 }
//                 className="mt-1 w-full rounded-xl border px-3 py-2.5"
//               >
//                 <option value="clinic">Clinic</option>
//                 <option value="video">Video</option>
//                 <option value="audio">Audio</option>
//                 <option value="text">Text</option>
//               </select>
//             </label>
//             <label className="block text-sm font-medium">
//               Notes
//               <textarea
//                 value={editing.notes}
//                 onChange={(e) =>
//                   setEditing({ ...editing, notes: e.target.value })
//                 }
//                 rows={3}
//                 className="mt-1 w-full rounded-xl border px-3 py-2.5"
//               />
//             </label>
//             <div className="flex flex-wrap justify-between gap-2">
//               <div className="flex gap-2">
//                 {Object.entries(LABEL).map(([value, label]) => (
//                   <button
//                     key={value}
//                     disabled={busy}
//                     onClick={() => saveStatus(editing, value)}
//                     className="rounded-lg border px-2 py-2 text-xs"
//                   >
//                     {label}
//                   </button>
//                 ))}
//               </div>
//               <button
//                 disabled={busy || !editing.scheduled_at}
//                 onClick={saveAppointment}
//                 className="rounded-xl bg-[#0875b9] px-4 py-2.5 font-semibold text-white disabled:opacity-50"
//               >
//                 {busy ? "Saving…" : "Save"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {creating && (
//         <CreateAppointmentModal
//           parents={parents}
//           pets={pets}
//           vets={vets}
//           busy={busy}
//           onClose={() => setCreating(false)}
//           onCreate={createAppointment}
//         />
//       )}
//     </div>
//   );
// }

// function DownloadIcon() {
//   return <span aria-hidden="true">↓</span>;
// }

// function CreateAppointmentModal({
//   parents,
//   pets,
//   vets,
//   busy,
//   onClose,
//   onCreate,
// }) {
//   const [form, setForm] = useState({
//     parent_id: "",
//     pet_id: "",
//     vet_id: "",
//     type: "clinic",
//     scheduled_at: "",
//     notes: "",
//   });
//   const parentPets = pets.filter((pet) => pet.owner_id === form.parent_id);
//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
//       <form
//         onSubmit={(e) => {
//           e.preventDefault();
//           onCreate(form);
//         }}
//         className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl"
//       >
//         <div className="flex items-center justify-between">
//           <h2 className="text-xl font-bold">New Appointment</h2>
//           <button type="button" onClick={onClose}>
//             <X />
//           </button>
//         </div>
//         <label className="block text-sm font-medium">
//           Pet Parent
//           <select
//             required
//             value={form.parent_id}
//             onChange={(e) =>
//               setForm({ ...form, parent_id: e.target.value, pet_id: "" })
//             }
//             className="mt-1 w-full rounded-xl border px-3 py-2.5"
//           >
//             <option value="">Select parent</option>
//             {parents.map((p) => (
//               <option key={p.id} value={p.id}>
//                 {p.full_name} ({p.email})
//               </option>
//             ))}
//           </select>
//         </label>
//         <label className="block text-sm font-medium">
//           Pet
//           <select
//             required
//             value={form.pet_id}
//             onChange={(e) => setForm({ ...form, pet_id: e.target.value })}
//             className="mt-1 w-full rounded-xl border px-3 py-2.5"
//           >
//             <option value="">Select pet</option>
//             {parentPets.map((p) => (
//               <option key={p.id} value={p.id}>
//                 {p.name} · {p.species}
//               </option>
//             ))}
//           </select>
//         </label>
//         <label className="block text-sm font-medium">
//           Veterinarian
//           <select
//             value={form.vet_id}
//             onChange={(e) => setForm({ ...form, vet_id: e.target.value })}
//             className="mt-1 w-full rounded-xl border px-3 py-2.5"
//           >
//             <option value="">Select veterinarian</option>
//             {vets.map((v) => (
//               <option key={v.id} value={v.id}>
//                 {v.full_name}
//               </option>
//             ))}
//           </select>
//         </label>
//         <label className="block text-sm font-medium">
//           Consultation type
//           <select
//             value={form.type}
//             onChange={(e) => setForm({ ...form, type: e.target.value })}
//             className="mt-1 w-full rounded-xl border px-3 py-2.5"
//           >
//             <option value="clinic">Clinic Visit</option>
//             <option value="video">Video Call</option>
//             <option value="audio">Audio</option>
//             <option value="text">Text</option>
//           </select>
//         </label>
//         <label className="block text-sm font-medium">
//           Date and time
//           <input
//             required
//             type="datetime-local"
//             value={form.scheduled_at}
//             onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })}
//             className="mt-1 w-full rounded-xl border px-3 py-2.5"
//           />
//         </label>
//         <label className="block text-sm font-medium">
//           Notes
//           <textarea
//             rows={2}
//             value={form.notes}
//             onChange={(e) => setForm({ ...form, notes: e.target.value })}
//             className="mt-1 w-full rounded-xl border px-3 py-2.5"
//           />
//         </label>
//         <div className="flex justify-end gap-2">
//           <button
//             type="button"
//             onClick={onClose}
//             className="rounded-xl border px-4 py-2.5"
//           >
//             Cancel
//           </button>
//           <button
//             disabled={busy || !parentPets.some((p) => p.id === form.pet_id)}
//             className="rounded-xl bg-[#0875b9] px-4 py-2.5 font-semibold text-white disabled:opacity-50"
//           >
//             {busy ? "Creating…" : "Create Appointment"}
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// }

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  CheckCircle2,
  XCircle,
  Search,
  Video,
  MapPin,
  PawPrint,
  Briefcase,
  UserRound,
  Layers,
  Activity,
  ChevronDown,
  Eye,
  Pencil,
  MoreHorizontal,
  Plus,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { supabase } from "../../../lib/supabase.js";
import heroPets from "../../../assets/pets/dog-cat-hero.png";
import { petImageFor } from "../../lib/petImages.js";

const PAGE_SIZE = 8;
const LABEL = {
  scheduled: "Scheduled",
  in_progress: "In Consultation",
  completed: "Completed",
  cancelled: "Cancelled",
};
const badgeStyle = {
  scheduled: "bg-sky-50 text-sky-700",
  in_progress: "bg-amber-50 text-amber-700",
  completed: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-rose-50 text-rose-700",
};

function dateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  return `${date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })} · ${date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`;
}

function Status({ value }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${badgeStyle[value] || "bg-slate-100 text-slate-600"}`}
    >
      {LABEL[value] || value || "Unknown"}
    </span>
  );
}

async function loadAppointments() {
  const [appointments, vets, parents, pets] = await Promise.all([
    supabase
      .from("consultations")
      .select(
        "id, ticket, parent_id, pet_id, vet_id, type, scheduled_at, status, fee, notes, created_at, pet:pets(id, name, species, breed, image_url), parent:profiles!parent_id(id, full_name, phone, email), vet:veterinarians(id, full_name, specialization)",
      )
      .order("scheduled_at", { ascending: false }),
    supabase
      .from("veterinarians")
      .select("id, full_name, specialization")
      .order("full_name"),
    supabase
      .from("profiles")
      .select("id, full_name, email, phone")
      .eq("role", "parent")
      .order("full_name"),
    supabase.from("pets").select("id, owner_id, name, species").order("name"),
  ]);
  const error = appointments.error || vets.error || parents.error || pets.error;
  if (error) throw new Error(error.message);
  return {
    rows: appointments.data || [],
    vets: vets.data || [],
    parents: parents.data || [],
    pets: pets.data || [],
  };
}

function exportCsv(rows) {
  const headers = [
    "ticket",
    "pet",
    "parent",
    "veterinarian",
    "type",
    "scheduled_at",
    "status",
  ];
  const csv = [
    headers.join(","),
    ...rows.map((r) =>
      [
        r.ticket || r.id,
        r.pet?.name,
        r.parent?.full_name,
        r.vet?.full_name,
        r.type,
        r.scheduled_at,
        r.status,
      ]
        .map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`)
        .join(","),
    ),
  ].join("\n");
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "digital-pet-clinic-appointments.csv";
  link.click();
  URL.revokeObjectURL(url);
}

const initials = (name = "") =>
  String(name)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "—";

const SPARK = {
  sky: {
    stroke: "#38a3e8",
    path: "M2 30 C14 28 18 14 30 20 S50 30 60 18 S78 6 92 8",
  },
  violet: {
    stroke: "#8b7cf6",
    path: "M2 30 C14 32 22 26 34 24 S50 30 62 20 S80 8 92 12",
  },
  emerald: {
    stroke: "#2dc78a",
    path: "M2 32 C14 30 20 24 32 26 S52 28 62 16 S80 8 92 6",
  },
  rose: {
    stroke: "#f58a9b",
    path: "M2 32 C14 30 22 28 34 26 S52 24 62 18 S80 12 92 16",
  },
};

function Sparkline({ tone }) {
  const t = SPARK[tone];
  return (
    <svg
      viewBox="0 0 94 40"
      className="h-10 w-24 shrink-0"
      fill="none"
      aria-hidden="true"
    >
      <path
        d={t.path}
        stroke={t.stroke}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FilterSelect({ icon: Icon, value, onChange, children }) {
  return (
    <label className="relative flex items-center">
      <Icon
        size={16}
        className="pointer-events-none absolute left-3.5 text-slate-500"
      />
      <select
        value={value}
        onChange={onChange}
        className="w-full appearance-none rounded-full border border-slate-200 bg-white py-3 pl-10 pr-9 text-sm font-medium text-slate-700 shadow-sm outline-none focus:border-sky-500"
      >
        {children}
      </select>
      <ChevronDown
        size={15}
        className="pointer-events-none absolute right-3.5 text-slate-500"
      />
    </label>
  );
}

export default function AdminAppointments() {
  const [dataset, setDataset] = useState({
    rows: [],
    vets: [],
    parents: [],
    pets: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [vetFilter, setVetFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setDataset(await loadAppointments());
    } catch (err) {
      setError(err.message || "Unable to load appointments.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const { rows, vets, parents, pets } = dataset;
  const counts = {
    total: rows.length,
    scheduled: rows.filter((r) => r.status === "scheduled").length,
    in_progress: rows.filter((r) => r.status === "in_progress").length,
    completed: rows.filter((r) => r.status === "completed").length,
    cancelled: rows.filter((r) => r.status === "cancelled").length,
  };

  const filtered = useMemo(
    () =>
      rows.filter((row) => {
        const q = search.trim().toLowerCase();
        const matchesSearch =
          !q ||
          [
            row.ticket,
            row.id,
            row.pet?.name,
            row.parent?.full_name,
            row.parent?.phone,
            row.vet?.full_name,
          ].some((v) =>
            String(v || "")
              .toLowerCase()
              .includes(q),
          );
        const matchesTab = tab === "all" || row.status === tab;
        const matchesStatus =
          statusFilter === "all" || row.status === statusFilter;
        const matchesVet = vetFilter === "all" || row.vet_id === vetFilter;
        const matchesType = typeFilter === "all" || row.type === typeFilter;
        const date = row.scheduled_at ? new Date(row.scheduled_at) : null;
        const now = new Date();
        const matchesDate =
          dateFilter === "all" ||
          (dateFilter === "today" &&
            date?.toDateString() === now.toDateString()) ||
          (dateFilter === "upcoming" &&
            date >= new Date(now.setHours(0, 0, 0, 0))) ||
          (dateFilter === "past" && date < new Date());
        return (
          matchesSearch &&
          matchesTab &&
          matchesStatus &&
          matchesVet &&
          matchesType &&
          matchesDate
        );
      }),
    [rows, search, tab, statusFilter, vetFilter, typeFilter, dateFilter],
  );

  useEffect(
    () => setPage(1),
    [search, tab, statusFilter, vetFilter, typeFilter, dateFilter],
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const saveStatus = async (row, status) => {
    setBusy(true);
    setError("");
    setNotice("");
    const { error: updateError } = await supabase
      .from("consultations")
      .update({ status })
      .eq("id", row.id);
    setBusy(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setNotice("Appointment status updated.");
    setEditing(null);
    await load();
  };

  const saveAppointment = async () => {
    if (!editing) return;
    setBusy(true);
    setError("");
    setNotice("");
    const { error: updateError } = await supabase
      .from("consultations")
      .update({
        scheduled_at: new Date(editing.scheduled_at).toISOString(),
        vet_id: editing.vet_id || null,
        type: editing.type,
        notes: editing.notes || null,
      })
      .eq("id", editing.id);
    setBusy(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setNotice("Appointment details updated.");
    setEditing(null);
    await load();
  };

  const createAppointment = async (form) => {
    setBusy(true);
    setError("");
    setNotice("");
    const { error: insertError } = await supabase.from("consultations").insert({
      parent_id: form.parent_id,
      pet_id: form.pet_id,
      vet_id: form.vet_id || null,
      type: form.type,
      scheduled_at: new Date(form.scheduled_at).toISOString(),
      status: "scheduled",
      notes: form.notes || null,
    });
    setBusy(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setCreating(false);
    setNotice("Appointment created.");
    await load();
  };

  const resetFilters = () => {
    setSearch("");
    setTab("all");
    setDateFilter("all");
    setVetFilter("all");
    setTypeFilter("all");
    setStatusFilter("all");
  };

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <section className="relative isolate flex flex-wrap items-center justify-between gap-x-6 gap-y-4 px-1 pt-1 sm:flex-nowrap">
        <div className="relative z-10 min-w-0 flex-1">
          <div className="mb-1 inline-flex items-center gap-2 text-sm font-semibold text-[#0875b9]">
            <CalendarDays size={16} /> Admin Management
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Appointments
          </h1>
          <p className="mt-1.5 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
            Manage, monitor and oversee consultation appointments across the
            platform.
          </p>
        </div>
        <div className="pointer-events-none relative hidden h-[150px] w-[280px] shrink-0 md:block">
          <div className="absolute inset-x-2 bottom-0 top-6 rounded-t-[999px] bg-gradient-to-b from-sky-100/90 to-sky-50/0" />
          <PawPrint
            size={26}
            className="absolute left-2 top-2 text-sky-300"
            fill="currentColor"
          />
          <img
            src={heroPets}
            alt="Dog and cat"
            className="absolute bottom-0 left-1/2 h-full -translate-x-1/2 object-contain object-bottom mix-blend-multiply [mask-image:linear-gradient(to_bottom,black_85%,transparent_100%)]"
          />
        </div>
        <button
          onClick={() => setCreating(true)}
          className="relative z-10 inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#1a8bd0] to-[#0875b9] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-900/20 transition hover:-translate-y-0.5"
        >
          <Plus size={17} /> New Appointment
        </button>
      </section>
      {notice && (
        <div className="flex items-center justify-between rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          [
            CalendarDays,
            "Total Appointments",
            counts.total,
            "bg-sky-50 text-sky-600",
            "sky",
          ],
          [
            Clock3,
            "Scheduled",
            counts.scheduled,
            "bg-indigo-50 text-indigo-600",
            "violet",
          ],
          [
            CheckCircle2,
            "Completed",
            counts.completed,
            "bg-emerald-50 text-emerald-600",
            "emerald",
          ],
          [
            XCircle,
            "Cancelled",
            counts.cancelled,
            "bg-rose-50 text-rose-500",
            "rose",
          ],
        ].map(([Icon, label, value, tone, spark]) => (
          <div
            key={label}
            className="flex items-center gap-3 rounded-2xl border border-white bg-white/90 p-4 shadow-[0_8px_28px_rgba(30,100,170,0.08)]"
          >
            <span
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tone}`}
            >
              <Icon size={23} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-slate-600">{label}</p>
              <strong className="text-3xl font-bold text-slate-900">
                {value.toLocaleString("en-IN")}
              </strong>
            </div>
            <Sparkline tone={spark} />
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto border-b border-sky-100 pb-3 text-sm font-semibold">
        {[
          ["all", "All Appointments", counts.total],
          ["scheduled", "Scheduled", counts.scheduled],
          ["in_progress", "In Consultation", counts.in_progress],
          ["completed", "Completed", counts.completed],
          ["cancelled", "Cancelled", counts.cancelled],
        ].map(([value, label, count]) => (
          <button
            key={value}
            onClick={() => setTab(value)}
            className={`flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 transition ${tab === value ? "bg-gradient-to-b from-[#1a8bd0] to-[#0875b9] text-white shadow-md shadow-sky-900/15" : "text-slate-600 hover:bg-white"}`}
          >
            {label}
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${tab === value ? "bg-white/25 text-white" : "bg-white text-slate-600 shadow-sm"}`}
            >
              {count}
            </span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(250px,1fr)_repeat(4,auto)_auto]">
        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            size={17}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search booking ID, pet, parent or veterinarian..."
            className="w-full rounded-full border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm shadow-sm outline-none focus:border-sky-500"
          />
        </div>
        <FilterSelect
          icon={CalendarDays}
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
        >
          <option value="all">All Dates</option>
          <option value="today">Today</option>
          <option value="upcoming">Upcoming</option>
          <option value="past">Past</option>
        </FilterSelect>
        <FilterSelect
          icon={UserRound}
          value={vetFilter}
          onChange={(e) => setVetFilter(e.target.value)}
        >
          <option value="all">All Veterinarians</option>
          {vets.map((v) => (
            <option key={v.id} value={v.id}>
              {v.full_name}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          icon={Layers}
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="all">All Types</option>
          {[...new Set(rows.map((r) => r.type).filter(Boolean))].map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          icon={Activity}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Status</option>
          {Object.entries(LABEL).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </FilterSelect>
        <button
          onClick={resetFilters}
          className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-medium text-slate-600 hover:bg-white"
        >
          <RefreshCw size={15} /> Reset
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white bg-white/95 shadow-[0_10px_34px_rgba(30,100,170,0.08)]">
        {loading ? (
          <p className="p-10 text-center text-sm text-slate-500">
            Loading appointments…
          </p>
        ) : pageRows.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">
            No appointments found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1150px] text-left text-sm">
              <thead className="bg-white text-[11px] font-bold uppercase tracking-wide text-slate-600">
                <tr>
                  {[
                    "",
                    "Booking ID",
                    "Pet",
                    "Pet Parent",
                    "Veterinarian",
                    "Consultation",
                    "Date & Time",
                    "Status",
                    "Actions",
                  ].map((h, i) => (
                    <th key={i} className="px-3 py-4">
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
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        aria-label={`Select ${row.ticket || row.id}`}
                        className="h-4 w-4"
                      />
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <strong>
                        {row.ticket
                          ? `C-${row.ticket}`
                          : `C-${row.id.slice(0, 6)}`}
                      </strong>
                      <small className="block capitalize text-slate-500">
                        {row.type || "Consultation"}
                      </small>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            row.pet?.image_url || petImageFor(row.pet?.species)
                          }
                          alt={row.pet?.name || "Pet"}
                          className="h-11 w-11 rounded-full bg-sky-50 object-cover"
                        />
                        <span>
                          <strong className="block">
                            {row.pet?.name || "—"}
                          </strong>
                          <small className="text-slate-500">
                            {[row.pet?.species, row.pet?.breed]
                              .filter(Boolean)
                              .join(" · ")}
                          </small>
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                          <UserRound size={17} />
                        </span>
                        <span className="min-w-0">
                          <strong className="block">
                            {row.parent?.full_name || "—"}
                          </strong>
                          <small className="text-slate-500">
                            {row.parent?.email || row.parent?.phone || ""}
                          </small>
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-sky-700">
                          {initials(row.vet?.full_name)}
                        </span>
                        <span className="min-w-0">
                          <strong className="block">
                            {row.vet?.full_name || "—"}
                          </strong>
                          <small className="text-slate-500">
                            {initials(row.vet?.full_name) !== "—"
                              ? initials(row.vet?.full_name)
                              : ""}
                          </small>
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      {(() => {
                        const t = String(row.type || "clinic").toLowerCase();
                        const style =
                          t === "video"
                            ? "bg-violet-50 text-violet-700"
                            : t === "clinic"
                              ? "bg-sky-50 text-sky-700"
                              : "bg-cyan-50 text-cyan-700";
                        const TypeIcon =
                          t === "video"
                            ? Video
                            : t === "clinic"
                              ? Briefcase
                              : MapPin;
                        return (
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${style}`}
                          >
                            <TypeIcon size={14} /> {t}
                          </span>
                        );
                      })()}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-2">
                        <CalendarDays size={15} className="text-slate-500" />
                        {dateTime(row.scheduled_at)}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <Status value={row.status} />
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          title="View appointment"
                          onClick={() => setSelected(row)}
                          className="rounded-lg p-2 hover:bg-slate-100"
                        >
                          <Eye size={17} />
                        </button>
                        <button
                          title="Edit appointment"
                          onClick={() =>
                            setEditing({
                              id: row.id,
                              scheduled_at: row.scheduled_at
                                ? new Date(row.scheduled_at)
                                    .toISOString()
                                    .slice(0, 16)
                                : "",
                              vet_id: row.vet_id || "",
                              type: row.type || "clinic",
                              notes: row.notes || "",
                            })
                          }
                          className="rounded-lg p-2 hover:bg-slate-100"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          title="Change status"
                          onClick={() =>
                            setEditing({
                              id: row.id,
                              scheduled_at: row.scheduled_at
                                ? new Date(row.scheduled_at)
                                    .toISOString()
                                    .slice(0, 16)
                                : "",
                              vet_id: row.vet_id || "",
                              type: row.type || "clinic",
                              notes: row.notes || "",
                            })
                          }
                          className="rounded-lg p-2 hover:bg-slate-100"
                        >
                          <MoreHorizontal size={17} />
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
          {Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}{" "}
          appointments
        </span>
        <div className="flex items-center gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-lg border p-2 disabled:opacity-40"
          >
            <ChevronLeft size={17} />
          </button>
          <span>
            Page {page} of {pageCount}
          </span>
          <button
            disabled={page >= pageCount}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-lg border p-2 disabled:opacity-40"
          >
            <ChevronRight size={17} />
          </button>
          <button
            onClick={() => exportCsv(filtered)}
            className="ml-2 inline-flex items-center gap-2 rounded-lg border px-3 py-2"
          >
            <DownloadIcon /> Export
          </button>
        </div>
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
          onMouseDown={(e) => e.target === e.currentTarget && setSelected(null)}
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">Appointment Details</h2>
              <button onClick={() => setSelected(null)}>
                <X />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                [
                  "Booking ID",
                  selected.ticket ? `C-${selected.ticket}` : selected.id,
                ],
                ["Pet", selected.pet?.name],
                ["Pet Parent", selected.parent?.full_name],
                ["Phone", selected.parent?.phone],
                ["Veterinarian", selected.vet?.full_name],
                ["Consultation", selected.type],
                ["Date & Time", dateTime(selected.scheduled_at)],
                ["Status", LABEL[selected.status] || selected.status],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-slate-50 p-3">
                  <small className="text-slate-500">{label}</small>
                  <p className="mt-1 font-medium">{value || "—"}</p>
                </div>
              ))}
            </div>
            {selected.notes && (
              <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm">
                <small className="text-slate-500">Notes</small>
                <p>{selected.notes}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Edit Appointment</h2>
              <button onClick={() => setEditing(null)}>
                <X />
              </button>
            </div>
            <label className="block text-sm font-medium">
              Date and time
              <input
                type="datetime-local"
                value={editing.scheduled_at}
                onChange={(e) =>
                  setEditing({ ...editing, scheduled_at: e.target.value })
                }
                className="mt-1 w-full rounded-xl border px-3 py-2.5"
              />
            </label>
            <label className="block text-sm font-medium">
              Veterinarian
              <select
                value={editing.vet_id}
                onChange={(e) =>
                  setEditing({ ...editing, vet_id: e.target.value })
                }
                className="mt-1 w-full rounded-xl border px-3 py-2.5"
              >
                <option value="">Unassigned</option>
                {vets.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.full_name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium">
              Consultation type
              <select
                value={editing.type}
                onChange={(e) =>
                  setEditing({ ...editing, type: e.target.value })
                }
                className="mt-1 w-full rounded-xl border px-3 py-2.5"
              >
                <option value="clinic">Clinic</option>
                <option value="video">Video</option>
                <option value="audio">Audio</option>
                <option value="text">Text</option>
              </select>
            </label>
            <label className="block text-sm font-medium">
              Notes
              <textarea
                value={editing.notes}
                onChange={(e) =>
                  setEditing({ ...editing, notes: e.target.value })
                }
                rows={3}
                className="mt-1 w-full rounded-xl border px-3 py-2.5"
              />
            </label>
            <div className="flex flex-wrap justify-between gap-2">
              <div className="flex gap-2">
                {Object.entries(LABEL).map(([value, label]) => (
                  <button
                    key={value}
                    disabled={busy}
                    onClick={() => saveStatus(editing, value)}
                    className="rounded-lg border px-2 py-2 text-xs"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                disabled={busy || !editing.scheduled_at}
                onClick={saveAppointment}
                className="rounded-xl bg-[#0875b9] px-4 py-2.5 font-semibold text-white disabled:opacity-50"
              >
                {busy ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {creating && (
        <CreateAppointmentModal
          parents={parents}
          pets={pets}
          vets={vets}
          busy={busy}
          onClose={() => setCreating(false)}
          onCreate={createAppointment}
        />
      )}
    </div>
  );
}

function DownloadIcon() {
  return <span aria-hidden="true">↓</span>;
}

function CreateAppointmentModal({
  parents,
  pets,
  vets,
  busy,
  onClose,
  onCreate,
}) {
  const [form, setForm] = useState({
    parent_id: "",
    pet_id: "",
    vet_id: "",
    type: "clinic",
    scheduled_at: "",
    notes: "",
  });
  const parentPets = pets.filter((pet) => pet.owner_id === form.parent_id);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onCreate(form);
        }}
        className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">New Appointment</h2>
          <button type="button" onClick={onClose}>
            <X />
          </button>
        </div>
        <label className="block text-sm font-medium">
          Pet Parent
          <select
            required
            value={form.parent_id}
            onChange={(e) =>
              setForm({ ...form, parent_id: e.target.value, pet_id: "" })
            }
            className="mt-1 w-full rounded-xl border px-3 py-2.5"
          >
            <option value="">Select parent</option>
            {parents.map((p) => (
              <option key={p.id} value={p.id}>
                {p.full_name} ({p.email})
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Pet
          <select
            required
            value={form.pet_id}
            onChange={(e) => setForm({ ...form, pet_id: e.target.value })}
            className="mt-1 w-full rounded-xl border px-3 py-2.5"
          >
            <option value="">Select pet</option>
            {parentPets.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} · {p.species}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Veterinarian
          <select
            value={form.vet_id}
            onChange={(e) => setForm({ ...form, vet_id: e.target.value })}
            className="mt-1 w-full rounded-xl border px-3 py-2.5"
          >
            <option value="">Select veterinarian</option>
            {vets.map((v) => (
              <option key={v.id} value={v.id}>
                {v.full_name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Consultation type
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="mt-1 w-full rounded-xl border px-3 py-2.5"
          >
            <option value="clinic">Clinic Visit</option>
            <option value="video">Video Call</option>
            <option value="audio">Audio</option>
            <option value="text">Text</option>
          </select>
        </label>
        <label className="block text-sm font-medium">
          Date and time
          <input
            required
            type="datetime-local"
            value={form.scheduled_at}
            onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })}
            className="mt-1 w-full rounded-xl border px-3 py-2.5"
          />
        </label>
        <label className="block text-sm font-medium">
          Notes
          <textarea
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="mt-1 w-full rounded-xl border px-3 py-2.5"
          />
        </label>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border px-4 py-2.5"
          >
            Cancel
          </button>
          <button
            disabled={busy || !parentPets.some((p) => p.id === form.pet_id)}
            className="rounded-xl bg-[#0875b9] px-4 py-2.5 font-semibold text-white disabled:opacity-50"
          >
            {busy ? "Creating…" : "Create Appointment"}
          </button>
        </div>
      </form>
    </div>
  );
}
