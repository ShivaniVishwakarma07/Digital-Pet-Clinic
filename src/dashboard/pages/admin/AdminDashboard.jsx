// import {
//   ArrowDownRight,
//   ArrowRight,
//   ArrowUpRight,
//   CalendarDays,
//   BarChart3,
//   ClipboardList,
//   CreditCard,
//   FileText,
//   Layers3,
//   Megaphone,
//   PawPrint,
//   Pill,
//   Settings,
//   ShieldCheck,
//   Stethoscope,
//   UserRound,
//   Users,
//   Wallet,
//   Zap,
// } from "lucide-react";
// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import DashboardLayout from "../../components/DashboardLayout.jsx";
// import { useLoad } from "../../lib/useLoad.js";
// import { loadAdminOverview } from "../../services/admin.js";
// import { AddVetModal } from "../../components/modals.jsx";
// import { ageLabel, fmtDay, fmtTime, money } from "../../lib/format.js";
// import { Badge } from "../../components/ui.jsx";
// import { supabase } from "../../../lib/supabase.js";
// import { getPetImage } from "../../lib/petImages.js";
// import dogCatHero from "../../../assets/pets/dog-cat-hero.png";

// const adminLinks = [
//   { to: "/admin", label: "Dashboard", icon: ShieldCheck, end: true },
//   { to: "/admin/consultations", label: "Consultations", icon: CalendarDays },
//   { to: "/admin/appointments", label: "Appointments", icon: ClipboardList },
//   { to: "/admin/users", label: "Pet Parents", icon: Users },
//   { to: "/admin/pets", label: "Pets", icon: PawPrint },
//   { to: "/admin/veterinarians", label: "Veterinarians", icon: Stethoscope },
//   { to: "/admin/prescriptions", label: "Prescriptions", icon: Pill },
//   { to: "/admin/medical-records", label: "Medical Records", icon: FileText },
//   { to: "/admin/vaccinations", label: "Vaccinations & Reminders", icon: Pill },
//   { to: "/admin/payments", label: "Payments", icon: CreditCard },
//   { to: "/admin/reports", label: "Reports & Analytics", icon: BarChart3 },
//   { to: "/admin/content", label: "Content Management", icon: Layers3 },
//   { to: "/admin/settings", label: "Settings", icon: Settings },
// ];

// const TYPE_STYLE = {
//   video: ["Video", "#0875b9"],
//   audio: ["Audio", "#39a4df"],
//   text: ["Text", "#8bc9eb"],
//   clinic: ["Clinic/Other", "#d4eaf7"],
// };
// const STATUS_LABEL = {
//   scheduled: "Scheduled",
//   in_progress: "In Progress",
//   completed: "Completed",
//   cancelled: "Cancelled",
// };
// const RANGES = [
//   ["Last 7 Days", 7],
//   ["Last 30 Days", 30],
//   ["This Year", 365],
// ];

// function buildStats(t, c) {
//   const pct = (v) =>
//     v === null || v === undefined
//       ? { change: "—", up: false }
//       : { change: `${v > 0 ? "+" : ""}${v}%`, up: v > 0 };
//   return [
//     {
//       icon: CalendarDays,
//       value: t.consultations.toLocaleString("en-IN"),
//       label: "Total Consultations",
//       ...pct(c.consultations),
//     },
//     {
//       icon: Users,
//       value: t.parents.toLocaleString("en-IN"),
//       label: "Pet Parents",
//       ...pct(c.parents),
//     },
//     {
//       icon: PawPrint,
//       value: t.pets.toLocaleString("en-IN"),
//       label: "Registered Pets",
//       ...pct(c.pets),
//     },
//     {
//       icon: Stethoscope,
//       value: t.veterinarians.toLocaleString("en-IN"),
//       label: "Veterinarians",
//       change: "—",
//       up: false,
//     },
//     {
//       icon: Wallet,
//       value: money(t.revenue),
//       label: "Total Revenue",
//       ...pct(c.revenue),
//     },
//   ];
// }

// function StatTile({ item }) {
//   const Icon = item.icon;
//   return (
//     <div className="dash-card flex min-w-0 items-center gap-3 px-4 py-4">
//       <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-[#1265a4]">
//         <Icon size={23} strokeWidth={2.1} />
//       </div>
//       <div className="min-w-0">
//         <p className="truncate text-xl font-extrabold tracking-tight text-slate-900">
//           {item.value}
//         </p>
//         <p className="text-xs text-slate-600 sm:text-sm">{item.label}</p>
//         <span
//           className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${item.up ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}`}
//         >
//           {item.up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
//           {item.change}
//         </span>
//       </div>
//     </div>
//   );
// }

