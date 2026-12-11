import { supabase } from "./supabase.js";

// Where each role lands after login (all inside this same website project).
export const DASHBOARD_HOME = { parent: "/parent", admin: "/admin" };

async function getProfile(userId) {
  const { data } = await supabase
    .from("profiles")
    .select("role, status")
    .eq("id", userId)
    .maybeSingle();
  return data;
}

// Used by /login (and /dashboard): reads the TRUSTED role from Supabase and sends the person on.
//   parent -> /parent        admin -> /admin
//   vet    -> VITE_VET_DASHBOARD_URL (if set)        anyone else -> "/" (as before)
export async function redirectByRole(userId, navigate) {
  const profile = await getProfile(userId);

  if (profile?.status === "suspended") {
    await supabase.auth.signOut();
    alert("This account has been suspended. Please contact support.");
    return;
  }
  const role = profile?.role;
  if (DASHBOARD_HOME[role])
    return navigate(DASHBOARD_HOME[role], { replace: true });

  const vetUrl = import.meta.env.VITE_VET_DASHBOARD_URL;
  if (role === "vet" && vetUrl) {
    window.location.assign(vetUrl);
    return;
  }

  navigate("/", { replace: true });
}
