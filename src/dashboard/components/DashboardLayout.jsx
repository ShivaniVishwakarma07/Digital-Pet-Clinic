import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { Bell, ChevronDown, LogOut, Menu, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase.js";
import { useAuth } from "../context/AuthContext.jsx";

// Shared shell (sidebar + top bar) used by all three roles. Only `links` differ.
export default function DashboardLayout({ links, searchPlaceholder, support }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationError, setNotificationError] = useState("");

  const loadNotifications = async () => {
    if (!user?.id) return;
    const { data, error } = await supabase
      .from("notifications")
      .select("id, title, message, type, read_at, created_at")
      .eq("recipient_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20);
    if (error) {
      setNotificationError(error.message);
      return;
    }
    setNotificationError("");
    setNotifications(data || []);
  };

  useEffect(() => {
    loadNotifications();
    if (!user?.id) return;
    const channel = supabase
      .channel(`dashboard-notifications-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
          filter: `recipient_id=eq.${user.id}`,
        },
        loadNotifications,
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  const unreadCount = notifications.filter((item) => !item.read_at).length;
  const markNotificationRead = async (item) => {
    if (!item.read_at) {
      const { error } = await supabase
        .from("notifications")
        .update({ read_at: new Date().toISOString() })
        .eq("id", item.id)
        .eq("recipient_id", user.id);
      if (error) {
        setNotificationError(error.message);
        return;
      }
      setNotifications((items) =>
        items.map((n) =>
          n.id === item.id ? { ...n, read_at: new Date().toISOString() } : n,
        ),
      );
    }
  };
  const markAllRead = async () => {
    const { error } = await supabase
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("recipient_id", user.id)
      .is("read_at", null);
    if (error) {
      setNotificationError(error.message);
      return;
    }
    setNotifications((items) =>
      items.map((n) => ({
        ...n,
        read_at: n.read_at || new Date().toISOString(),
      })),
    );
  };

  const nav = (
    <nav className="flex flex-col gap-1 px-3">
      {links.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-4 py-2.5 text-[15px] font-medium transition ${
              isActive
                ? "bg-[#e8f3fb] text-[#0077b6]"
                : "text-slate-600 hover:bg-slate-100"
            }`
          }
        >
          <Icon size={19} /> {label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#f4f8fc] text-slate-800 antialiased lg:flex">
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 overflow-y-auto border-r border-slate-200 bg-white py-5 transition-transform lg:static lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="mb-6 flex items-center justify-between px-6">
          <img
            src="/mainlogo.png"
            alt="Digital Pet Clinic"
            className="h-14 w-auto"
          />
          <button className="lg:hidden" onClick={() => setOpen(false)}>
            <X />
          </button>
        </div>
        {nav}
        <Link
          to="/"
          className="mx-3 mt-4 block rounded-xl px-4 py-2.5 text-[15px] font-medium text-slate-500 hover:bg-slate-100"
        >
          ← Back to website
        </Link>
        {support && (
          <div className="m-4 mt-8 rounded-2xl bg-[#e8f3fb] p-4">{support}</div>
        )}
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:px-8">
          <button className="lg:hidden" onClick={() => setOpen(true)}>
            <Menu />
          </button>
          <div className="relative hidden max-w-xl flex-1 sm:block">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              placeholder={searchPlaceholder}
              className="w-full rounded-full border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-sm outline-none focus:border-[#0077b6]"
            />
          </div>
          <div className="ml-auto flex items-center gap-4">
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  setNotificationsOpen((v) => !v);
                  if (!notificationsOpen) loadNotifications();
                }}
                className="relative rounded-full p-2 hover:bg-slate-100"
              >
                <Bell size={21} />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-sky-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>
              {notificationsOpen && (
                <div className="absolute right-0 top-12 z-50 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <div>
                      <h3 className="font-bold text-slate-900">
                        Notifications
                      </h3>
                      <p className="text-xs text-slate-500">
                        {unreadCount} unread
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={markAllRead}
                      disabled={!unreadCount}
                      className="text-xs font-semibold text-[#0877b7] disabled:opacity-40"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notificationError ? (
                      <p className="p-4 text-xs text-rose-600">
                        {notificationError}
                      </p>
                    ) : notifications.length === 0 ? (
                      <p className="p-6 text-center text-sm text-slate-500">
                        You’re all caught up.
                      </p>
                    ) : (
                      notifications.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => markNotificationRead(item)}
                          className={`block w-full border-b border-slate-100 px-4 py-3 text-left hover:bg-slate-50 ${!item.read_at ? "bg-sky-50/60" : ""}`}
                        >
                          <span className="flex items-center justify-between gap-2">
                            <strong className="text-sm text-slate-800">
                              {item.title}
                            </strong>
                            {!item.read_at && (
                              <span className="h-2 w-2 rounded-full bg-sky-600" />
                            )}
                          </span>
                          <span className="mt-1 block text-xs leading-5 text-slate-600">
                            {item.message}
                          </span>
                          <span className="mt-1 block text-[10px] text-slate-400">
                            {new Date(item.created_at).toLocaleString()}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="flex items-center gap-3 border-l pl-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0077b6] text-sm font-bold text-white">
                {user.name
                  .split(" ")
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join("")}
              </div>
              <div className="hidden text-sm leading-tight sm:block">
                <p className="font-semibold">{user.name}</p>
                <p className="text-slate-500">{user.title}</p>
              </div>
              <ChevronDown size={16} className="hidden sm:block" />
            </div>
            <button
              title="Log out"
              onClick={async () => {
                await logout();
                navigate("/login");
              }}
              className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
            >
              <LogOut size={19} />
            </button>
          </div>
        </header>
        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
