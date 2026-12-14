// import { useEffect, useMemo, useState } from "react";
// import {
//   BarChart3,
//   CalendarDays,
//   CreditCard,
//   PawPrint,
//   RefreshCw,
//   Download,
//   Users,
//   Stethoscope,
//   FileText,
// } from "lucide-react";
// import { supabase } from "../../../lib/supabase.js";

// const RANGES = [
//   { label: "Last 7 days", days: 7 },
//   { label: "Last 30 days", days: 30 },
//   { label: "Last 90 days", days: 90 },
//   { label: "Last 12 months", days: 365 },
// ];
// const money = (n) =>
//   new Intl.NumberFormat("en-IN", {
//     style: "currency",
//     currency: "INR",
//     maximumFractionDigits: 0,
//   }).format(Number(n) || 0);
// const csv = (rows, name) => {
//   const cols = Object.keys(rows[0] || {});
//   if (!cols.length) return;
//   const data = [
//     cols.join(","),
//     ...rows.map((r) =>
//       cols
//         .map((c) => `"${String(r[c] ?? "").replaceAll('"', '""')}"`)
//         .join(","),
//     ),
//   ].join("\n");
//   const a = document.createElement("a");
//   a.href = URL.createObjectURL(new Blob([data], { type: "text/csv" }));
//   a.download = `${name}.csv`;
//   a.click();
//   URL.revokeObjectURL(a.href);
// };
// function Stat({ icon: Icon, label, value, sub }) {
//   return (
//     <div className="dash-card flex items-center gap-3 p-4">
//       <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-[#1265a4]">
//         <Icon size={22} />
//       </span>
//       <div className="min-w-0">
//         <p className="text-xl font-extrabold text-slate-900">{value}</p>
//         <p className="text-sm text-slate-600">{label}</p>
//         {sub && <p className="text-xs text-slate-400">{sub}</p>}
//       </div>
//     </div>
//   );
// }
// function Bars({ title, items, format = (v) => v }) {
//   const max = Math.max(1, ...items.map((x) => x.value));
//   return (
//     <section className="dash-card p-5">
//       <h2 className="font-bold text-slate-900">{title}</h2>
//       <div className="mt-5 space-y-4">
//         {items.map((x) => (
//           <div key={x.label}>
//             <div className="mb-1 flex justify-between gap-3 text-sm">
//               <span className="text-slate-600">{x.label}</span>
//               <strong className="text-slate-800">{format(x.value)}</strong>
//             </div>
//             <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
//               <div
//                 className="h-full rounded-full bg-[#1685c4]"
//                 style={{
//                   width: `${Math.max(x.value ? 2 : 0, (x.value / max) * 100)}%`,
//                 }}
//               />
//             </div>
//           </div>
//         ))}
//       </div>
//     </section>
//   );
// }
// export default function AdminReports() {
//   const [days, setDays] = useState(30);
//   const [data, setData] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const load = async () => {
//     setLoading(true);
//     setError("");
//     try {
//       const since = new Date(Date.now() - days * 86400000).toISOString();
//       const [
//         parents,
//         pets,
//         vets,
//         consultations,
//         prescriptions,
//         records,
//         payments,
//         consultRows,
//         paymentRows,
//       ] = await Promise.all([
//         supabase
//           .from("profiles")
//           .select("id", { count: "exact", head: true })
//           .eq("role", "parent"),
//         supabase.from("pets").select("id", { count: "exact", head: true }),
//         supabase
//           .from("veterinarians")
//           .select("id", { count: "exact", head: true }),
//         supabase
//           .from("consultations")
//           .select("id", { count: "exact", head: true }),
//         supabase
//           .from("prescriptions")
//           .select("id", { count: "exact", head: true }),
//         supabase
//           .from("medical_records")
//           .select("id", { count: "exact", head: true }),
//         supabase.from("payments").select("id", { count: "exact", head: true }),
//         supabase
//           .from("consultations")
//           .select("id,status,scheduled_at,created_at,type")
//           .gte("created_at", since)
//           .order("created_at", { ascending: true }),
//         supabase
//           .from("payments")
//           .select("id,amount,status,paid_at,created_at,method")
//           .gte("created_at", since)
//           .order("created_at", { ascending: false }),
//       ]);
//       const results = [
//         parents,
//         pets,
//         vets,
//         consultations,
//         prescriptions,
//         records,
//         payments,
//         consultRows,
//         paymentRows,
//       ];
//       const failed = results.find((r) => r.error);
//       if (failed) throw failed.error;
//       setData({
//         totals: {
//           parents: parents.count || 0,
//           pets: pets.count || 0,
//           vets: vets.count || 0,
//           consultations: consultations.count || 0,
//           prescriptions: prescriptions.count || 0,
//           records: records.count || 0,
//           payments: payments.count || 0,
//         },
//         consultRows: consultRows.data || [],
//         paymentRows: paymentRows.data || [],
//       });
//     } catch (e) {
//       setError(e.message || "Could not load reports.");
//     } finally {
//       setLoading(false);
//     }
//   };
//   useEffect(() => {
//     load();
//   }, [days]);
//   const charts = useMemo(() => {
//     if (!data) return { consult: [], status: [], revenue: [] };
//     const byDay = new Map();
//     for (const r of data.consultRows) {
//       const d = new Date(r.created_at).toLocaleDateString("en-IN", {
//         day: "2-digit",
//         month: "short",
//       });
//       byDay.set(d, (byDay.get(d) || 0) + 1);
//     }
//     const status = ["scheduled", "in_progress", "completed", "cancelled"].map(
//       (s) => ({
//         label: s.replace("_", " ").replace(/^./, (c) => c.toUpperCase()),
//         value: data.consultRows.filter((r) => r.status === s).length,
//       }),
//     );
//     const rev = new Map();
//     for (const r of data.paymentRows) {
//       const d = new Date(r.paid_at || r.created_at).toLocaleDateString(
//         "en-IN",
//         { month: "short", year: "2-digit" },
//       );
//       rev.set(d, (rev.get(d) || 0) + Number(r.amount || 0));
//     }
//     return {
//       consult: [...byDay]
//         .slice(-10)
//         .map(([label, value]) => ({ label, value })),
//       status,
//       revenue: [...rev]
//         .slice(0, 8)
//         .reverse()
//         .map(([label, value]) => ({ label, value })),
//     };
//   }, [data]);
//   return (
//     <div className="mx-auto max-w-[1500px] space-y-6">
//       <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
//         <div>
//           <p className="flex items-center gap-2 text-sm font-semibold text-[#1685c4]">
//             <BarChart3 size={17} /> Platform insights
//           </p>
//           <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
//             Reports & Analytics
//           </h1>
//           <p className="mt-1 text-sm text-slate-500">
//             Monitor registrations, pet care activity, consultations and
//             payments.
//           </p>
//         </div>
//         <div className="flex flex-wrap gap-2">
//           <select
//             value={days}
//             onChange={(e) => setDays(Number(e.target.value))}
//             className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm"
//           >
//             {RANGES.map((r) => (
//               <option key={r.days} value={r.days}>
//                 {r.label}
//               </option>
//             ))}
//           </select>
//           <button
//             onClick={load}
//             className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm"
//           >
//             <RefreshCw size={15} /> Refresh
//           </button>
//           <button
//             onClick={() => data && csv(data.paymentRows, "dpc-payment-report")}
//             disabled={!data?.paymentRows.length}
//             className="inline-flex items-center gap-2 rounded-xl bg-[#0879ad] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
//           >
//             <Download size={15} /> Export payments
//           </button>
//         </div>
//       </header>
//       {loading && !data ? (
//         <div className="dash-card p-10 text-center text-slate-500">
//           Loading analytics...
//         </div>
//       ) : error ? (
//         <div className="dash-card p-6">
//           <p className="font-semibold text-red-600">
//             Could not load reports: {error}
//           </p>
//           <p className="mt-2 text-sm text-slate-500">
//             Check that the admin account has SELECT access to the report tables
//             and that the related tables exist.
//           </p>
//           <button
//             onClick={load}
//             className="mt-4 rounded-lg bg-[#0879ad] px-4 py-2 text-sm text-white"
//           >
//             Try again
//           </button>
//         </div>
//       ) : (
//         data && (
//           <>
//             <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
//               <Stat
//                 icon={Users}
//                 label="Pet Parents"
//                 value={data.totals.parents}
//               />
//               <Stat
//                 icon={PawPrint}
//                 label="Registered Pets"
//                 value={data.totals.pets}
//               />
//               <Stat
//                 icon={CalendarDays}
//                 label="All Consultations"
//                 value={data.totals.consultations}
//               />
//               <Stat
//                 icon={CreditCard}
//                 label="Payment Records"
//                 value={data.totals.payments}
//               />
//               <Stat
//                 icon={Stethoscope}
//                 label="Veterinarians"
//                 value={data.totals.vets}
//               />
//               <Stat
//                 icon={FileText}
//                 label="Prescriptions"
//                 value={data.totals.prescriptions}
//               />
//               <Stat
//                 icon={FileText}
//                 label="Medical Records"
//                 value={data.totals.records}
//               />
//               <Stat
//                 icon={BarChart3}
//                 label="Payments in range"
//                 value={data.paymentRows.length}
//               />
//             </section>
//             <section className="grid gap-4 xl:grid-cols-2">
//               <Bars
//                 title="Consultations created in selected period"
//                 items={charts.consult}
//               />
//               <Bars
//                 title="Consultation status breakdown"
//                 items={charts.status}
//               />
//               <Bars
//                 title="Payments by month (selected period)"
//                 items={charts.revenue}
//                 format={money}
//               />
//               <section className="dash-card p-5">
//                 <h2 className="font-bold text-slate-900">
//                   Recent payment activity
//                 </h2>
//                 {!data.paymentRows.length ? (
//                   <p className="py-8 text-center text-sm text-slate-500">
//                     No payment records in this period.
//                   </p>
//                 ) : (
//                   <div className="mt-3 divide-y divide-slate-100">
//                     {data.paymentRows.slice(0, 7).map((p) => (
//                       <div
//                         key={p.id}
//                         className="flex items-center justify-between gap-3 py-3"
//                       >
//                         <div>
//                           <p className="text-sm font-semibold text-slate-800">
//                             {p.method || "Payment"}
//                           </p>
//                           <p className="text-xs text-slate-500">
//                             {p.paid_at || p.created_at
//                               ? new Date(
//                                   p.paid_at || p.created_at,
//                                 ).toLocaleDateString("en-IN")
//                               : "Date unavailable"}
//                           </p>
//                         </div>
//                         <div className="text-right">
//                           <p className="font-bold text-slate-900">
//                             {money(p.amount)}
//                           </p>
//                           <p className="text-xs capitalize text-slate-500">
//                             {p.status || "—"}
//                           </p>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 )}
//               </section>
//             </section>
//           </>
//         )
//       )}
//     </div>
//   );
// }

