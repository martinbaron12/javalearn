import { useEffect, type ButtonHTMLAttributes, type ReactNode } from "react";
import type { PaymentOrderResponseDTOStatus } from "../api/generated/api";
import { STATUS_META } from "../lib/paymentStatus";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`bg-slate-950/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl ${className}`}
    >
      {children}
    </section>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">{title}</h2>
        {subtitle && <p className="text-sm text-slate-400 mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

const BUTTON_VARIANTS = {
  primary:
    "bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/25",
  secondary:
    "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700",
  danger:
    "bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30",
  ghost: "text-slate-400 hover:text-white hover:bg-slate-800",
  light: "bg-white text-blue-900 hover:bg-blue-50 shadow-lg",
} as const;

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof BUTTON_VARIANTS;
  size?: "sm" | "md";
}) {
  const sizing = size === "sm" ? "py-1.5 px-3 text-xs" : "py-2.5 px-5 text-sm";
  return (
    <button
      type="button"
      {...props}
      className={`${sizing} ${BUTTON_VARIANTS[variant]} font-semibold rounded-xl transition active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${className}`}
    />
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
        {label}
      </span>
      {children}
      {hint && (
        <span className="block text-xs text-slate-500 mt-1.5">{hint}</span>
      )}
    </label>
  );
}

export function Alert({
  children,
  tone = "error",
}: {
  children: ReactNode;
  tone?: "error" | "warning" | "info";
}) {
  const tones = {
    error: "bg-red-500/10 border-red-500/30 text-red-300",
    warning: "bg-amber-500/10 border-amber-500/30 text-amber-200",
    info: "bg-blue-500/10 border-blue-500/30 text-blue-200",
  };
  return (
    <div
      role="alert"
      className={`p-3.5 border rounded-xl text-sm ${tones[tone]}`}
    >
      {children}
    </div>
  );
}

export function StatusBadge({
  status,
}: {
  status?: PaymentOrderResponseDTOStatus;
}) {
  if (!status) return null;
  const meta = STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-semibold ${meta.className}`}
    >
      {(status === "PENDING" || status === "PROCESSING") && (
        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
      )}
      {meta.label}
    </span>
  );
}

export function EmptyState({
  title,
  text,
  action,
}: {
  title: string;
  text?: string;
  action?: ReactNode;
}) {
  return (
    <div className="text-center py-10 px-4 border border-dashed border-slate-800 rounded-2xl">
      <p className="text-slate-200 font-semibold">{title}</p>
      {text && <p className="text-slate-500 text-sm mt-1">{text}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function LoadingScreen({ text = "Načítavam dáta z banky..." }) {
  return (
    <div className="flex-1 flex items-center justify-center py-24">
      <p className="text-blue-400 animate-pulse font-medium">{text}</p>
    </div>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zavrieť"
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
