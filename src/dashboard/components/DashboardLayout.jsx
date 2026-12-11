import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { Bell, ChevronDown, LogOut, Menu, Search, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

// Shared shell (sidebar + top bar) used by all three roles. Only `links` differ.
export default function DashboardLayout({ links, searchPlaceholder, support }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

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
            <button className="relative">
              <Bell size={21} />
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-sky-500" />
            </button>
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