import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  CalendarDays,
  CreditCard,
  PawPrint,
  RefreshCw,
  Download,
  Users,
  Stethoscope,
  FileText,
} from "lucide-react";
import { supabase } from "../../../lib/supabase.js";

const RANGES = [
  { label: "Last 7 days", days: 7 },
  { label: "Last 30 days", days: 30 },
  { label: "Last 90 days", days: 90 },
  { label: "Last 12 months", days: 365 },
];
const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);
const csv = (rows, name) => {
  const cols = Object.keys(rows[0] || {});
  if (!cols.length) return;
  const data = [
    cols.join(","),
    ...rows.map((r) =>
      cols
        .map((c) => `"${String(r[c] ?? "").replaceAll('"', '""')}"`)
        .join(","),
    ),
  ].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type: "text/csv" }));
  a.download = `${name}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
};
function Stat({ icon: Icon, label, value, sub }) {
  return (
    <div className="dash-card flex items-center gap-3 p-4">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-[#1265a4]">
        <Icon size={22} />
      </span>
      <div className="min-w-0">
        <p className="text-xl font-extrabold text-slate-900">{value}</p>
        <p className="text-sm text-slate-600">{label}</p>
        {sub && <p className="text-xs text-slate-400">{sub}</p>}
      </div>
    </div>
  );
}
function Bars({ title, items, format = (v) => v }) {
  const max = Math.max(1, ...items.map((x) => x.value));
  return (
    <section className="dash-card p-5">
      <h2 className="font-bold text-slate-900">{title}</h2>
      <div className="mt-5 space-y-4">
        {items.map((x) => (
          <div key={x.label}>
            <div className="mb-1 flex justify-between gap-3 text-sm">
              <span className="text-slate-600">{x.label}</span>
              <strong className="text-slate-800">{format(x.value)}</strong>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#1685c4]"
                style={{
                  width: `${Math.max(x.value ? 2 : 0, (x.value / max) * 100)}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
