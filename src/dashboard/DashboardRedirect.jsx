import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase.js";
import { redirectByRole } from "../lib/roleRedirect.js";

// /dashboard  ->  the right dashboard for whoever is logged in (used by the navbar "My Dashboard" link)
export default function DashboardRedirect() {
  const navigate = useNavigate();
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) navigate("/login", { replace: true });
      else redirectByRole(data.session.user.id, navigate);
    });
  }, [navigate]);
  return (
    <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
      Loading…
    </div>
  );
}
