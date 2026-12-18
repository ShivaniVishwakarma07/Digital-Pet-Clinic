import {
  CalendarDays,
  ChevronRight,
  FileText,
  MessageSquare,
  Phone,
  Pill,
  PawPrint,
  Plus,
  Video,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLoad } from "../../lib/useLoad.js";
import {
  loadParentOverview,
  cancelConsultation,
} from "../../services/parent.js";
import {
  AddPetModal,
  BookModal,
  RescheduleModal,
} from "../../components/modals.jsx";
import { ageLabel, fmtDate, fmtDay, fmtTime } from "../../lib/format.js";
import { Badge, SectionHeader, StatCard } from "../../components/ui.jsx";
import { petImageFor } from "../../lib/petImages.js";
import heroPets from "../../../assets/pets/dog-cat-hero.png";

const quick = [
  { label: "Video Consultation", icon: Video, book: "video" },
  { label: "Audio Consultation", icon: Phone, book: "audio" },
  { label: "Text Consultation", icon: MessageSquare, book: "text" },
  { label: "Digital Prescription", icon: Pill, to: "/parent/prescriptions" },
  { label: "View Medical Records", icon: FileText, to: "/parent/records" },
];

export default function ParentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const first = user.name.split(" ")[0];
  const { data, error, loading, reload } = useLoad(loadParentOverview, [
    user.id,
  ]);
  const [modal, setModal] = useState(null); // {kind:'pet'|'book'|'reschedule', type?}
  const [actionError, setActionError] = useState("");
  const done = () => {
    setModal(null);
    reload();
  };

  if (loading && !data)
    return <p className="p-6 text-slate-500">Loading your dashboard…</p>;
  if (error)
    return (
      <p className="p-6 text-red-600" role="alert">
        Could not load your dashboard: {error}
      </p>
    );
  const {
    pets,
    upcoming,
    prescriptions,
    vets,
    consultationCount,
    prescriptionCount,
  } = data;

  const cancel = async () => {
    if (!window.confirm("Cancel this consultation?")) return;
    setActionError("");
    try {
      await cancelConsultation(upcoming.id);
      reload();
    } catch (e) {
      setActionError(e.message);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      {/* Welcome */}
      <section className="relative flex min-h-[230px] flex-col gap-6 overflow-hidden rounded-2xl bg-gradient-to-r from-[#f4f9ff] via-[#f4f9ff] to-[#e2f1ff] px-5 py-6 sm:px-7 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative z-10 lg:max-w-[62%]">
          <p className="text-slate-500">Welcome back,</p>
          <h1 className="text-4xl font-extrabold">Hi {first} 👋</h1>
          <p className="mt-2 max-w-md text-slate-600">
            Manage your pets, book consultations, and keep track of their health
            in one place.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <StatCard icon={PawPrint} value={pets.length} label="Pets" />
            <StatCard
              icon={CalendarDays}
              value={consultationCount}
              label="Consultations"
            />
            <StatCard
              icon={Pill}
              value={prescriptionCount}
              label="Prescriptions"
            />
          </div>
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[36%] items-end justify-center overflow-hidden pt-4 lg:flex">
          <img
            src={heroPets}
            alt="A dog and a cat"
            className="h-full w-full object-contain object-bottom opacity-95 mix-blend-multiply [mask-image:linear-gradient(to_bottom,black_85%,transparent_100%)]"
          />
        </div>
      </section>

      {/* My pets + book */}
      <section className="grid gap-6 lg:grid-cols-5">
        <div className="dash-card p-5 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold">My Pets</h2>
            <button
              onClick={() => setModal({ kind: "pet" })}
              className="flex items-center gap-1 text-sm font-medium text-[#0077b6]"
            >
              <Plus size={15} /> Add New Pet
            </button>
          </div>
          {pets.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              You have not added any pets yet. Click “Add New Pet” to get
              started.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {pets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setModal({ kind: "pet-details", pet: p })}
                  className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-3 text-left transition hover:border-[#0077b6] hover:bg-sky-50/40"
                >
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-sky-50">
                    <img
                      src={p.image_url || petImageFor(p.species)}
                      alt={p.name || p.species || "Pet"}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold">{p.name}</p>
                    <p className="mb-1 text-sm text-slate-500">
                      {p.species} • {ageLabel(p.date_of_birth)}
                    </p>
                    <Badge
                      tone={p.health_status === "Healthy" ? "green" : "amber"}
                    >
                      {p.health_status}
                    </Badge>
                  </div>
                  <ChevronRight size={18} className="text-slate-400" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0b6fb0] to-[#054a7c] p-6 text-white lg:col-span-2">
          <div className="flex h-full items-center gap-4">
            <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/20 sm:flex">
              <Video />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold">Book a Consultation</h2>
              <p className="mt-1 text-sm text-sky-100">
                Consult with experienced veterinarians online from the comfort
                of your home.
              </p>
            </div>
            <button
              onClick={() => setModal({ kind: "book", type: "video" })}
              className="shrink-0 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#0077b6]"
            >
              Book Now →
            </button>
          </div>
        </div>
      </section>

      {/* Quick actions */}
      <section>
        <h2 className="mb-3 text-lg font-bold">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {quick.map(({ label, icon: Icon, book, to }) => (
            <button
              key={label}
              onClick={() =>
                book ? setModal({ kind: "book", type: book }) : navigate(to)
              }
              className="dash-card flex flex-col items-center gap-2 px-3 py-5 text-sm font-medium transition hover:border-[#0077b6] hover:shadow-md"
            >
              <Icon className="text-[#0077b6]" size={26} />
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* Upcoming + prescriptions */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="dash-card p-5">
          <SectionHeader
            title="Upcoming Consultation"
            action="View All"
            onClick={() => navigate("/parent/consultations")}
          />
          {!upcoming ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No upcoming consultations. Book one whenever you need.
            </p>
          ) : (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sky-100 text-3xl">
                👨‍⚕️
              </div>
              <div className="flex-1">
                <p className="font-bold">
                  {upcoming.vet?.full_name || "Veterinarian"}
                </p>
                <p className="text-sm text-slate-500">
                  {upcoming.vet?.specialization || "Veterinary consultation"}
                </p>
                <p className="mt-2 flex flex-wrap gap-x-5 text-sm text-slate-600">
                  <span>📅 {fmtDate(upcoming.scheduled_at)}</span>
                  <span>🕓 {fmtTime(upcoming.scheduled_at)}</span>
                </p>
              </div>
              <div className="flex gap-2 sm:flex-col">
                <button className="flex items-center justify-center gap-1 rounded-lg bg-sky-100 px-4 py-2 text-sm font-medium capitalize text-[#0077b6]">
                  <Video size={15} /> {upcoming.type} Call
                </button>
                <button
                  onClick={() => setModal({ kind: "reschedule" })}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-[#0077b6]"
                >
                  Reschedule
                </button>
                <button
                  onClick={cancel}
                  className="rounded-lg px-4 py-1 text-xs font-medium text-red-600 hover:underline"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
          {actionError && (
            <p className="mt-3 text-sm text-red-600" role="alert">
              {actionError}
            </p>
          )}
        </div>

        <div className="dash-card p-5">
          <SectionHeader
            title="Recent Prescriptions"
            action="View All"
            onClick={() => navigate("/parent/prescriptions")}
          />
          {prescriptions.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No prescriptions yet.
            </p>
          ) : (
            <ul className="divide-y">
              {prescriptions.map((r) => (
                <li key={r.id} className="flex items-center gap-3 py-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-sky-50 text-[#0077b6]">
                    <FileText size={20} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">
                      {r.pet?.name ? `${r.pet.name} – ` : ""}
                      {r.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {r.vet?.full_name || "Veterinarian"} •{" "}
                      {fmtDay(r.issued_on)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {modal?.kind === "pet-details" && modal.pet && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Pet Details</h2>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-lg px-3 py-1 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>
            <div className="flex items-center gap-4">
              <img
                src={modal.pet.image_url || petImageFor(modal.pet.species)}
                alt={modal.pet.name || "Pet"}
                className="h-20 w-20 rounded-2xl bg-sky-50 object-contain"
              />
              <div>
                <h3 className="text-lg font-bold">{modal.pet.name}</h3>
                <p className="capitalize text-sm text-slate-500">
                  {modal.pet.species || "—"}
                  {modal.pet.breed ? ` • ${modal.pet.breed}` : ""}
                </p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-500">Age</p>
                <p className="font-semibold">
                  {ageLabel(modal.pet.date_of_birth)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-500">Gender</p>
                <p className="font-semibold capitalize">
                  {modal.pet.gender || "—"}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-500">Weight</p>
                <p className="font-semibold">
                  {modal.pet.weight_kg ? `${modal.pet.weight_kg} kg` : "—"}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-500">Health</p>
                <p className="font-semibold">
                  {modal.pet.health_status || "—"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setModal(null);
                navigate("/parent/pets");
              }}
              className="mt-5 w-full rounded-xl bg-[#0077b6] px-4 py-3 text-sm font-semibold text-white"
            >
              Open My Pets
            </button>
          </div>
        </div>
      )}
      {modal?.kind === "pet" && (
        <AddPetModal
          ownerId={user.id}
          onClose={() => setModal(null)}
          onSaved={done}
        />
      )}
      {modal?.kind === "book" && (
        <BookModal
          pets={pets}
          vets={vets}
          presetType={modal.type}
          onClose={() => setModal(null)}
          onSaved={done}
        />
      )}
      {modal?.kind === "reschedule" && (
        <RescheduleModal
          consultationId={upcoming.id}
          onClose={() => setModal(null)}
          onSaved={done}
        />
      )}
    </div>
  );
}
