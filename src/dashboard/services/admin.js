import { supabase } from "../../lib/supabase.js";

const must = ({ data, error }) => {
  if (error) throw new Error(error.message);
  return data;
};

// The database re-checks that the caller is an admin on every one of these calls.
export async function loadAdminOverview(days = 30) {
  const [stats, recent] = await Promise.all([
    supabase.rpc("admin_dashboard_stats", { p_days: days }),
    supabase
      .from("consultations")
      .select(
        "id, ticket, type, status, scheduled_at, pet:pets(name, species, date_of_birth, image_url), parent:profiles!parent_id(full_name), vet:veterinarians(full_name)",
      )
      .order("created_at", { ascending: false })
      .limit(5),
  ]);
  return { stats: must(stats), recent: must(recent) };
}

export async function addVeterinarian(v) {
  must(
    await supabase.from("veterinarians").insert({
      full_name: v.full_name.trim(),
      specialization: v.specialization?.trim() || null,
      email: v.email?.trim() || null,
      phone: v.phone?.trim() || null,
      consultation_fee: Number(v.consultation_fee) || 0,
    }),
  );
}