// function ConsultationsChart({ series, days, onDaysChange }) {
//   const max = Math.max(5, ...series.map((p) => p.count));
//   const top = Math.ceil(max / 5) * 5;
//   const n = series.length;
//   const pts = series.map((p, i) => [
//     n === 1 ? 225 : (i * 450) / (n - 1),
//     120 - (p.count / top) * 100,
//   ]);
//   const chartPoints = pts
//     .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
//     .join(" ");
//   const step = Math.max(1, Math.ceil(n / 10));
//   const ticks = [
//     top,
//     (top * 4) / 5,
//     (top * 3) / 5,
//     (top * 2) / 5,
//     top / 5,
//     0,
//   ].map((v) => Math.round(v));
//   return (
//     <div className="dash-card min-w-0 p-4 sm:p-5">
//       <div className="mb-4 flex items-center justify-between gap-2">
//         <h2 className="font-bold text-slate-900">Consultations Overview</h2>
//         <select
//           aria-label="Consultation date range"
//           value={days}
//           onChange={(e) => onDaysChange(Number(e.target.value))}
//           className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none"
//         >
//           {RANGES.map(([label, d]) => (
//             <option key={d} value={d}>
//               {label}
//             </option>
//           ))}
//         </select>
//       </div>
//       <div className="relative">
//         <div className="absolute inset-0 flex flex-col justify-between pb-7 pt-1 text-[11px] text-slate-500">
//           {ticks.map((v, i) => (
//             <div key={i} className="flex items-center gap-2">
//               <span className="w-5">{v}</span>
//               <span className="h-px flex-1 bg-slate-100" />
//             </div>
//           ))}
//         </div>
//         <svg
//           viewBox="0 0 470 150"
//           className="relative ml-7 h-[170px] w-[calc(100%-28px)] overflow-visible"
//           role="img"
//           aria-label="Consultations created per day"
//         >
//           <defs>
//             <linearGradient id="consultationFill" x1="0" x2="0" y1="0" y2="1">
//               <stop offset="0%" stopColor="#3b9de0" stopOpacity=".42" />
//               <stop offset="100%" stopColor="#3b9de0" stopOpacity=".03" />
//             </linearGradient>
//           </defs>
//           <polygon
//             points={`0,120 ${chartPoints} 450,120`}
//             fill="url(#consultationFill)"
//           />
//           <polyline
//             points={chartPoints}
//             fill="none"
//             stroke="#176db1"
//             strokeWidth="3"
//             strokeLinecap="round"
//             strokeLinejoin="round"
//           />
//           {n <= 31 &&
//             pts.map(([cx, cy], i) => (
//               <circle
//                 key={i}
//                 cx={cx}
//                 cy={cy}
//                 r="3.5"
//                 fill="#176db1"
//                 stroke="white"
//                 strokeWidth="1.5"
//               />
//             ))}
//           <g fill="#64748b" fontSize="10">
//             {series.map(
//               (p, i) =>
//                 i % step === 0 && (
//                   <text key={p.day} x={pts[i][0]} y="146" textAnchor="middle">
//                     {new Date(p.day).toLocaleDateString("en-GB", {
//                       day: "numeric",
//                       month: "short",
//                     })}
//                   </text>
//                 ),
//             )}
//           </g>
//         </svg>
//       </div>
//     </div>
//   );
// }

// function ConsultationTypes({ byType, total }) {
//   const rows = byType.map((r) => {
//     const [name, color] = TYPE_STYLE[r.type] || [r.type, "#d4eaf7"];
//     return {
//       name,
//       color,
//       count: r.count,
//       percent: total ? Math.round((r.count * 100) / total) : 0,
//     };
//   });
//   let acc = 0;
//   const gradient = rows.length
//     ? "conic-gradient(" +
//       rows
//         .map((r) => {
//           const from = acc;
//           acc += (r.count * 100) / total;
//           return `${r.color} ${from}% ${acc}%`;
//         })
//         .join(", ") +
//       ")"
//     : "#e2e8f0";
//   return (
//     <div className="dash-card p-4 sm:p-5">
//       <h2 className="font-bold text-slate-900">Consultation by Type</h2>
//       <div className="mt-5 flex flex-wrap items-center justify-center gap-5">
//         <div
//           className="relative h-40 w-40 shrink-0 rounded-full"
//           style={{ background: gradient }}
//         >
//           <div className="absolute inset-7 flex flex-col items-center justify-center rounded-full bg-white">
//             <strong className="text-2xl text-slate-900">{total}</strong>
//             <span className="text-sm text-slate-500">Total</span>
//           </div>
//         </div>
//         <div className="space-y-3 text-sm">
//           {rows.length === 0 && (
//             <p className="text-slate-500">No consultations yet</p>
//           )}
//           {rows.map((r) => (
//             <div
//               key={r.name}
//               className="flex items-center gap-2 whitespace-nowrap"
//             >
//               <span
//                 className="h-3 w-3 rounded-full"
//                 style={{ backgroundColor: r.color }}
//               />
//               <span className="text-slate-700">
//                 {r.name} ({r.percent}%)
//               </span>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }

