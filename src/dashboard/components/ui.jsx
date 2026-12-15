import { ArrowRight } from "lucide-react";

export const SectionHeader = ({ title, action, onClick }) => (
  <div className="mb-4 flex items-center justify-between">
    <h2 className="text-lg font-bold">{title}</h2>
    {action && (
      <button
        onClick={onClick}
        className="flex items-center gap-1 text-sm font-medium text-[#0077b6]"
      >
        {action} <ArrowRight size={14} />
      </button>
    )}
  </div>
);

export const StatCard = ({ icon: Icon, value, label }) => (
  <div className="dash-card flex items-center gap-4 px-5 py-4">
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e8f3fb] text-[#0077b6]">
      <Icon size={22} />
    </div>
    <div>
      <p className="text-xl font-bold leading-none">{value}</p>
      <p className="mt-1 text-sm text-slate-500">{label}</p>
    </div>
  </div>
);

export const Badge = ({ tone = "green", children }) => {
  const t = {
    green: "bg-green-100 text-green-700",
    amber: "bg-amber-100 text-amber-700",
    blue: "bg-sky-100 text-sky-700",
  }[tone];
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${t}`}
    >
      {children}
    </span>
  );
};
