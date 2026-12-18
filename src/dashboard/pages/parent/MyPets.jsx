import { useState } from "react";
import {
  PawPrint,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Save,
  Eye,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useLoad } from "../../lib/useLoad.js";
import { ageLabel, speciesEmoji } from "../../lib/format.js";
import { petImageFor } from "../../lib/petImages.js";
import { addPet } from "../../services/parent.js";
import { loadMyPets, updateMyPet, deleteMyPet } from "../../services/pets.js";

const emptyPet = {
  name: "",
  species: "Dog",
  breed: "",
  gender: "Unknown",
  date_of_birth: "",
  weight_kg: "",
};

function PetForm({ initial, onCancel, onSave, saving, error, submitLabel }) {
  const [form, setForm] = useState({ ...emptyPet, ...initial });
  const set = (key) => (event) =>
    setForm((old) => ({ ...old, [key]: event.target.value }));
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(form);
      }}
      className="space-y-3"
    >
      <label className="block text-sm font-medium">
        Pet name
        <input
          required
          maxLength={80}
          value={form.name}
          onChange={set("name")}
          className="mt-1 w-full rounded-lg border border-slate-300 p-2.5"
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-medium">
          Species
          <select
            value={form.species}
            onChange={set("species")}
            className="mt-1 w-full rounded-lg border border-slate-300 p-2.5"
          >
            {[
              "Dog",
              "Cat",
              "Bird",
              "Rabbit",
              "Turtle",
              "Fish",
              "Reptile",
              "Other",
            ].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Gender
          <select
            value={form.gender || "Unknown"}
            onChange={set("gender")}
            className="mt-1 w-full rounded-lg border border-slate-300 p-2.5"
          >
            {["Unknown", "Male", "Female"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="block text-sm font-medium">
        Breed
        <input
          value={form.breed || ""}
          onChange={set("breed")}
          className="mt-1 w-full rounded-lg border border-slate-300 p-2.5"
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-medium">
          Date of birth
          <input
            type="date"
            max={new Date().toISOString().slice(0, 10)}
            value={form.date_of_birth || ""}
            onChange={set("date_of_birth")}
            className="mt-1 w-full rounded-lg border border-slate-300 p-2.5"
          />
        </label>
        <label className="block text-sm font-medium">
          Weight (kg)
          <input
            type="number"
            min="0.1"
            step="0.1"
            value={form.weight_kg ?? ""}
            onChange={set("weight_kg")}
            className="mt-1 w-full rounded-lg border border-slate-300 p-2.5"
          />
        </label>
      </div>
      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border px-4 py-2 text-sm"
        >
          Cancel
        </button>
        <button
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0077b6] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          <Save size={16} />
          {saving ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default function MyPets() {
  const { user } = useAuth();
  const {
    data: pets,
    error,
    loading,
    reload,
  } = useLoad(() => loadMyPets(user.id), [user.id]);
  const [mode, setMode] = useState(null); // add | edit | view
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");

  const close = () => {
    setMode(null);
    setSelected(null);
    setActionError("");
  };
  const savePet = async (form) => {
    setSaving(true);
    setActionError("");
    try {
      if (mode === "add") await addPet(user.id, form);
      else await updateMyPet(user.id, selected.id, form);
      close();
      await reload();
    } catch (e) {
      setActionError(e.message);
    } finally {
      setSaving(false);
    }
  };
  const removePet = async (pet) => {
    if (!window.confirm(`Delete ${pet.name}? This cannot be undone.`)) return;
    setActionError("");
    try {
      await deleteMyPet(user.id, pet.id);
      if (selected?.id === pet.id) close();
      await reload();
    } catch (e) {
      setActionError(e.message);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Pets</h1>
          <p className="mt-1 text-sm text-slate-500">
            View and manage the pets registered to your account.
          </p>
        </div>
        <button
          onClick={() => {
            setSelected(null);
            setMode("add");
          }}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0077b6] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <Plus size={17} /> Add New Pet
        </button>
      </div>
      {actionError && (
        <p
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
          role="alert"
        >
          {actionError}
        </p>
      )}
      {loading && !pets && (
        <p className="dash-card p-6 text-sm text-slate-500">
          Loading your pets...
        </p>
      )}
      {error && (
        <div className="dash-card p-6 text-sm text-red-600">
          Could not load your pets: {error}
          <button
            onClick={reload}
            className="ml-3 inline-flex items-center gap-1 text-[#0077b6]"
          >
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}
      {!loading && !error && pets?.length === 0 && (
        <div className="dash-card flex flex-col items-center px-6 py-12 text-center">
          <PawPrint size={34} className="mb-3 text-[#0077b6]" />
          <h2 className="font-bold">No pets added yet</h2>
          <p className="mt-1 text-sm text-slate-500">
            Add your first pet to get started.
          </p>
          <button
            onClick={() => setMode("add")}
            className="mt-4 rounded-full bg-[#0077b6] px-5 py-2 text-sm font-semibold text-white"
          >
            Add Your First Pet
          </button>
        </div>
      )}
      {!!pets?.length && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {pets.map((pet) => (
            <article key={pet.id} className="dash-card overflow-hidden p-4">
              <div className="flex items-center gap-3">
                {pet.image_url ? (
                  <img
                    src={pet.image_url}
                    alt={pet.name}
                    className="h-16 w-16 rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-amber-50 text-4xl">
                    <img
                      src={pet.image_url || petImageFor(pet.species)}
                      alt={pet.name || "Pet"}
                      className="h-full w-full object-contain"
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-bold text-slate-900">
                    {pet.name}
                  </h2>
                  <p className="text-sm capitalize text-slate-500">
                    {pet.species}
                    {pet.breed ? ` • ${pet.breed}` : ""}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {ageLabel(pet.date_of_birth)}
                    {pet.weight_kg ? ` • ${pet.weight_kg} kg` : ""}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                <button
                  onClick={() => {
                    setSelected(pet);
                    setMode("view");
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-medium"
                >
                  <Eye size={14} /> View
                </button>
                <button
                  onClick={() => {
                    setSelected(pet);
                    setMode("edit");
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-medium"
                >
                  <Pencil size={14} /> Edit
                </button>
                <button
                  onClick={() => removePet(pet)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-100 px-3 py-2 text-xs font-medium text-red-600"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
      {mode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {mode === "add"
                  ? "Add New Pet"
                  : mode === "edit"
                    ? "Edit Pet Details"
                    : "Pet Profile"}
              </h2>
              <button onClick={close} aria-label="Close">
                <X size={20} />
              </button>
            </div>
            {mode === "view" && selected ? (
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  {selected.image_url ? (
                    <img
                      src={selected.image_url}
                      alt={selected.name}
                      className="h-24 w-24 rounded-2xl object-cover"
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-amber-50 text-5xl">
                      <img
                        src={
                          selected.image_url || petImageFor(selected.species)
                        }
                        alt={selected.name || "Pet"}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  )}
                  <div>
                    <h3 className="text-xl font-bold">{selected.name}</h3>
                    <p className="text-sm text-slate-500">
                      {selected.species}{" "}
                      {selected.breed ? `• ${selected.breed}` : ""}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-slate-500">Gender</p>
                    <p className="font-semibold">
                      {selected.gender || "Not specified"}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-slate-500">Age</p>
                    <p className="font-semibold">
                      {ageLabel(selected.date_of_birth)}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-slate-500">Weight</p>
                    <p className="font-semibold">
                      {selected.weight_kg
                        ? `${selected.weight_kg} kg`
                        : "Not specified"}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-slate-500">Health status</p>
                    <p className="font-semibold">
                      {selected.health_status || "Not recorded"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setMode("edit")}
                  className="rounded-lg bg-[#0077b6] px-4 py-2 text-sm font-semibold text-white"
                >
                  Edit Details
                </button>
              </div>
            ) : (
              <PetForm
                initial={mode === "edit" ? selected : emptyPet}
                onCancel={close}
                onSave={savePet}
                saving={saving}
                error={actionError}
                submitLabel={mode === "add" ? "Add Pet" : "Save Changes"}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