// function QuickActions({
//   onAddVet,
//   onAddContent,
//   onCreateNotice,
//   onSendNotification,
// }) {
//   const actions = [
//     { label: "Add Veterinarian", icon: UserRound, onClick: onAddVet },
//     { label: "Create Notice", icon: FileText, onClick: onCreateNotice },
//     { label: "Add Content (Blog/FAQ)", icon: Layers3, onClick: onAddContent },
//     {
//       label: "Send Notification",
//       icon: Megaphone,
//       onClick: onSendNotification,
//     },
//   ];
//   return (
//     <div className="rounded-2xl bg-gradient-to-br from-[#1685c4] to-[#07558d] p-4 text-white shadow-sm sm:p-5">
//       <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
//         <Zap size={21} fill="currentColor" /> Quick Actions
//       </h2>
//       <div className="grid grid-cols-2 gap-3">
//         {actions.map(({ label, icon: Icon, onClick }) => (
//           <button
//             key={label}
//             type="button"
//             onClick={onClick}
//             className="flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-xl bg-white px-2 py-3 text-center text-sm font-medium text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:bg-sky-50"
//           >
//             <Icon size={25} className="text-[#176b9f]" />
//             <span>{label}</span>
//           </button>
//         ))}
//       </div>
//     </div>
//   );
// }

// function RecentConsultations({ rows, onViewAll }) {
//   return (
//     <div className="dash-card min-w-0 overflow-hidden p-4 sm:p-5">
//       <div className="mb-3 flex items-center justify-between">
//         <h2 className="font-bold text-slate-900">Recent Consultations</h2>
//         <button
//           onClick={onViewAll}
//           className="flex items-center gap-1 text-sm font-semibold text-[#075b9a]"
//         >
//           View All <ArrowRight size={15} />
//         </button>
//       </div>
//       {rows.length === 0 ? (
//         <p className="py-8 text-center text-sm text-slate-500">
//           No consultations have been booked yet.
//         </p>
//       ) : (
//         <div className="overflow-x-auto">
//           <table className="w-full min-w-[720px] text-left text-sm">
//             <thead>
//               <tr className="border-y border-slate-100 text-xs text-slate-600">
//                 {[
//                   "#",
//                   "Pet",
//                   "Pet Parent",
//                   "Veterinarian",
//                   "Date & Time",
//                   "Status",
//                 ].map((h) => (
//                   <th key={h} className="px-2 py-3 font-semibold">
//                     {h}
//                   </th>
//                 ))}
//               </tr>
//             </thead>
//             <tbody>
//               {rows.map((c) => (
//                 <tr
//                   key={c.id}
//                   className="border-b border-slate-100 last:border-0"
//                 >
//                   <td className="px-2 py-3 font-medium text-slate-700">
//                     C-{c.ticket}
//                   </td>
//                   <td className="px-2 py-3">
//                     <div className="flex items-center gap-2">
//                       <img
//                         src={
//                           c.pet?.image_url ||
//                           c.pet?.photo_url ||
//                           getPetImage(c.pet?.species)
//                         }
//                         alt={c.pet?.name || "Pet"}
//                         className="h-10 w-10 rounded-xl bg-sky-50 object-contain"
//                       />
//                       <span>
//                         <strong className="block text-slate-900">
//                           {c.pet?.name || "—"}
//                         </strong>
//                         <small className="text-slate-500">
//                           {c.pet
//                             ? `${c.pet.species} • ${ageLabel(c.pet.date_of_birth)}`
//                             : ""}
//                         </small>
//                       </span>
//                     </div>
//                   </td>
//                   <td className="px-2 py-3 text-slate-700">
//                     {c.parent?.full_name || "—"}
//                   </td>
//                   <td className="px-2 py-3 text-slate-700">
//                     {c.vet?.full_name || "—"}
//                   </td>
//                   <td className="px-2 py-3 text-slate-700">
//                     <span className="block">{fmtDay(c.scheduled_at)}</span>
//                     <small className="text-slate-500">
//                       {fmtTime(c.scheduled_at)}
//                     </small>
//                   </td>
//                   <td className="px-2 py-3">
//                     <Badge
//                       tone={
//                         c.status === "completed"
//                           ? "green"
//                           : c.status === "in_progress"
//                             ? "blue"
//                             : "amber"
//                       }
//                     >
//                       {STATUS_LABEL[c.status] || c.status}
//                     </Badge>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}
//     </div>
//   );
// }

// function PlatformSummary({ t }) {
//   const rows = [
//     [UserRound, "Total Users (Pet Parents)", t.parents],
//     [PawPrint, "Total Pets", t.pets],
//     [CalendarDays, "Upcoming Appointments", t.appointments],
//     [Pill, "Total Prescriptions", t.prescriptions],
//     [FileText, "Total Medical Records", t.medical_records],
//   ];
//   return (
//     <div className="dash-card p-4 sm:p-5">
//       <div className="mb-2 flex items-center justify-between">
//         <h2 className="font-bold text-slate-900">Platform Summary</h2>
//         <button
//           onClick={() => window.location.assign("/admin/reports")}
//           className="text-sm font-semibold text-[#075b9a]"
//         >
//           View Reports →
//         </button>
//       </div>
//       {rows.map(([Icon, label, value]) => (
//         <div
//           key={label}
//           className="flex items-center gap-3 border-b border-slate-100 py-3 last:border-0"
//         >
//           <Icon size={20} className="shrink-0 text-[#176b9f]" />
//           <span className="flex-1 text-sm text-slate-700">{label}</span>
//           <strong className="text-sm text-slate-900">
//             {Number(value).toLocaleString("en-IN")}
//           </strong>
//         </div>
//       ))}
//     </div>
//   );
// }

