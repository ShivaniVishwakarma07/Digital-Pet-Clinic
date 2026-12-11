import { useState } from "react";
import Modal, { Field, FormError, SubmitButton, inputCls } from "./Modal.jsx";
import {
  addPet,
  bookConsultation,
  rescheduleConsultation,
} from "../services/parent.js";
import { addVeterinarian } from "../services/admin.js";
import { money } from "../lib/format.js";

// Shared submit logic: shows the error from the database if something is refused.
function useSubmit(action, onDone) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await action();
      onDone();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, submit };
}

const localMin = () =>
  new Date(Date.now() - new Date().getTimezoneOffset() * 6e4)
    .toISOString()
    .slice(0, 16);

export function AddPetModal({ ownerId, onClose, onSaved }) {
  const [f, setF] = useState({
    name: "",
    species: "Dog",
    breed: "",
    gender: "Unknown",
    date_of_birth: "",
    weight_kg: "",
  });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const { busy, error, submit } = useSubmit(() => addPet(ownerId, f), onSaved);
  return (
    <Modal title="Add New Pet" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Pet name">
          <input
            required
            maxLength={80}
            value={f.name}
            onChange={set("name")}
            className={inputCls}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Type">
            <select
              value={f.species}
              onChange={set("species")}
              className={inputCls}
            >
              {["Dog", "Cat", "Bird", "Rabbit", "Turtle", "Fish", "Other"].map(
                (s) => (
                  <option key={s}>{s}</option>
                ),
              )}
            </select>
          </Field>
          <Field label="Gender">
            <select
              value={f.gender}
              onChange={set("gender")}
              className={inputCls}
            >
              {["Unknown", "Male", "Female"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Breed (optional)">
          <input value={f.breed} onChange={set("breed")} className={inputCls} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date of birth">
            <input
              type="date"
              max={localMin().slice(0, 10)}
              value={f.date_of_birth}
              onChange={set("date_of_birth")}
              className={inputCls}
            />
          </Field>
          <Field label="Weight (kg)">
            <input
              type="number"
              min="0.1"
              step="0.1"
              value={f.weight_kg}
              onChange={set("weight_kg")}
              className={inputCls}
            />
          </Field>
        </div>
        <FormError>{error}</FormError>
        <SubmitButton busy={busy}>Save Pet</SubmitButton>
      </form>
    </Modal>
  );
}

export function BookModal({
  pets,
  vets,
  presetType = "video",
  onClose,
  onSaved,
}) {
  const [f, setF] = useState({
    petId: pets[0]?.id || "",
    vetId: vets[0]?.id || "",
    type: presetType,
    scheduledAt: "",
    notes: "",
  });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const { busy, error, submit } = useSubmit(() => bookConsultation(f), onSaved);
  const vet = vets.find((v) => v.id === f.vetId);

  if (!pets.length || !vets.length) {
    return (
      <Modal title="Book a Consultation" onClose={onClose}>
        <p className="text-sm text-slate-600">
          {!pets.length
            ? "Please add a pet first, then you can book a consultation."
            : "No veterinarians are available for booking right now. Please check back soon."}
        </p>
      </Modal>
    );
  }
  return (
    <Modal title="Book a Consultation" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Pet">
          <select
            required
            value={f.petId}
            onChange={set("petId")}
            className={inputCls}
          >
            {pets.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.species})
              </option>
            ))}
          </select>
        </Field>
        <Field label="Veterinarian">
          <select
            required
            value={f.vetId}
            onChange={set("vetId")}
            className={inputCls}
          >
            {vets.map((v) => (
              <option key={v.id} value={v.id}>
                {v.full_name}
                {v.specialization ? ` – ${v.specialization}` : ""}
              </option>
            ))}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Consultation type">
            <select value={f.type} onChange={set("type")} className={inputCls}>
              <option value="video">Video</option>
              <option value="audio">Audio</option>
              <option value="text">Text</option>
              <option value="clinic">Clinic visit</option>
            </select>
          </Field>
          <Field label="Date & time">
            <input
              required
              type="datetime-local"
              min={localMin()}
              value={f.scheduledAt}
              onChange={set("scheduledAt")}
              className={inputCls}
            />
          </Field>
        </div>
        <Field label="What is the problem? (optional)">
          <textarea
            rows={3}
            value={f.notes}
            onChange={set("notes")}
            className={inputCls}
          />
        </Field>
        {vet && (
          <p className="text-sm text-slate-600">
            Consultation fee:{" "}
            <strong>
              {vet.consultation_fee > 0 ? money(vet.consultation_fee) : "Free"}
            </strong>
          </p>
        )}
        <FormError>{error}</FormError>
        <SubmitButton busy={busy}>Confirm Booking</SubmitButton>
      </form>
    </Modal>
  );
}

export function RescheduleModal({ consultationId, onClose, onSaved }) {
  const [when, setWhen] = useState("");
  const { busy, error, submit } = useSubmit(
    () => rescheduleConsultation(consultationId, when),
    onSaved,
  );
  return (
    <Modal title="Reschedule Consultation" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <Field label="New date & time">
          <input
            required
            type="datetime-local"
            min={localMin()}
            value={when}
            onChange={(e) => setWhen(e.target.value)}
            className={inputCls}
          />
        </Field>
        <FormError>{error}</FormError>
        <SubmitButton busy={busy}>Save New Time</SubmitButton>
      </form>
    </Modal>
  );
}

export function AddVetModal({ onClose, onSaved }) {
  const [f, setF] = useState({
    full_name: "",
    specialization: "",
    email: "",
    phone: "",
    consultation_fee: "",
  });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const { busy, error, submit } = useSubmit(() => addVeterinarian(f), onSaved);
  return (
    <Modal title="Add Veterinarian" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Full name">
          <input
            required
            value={f.full_name}
            onChange={set("full_name")}
            className={inputCls}
          />
        </Field>
        <Field label="Specialization">
          <input
            value={f.specialization}
            onChange={set("specialization")}
            className={inputCls}
            placeholder="e.g. Veterinary Surgeon"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Email">
            <input
              type="email"
              value={f.email}
              onChange={set("email")}
              className={inputCls}
            />
          </Field>
          <Field label="Phone">
            <input
              value={f.phone}
              onChange={set("phone")}
              className={inputCls}
            />
          </Field>
        </div>
        <Field label="Consultation fee (₹)">
          <input
            type="number"
            min="0"
            step="1"
            value={f.consultation_fee}
            onChange={set("consultation_fee")}
            className={inputCls}
          />
        </Field>
        <FormError>{error}</FormError>
        <SubmitButton busy={busy}>Add Veterinarian</SubmitButton>
      </form>
    </Modal>
  );
}
