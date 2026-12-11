import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { supabase } from "../../lib/supabase.js";
import { ROLE_TITLE } from "../lib/roles.js";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Login/signup happen on the website's normal /login and /signup pages (one login for everyone).
// This provider only READS the existing Supabase session and looks up the TRUSTED role
// from the `profiles` table – never from the browser or the URL.
async function fetchProfile(authUser) {
  for (let i = 0; i < 4; i++) {
    const { data } = await supabase
      .from("profiles")
      .select("full_name, role, status")
      .eq("id", authUser.id)
      .maybeSingle();
    if (data) {
      return {
        id: authUser.id,
        email: authUser.email,
        name: data.full_name || authUser.email,
        role: data.role,
        status: data.status,
        title: ROLE_TITLE[data.role] || "User",
      };
    }
    await wait(400); // the signup trigger may still be creating the row
  }
  return null;
}

export function DashboardAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const applySession = useCallback(async (session) => {
    if (!session?.user) {
      setUser(null);
      return;
    }
    const profile = await fetchProfile(session.user);
    if (!profile || profile.status === "suspended") {
      await supabase.auth.signOut();
      setUser(null);
      return;
    }
    setUser(profile);
  }, []);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(async ({ data }) => {
      await applySession(data.session);
      if (active) setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION" || event === "TOKEN_REFRESHED") return;
      // never await supabase calls directly inside this callback
      setTimeout(() => active && applySession(session), 0);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [applySession]);

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