// export const AdminLayout = () => (
//   <DashboardLayout
//     links={adminLinks}
//     searchPlaceholder="Search pets, pet parents, consultations, or records..."
//     support={
//       <div>
//         <PawPrint size={29} className="mb-3 text-[#1685b8]" />
//         <h3 className="font-bold text-slate-900">Need Help?</h3>
//         <p className="mt-1 text-sm text-slate-600">
//           Admin support & platform assistance.
//         </p>
//         <button className="mt-3 rounded-full bg-[#0879ad] px-4 py-2 text-sm font-semibold text-white">
//           Get Support <ArrowRight size={14} className="ml-1 inline" />
//         </button>
//       </div>
//     }
//   />
// );

// function BroadcastModal({ kind, onClose, onSent }) {
//   const [title, setTitle] = useState("");
//   const [message, setMessage] = useState("");
//   const [sending, setSending] = useState(false);
//   const [error, setError] = useState("");
//   const isNotice = kind === "notice";
//   const submit = async (e) => {
//     e.preventDefault();
//     setSending(true);
//     setError("");
//     try {
//       const { data: parents, error: parentError } = await supabase
//         .from("profiles")
//         .select("id")
//         .eq("role", "parent");
//       if (parentError) throw parentError;
//       if (!parents?.length)
//         throw new Error("No registered pet parents were found.");
//       const { data: authData } = await supabase.auth.getUser();
//       const rows = parents.map((parent) => ({
//         recipient_id: parent.id,
//         created_by: authData.user?.id || null,
//         title: title.trim(),
//         message: message.trim(),
//         type: isNotice ? "notice" : "notification",
//       }));
//       const { error: insertError } = await supabase
//         .from("notifications")
//         .insert(rows);
//       if (insertError) throw insertError;
//       onSent(
//         `${isNotice ? "Notice" : "Notification"} sent to ${parents.length} pet parent(s).`,
//       );
//     } catch (err) {
//       setError(err.message || "Could not send this message.");
//     } finally {
//       setSending(false);
//     }
//   };
//   return (
//     <div
//       className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4"
//       onMouseDown={(e) => {
//         if (e.target === e.currentTarget && !sending) onClose();
//       }}
//     >
//       <form
//         onSubmit={submit}
//         className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
//       >
//         <div className="mb-5 flex items-center justify-between">
//           <div>
//             <h2 className="text-xl font-bold text-slate-900">
//               {isNotice ? "Create Notice" : "Send Notification"}
//             </h2>
//             <p className="mt-1 text-sm text-slate-500">
//               This will be delivered to all registered pet parents in their
//               dashboard notification panel.
//             </p>
//           </div>
//           <button
//             type="button"
//             onClick={onClose}
//             disabled={sending}
//             className="rounded-lg px-3 py-1 text-slate-500 hover:bg-slate-100"
//           >
//             ✕
//           </button>
//         </div>
//         <label className="block text-sm font-semibold text-slate-700">
//           Title
//           <input
//             required
//             maxLength={120}
//             value={title}
//             onChange={(e) => setTitle(e.target.value)}
//             className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-normal outline-none focus:border-sky-500"
//             placeholder="Enter title"
//           />
//         </label>
//         <label className="mt-4 block text-sm font-semibold text-slate-700">
//           Message
//           <textarea
//             required
//             rows={4}
//             maxLength={2000}
//             value={message}
//             onChange={(e) => setMessage(e.target.value)}
//             className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-normal outline-none focus:border-sky-500"
//             placeholder="Write your message..."
//           />
//         </label>
//         {error && (
//           <p
//             role="alert"
//             className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
//           >
//             {error}
//           </p>
//         )}
//         <div className="mt-5 flex justify-end gap-2">
//           <button
//             type="button"
//             onClick={onClose}
//             disabled={sending}
//             className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
//           >
//             Cancel
//           </button>
//           <button
//             type="submit"
//             disabled={sending}
//             className="rounded-xl bg-[#0877b7] px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
//           >
//             {sending
//               ? "Sending..."
//               : isNotice
//                 ? "Publish Notice"
//                 : "Send Notification"}
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// }

// export default function AdminDashboard() {
//   const [days, setDays] = useState(30);
//   const navigate = useNavigate();
//   const [addVet, setAddVet] = useState(false);
//   const [broadcastKind, setBroadcastKind] = useState(null);
//   const [broadcastSuccess, setBroadcastSuccess] = useState("");
//   const { data, error, loading, reload } = useLoad(
//     () => loadAdminOverview(days),
//     [days],
//   );

//   if (loading && !data)
//     return <p className="p-6 text-slate-500">Loading dashboard…</p>;
//   if (error)
//     return (
//       <p className="p-6 text-red-600" role="alert">
//         Could not load the admin dashboard: {error}
//       </p>
//     );
//   const { stats, recent } = data;
//   const tiles = buildStats(stats.totals, stats.change);

