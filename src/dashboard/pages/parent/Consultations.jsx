import { useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  RefreshCw,
  XCircle,
  Plus,
  PawPrint,
  Stethoscope,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useLoad } from "../../lib/useLoad.js";
import {
  cancelConsultation,
  loadParentConsultations,
  loadParentOverview,
} from "../../services/parent.js";
import { BookModal, RescheduleModal } from "../../components/modals.jsx";
import { fmtDate, fmtTime } from "../../lib/format.js";
import { Badge } from "../../components/ui.jsx";

const isUpcoming = (item) =>
  item.status === "scheduled" &&
  new Date(item.scheduled_at).getTime() >= Date.now();

function ConsultationCard({ item, onReschedule, onCancel, busy }) {
  const statusTone =
    item.status === "completed"
      ? "green"
      : item.status === "cancelled"
        ? "amber"
        : "blue";

  return (
    <article className="dash-card p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0077b6]">
          <CalendarDays size={23} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold capitalize">
              {item.type || "Veterinary"} consultation
            </h3>
            <Badge tone={statusTone}>{item.status || "scheduled"}</Badge>
          </div>
          <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
            <p className="flex items-center gap-2">
              <PawPrint size={16} className="text-[#0077b6]" />
              {item.pet?.name || "Pet"}
              {item.pet?.species ? ` (${item.pet.species})` : ""}
            </p>
            <p className="flex items-center gap-2">
              <Stethoscope size={16} className="text-[#0077b6]" />
              {item.vet?.full_name || "Veterinarian"}
              {item.vet?.specialization ? ` · ${item.vet.specialization}` : ""}
            </p>
            <p className="flex items-center gap-2">
              <CalendarDays size={16} />
              {fmtDate(item.scheduled_at)}
            </p>
            <p className="flex items-center gap-2">
              <Clock3 size={16} />
              {fmtTime(item.scheduled_at)}
            </p>
          </div>
          {item.notes && (
            <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
              {item.notes}
            </p>
          )}
        </div>
        {isUpcoming(item) && (
          <div className="flex shrink-0 gap-2 sm:flex-col">
            <button
              type="button"
              disabled={busy}
              onClick={() => onReschedule(item)}
              className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-[#0077b6] hover:bg-sky-50 disabled:opacity-50"
            >
              <RefreshCw size={15} /> Reschedule
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => onCancel(item)}
              className="flex items-center justify-center gap-1 rounded-lg border border-red-100 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              <XCircle size={15} /> Cancel
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export default function Consultations() {
  const { user } = useAuth();
  const {
    data: consultations,
    loading,
    error,
    reload,
  } = useLoad(loadParentConsultations, [user.id]);
  const {
    data: overview,
    loading: overviewLoading,
    error: overviewError,
    reload: reloadOverview,
  } = useLoad(loadParentOverview, [user.id]);
  const [tab, setTab] = useState("upcoming");
  const [modal, setModal] = useState(null);
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState("");

  const { upcoming, past } = useMemo(() => {
    const rows = consultations || [];
    return {
      upcoming: rows
        .filter(isUpcoming)
        .sort((a, b) => new Date(a.scheduled_at) - new Date(b.scheduled_at)),
      past: rows.filter((item) => !isUpcoming(item)),
    };
  }, [consultations]);

  const refresh = () => {
    reload();
    reloadOverview();
  };

  const cancel = async (item) => {
    if (
      !window.confirm(
        `Cancel the consultation for ${item.pet?.name || "your pet"}?`,
      )
    )
      return;
    setBusyId(item.id);
    setActionError("");
    try {
      await cancelConsultation(item.id);
      refresh();
    } catch (err) {
      setActionError(err.message || "Could not cancel this consultation.");
    } finally {
      setBusyId("");
    }
  };

  const saved = () => {
    setModal(null);
    refresh();
  };

  if (loading && !consultations) {
    return <p className="p-6 text-slate-500">Loading consultations…</p>;
  }
  if (error) {
    return (
      <p className="p-6 text-red-600" role="alert">
        Could not load consultations: {error}
      </p>
    );
  }

  const rows = tab === "upcoming" ? upcoming : past;
  const pets = overview?.pets || [];
  const vets = overview?.vets || [];

  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">
            Consultations
          </h1>
          <p className="mt-1 text-slate-500">
            Book and manage veterinary consultations for your pets.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModal({ kind: "book" })}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0077b6] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#00669d]"
        >
          <Plus size={17} /> Book Consultation
        </button>
      </section>

      {(overviewError || actionError) && (
        <p
          className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
          role="alert"
        >
          {actionError || overviewError}
        </p>
      )}

      <section className="dash-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">Your appointments</h2>
            <p className="text-sm text-slate-500">
              {upcoming.length} upcoming · {past.length} past
            </p>
          </div>
          <div className="flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTab("upcoming")}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                tab === "upcoming"
                  ? "bg-white text-[#0077b6] shadow-sm"
                  : "text-slate-600"
              }`}
            >
              Upcoming ({upcoming.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("past")}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                tab === "past"
                  ? "bg-white text-[#0077b6] shadow-sm"
                  : "text-slate-600"
              }`}
            >
              Past ({past.length})
            </button>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {rows.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center">
              <CalendarDays className="mx-auto mb-3 text-slate-400" size={30} />
              <p className="font-semibold text-slate-700">
                {tab === "upcoming"
                  ? "No upcoming consultations"
                  : "No past consultations"}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {tab === "upcoming"
                  ? "Book a consultation to get care for your pet."
                  : "Your completed and cancelled consultations will appear here."}
              </p>
            </div>
          ) : (
            rows.map((item) => (
              <ConsultationCard
                key={item.id}
                item={item}
                busy={busyId === item.id}
                onReschedule={(selected) =>
                  setModal({ kind: "reschedule", item: selected })
                }
                onCancel={cancel}
              />
            ))
          )}
        </div>
      </section>

      {overviewLoading && !overview && (
        <p className="text-sm text-slate-500">
          Loading pets and veterinarians…
        </p>
      )}

      {modal?.kind === "book" && (
        <BookModal
          pets={pets}
          vets={vets}
          onClose={() => setModal(null)}
          onSaved={saved}
        />
      )}
      {modal?.kind === "reschedule" && (
        <RescheduleModal
          consultationId={modal.item.id}
          onClose={() => setModal(null)}
          onSaved={saved}
        />
      )}
    </div>
  );
}
