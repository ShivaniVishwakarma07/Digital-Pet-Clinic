import { supabase } from "../../lib/supabase.js";

const must = ({ data, error }) => {
  if (error) throw new Error(error.message);
  return data;
};

// Everything below is protected by Supabase Row Level Security.
export async function loadParentOverview() {
  const nowIso = new Date().toISOString();
  const [pets, upcoming, consultCount, rx, rxCount, vets] = await Promise.all([
    supabase.from("pets").select("*").order("created_at"),
    supabase
      .from("consultations")
      .select(
        "id, type, scheduled_at, status, vet:veterinarians(full_name, specialization)",
      )
      .eq("status", "scheduled")
      .gte("scheduled_at", nowIso)
      .order("scheduled_at")
      .limit(1),
    supabase.from("consultations").select("id", { count: "exact", head: true }),
    supabase
      .from("prescriptions")
      .select(
        "id, title, issued_on, file_url, pet:pets(name), vet:veterinarians(full_name)",
      )
      .order("issued_on", { ascending: false })
      .limit(5),
    supabase.from("prescriptions").select("id", { count: "exact", head: true }),
    supabase
      .from("veterinarians")
      .select("id, full_name, specialization, consultation_fee")
      .eq("status", "active")
      .order("full_name"),
  ]);
  return {
    pets: must(pets),
    upcoming: must(upcoming)[0] || null,
    consultationCount: consultCount.count ?? 0,
    prescriptions: must(rx),
    prescriptionCount: rxCount.count ?? 0,
    vets: must(vets),
  };
}

export async function addPet(ownerId, pet) {
  must(
    await supabase.from("pets").insert({
      owner_id: ownerId,
      name: pet.name.trim(),
      species: pet.species,
      breed: pet.breed?.trim() || null,
      gender: pet.gender || null,
      date_of_birth: pet.date_of_birth || null,
      weight_kg: pet.weight_kg ? Number(pet.weight_kg) : null,
    }),
  );
}

export async function bookConsultation({
  petId,
  vetId,
  type,
  scheduledAt,
  notes,
}) {
  must(
    await supabase.rpc("book_consultation", {
      p_pet_id: petId,
      p_vet_id: vetId,
      p_type: type,
      p_scheduled_at: new Date(scheduledAt).toISOString(),
      p_notes: notes || null,
    }),
  );
}

export async function rescheduleConsultation(id, scheduledAt) {
  must(
    await supabase.rpc("reschedule_consultation", {
      p_id: id,
      p_scheduled_at: new Date(scheduledAt).toISOString(),
    }),
  );
}

export async function cancelConsultation(id) {
  must(await supabase.rpc("cancel_consultation", { p_id: id }));
}

export async function loadParentConsultations() {
  const result = await supabase
    .from("consultations")
    .select(
      "id, type, scheduled_at, status, notes, pet:pets(id, name, species), vet:veterinarians(id, full_name, specialization)",
    )
    .order("scheduled_at", { ascending: false });
  return must(result) || [];
}
