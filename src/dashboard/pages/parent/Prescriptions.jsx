import { useState } from "react";
import { FileText, Pill } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useLoad } from "../../lib/useLoad.js";
import { supabase } from "../../../lib/supabase.js";
import { fmtDate } from "../../lib/format.js";

async function loadPrescriptions(parentId) {
  const { data, error } = await supabase
    .from("prescriptions")
    .select(
      "id, title, details, issued_on, file_url, pet:pets(name), vet:veterinarians(full_name)",
    )
    .eq("parent_id", parentId)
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
          View prescriptions issued for your pets.
        </p>
      </div>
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
              {item.file_url && (
                <a
                  href={item.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-lg border border-sky-100 px-3 py-2 text-xs font-semibold text-[#0077b6] hover:bg-sky-50"
                >
                  View
                </a>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
