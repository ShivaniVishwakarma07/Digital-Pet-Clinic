import { useState } from "react";
import { Download, FileText, Pill } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useLoad } from "../../lib/useLoad.js";
import { supabase } from "../../../lib/supabase.js";
import { fmtDate } from "../../lib/format.js";

async function loadPrescriptions(parentId) {
  const { data, error } = await supabase
    .from("prescriptions")
    .select(
      "id, title, issued_on, file_url, pet:pets!inner(name, owner_id), vet:veterinarians(full_name)",
    )
    .eq("pet.owner_id", parentId)
    .order("issued_on", { ascending: false });
  if (error) throw new Error(error.message);
  return data || [];
}

export default function Prescriptions() {
  const { user } = useAuth();
  const { data, loading, error } = useLoad(
    () => loadPrescriptions(user.id),
    [user.id],
  );
  const [downloadError, setDownloadError] = useState("");
  const download = async (item) => {
    setDownloadError("");
    if (!item.file_url) {
      setDownloadError(
        "No prescription file has been uploaded for this record.",
      );
      return;
    }
    try {
      const response = await fetch(item.file_url);
      if (!response.ok) throw new Error("The file could not be downloaded.");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${(item.title || "prescription").replace(/[^a-z0-9-_]/gi, "_")}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      // A new tab still lets the parent access files when the host blocks cross-origin downloads.
      window.open(item.file_url, "_blank", "noopener,noreferrer");
      setDownloadError(err.message || "Opening the file in a new tab instead.");
    }
  };

  if (loading)
    return <p className="p-6 text-slate-500">Loading prescriptions…</p>;
  if (error)
    return (
      <p className="p-6 text-red-600" role="alert">
        Could not load prescriptions: {error}
      </p>
    );

  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900">
          Prescriptions
        </h1>
        <p className="mt-1 text-slate-500">
          View and download prescriptions issued for your pets.
        </p>
      </div>
      {downloadError && (
        <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
          {downloadError}
        </p>
      )}
      {!data?.length ? (
        <div className="dash-card px-6 py-12 text-center">
          <Pill className="mx-auto mb-3 text-slate-400" size={34} />
          <h2 className="font-bold text-slate-800">No prescriptions yet</h2>
          <p className="mt-1 text-sm text-slate-500">
            Prescriptions from your veterinarian will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((item) => (
            <article
              key={item.id}
              className="dash-card flex items-center gap-4 p-5"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0077b6]">
                <FileText size={23} />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-bold text-slate-900">
                  {item.title || "Prescription"}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {item.pet?.name || "Pet"} ·{" "}
                  {item.vet?.full_name || "Veterinarian"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Issued {item.issued_on ? fmtDate(item.issued_on) : "—"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => download(item)}
                disabled={!item.file_url}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#0077b6] px-3 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Download size={16} /> Download
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
