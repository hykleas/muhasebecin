"use client";

import clsx from "clsx";

export function Button({ variant = "primary", className, ...props }) {
  const base =
    "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-500 disabled:opacity-50 disabled:pointer-events-none";

  const variants = {
    primary: "bg-slate-900 text-slate-50 hover:bg-slate-800",
    outline:
      "border border-slate-700 bg-transparent text-slate-100 hover:bg-slate-900/40",
    ghost: "bg-transparent hover:bg-slate-800 text-slate-100",
    destructive: "bg-red-600 text-white hover:bg-red-700"
  };

  return (
    <button
      className={clsx(base, variants[variant] ?? variants.primary, className)}
      {...props}
    />
  );
}