//   return (
//     <div className="mx-auto max-w-[1500px] space-y-5">
//       <section className="relative flex min-h-[170px] items-center justify-between overflow-hidden rounded-2xl bg-gradient-to-r from-[#f4f9ff] via-[#f4f9ff] to-[#e2f1ff] px-5 py-5 sm:px-7">
//         <div className="relative z-10 max-w-[650px]">
//           <p className="text-sm font-medium text-slate-600">Welcome back,</p>
//           <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
//             Admin Dashboard <span aria-hidden="true">👑</span>
//           </h1>
//           <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
//             Manage consultations, users, veterinarians, content and overall
//             platform operations for Digital Pet Clinic.
//           </p>
//         </div>
//         <div className="absolute -right-3 -bottom-8 hidden h-52 w-[38%] items-center justify-center rounded-t-full bg-gradient-to-b from-[#c6e5fa] to-[#eaf6ff] text-[100px] sm:flex">
//           🐕 🐈
//         </div>
//       </section>

//       <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
//         {tiles.map((item) => (
//           <StatTile key={item.label} item={item} />
//         ))}
//       </section>

//       <section className="grid items-stretch gap-4 xl:grid-cols-[1.45fr_1fr_1fr]">
//         <ConsultationsChart
//           series={stats.series}
//           days={days}
//           onDaysChange={setDays}
//         />
//         <ConsultationTypes
//           byType={stats.by_type}
//           total={stats.totals.consultations}
//         />
//         <QuickActions
//           onAddVet={() => setAddVet(true)}
//           onAddContent={() => navigate("/admin/content")}
//           onCreateNotice={() => {
//             setBroadcastSuccess("");
//             setBroadcastKind("notice");
//           }}
//           onSendNotification={() => {
//             setBroadcastSuccess("");
//             setBroadcastKind("notification");
//           }}
//         />
//       </section>

//       <section className="grid items-start gap-4 2xl:grid-cols-[1.8fr_1fr]">
//         <RecentConsultations
//           rows={recent}
//           onViewAll={() => navigate("/admin/consultations")}
//         />
//         <PlatformSummary t={stats.totals} />
//       </section>
//       {broadcastSuccess && (
//         <div
//           role="status"
//           className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
//         >
//           {broadcastSuccess}
//         </div>
//       )}
//       {broadcastKind && (
//         <BroadcastModal
//           kind={broadcastKind}
//           onClose={() => setBroadcastKind(null)}
//           onSent={(message) => {
//             setBroadcastKind(null);
//             setBroadcastSuccess(message);
//           }}
//         />
//       )}
//       {addVet && (
//         <AddVetModal
//           onClose={() => setAddVet(false)}
//           onSaved={() => {
//             setAddVet(false);
//             reload();
//           }}
//         />
//       )}
//     </div>
//   );
// }

import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  BarChart3,
  ClipboardList,
  CreditCard,
  FileText,
  Layers3,
  Megaphone,
  PawPrint,
  Pill,
  Settings,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout.jsx";
import { useLoad } from "../../lib/useLoad.js";
import { loadAdminOverview } from "../../services/admin.js";
import { AddVetModal } from "../../components/modals.jsx";
import {
  ageLabel,
  fmtDay,
  fmtTime,
  money,
  speciesEmoji,
} from "../../lib/format.js";
import { Badge } from "../../components/ui.jsx";
import { supabase } from "../../../lib/supabase.js";
import heroPets from "../../../assets/pets/dog-cat-hero.png";
import { petImageFor } from "../../lib/petImages.js";

