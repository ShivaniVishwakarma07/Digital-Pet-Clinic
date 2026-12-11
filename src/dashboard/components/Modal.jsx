import { X } from "lucide-react";

export default function Modal({ title, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export const Field = ({ label, children }) => (
  <label className="block text-sm font-medium text-slate-700">
    {label}
    <div className="mt-1 font-normal">{children}</div>
  </label>
);

export const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#087eaa] focus:ring-2 focus:ring-[#087eaa]/15";

export const FormError = ({ children }) =>
  children ? (
    <p
      className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
      role="alert"
    >
      {children}
    </p>
  ) : null;

export const SubmitButton = ({ busy, children }) => (
  <button
    disabled={busy}
    className="w-full rounded-xl bg-[#087eaa] py-3 text-sm font-semibold text-white transition hover:bg-[#066b91] disabled:opacity-60"
  >
    {busy ? "Please wait…" : children}
  </button>
);