export default function AdminReports() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const since = new Date(Date.now() - days * 86400000).toISOString();
      const [
        parents,
        pets,
        vets,
        consultations,
        prescriptions,
        records,
        payments,
        consultRows,
        paymentRows,
      ] = await Promise.all([
        supabase
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("role", "parent"),
        supabase.from("pets").select("id", { count: "exact", head: true }),
        supabase
          .from("veterinarians")
          .select("id", { count: "exact", head: true }),
        supabase
          .from("consultations")
          .select("id", { count: "exact", head: true }),
        supabase
          .from("prescriptions")
          .select("id", { count: "exact", head: true }),
        supabase
          .from("medical_records")
          .select("id", { count: "exact", head: true }),
        supabase.from("payments").select("id", { count: "exact", head: true }),
        supabase
          .from("consultations")
          .select("id,status,scheduled_at,created_at,type")
          .gte("created_at", since)
          .order("created_at", { ascending: true }),
        supabase
          .from("payments")
          .select("id,amount,status,paid_at,created_at,method")
          .gte("created_at", since)
          .order("created_at", { ascending: false }),
      ]);
      const results = [
        parents,
        pets,
        vets,
        consultations,
        prescriptions,
        records,
        payments,
        consultRows,
        paymentRows,
      ];
      const failed = results.find((r) => r.error);
      if (failed) throw failed.error;
      setData({
        totals: {
          parents: parents.count || 0,
          pets: pets.count || 0,
          vets: vets.count || 0,
          consultations: consultations.count || 0,
          prescriptions: prescriptions.count || 0,
          records: records.count || 0,
          payments: payments.count || 0,
        },
        consultRows: consultRows.data || [],
        paymentRows: paymentRows.data || [],
      });
    } catch (e) {
      setError(e.message || "Could not load reports.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, [days]);
  const charts = useMemo(() => {
    if (!data) return { consult: [], status: [], revenue: [] };
    const byDay = new Map();
    for (const r of data.consultRows) {
      const d = new Date(r.created_at).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      });
      byDay.set(d, (byDay.get(d) || 0) + 1);
    }
    const status = ["scheduled", "in_progress", "completed", "cancelled"].map(
      (s) => ({
        label: s.replace("_", " ").replace(/^./, (c) => c.toUpperCase()),
        value: data.consultRows.filter((r) => r.status === s).length,
      }),
    );
    const rev = new Map();
    for (const r of data.paymentRows) {
      const d = new Date(r.paid_at || r.created_at).toLocaleDateString(
        "en-IN",
        { month: "short", year: "2-digit" },
      );
      rev.set(d, (rev.get(d) || 0) + Number(r.amount || 0));
    }
    return {
      consult: [...byDay]
        .slice(-10)
        .map(([label, value]) => ({ label, value })),
      status,
      revenue: [...rev]
        .slice(0, 8)
        .reverse()
        .map(([label, value]) => ({ label, value })),
    };
  }, [data]);
  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-[#1685c4]">
            <BarChart3 size={17} /> Platform insights
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
            Reports & Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor registrations, pet care activity, consultations and
            payments.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm"
          >
            {RANGES.map((r) => (
              <option key={r.days} value={r.days}>
                {r.label}
              </option>
            ))}
          </select>
          <button
            onClick={load}
            className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm"
          >
            <RefreshCw size={15} /> Refresh
          </button>
          <button
            onClick={() => data && csv(data.paymentRows, "dpc-payment-report")}
            disabled={!data?.paymentRows.length}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0879ad] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
          >
            <Download size={15} /> Export payments
          </button>
        </div>
      </header>
      {loading && !data ? (
        <div className="dash-card p-10 text-center text-slate-500">
          Loading analytics...
        </div>
      ) : error ? (
        <div className="dash-card p-6">
          <p className="font-semibold text-red-600">
            Could not load reports: {error}
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Check that the admin account has SELECT access to the report tables
            and that the related tables exist.
          </p>
          <button
            onClick={load}
            className="mt-4 rounded-lg bg-[#0879ad] px-4 py-2 text-sm text-white"
          >
            Try again
          </button>
        </div>
      ) : (
        data && (
          <>
            <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Stat
                icon={Users}
                label="Pet Parents"
                value={data.totals.parents}
              />
              <Stat
                icon={PawPrint}
                label="Registered Pets"
                value={data.totals.pets}
              />
              <Stat
                icon={CalendarDays}
                label="All Consultations"
                value={data.totals.consultations}
              />
              <Stat
                icon={CreditCard}
                label="Payment Records"
                value={data.totals.payments}
              />
              <Stat
                icon={Stethoscope}
                label="Veterinarians"
                value={data.totals.vets}
              />
              <Stat
                icon={FileText}
                label="Prescriptions"
                value={data.totals.prescriptions}
              />
              <Stat
                icon={FileText}
                label="Medical Records"
                value={data.totals.records}
              />
              <Stat
                icon={BarChart3}
                label="Payments in range"
                value={data.paymentRows.length}
              />
            </section>
            <section className="grid gap-4 xl:grid-cols-2">
              <Bars
                title="Consultations created in selected period"
                items={charts.consult}
              />
              <Bars
                title="Consultation status breakdown"
                items={charts.status}
              />
              <Bars
                title="Payments by month (selected period)"
                items={charts.revenue}
                format={money}
              />
              <section className="dash-card p-5">
                <h2 className="font-bold text-slate-900">
                  Recent payment activity
                </h2>
                {!data.paymentRows.length ? (
                  <p className="py-8 text-center text-sm text-slate-500">
                    No payment records in this period.
                  </p>
                ) : (
                  <div className="mt-3 divide-y divide-slate-100">
                    {data.paymentRows.slice(0, 7).map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {p.method || "Payment"}
                          </p>
                          <p className="text-xs text-slate-500">
                            {p.paid_at || p.created_at
                              ? new Date(
                                  p.paid_at || p.created_at,
                                ).toLocaleDateString("en-IN")
                              : "Date unavailable"}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-slate-900">
                            {money(p.amount)}
                          </p>
                          <p className="text-xs capitalize text-slate-500">
                            {p.status || "—"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </section>
          </>
        )
      )}
    </div>
  );
}
