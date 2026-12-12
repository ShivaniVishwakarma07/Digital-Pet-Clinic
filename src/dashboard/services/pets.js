import { supabase } from "../../lib/supabase.js";

const must = ({ data, error }) => {
  if (error) throw new Error(error.message);
  return data;
};

// Always scope pet operations to the currently authenticated parent.
export async function loadMyPets(ownerId) {
  return must(
    await supabase
      .from("pets")
      .select("*")
      .eq("owner_id", ownerId)
      .order("created_at", { ascending: false }),
  );
}

export async function updateMyPet(ownerId, petId, pet) {
  return must(
    await supabase
      .from("pets")
      .update({
        name: pet.name.trim(),
        species: pet.species,
        breed: pet.breed?.trim() || null,
        gender: pet.gender || "Unknown",
        date_of_birth: pet.date_of_birth || null,
        weight_kg: pet.weight_kg ? Number(pet.weight_kg) : null,
      })
      .eq("id", petId)
      .eq("owner_id", ownerId)
      .select()
      .single(),
  );
}

export async function deleteMyPet(ownerId, petId) {
  must(
    await supabase
      .from("pets")
      .delete()
      .eq("id", petId)
      .eq("owner_id", ownerId),
  );
}
