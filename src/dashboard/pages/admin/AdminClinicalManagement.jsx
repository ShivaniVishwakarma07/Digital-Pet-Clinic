import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Upload,
  RefreshCw,
  FileText,
  Syringe,
  Pill,
  ExternalLink,
} from "lucide-react";
import { supabase } from "../../../lib/supabase.js";

const BUCKET = "medical-documents";
const configs = {
  "medical-records": {
    title: "Medical Records",
    table: "medical_records",
    icon: FileText,
  },
  prescriptions: { title: "Prescriptions", table: "prescriptions", icon: Pill },
  vaccinations: {
    title: "Vaccinations & Reminders",
    table: "vaccinations",
    icon: Syringe,
  },
};

export default function AdminClinicalManagement() {
  const section = useLocation().pathname.split("/").filter(Boolean).pop();
  const cfg = configs[section] || configs["medical-records"];
  const Icon = cfg.icon;
  const [rows, setRows] = useState([]);
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({
    pet_id: "",
    title: "",
    record_type: "checkup",
    notes: "",
    details: "",
    name: "",
    recorded_on: new Date().toISOString().slice(0, 10),
    issued_on: new Date().toISOString().slice(0, 10),
    due_date: "",
    given_on: "",
  });
  const [file, setFile] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [p, r] = await Promise.all([
        supabase
          .from("pets")
          .select("id,name,species,owner_id,image_url")
          .order("name"),
        supabase
          .from(cfg.table)
          .select("*")
          .order(
            cfg.table === "vaccinations"
              ? "due_date"
              : cfg.table === "prescriptions"
                ? "issued_on"
                : "recorded_on",
            { ascending: false },
          ),
      ]);
      if (p.error) throw p.error;
      if (r.error) throw r.error;
      const owners = [
        ...new Set((p.data || []).map((x) => x.owner_id).filter(Boolean)),
      ];
      let profiles = {};
      if (owners.length) {
        const pr = await supabase
          .from("profiles")
          .select("id,full_name,email")
          .in("id", owners);
        if (pr.error) throw pr.error;
        profiles = Object.fromEntries((pr.data || []).map((x) => [x.id, x]));
      }
      setPets(
        (p.data || []).map((x) => ({ ...x, parent: profiles[x.owner_id] })),
      );
      const petMap = Object.fromEntries((p.data || []).map((x) => [x.id, x]));
      setRows((r.data || []).map((x) => ({ ...x, pet: petMap[x.pet_id] })));
    } catch (e) {
      setError(e.message || "Unable to load records.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, [section]);

  const change = (key, value) => setForm((s) => ({ ...s, [key]: value }));
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    const pet = pets.find((x) => x.id === form.pet_id);
    if (!pet) {
      setError("Please select a pet.");
      return;
    }
    setBusy(true);
    let uploadedPath = null;
    try {
      let fileUrl = null;
      if (file) {
        const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const path = `${pet.owner_id}/${pet.id}/${Date.now()}-${safe}`;
        const up = await supabase.storage
          .from(BUCKET)
          .upload(path, file, { upsert: false, contentType: file.type });
        if (up.error) throw up.error;
        uploadedPath = path;
        const signed = await supabase.storage
          .from(BUCKET)
          .createSignedUrl(path, 60 * 60 * 24 * 365);
        if (signed.error) throw signed.error;
        fileUrl = signed.data.signedUrl;
      }
      let payload;
      if (section === "vaccinations") {
        payload = {
          pet_id: pet.id,
          parent_id: pet.owner_id,
          name: form.name.trim(),
          due_date: form.due_date,
          given_on: form.given_on || null,
        };
      } else if (section === "prescriptions") {
        payload = {
          pet_id: pet.id,
          parent_id: pet.owner_id,
          title: form.title.trim(),
          details: form.details.trim() || null,
          file_url: fileUrl,
          issued_on: form.issued_on,
        };
      } else {
        payload = {
          pet_id: pet.id,
          parent_id: pet.owner_id,
          title: form.title.trim(),
          record_type: form.record_type,
          notes: form.notes.trim() || null,
          file_url: fileUrl,
          recorded_on: form.recorded_on,
        };
      }
      const result = await supabase.from(cfg.table).insert(payload);
      if (result.error) throw result.error;
      setNotice(`${cfg.title} saved successfully.`);
      setForm({
        pet_id: "",
        title: "",
        record_type: "checkup",
        notes: "",
        details: "",
        name: "",
        recorded_on: new Date().toISOString().slice(0, 10),
        issued_on: new Date().toISOString().slice(0, 10),
        due_date: "",
        given_on: "",
      });
      setFile(null);
      await load();
    } catch (e) {
      if (uploadedPath)
        await supabase.storage.from(BUCKET).remove([uploadedPath]);
      setError(e.message || "Could not save this record.");
    } finally {
      setBusy(false);
    }
  };
  const isVaccine = section === "vaccinations";
  return (
    <div className="mx-auto max-w-[1450px] space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[#0877b7]">
            <Icon size={19} />
            <span className="text-sm font-semibold">Admin Management</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-950">
            {cfg.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Add and manage records for registered pets. Parents can view records
            linked to their pets.
          </p>
        </div>
        <button
          onClick={load}
          className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </header>
      {error && (
        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}
      {notice && (
        <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
          {notice}
        </p>
      )}
      <form
        onSubmit={submit}
        className="dash-card grid gap-4 p-5 md:grid-cols-2"
      >
        <div className="md:col-span-2">
          <h2 className="font-bold text-slate-900">
            {isVaccine ? "Add Vaccination" : `Add ${cfg.title.slice(0, -1)}`}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Select the pet first. The pet parent is linked automatically.
          </p>
        </div>
        <label className="text-sm font-medium text-slate-700">
          Pet
          <select
            required
            value={form.pet_id}
            onChange={(e) => change("pet_id", e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3"
          >
            <option value="">Select pet</option>
            {pets.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — {p.parent?.full_name || "Parent not linked"}
              </option>
            ))}
          </select>
        </label>
        <div className="rounded-xl bg-sky-50 p-3 text-sm text-slate-700">
          <b>Pet Parent:</b>{" "}
          {pets.find((p) => p.id === form.pet_id)?.parent?.full_name ||
            "Select a pet"}
          <div className="text-xs text-slate-500">
            {pets.find((p) => p.id === form.pet_id)?.parent?.email || ""}
          </div>
        </div>
        {isVaccine ? (
          <>
            <label className="text-sm font-medium">
              Vaccine name
              <input
                required
                value={form.name}
                onChange={(e) => change("name", e.target.value)}
                className="mt-1 w-full rounded-xl border p-3"
              />
            </label>
            <label className="text-sm font-medium">
              Next due date
              <input
                required
                type="date"
                value={form.due_date}
                onChange={(e) => change("due_date", e.target.value)}
                className="mt-1 w-full rounded-xl border p-3"
              />
            </label>
            <label className="text-sm font-medium">
              Given on (optional)
              <input
                type="date"
                value={form.given_on}
                onChange={(e) => change("given_on", e.target.value)}
                className="mt-1 w-full rounded-xl border p-3"
              />
            </label>
          </>
        ) : (
          <>
            <label className="text-sm font-medium">
              Title
              <input
                required
                value={form.title}
                onChange={(e) => change("title", e.target.value)}
                className="mt-1 w-full rounded-xl border p-3"
              />
            </label>
            {section === "medical-records" && (
              <label className="text-sm font-medium">
                Record type
                <select
                  value={form.record_type}
                  onChange={(e) => change("record_type", e.target.value)}
                  className="mt-1 w-full rounded-xl border bg-white p-3"
                >
                  <option value="checkup">Checkup</option>
                  <option value="lab_report">Lab report</option>
                  <option value="surgery">Surgery</option>
                  <option value="vaccination">Vaccination</option>
                  <option value="certificate">Certificate</option>
                  <option value="other">Other</option>
                </select>
              </label>
            )}
            <label className="text-sm font-medium">
              {section === "prescriptions" ? "Prescription details" : "Notes"}
              <textarea
                value={section === "prescriptions" ? form.details : form.notes}
                onChange={(e) =>
                  change(
                    section === "prescriptions" ? "details" : "notes",
                    e.target.value,
                  )
                }
                rows="3"
                className="mt-1 w-full rounded-xl border p-3"
              />
            </label>
            <label className="text-sm font-medium">
              {section === "prescriptions" ? "Issued on" : "Record date"}
              <input
                required
                type="date"
                value={
                  section === "prescriptions"
                    ? form.issued_on
                    : form.recorded_on
                }
                onChange={(e) =>
                  change(
                    section === "prescriptions" ? "issued_on" : "recorded_on",
                    e.target.value,
                  )
                }
                className="mt-1 w-full rounded-xl border p-3"
              />
            </label>
            <label className="text-sm font-medium md:col-span-2">
              Upload file (PDF, JPG, PNG)
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="mt-1 block w-full rounded-xl border p-3"
              />
            </label>
          </>
        )}
        <div className="md:col-span-2 flex justify-end">
          <button
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0877b7] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            <Upload size={16} />
            {busy
              ? "Saving..."
              : isVaccine
                ? "Save Vaccination"
                : "Save Record"}
          </button>
        </div>
      </form>
      <section className="dash-card overflow-hidden">
        <div className="border-b p-4 font-bold">Existing {cfg.title}</div>
        {loading ? (
          <p className="p-8 text-center text-slate-500">Loading...</p>
        ) : !rows.length ? (
          <p className="p-8 text-center text-slate-500">
            No records added yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  {[
                    "Pet",
                    "Pet Parent",
                    isVaccine ? "Vaccine" : "Title",
                    isVaccine
                      ? "Given On"
                      : section === "prescriptions"
                        ? "Issued On"
                        : "Type",
                    isVaccine ? "Next Due" : "File",
                  ].map((x) => (
                    <th className="px-4 py-3" key={x}>
                      {x}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td className="px-4 py-3 font-semibold">
                      {r.pet?.name || "—"}
                    </td>
                    <td className="px-4 py-3">
                      {pets.find((p) => p.id === r.pet_id)?.parent?.full_name ||
                        "—"}
                    </td>
                    <td className="px-4 py-3">
                      {isVaccine ? r.name : r.title}
                    </td>
                    <td className="px-4 py-3">
                      {isVaccine
                        ? r.given_on || "Not given"
                        : section === "prescriptions"
                          ? r.issued_on || "—"
                          : r.record_type || "—"}
                    </td>
                    <td className="px-4 py-3">
                      {isVaccine ? (
                        r.due_date || "—"
                      ) : r.file_url ? (
                        <a
                          href={r.file_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#0877b7]"
                        >
                          Open <ExternalLink size={13} />
                        </a>
                      ) : (
                        "No file"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
