export function Label({ className = "", ...props }) {
  return (
    <label
      className={`block text-xs font-medium text-slate-400 mb-1 ${className}`}
      {...props}
    />
  );
}

