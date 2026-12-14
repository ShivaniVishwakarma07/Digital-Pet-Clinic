import { useEffect, useMemo, useState } from "react";
import {
  Download,
  Search,
  RefreshCw,
  FileText,
  ExternalLink,
  Heart,
  Trash2,
} from "lucide-react";
import { supabase } from "../../../lib/supabase.js";
import { useAuth } from "../../context/AuthContext.jsx";

const CONFIG = {
  records: {
    title: "Medical Records",
    subtitle: "Review your pets’ medical history and documents.",
    table: "medical_records",
    date: "recorded_on",
    fields: [
      ["title", "Record"],
      ["record_type", "Type"],
      ["notes", "Notes"],
    ],
  },
  vaccinations: {
    title: "Vaccinations & Reminders",
    subtitle: "Track vaccination history and upcoming due dates.",
    table: "vaccinations",
    date: "due_date",
    fields: [
      ["name", "Vaccine"],
      ["given_on", "Given On"],
      ["due_date", "Next Due"],
    ],
  },
  certificates: {
    title: "Certificates",
    subtitle: "Access certificates associated with your pets.",
    table: "medical_records",
    date: "recorded_on",
    fields: [
      ["title", "Certificate"],
      ["notes", "Details"],
    ],
  },
  payments: {
    title: "Payments",
    subtitle: "Review payment history and available receipts.",
    table: "payments",
    date: "paid_at",
    fields: [
      ["amount", "Amount"],
      ["method", "Method"],
      ["status", "Status"],
    ],
  },
};
const niceDate = (v) =>
  v
    ? new Date(v).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";
