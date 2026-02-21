export function Badge({ variant = "default", className = "", ...props }) {
  const base =
    "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium";

  const variants = {
    default: "border-slate-700 bg-slate-900 text-slate-100",
    success: "border-emerald-700 bg-emerald-950 text-emerald-200",
    warning: "border-amber-700 bg-amber-950 text-amber-200",
    danger: "border-red-700 bg-red-950 text-red-200"
  };

  return (
    <span
      className={`${base} ${variants[variant] ?? variants.default} ${className}`}
      {...props}
    />
  );
}

