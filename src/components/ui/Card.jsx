export function Card({ className = "", ...props }) {
  return (
    <div
      className={`rounded-md border border-slate-800 bg-slate-950/60 p-4 shadow-sm ${className}`}
      {...props}
    />
  );
}

export function CardHeader({ className = "", ...props }) {
  return <div className={`mb-3 flex items-center justify-between ${className}`} {...props} />;
}

export function CardTitle({ className = "", ...props }) {
  return (
    <h3 className={`text-sm font-semibold tracking-tight text-slate-100 ${className}`} {...props} />
  );
}

export function CardContent({ className = "", ...props }) {
  return <div className={`text-sm text-slate-300 ${className}`} {...props} />;
}