const money = (v) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(v || 0));
const csv = (rows, name) => {
  if (!rows.length) return;
  const cols = Object.keys(rows[0]);
  const body = [
    cols.join(","),
    ...rows.map((r) =>
      cols
        .map((c) => `"${String(r[c] ?? "").replaceAll('"', '""')}"`)
        .join(","),
    ),
  ].join("\n");
  const url = URL.createObjectURL(new Blob([body], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

function RecordsView({ kind }) {
  const cfg = CONFIG[kind];
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data, error: queryError } = await supabase
        .from(cfg.table)
        .select("*")
        .eq("parent_id", user.id)
        .order(cfg.date, { ascending: false, nullsFirst: false });
      if (queryError) throw queryError;
      const list = data || [];
      let petMap = {};
      const petIds = [...new Set(list.map((r) => r.pet_id).filter(Boolean))];
      const consultationIds = [
        ...new Set(list.map((r) => r.consultation_id).filter(Boolean)),
      ];
      if (petIds.length) {
        const result = await supabase
          .from("pets")
          .select("id,name,species,image_url,photo_url")
          .in("id", petIds);
        if (result.error) throw result.error;
        petMap = Object.fromEntries((result.data || []).map((p) => [p.id, p]));
      }
      let consultationPetMap = {};
      if (consultationIds.length) {
        const result = await supabase
          .from("consultations")
          .select("id,pet_id")
          .in("id", consultationIds);
        if (result.error) throw result.error;
        consultationPetMap = Object.fromEntries(
          (result.data || []).map((c) => [c.id, c.pet_id]),
        );
        const linkedIds = [
          ...new Set(
            Object.values(consultationPetMap).filter((id) => id && !petMap[id]),
          ),
        ];
        if (linkedIds.length) {
          const linked = await supabase
            .from("pets")
            .select("id,name,species,image_url,photo_url")
            .in("id", linkedIds);
          if (linked.error) throw linked.error;
          Object.assign(
            petMap,
            Object.fromEntries((linked.data || []).map((p) => [p.id, p])),
          );
        }
      }
      const visible =
        kind === "certificates"
          ? list.filter((r) => r.record_type === "certificate")
          : list;
      setRows(
        visible.map((r) => ({
          ...r,
          pet:
            petMap[r.pet_id || consultationPetMap[r.consultation_id]] || null,
        })),
      );
    } catch (e) {
      setError(e.message || `Could not load ${cfg.title}.`);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, [user?.id, kind]);
  const filtered = useMemo(
    () =>
      rows.filter((r) =>
        JSON.stringify(r).toLowerCase().includes(search.toLowerCase()),
      ),
    [rows, search],
  );
  const displayValue = (row, key) => {
    if (key === "amount") return money(row.amount);
    if (
      key === "given_on" ||
      key === "due_date" ||
      key === "recorded_on" ||
      key === "paid_at"
    )
      return niceDate(row[key]);
    return row[key] ?? "—";
  };
  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-slate-900">{cfg.title}</h1>
        <p className="mt-1 text-sm text-slate-500">{cfg.subtitle}</p>
      </header>
      <section className="grid gap-3 sm:grid-cols-3">
        <div className="dash-card p-4">
          <p className="text-sm text-slate-500">Total {cfg.title}</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {rows.length}
          </p>
        </div>
        <div className="dash-card p-4">
          <p className="text-sm text-slate-500">Showing</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {filtered.length}
          </p>
        </div>
        <div className="dash-card flex items-center gap-3 p-4">
          <FileText className="text-[#0077b6]" />
          <div>
            <p className="text-sm text-slate-500">Account</p>
            <p className="font-semibold text-slate-800">Your records only</p>
          </div>
        </div>
      </section>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${cfg.title.toLowerCase()}...`}
            className="w-full rounded-full border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-sky-500"
          />
        </div>
        <button
          onClick={load}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
        >
          <RefreshCw size={15} /> Refresh
        </button>
        <button
          onClick={() => csv(filtered, `dpc-${kind}`)}
          disabled={!filtered.length}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0077b6] px-4 py-3 text-sm font-semibold text-white disabled:opacity-40"
        >
          <Download size={15} /> Export CSV
        </button>
      </div>
      <div className="dash-card overflow-hidden">
        {loading ? (
          <p className="p-10 text-center text-slate-500">Loading...</p>
        ) : error ? (
          <div className="p-6">
            <p className="text-sm text-red-600">{error}</p>
            <p className="mt-2 text-xs text-slate-500">
              Check the parent SELECT policy for this table and confirm it
              permits rows where parent_id equals auth.uid().
            </p>
          </div>
        ) : !filtered.length ? (
          <p className="p-10 text-center text-sm text-slate-500">
            No {cfg.title.toLowerCase()} found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Pet</th>
                  {cfg.fields.map(([k, label]) => (
                    <th key={k} className="px-5 py-4">
                      {label}
                    </th>
                  ))}
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">File</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} className="border-t border-slate-100">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        {r.pet?.image_url || r.pet?.photo_url ? (
                          <img
                            src={r.pet.image_url || r.pet.photo_url}
                            alt={r.pet.name || "Pet"}
                            className="h-10 w-10 rounded-lg object-cover"
                          />
                        ) : (
                          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50">
                            🐾
                          </span>
                        )}
                        <span>
                          <b className="block text-slate-800">
                            {r.pet?.name || "Pet"}
                          </b>
                          <small className="text-slate-500">
                            {r.pet?.species || ""}
                          </small>
                        </span>
                      </div>
                    </td>
                    {cfg.fields.map(([k]) => (
                      <td
                        key={k}
                        className="max-w-[260px] px-5 py-4 text-slate-600"
                      >
                        {displayValue(r, k)}
                      </td>
                    ))}
                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {niceDate(r[cfg.date])}
                    </td>
                    <td className="px-5 py-4">
                      {r.file_url || r.receipt_url ? (
                        <a
                          href={r.file_url || r.receipt_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#0077b6]"
                        >
                          Open <ExternalLink size={13} />
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function SavedDoctors() {
  const { user } = useAuth();
  const [saved, setSaved] = useState([]);
  const [available, setAvailable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [s, v] = await Promise.all([
        supabase
          .from("saved_doctors")
          .select(
            "parent_id,vet_id,created_at,vet:veterinarians(id,full_name,specialization,email,consultation_fee)",
          )
          .eq("parent_id", user.id),
        supabase
          .from("veterinarians")
          .select("id,full_name,specialization,email,consultation_fee")
          .eq("status", "active")
          .order("full_name"),
      ]);
      if (s.error) throw s.error;
      if (v.error) throw v.error;
      setSaved(s.data || []);
      setAvailable(v.data || []);
    } catch (e) {
      setError(e.message || "Could not load saved doctors.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, [user?.id]);
  const save = async (vetId) => {
    setError("");
    const { error: e } = await supabase
      .from("saved_doctors")
      .insert({ parent_id: user.id, vet_id: vetId });
    if (e) setError(e.message);
    else load();
  };
  const remove = async (vetId) => {
    setError("");
    const { error: e } = await supabase
      .from("saved_doctors")
      .delete()
      .eq("parent_id", user.id)
      .eq("vet_id", vetId);
    if (e) setError(e.message);
    else load();
  };
  const savedIds = new Set(saved.map((x) => x.vet_id));
  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Saved Doctors
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Save veterinarians for quick access.
        </p>
      </header>
      {error && (
        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}
      {loading ? (
        <p className="p-6 text-slate-500">Loading doctors...</p>
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="font-bold text-slate-900">
              Your saved veterinarians ({saved.length})
            </h2>
            {!saved.length ? (
              <div className="dash-card p-6 text-sm text-slate-500">
                You have not saved any doctors yet.
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {saved.map((item) => (
                  <article
                    key={item.vet_id}
                    className="dash-card flex items-center gap-3 p-4"
                  >
                    <Heart className="text-rose-500" />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-slate-900">
                        {item.vet?.full_name || "Veterinarian"}
                      </p>
                      <p className="text-sm text-slate-500">
                        {item.vet?.specialization || "General veterinarian"}
                      </p>
                    </div>
                    <button
                      onClick={() => remove(item.vet_id)}
                      className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm text-red-600"
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
          <section className="space-y-3">
            <h2 className="font-bold text-slate-900">
              Available veterinarians
            </h2>
            <div className="grid gap-3 md:grid-cols-2">
              {available.map((vet) => (
                <article
                  key={vet.id}
                  className="dash-card flex items-center gap-3 p-4"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-50 text-[#0077b6]">
                    <Heart size={19} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-900">{vet.full_name}</p>
                    <p className="text-sm text-slate-500">
                      {vet.specialization || "Veterinarian"}
                    </p>
                  </div>
                  <button
                    disabled={savedIds.has(vet.id)}
                    onClick={() => save(vet.id)}
                    className="rounded-lg bg-[#0077b6] px-3 py-2 text-sm font-semibold text-white disabled:bg-slate-200 disabled:text-slate-500"
                  >
                    {savedIds.has(vet.id) ? "Saved" : "Save Doctor"}
                  </button>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
export const MedicalRecords = () => <RecordsView kind="records" />;
export const Vaccinations = () => <RecordsView kind="vaccinations" />;
export const Certificates = () => <RecordsView kind="certificates" />;
export const Payments = () => <RecordsView kind="payments" />;
export { SavedDoctors };