const adminLinks = [
  { to: "/admin", label: "Dashboard", icon: ShieldCheck, end: true },
  { to: "/admin/consultations", label: "Consultations", icon: CalendarDays },
  { to: "/admin/appointments", label: "Appointments", icon: ClipboardList },
  { to: "/admin/users", label: "Pet Parents", icon: Users },
  { to: "/admin/pets", label: "Pets", icon: PawPrint },
  { to: "/admin/veterinarians", label: "Veterinarians", icon: Stethoscope },
  { to: "/admin/prescriptions", label: "Prescriptions", icon: Pill },
  { to: "/admin/medical-records", label: "Medical Records", icon: FileText },
  { to: "/admin/vaccinations", label: "Vaccinations & Reminders", icon: Pill },
  { to: "/admin/payments", label: "Payments", icon: CreditCard },
  { to: "/admin/reports", label: "Reports & Analytics", icon: BarChart3 },
  { to: "/admin/content", label: "Content Management", icon: Layers3 },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

const TYPE_STYLE = {
  video: ["Video", "#0875b9"],
  audio: ["Audio", "#39a4df"],
  text: ["Text", "#8bc9eb"],
  clinic: ["Clinic/Other", "#d4eaf7"],
};
const STATUS_LABEL = {
  scheduled: "Scheduled",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};
const RANGES = [
  ["Last 7 Days", 7],
  ["Last 30 Days", 30],
  ["This Year", 365],
];

function buildStats(t, c) {
  const pct = (v) =>
    v === null || v === undefined
      ? { change: "—", up: false }
      : { change: `${v > 0 ? "+" : ""}${v}%`, up: v > 0 };
  return [
    {
      icon: CalendarDays,
      value: t.consultations.toLocaleString("en-IN"),
      label: "Total Consultations",
      ...pct(c.consultations),
    },
    {
      icon: Users,
      value: t.parents.toLocaleString("en-IN"),
      label: "Pet Parents",
      ...pct(c.parents),
    },
    {
      icon: PawPrint,
      value: t.pets.toLocaleString("en-IN"),
      label: "Registered Pets",
      ...pct(c.pets),
    },
    {
      icon: Stethoscope,
      value: t.veterinarians.toLocaleString("en-IN"),
      label: "Veterinarians",
      change: "—",
      up: false,
    },
    {
      icon: Wallet,
      value: money(t.revenue),
      label: "Total Revenue",
      ...pct(c.revenue),
    },
  ];
}

function StatTile({ item }) {
  const Icon = item.icon;
  return (
    <div className="dash-card flex min-w-0 items-center gap-3 px-4 py-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-[#1265a4]">
        <Icon size={23} strokeWidth={2.1} />
      </div>
      <div className="min-w-0">
        <p className="truncate text-xl font-extrabold tracking-tight text-slate-900">
          {item.value}
        </p>
        <p className="text-xs text-slate-600 sm:text-sm">{item.label}</p>
        <span
          className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${item.up ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}`}
        >
          {item.up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
          {item.change}
        </span>
      </div>
    </div>
  );
}

function ConsultationsChart({ series, days, onDaysChange }) {
  const max = Math.max(5, ...series.map((p) => p.count));
  const top = Math.ceil(max / 5) * 5;
  const n = series.length;
  const pts = series.map((p, i) => [
    n === 1 ? 225 : (i * 450) / (n - 1),
    120 - (p.count / top) * 100,
  ]);
  const chartPoints = pts
    .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
  const step = Math.max(1, Math.ceil(n / 10));
  const ticks = [
    top,
    (top * 4) / 5,
    (top * 3) / 5,
    (top * 2) / 5,
    top / 5,
    0,
  ].map((v) => Math.round(v));
  return (
    <div className="dash-card min-w-0 p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="font-bold text-slate-900">Consultations Overview</h2>
        <select
          aria-label="Consultation date range"
          value={days}
          onChange={(e) => onDaysChange(Number(e.target.value))}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none"
        >
          {RANGES.map(([label, d]) => (
            <option key={d} value={d}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="relative">
        <div className="absolute inset-0 flex flex-col justify-between pb-7 pt-1 text-[11px] text-slate-500">
          {ticks.map((v, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="w-5">{v}</span>
              <span className="h-px flex-1 bg-slate-100" />
            </div>
          ))}
        </div>
        <svg
          viewBox="0 0 470 150"
          className="relative ml-7 h-[170px] w-[calc(100%-28px)] overflow-visible"
          role="img"
          aria-label="Consultations created per day"
        >
          <defs>
            <linearGradient id="consultationFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#3b9de0" stopOpacity=".42" />
              <stop offset="100%" stopColor="#3b9de0" stopOpacity=".03" />
            </linearGradient>
          </defs>
          <polygon
            points={`0,120 ${chartPoints} 450,120`}
            fill="url(#consultationFill)"
          />
          <polyline
            points={chartPoints}
            fill="none"
            stroke="#176db1"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {n <= 31 &&
            pts.map(([cx, cy], i) => (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r="3.5"
                fill="#176db1"
                stroke="white"
                strokeWidth="1.5"
              />
            ))}
          <g fill="#64748b" fontSize="10">
            {series.map(
              (p, i) =>
                i % step === 0 && (
                  <text key={p.day} x={pts[i][0]} y="146" textAnchor="middle">
                    {new Date(p.day).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    })}
                  </text>
                ),
            )}
          </g>
        </svg>
      </div>
    </div>
  );
}

function ConsultationTypes({ byType, total }) {
  const rows = byType.map((r) => {
    const [name, color] = TYPE_STYLE[r.type] || [r.type, "#d4eaf7"];
    return {
      name,
      color,
      count: r.count,
      percent: total ? Math.round((r.count * 100) / total) : 0,
    };
  });
  let acc = 0;
  const gradient = rows.length
    ? "conic-gradient(" +
      rows
        .map((r) => {
          const from = acc;
          acc += (r.count * 100) / total;
          return `${r.color} ${from}% ${acc}%`;
        })
        .join(", ") +
      ")"
    : "#e2e8f0";
  return (
    <div className="dash-card p-4 sm:p-5">
      <h2 className="font-bold text-slate-900">Consultation by Type</h2>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-5">
        <div
          className="relative h-40 w-40 shrink-0 rounded-full"
          style={{ background: gradient }}
        >
          <div className="absolute inset-7 flex flex-col items-center justify-center rounded-full bg-white">
            <strong className="text-2xl text-slate-900">{total}</strong>
            <span className="text-sm text-slate-500">Total</span>
          </div>
        </div>
        <div className="space-y-3 text-sm">
          {rows.length === 0 && (
            <p className="text-slate-500">No consultations yet</p>
          )}
          {rows.map((r) => (
            <div
              key={r.name}
              className="flex items-center gap-2 whitespace-nowrap"
            >
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: r.color }}
              />
              <span className="text-slate-700">
                {r.name} ({r.percent}%)
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function QuickActions({
  onAddVet,
  onAddContent,
  onCreateNotice,
  onSendNotification,
}) {
  const actions = [
    { label: "Add Veterinarian", icon: UserRound, onClick: onAddVet },
    { label: "Create Notice", icon: FileText, onClick: onCreateNotice },
    { label: "Add Content (Blog/FAQ)", icon: Layers3, onClick: onAddContent },
    {
      label: "Send Notification",
      icon: Megaphone,
      onClick: onSendNotification,
    },
  ];
  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#1685c4] to-[#07558d] p-4 text-white shadow-sm sm:p-5">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
        <Zap size={21} fill="currentColor" /> Quick Actions
      </h2>
      <div className="grid grid-cols-2 gap-3">
        {actions.map(({ label, icon: Icon, onClick }) => (
          <button
            key={label}
            type="button"
            onClick={onClick}
            className="flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-xl bg-white px-2 py-3 text-center text-sm font-medium text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:bg-sky-50"
          >
            <Icon size={25} className="text-[#176b9f]" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function RecentConsultations({ rows, onViewAll }) {
  return (
    <div className="dash-card min-w-0 overflow-hidden p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-bold text-slate-900">Recent Consultations</h2>
        <button
          onClick={onViewAll}
          className="flex items-center gap-1 text-sm font-semibold text-[#075b9a]"
        >
          View All <ArrowRight size={15} />
        </button>
      </div>
      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">
          No consultations have been booked yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-y border-slate-100 text-xs text-slate-600">
                {[
                  "#",
                  "Pet",
                  "Pet Parent",
                  "Veterinarian",
                  "Date & Time",
                  "Status",
                ].map((h) => (
                  <th key={h} className="px-2 py-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr
                  key={c.id}
                  className="border-b border-slate-100 last:border-0"
                >
                  <td className="px-2 py-3 font-medium text-slate-700">
                    C-{c.ticket}
                  </td>
                  <td className="px-2 py-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-sky-50">
                        <img
                          src={c.pet?.image_url || petImageFor(c.pet?.species)}
                          alt={c.pet?.name || "Pet"}
                          className="h-full w-full object-contain"
                        />
                      </span>
                      <span>
                        <strong className="block text-slate-900">
                          {c.pet?.name || "—"}
                        </strong>
                        <small className="text-slate-500">
                          {c.pet
                            ? `${c.pet.species} • ${ageLabel(c.pet.date_of_birth)}`
                            : ""}
                        </small>
                      </span>
                    </div>
                  </td>
                  <td className="px-2 py-3 text-slate-700">
                    {c.parent?.full_name || "—"}
                  </td>
                  <td className="px-2 py-3 text-slate-700">
                    {c.vet?.full_name || "—"}
                  </td>
                  <td className="px-2 py-3 text-slate-700">
                    <span className="block">{fmtDay(c.scheduled_at)}</span>
                    <small className="text-slate-500">
                      {fmtTime(c.scheduled_at)}
                    </small>
                  </td>
                  <td className="px-2 py-3">
                    <Badge
                      tone={
                        c.status === "completed"
                          ? "green"
                          : c.status === "in_progress"
                            ? "blue"
                            : "amber"
                      }
                    >
                      {STATUS_LABEL[c.status] || c.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function PlatformSummary({ t }) {
  const rows = [
    [UserRound, "Total Users (Pet Parents)", t.parents],
    [PawPrint, "Total Pets", t.pets],
    [CalendarDays, "Upcoming Appointments", t.appointments],
    [Pill, "Total Prescriptions", t.prescriptions],
    [FileText, "Total Medical Records", t.medical_records],
  ];
  return (
    <div className="dash-card p-4 sm:p-5">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-bold text-slate-900">Platform Summary</h2>
        <button
          onClick={() => window.location.assign("/admin/reports")}
          className="text-sm font-semibold text-[#075b9a]"
        >
          View Reports →
        </button>
      </div>
      {rows.map(([Icon, label, value]) => (
        <div
          key={label}
          className="flex items-center gap-3 border-b border-slate-100 py-3 last:border-0"
        >
          <Icon size={20} className="shrink-0 text-[#176b9f]" />
          <span className="flex-1 text-sm text-slate-700">{label}</span>
          <strong className="text-sm text-slate-900">
            {Number(value).toLocaleString("en-IN")}
          </strong>
        </div>
      ))}
    </div>
  );
}

export const AdminLayout = () => (
  <DashboardLayout
    links={adminLinks}
    searchPlaceholder="Search pets, pet parents, consultations, or records..."
    support={
      <div>
        <PawPrint size={29} className="mb-3 text-[#1685b8]" />
        <h3 className="font-bold text-slate-900">Need Help?</h3>
        <p className="mt-1 text-sm text-slate-600">
          Admin support & platform assistance.
        </p>
        <button className="mt-3 rounded-full bg-[#0879ad] px-4 py-2 text-sm font-semibold text-white">
          Get Support <ArrowRight size={14} className="ml-1 inline" />
        </button>
      </div>
    }
  />
);

function BroadcastModal({ kind, onClose, onSent }) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const isNotice = kind === "notice";
  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      const { data: parents, error: parentError } = await supabase
        .from("profiles")
        .select("id")
        .eq("role", "parent");
      if (parentError) throw parentError;
      if (!parents?.length)
        throw new Error("No registered pet parents were found.");
      const { data: authData } = await supabase.auth.getUser();
      const rows = parents.map((parent) => ({
        recipient_id: parent.id,
        created_by: authData.user?.id || null,
        title: title.trim(),
        message: message.trim(),
        type: isNotice ? "notice" : "notification",
      }));
      const { error: insertError } = await supabase
        .from("notifications")
        .insert(rows);
      if (insertError) throw insertError;
      onSent(
        `${isNotice ? "Notice" : "Notification"} sent to ${parents.length} pet parent(s).`,
      );
    } catch (err) {
      setError(err.message || "Could not send this message.");
    } finally {
      setSending(false);
    }
  };
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !sending) onClose();
      }}
    >
      <form
        onSubmit={submit}
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {isNotice ? "Create Notice" : "Send Notification"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              This will be delivered to all registered pet parents in their
              dashboard notification panel.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={sending}
            className="rounded-lg px-3 py-1 text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>
        <label className="block text-sm font-semibold text-slate-700">
          Title
          <input
            required
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-normal outline-none focus:border-sky-500"
            placeholder="Enter title"
          />
        </label>
        <label className="mt-4 block text-sm font-semibold text-slate-700">
          Message
          <textarea
            required
            rows={4}
            maxLength={2000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-normal outline-none focus:border-sky-500"
            placeholder="Write your message..."
          />
        </label>
        {error && (
          <p
            role="alert"
            className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
          >
            {error}
          </p>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={sending}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={sending}
            className="rounded-xl bg-[#0877b7] px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {sending
              ? "Sending..."
              : isNotice
                ? "Publish Notice"
                : "Send Notification"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function AdminDashboard() {
  const [days, setDays] = useState(30);
  const navigate = useNavigate();
  const [addVet, setAddVet] = useState(false);
  const [broadcastKind, setBroadcastKind] = useState(null);
  const [broadcastSuccess, setBroadcastSuccess] = useState("");
  const { data, error, loading, reload } = useLoad(
    () => loadAdminOverview(days),
    [days],
  );

  if (loading && !data)
    return <p className="p-6 text-slate-500">Loading dashboard…</p>;
  if (error)
    return (
      <p className="p-6 text-red-600" role="alert">
        Could not load the admin dashboard: {error}
      </p>
    );
  const { stats, recent } = data;
  const tiles = buildStats(stats.totals, stats.change);

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <section className="relative flex min-h-[155px] items-center justify-between overflow-hidden rounded-2xl bg-gradient-to-r from-[#f4f9ff] via-[#f4f9ff] to-[#e2f1ff] px-5 py-5 sm:px-7">
        <div className="relative z-10 max-w-[650px]">
          <p className="text-sm font-medium text-slate-600">Welcome back,</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Admin Dashboard <span aria-hidden="true">👑</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
            Manage consultations, users, veterinarians, content and overall
            platform operations for Digital Pet Clinic.
          </p>
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[38%] items-end justify-center overflow-hidden pt-3 sm:flex">
          <img
            src={heroPets}
            alt="Dog and cat"
            className="h-full w-full object-contain object-bottom opacity-95 mix-blend-multiply [mask-image:linear-gradient(to_bottom,black_85%,transparent_100%)]"
          />
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {tiles.map((item) => (
          <StatTile key={item.label} item={item} />
        ))}
      </section>

      <section className="grid items-stretch gap-4 xl:grid-cols-[1.45fr_1fr_1fr]">
        <ConsultationsChart
          series={stats.series}
          days={days}
          onDaysChange={setDays}
        />
        <ConsultationTypes
          byType={stats.by_type}
          total={stats.totals.consultations}
        />
        <QuickActions
          onAddVet={() => setAddVet(true)}
          onAddContent={() => navigate("/admin/content")}
          onCreateNotice={() => {
            setBroadcastSuccess("");
            setBroadcastKind("notice");
          }}
          onSendNotification={() => {
            setBroadcastSuccess("");
            setBroadcastKind("notification");
          }}
        />
      </section>

      <section className="grid items-start gap-4 2xl:grid-cols-[1.8fr_1fr]">
        <RecentConsultations
          rows={recent}
          onViewAll={() => navigate("/admin/consultations")}
        />
        <PlatformSummary t={stats.totals} />
      </section>
      {broadcastSuccess && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
        >
          {broadcastSuccess}
        </div>
      )}
      {broadcastKind && (
        <BroadcastModal
          kind={broadcastKind}
          onClose={() => setBroadcastKind(null)}
          onSent={(message) => {
            setBroadcastKind(null);
            setBroadcastSuccess(message);
          }}
        />
      )}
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
