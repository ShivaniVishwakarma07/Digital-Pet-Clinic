import { useState } from "react";
import { Save, UserRound, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { supabase } from "../../../lib/supabase.js";

export default function ProfileSettings() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const cleanName = name.trim();
      const cleanEmail = email.trim();
      if (!cleanName) throw new Error("Please enter your name.");
      const { error: profileError } = await supabase
        .from("profiles")
        .update({ full_name: cleanName })
        .eq("id", user.id);
      if (profileError) throw profileError;
      if (cleanEmail && cleanEmail !== user.email) {
        const { error: authError } = await supabase.auth.updateUser({
          email: cleanEmail,
        });
        if (authError) throw authError;
        setMessage(
          "Profile updated. Check your inbox to confirm the email change.",
        );
      } else {
        setMessage("Profile details updated successfully.");
      }
    } catch (err) {
      setError(err.message || "Could not update profile.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-[900px] space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900">
          Profile & Settings
        </h1>
        <p className="mt-1 text-slate-500">
          Manage your parent profile and account information.
        </p>
      </div>
      <form onSubmit={save} className="dash-card space-y-5 p-5 sm:p-7">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-50 text-[#0077b6]">
            <UserRound size={24} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Parent details</h2>
            <p className="text-sm text-slate-500">
              Update the information associated with your account.
            </p>
          </div>
        </div>
        <label className="block text-sm font-medium text-slate-700">
          Full name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#0077b6]"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Email address
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#0077b6]"
          />
        </label>
        <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#0077b6]" />
          Email changes may require confirmation through your registered email
          inbox.
        </div>
        {message && (
          <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {message}
          </p>
        )}
        {error && (
          <p
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
        )}
        <button
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0077b6] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          <Save size={16} />
          {busy ? "Saving…" : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
